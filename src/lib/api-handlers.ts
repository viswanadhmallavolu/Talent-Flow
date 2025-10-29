import { http, HttpResponse, delay } from 'msw'
import { db } from './db'
import type { Job, Candidate, PaginatedResponse, Assessment, AssessmentResponse } from '@/types'

const API_BASE = '/api'

function getRandomDelay(): number {
  return Math.random() * 1000 + 200
}

function shouldFail(): boolean {
  return Math.random() < 0.08
}

export const handlers = [
  http.get(`${API_BASE}/jobs`, async ({ request }) => {
    await delay(getRandomDelay())
    
    const url = new URL(request.url)
    const search = url.searchParams.get('search') || ''
    const status = url.searchParams.get('status') || ''
    const page = parseInt(url.searchParams.get('page') || '1')
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
    const sort = url.searchParams.get('sort') || 'order'
    
    let jobs = await db.jobs.toArray()
    
    if (search) {
      jobs = jobs.filter(job => 
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
      )
    }
    
    if (status) {
      jobs = jobs.filter(job => job.status === status)
    }
    
    if (sort === 'order') {
      jobs.sort((a, b) => a.order - b.order)
    } else if (sort === 'title') {
      jobs.sort((a, b) => a.title.localeCompare(b.title))
    } else if (sort === 'createdAt') {
      jobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    }
    
    const total = jobs.length
    const totalPages = Math.ceil(total / pageSize)
    const start = (page - 1) * pageSize
    const paginatedJobs = jobs.slice(start, start + pageSize)
    
    const response: PaginatedResponse<Job> = {
      data: paginatedJobs,
      total,
      page,
      pageSize,
      totalPages
    }
    
    return HttpResponse.json(response)
  }),

  http.post(`${API_BASE}/jobs`, async ({ request }) => {
    await delay(getRandomDelay())
    
    if (shouldFail()) {
      return HttpResponse.json(
        { error: 'Failed to create job' },
        { status: 500 }
      )
    }
    
    const body = await request.json() as Partial<Job>
    const existingJob = await db.jobs.where('slug').equals(body.slug!).first()
    
    if (existingJob) {
      return HttpResponse.json(
        { error: 'Job with this slug already exists' },
        { status: 400 }
      )
    }
    
    const maxOrder = await db.jobs.orderBy('order').reverse().first()
    const now = new Date().toISOString()
    
    const job: Job = {
      id: `job-${Date.now()}`,
      title: body.title!,
      slug: body.slug!,
      status: body.status || 'active',
      tags: body.tags || [],
      order: maxOrder ? maxOrder.order + 1 : 0,
      createdAt: now,
      updatedAt: now
    }
    
    await db.jobs.add(job)
    return HttpResponse.json(job)
  }),

  http.patch(`${API_BASE}/jobs/:id`, async ({ params, request }) => {
    await delay(getRandomDelay())
    
    if (shouldFail()) {
      return HttpResponse.json(
        { error: 'Failed to update job' },
        { status: 500 }
      )
    }
    
    const { id } = params
    const body = await request.json() as Partial<Job>
    
    const job = await db.jobs.get(id as string)
    if (!job) {
      return HttpResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }
    
    if (body.slug && body.slug !== job.slug) {
      const existingJob = await db.jobs.where('slug').equals(body.slug).first()
      if (existingJob) {
        return HttpResponse.json(
          { error: 'Job with this slug already exists' },
          { status: 400 }
        )
      }
    }
    
    const updatedJob = {
      ...job,
      ...body,
      updatedAt: new Date().toISOString()
    }
    
    await db.jobs.update(id as string, updatedJob)
    return HttpResponse.json(updatedJob)
  }),

  http.patch(`${API_BASE}/jobs/:id/reorder`, async ({ params, request }) => {
    await delay(getRandomDelay())
    
    if (shouldFail()) {
      return HttpResponse.json(
        { error: 'Failed to reorder job' },
        { status: 500 }
      )
    }
    
    const { id } = params
    const body = await request.json() as { fromOrder: number; toOrder: number }
    
    const job = await db.jobs.get(id as string)
    if (!job) {
      return HttpResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }
    
    const jobs = await db.jobs.orderBy('order').toArray()
    
    if (body.fromOrder < body.toOrder) {
      for (const j of jobs) {
        if (j.order > body.fromOrder && j.order <= body.toOrder) {
          await db.jobs.update(j.id, { order: j.order - 1 })
        }
      }
    } else {
      for (const j of jobs) {
        if (j.order >= body.toOrder && j.order < body.fromOrder) {
          await db.jobs.update(j.id, { order: j.order + 1 })
        }
      }
    }
    
    await db.jobs.update(id as string, { order: body.toOrder })
    
    return HttpResponse.json({ success: true })
  }),

  http.get(`${API_BASE}/candidates`, async ({ request }) => {
    await delay(getRandomDelay())
    
    const url = new URL(request.url)
    const search = url.searchParams.get('search') || ''
    const stage = url.searchParams.get('stage') || ''
    const page = parseInt(url.searchParams.get('page') || '1')
    const pageSize = parseInt(url.searchParams.get('pageSize') || '50')
    
    let candidates = await db.candidates.toArray()
    
    if (search) {
      candidates = candidates.filter(candidate =>
        candidate.name.toLowerCase().includes(search.toLowerCase()) ||
        candidate.email.toLowerCase().includes(search.toLowerCase())
      )
    }
    
    if (stage) {
      candidates = candidates.filter(candidate => candidate.stage === stage)
    }
    
    candidates.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    
    const total = candidates.length
    const totalPages = Math.ceil(total / pageSize)
    const start = (page - 1) * pageSize
    const paginatedCandidates = candidates.slice(start, start + pageSize)
    
    const response: PaginatedResponse<Candidate> = {
      data: paginatedCandidates,
      total,
      page,
      pageSize,
      totalPages
    }
    
    return HttpResponse.json(response)
  }),

  http.post(`${API_BASE}/candidates`, async ({ request }) => {
    await delay(getRandomDelay())
    
    if (shouldFail()) {
      return HttpResponse.json(
        { error: 'Failed to create candidate' },
        { status: 500 }
      )
    }
    
    const body = await request.json() as Partial<Candidate>
    const now = new Date().toISOString()
    
    const candidate: Candidate = {
      id: `candidate-${Date.now()}`,
      name: body.name!,
      email: body.email!,
      jobId: body.jobId!,
      stage: body.stage || 'applied',
      avatar: body.avatar,
      createdAt: now,
      updatedAt: now
    }
    
    await db.candidates.add(candidate)
    
    await db.stageTransitions.add({
      id: `transition-${candidate.id}-0`,
      candidateId: candidate.id,
      fromStage: null,
      toStage: candidate.stage,
      timestamp: now
    })
    
    return HttpResponse.json(candidate)
  }),

  http.patch(`${API_BASE}/candidates/:id`, async ({ params, request }) => {
    await delay(getRandomDelay())
    
    if (shouldFail()) {
      return HttpResponse.json(
        { error: 'Failed to update candidate' },
        { status: 500 }
      )
    }
    
    const { id } = params
    const body = await request.json() as Partial<Candidate>
    
    const candidate = await db.candidates.get(id as string)
    if (!candidate) {
      return HttpResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      )
    }
    
    const now = new Date().toISOString()
    
    if (body.stage && body.stage !== candidate.stage) {
      await db.stageTransitions.add({
        id: `transition-${id}-${Date.now()}`,
        candidateId: id as string,
        fromStage: candidate.stage,
        toStage: body.stage,
        timestamp: now
      })
    }
    
    const updatedCandidate = {
      ...candidate,
      ...body,
      updatedAt: now
    }
    
    await db.candidates.update(id as string, updatedCandidate)
    return HttpResponse.json(updatedCandidate)
  }),

  http.get(`${API_BASE}/candidates/:id/timeline`, async ({ params }) => {
    await delay(getRandomDelay())
    
    const { id } = params
    const transitions = await db.stageTransitions
      .where('candidateId')
      .equals(id as string)
      .sortBy('timestamp')
    
    return HttpResponse.json(transitions)
  }),

  http.get(`${API_BASE}/assessments/:jobId`, async ({ params }) => {
    await delay(getRandomDelay())
    
    const { jobId } = params
    const assessment = await db.assessments.where('jobId').equals(jobId as string).first()
    
    if (!assessment) {
      return HttpResponse.json(null, { status: 404 })
    }
    
    return HttpResponse.json(assessment)
  }),

  http.put(`${API_BASE}/assessments/:jobId`, async ({ params, request }) => {
    await delay(getRandomDelay())
    
    if (shouldFail()) {
      return HttpResponse.json(
        { error: 'Failed to update assessment' },
        { status: 500 }
      )
    }
    
    const { jobId } = params
    const body = await request.json() as Assessment
    
    const existing = await db.assessments.where('jobId').equals(jobId as string).first()
    
    if (existing) {
      await db.assessments.update(existing.id, {
        ...body,
        updatedAt: new Date().toISOString()
      })
    } else {
      await db.assessments.add(body)
    }
    
    return HttpResponse.json(body)
  }),

  http.post(`${API_BASE}/assessments/:jobId/submit`, async ({ params, request }) => {
    await delay(getRandomDelay())
    
    if (shouldFail()) {
      return HttpResponse.json(
        { error: 'Failed to submit assessment' },
        { status: 500 }
      )
    }
    
    const { jobId } = params
    const body = await request.json() as { candidateId: string; answers: Record<string, any> }
    
    const response: AssessmentResponse = {
      id: `response-${Date.now()}`,
      assessmentId: `assessment-${jobId}`,
      candidateId: body.candidateId,
      answers: body.answers,
      submittedAt: new Date().toISOString()
    }
    
    await db.assessmentResponses.add(response)
    return HttpResponse.json(response)
  })
]
