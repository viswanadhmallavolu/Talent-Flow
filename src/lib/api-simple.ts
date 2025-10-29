import { db } from './db'
import type { Job, Candidate, Assessment, AssessmentResponse, PaginatedResponse, StageTransition } from '@/types'

function delay(ms: number = 300 + Math.random() * 900): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function shouldFail(): boolean {
  return Math.random() < 0.08
}

export async function fetchJobs(params?: {
  search?: string
  status?: string
  page?: number
  pageSize?: number
  sort?: string
}): Promise<PaginatedResponse<Job>> {
  await delay()
  
  const { search = '', status = '', page = 1, pageSize = 10, sort = 'order' } = params || {}
  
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
  
  return {
    data: paginatedJobs,
    total,
    page,
    pageSize,
    totalPages
  }
}

export async function fetchJob(id: string): Promise<Job | null> {
  await delay(200)
  
  const job = await db.jobs.get(id)
  return job || null
}

export async function createJob(job: Partial<Job>): Promise<Job> {
  await delay()
  
  if (shouldFail()) {
    throw new Error('Failed to create job')
  }
  
  const existingJob = await db.jobs.where('slug').equals(job.slug!).first()
  
  if (existingJob) {
    throw new Error('Job with this slug already exists')
  }
  
  const maxOrder = await db.jobs.orderBy('order').reverse().first()
  const now = new Date().toISOString()
  
  const newJob: Job = {
    id: `job-${Date.now()}`,
    title: job.title!,
    slug: job.slug!,
    status: job.status || 'active',
    tags: job.tags || [],
    order: maxOrder ? maxOrder.order + 1 : 0,
    createdAt: now,
    updatedAt: now
  }
  
  await db.jobs.add(newJob)
  return newJob
}

export async function updateJob(id: string, job: Partial<Job>): Promise<Job> {
  await delay()
  
  if (shouldFail()) {
    throw new Error('Failed to update job')
  }
  
  const existingJob = await db.jobs.get(id)
  if (!existingJob) {
    throw new Error('Job not found')
  }
  
  if (job.slug && job.slug !== existingJob.slug) {
    const duplicate = await db.jobs.where('slug').equals(job.slug).first()
    if (duplicate) {
      throw new Error('Job with this slug already exists')
    }
  }
  
  const updatedJob = {
    ...existingJob,
    ...job,
    updatedAt: new Date().toISOString()
  }
  
  await db.jobs.update(id, updatedJob)
  return updatedJob
}

export async function reorderJob(id: string, fromOrder: number, toOrder: number): Promise<void> {
  await delay()
  
  if (shouldFail()) {
    throw new Error('Failed to reorder job')
  }
  
  const job = await db.jobs.get(id)
  if (!job) {
    throw new Error('Job not found')
  }
  
  const jobs = await db.jobs.orderBy('order').toArray()
  
  if (fromOrder < toOrder) {
    for (const j of jobs) {
      if (j.order > fromOrder && j.order <= toOrder) {
        await db.jobs.update(j.id, { order: j.order - 1 })
      }
    }
  } else {
    for (const j of jobs) {
      if (j.order >= toOrder && j.order < fromOrder) {
        await db.jobs.update(j.id, { order: j.order + 1 })
      }
    }
  }
  
  await db.jobs.update(id, { order: toOrder })
}

export async function fetchCandidates(params?: {
  search?: string
  stage?: string
  page?: number
  pageSize?: number
}): Promise<PaginatedResponse<Candidate>> {
  await delay()
  
  const { search = '', stage = '', page = 1, pageSize = 50 } = params || {}
  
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
  
  return {
    data: paginatedCandidates,
    total,
    page,
    pageSize,
    totalPages
  }
}

export async function createCandidate(candidate: Partial<Candidate>): Promise<Candidate> {
  await delay()
  
  if (shouldFail()) {
    throw new Error('Failed to create candidate')
  }
  
  const now = new Date().toISOString()
  
  const newCandidate: Candidate = {
    id: `candidate-${Date.now()}`,
    name: candidate.name!,
    email: candidate.email!,
    jobId: candidate.jobId!,
    stage: candidate.stage || 'applied',
    avatar: candidate.avatar,
    createdAt: now,
    updatedAt: now
  }
  
  await db.candidates.add(newCandidate)
  
  await db.stageTransitions.add({
    id: `transition-${newCandidate.id}-0`,
    candidateId: newCandidate.id,
    fromStage: null,
    toStage: newCandidate.stage,
    timestamp: now
  })
  
  return newCandidate
}

export async function updateCandidate(id: string, candidate: Partial<Candidate>): Promise<Candidate> {
  await delay()
  
  if (shouldFail()) {
    throw new Error('Failed to update candidate')
  }
  
  const existing = await db.candidates.get(id)
  if (!existing) {
    throw new Error('Candidate not found')
  }
  
  const now = new Date().toISOString()
  
  if (candidate.stage && candidate.stage !== existing.stage) {
    await db.stageTransitions.add({
      id: `transition-${id}-${Date.now()}`,
      candidateId: id,
      fromStage: existing.stage,
      toStage: candidate.stage,
      timestamp: now
    })
  }
  
  const updatedCandidate = {
    ...existing,
    ...candidate,
    updatedAt: now
  }
  
  await db.candidates.update(id, updatedCandidate)
  return updatedCandidate
}

export async function fetchCandidateTimeline(id: string): Promise<StageTransition[]> {
  await delay(200)
  
  const transitions = await db.stageTransitions
    .where('candidateId')
    .equals(id)
    .reverse()
    .sortBy('timestamp')
  
  return transitions.reverse()
}

export async function fetchAssessment(jobId: string): Promise<Assessment | null> {
  await delay(200)
  
  const assessment = await db.assessments.where('jobId').equals(jobId).first()
  return assessment || null
}

export async function saveAssessment(jobId: string, assessment: Assessment): Promise<Assessment> {
  await delay()
  
  if (shouldFail()) {
    throw new Error('Failed to save assessment')
  }
  
  const existing = await db.assessments.where('jobId').equals(jobId).first()
  
  if (existing) {
    await db.assessments.update(existing.id, {
      ...assessment,
      updatedAt: new Date().toISOString()
    })
  } else {
    await db.assessments.add(assessment)
  }
  
  return assessment
}

export async function submitAssessment(
  jobId: string,
  candidateId: string,
  answers: Record<string, any>
): Promise<AssessmentResponse> {
  await delay()
  
  if (shouldFail()) {
    throw new Error('Failed to submit assessment')
  }
  
  const response: AssessmentResponse = {
    id: `response-${Date.now()}`,
    assessmentId: `assessment-${jobId}`,
    candidateId,
    answers,
    submittedAt: new Date().toISOString()
  }
  
  await db.assessmentResponses.add(response)
  return response
}
