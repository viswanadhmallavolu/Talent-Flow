import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as api from '@/lib/api'
import type { Job, Candidate, CandidateStage } from '@/types'
import { toast } from 'sonner'

export function useJobs(params?: {
  search?: string
  status?: string
  page?: number
  pageSize?: number
  sort?: string
}) {
  return useQuery({
    queryKey: ['jobs', params],
    queryFn: () => api.fetchJobs(params)
  })
}

export function useJob(id: string) {
  return useQuery({
    queryKey: ['job', id],
    queryFn: () => api.fetchJob(id),
    enabled: !!id
  })
}

export function useCreateJob() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: api.createJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
      toast.success('Job created successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    }
  })
}

export function useUpdateJob() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, ...job }: Partial<Job> & { id: string }) =>
      api.updateJob(id, job),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
      toast.success('Job updated successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    }
  })
}

export function useReorderJob() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, fromOrder, toOrder }: { id: string; fromOrder: number; toOrder: number }) =>
      api.reorderJob(id, fromOrder, toOrder),
    onMutate: async ({ id, fromOrder, toOrder }) => {
      await queryClient.cancelQueries({ queryKey: ['jobs'] })
      
      const previousJobs = queryClient.getQueryData(['jobs'])
      
      queryClient.setQueryData(['jobs'], (old: any) => {
        if (!old?.data) return old
        
        const jobs = [...old.data]
        const jobIndex = jobs.findIndex(j => j.id === id)
        
        if (jobIndex === -1) return old
        
        const [movedJob] = jobs.splice(jobIndex, 1)
        const newIndex = jobs.findIndex(j => j.order === toOrder)
        jobs.splice(newIndex >= 0 ? newIndex : jobs.length, 0, movedJob)
        
        return { ...old, data: jobs }
      })
      
      return { previousJobs }
    },
    onError: (error: Error, variables, context) => {
      if (context?.previousJobs) {
        queryClient.setQueryData(['jobs'], context.previousJobs)
      }
      toast.error('Failed to reorder job. Changes reverted.')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
    }
  })
}

export function useCandidates(params?: {
  search?: string
  stage?: string
  page?: number
  pageSize?: number
}) {
  return useQuery({
    queryKey: ['candidates', params],
    queryFn: () => api.fetchCandidates(params)
  })
}

export function useCreateCandidate() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: api.createCandidate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidates'] })
      toast.success('Candidate added successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    }
  })
}

export function useUpdateCandidate() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, ...candidate }: Partial<Candidate> & { id: string }) =>
      api.updateCandidate(id, candidate),
    onMutate: async ({ id, stage }) => {
      if (!stage) return
      
      await queryClient.cancelQueries({ queryKey: ['candidates'] })
      
      const previousCandidates = queryClient.getQueryData(['candidates'])
      
      queryClient.setQueryData(['candidates'], (old: any) => {
        if (!old?.data) return old
        
        return {
          ...old,
          data: old.data.map((c: Candidate) =>
            c.id === id ? { ...c, stage } : c
          )
        }
      })
      
      return { previousCandidates }
    },
    onError: (error: Error, variables, context) => {
      if (context?.previousCandidates) {
        queryClient.setQueryData(['candidates'], context.previousCandidates)
      }
      toast.error('Failed to update candidate. Changes reverted.')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidates'] })
      queryClient.invalidateQueries({ queryKey: ['candidate-timeline'] })
    }
  })
}

export function useCandidateTimeline(id: string) {
  return useQuery({
    queryKey: ['candidate-timeline', id],
    queryFn: () => api.fetchCandidateTimeline(id),
    enabled: !!id
  })
}

export function useAssessment(jobId: string) {
  return useQuery({
    queryKey: ['assessment', jobId],
    queryFn: () => api.fetchAssessment(jobId),
    enabled: !!jobId
  })
}

export function useSaveAssessment() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ jobId, assessment }: { jobId: string; assessment: any }) =>
      api.saveAssessment(jobId, assessment),
    onSuccess: (_, { jobId }) => {
      queryClient.invalidateQueries({ queryKey: ['assessment', jobId] })
      toast.success('Assessment saved successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    }
  })
}

export function useSubmitAssessment() {
  return useMutation({
    mutationFn: ({ jobId, candidateId, answers }: {
      jobId: string
      candidateId: string
      answers: Record<string, any>
    }) => api.submitAssessment(jobId, candidateId, answers),
    onSuccess: () => {
      toast.success('Assessment submitted successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    }
  })
}
