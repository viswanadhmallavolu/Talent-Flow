export type JobStatus = 'active' | 'archived'

export interface Job {
  id: string
  title: string
  slug: string
  status: JobStatus
  tags: string[]
  order: number
  createdAt: string
  updatedAt: string
}

export type CandidateStage = 'applied' | 'screen' | 'tech' | 'offer' | 'hired' | 'rejected'

export interface Candidate {
  id: string
  name: string
  email: string
  jobId: string
  stage: CandidateStage
  avatar?: string
  createdAt: string
  updatedAt: string
}

export interface CandidateNote {
  id: string
  candidateId: string
  content: string
  mentions: string[]
  createdAt: string
  createdBy: string
}

export interface StageTransition {
  id: string
  candidateId: string
  fromStage: CandidateStage | null
  toStage: CandidateStage
  timestamp: string
  note?: string
}

export type QuestionType = 'single-choice' | 'multi-choice' | 'short-text' | 'long-text' | 'numeric' | 'file-upload'

export interface ValidationRule {
  required?: boolean
  min?: number
  max?: number
  maxLength?: number
}

export interface ConditionalRule {
  questionId: string
  operator: 'equals' | 'not-equals' | 'contains'
  value: string | string[]
}

export interface Question {
  id: string
  type: QuestionType
  title: string
  description?: string
  options?: string[]
  validation?: ValidationRule
  conditional?: ConditionalRule
}

export interface AssessmentSection {
  id: string
  title: string
  description?: string
  questions: Question[]
}

export interface Assessment {
  id: string
  jobId: string
  title: string
  description?: string
  sections: AssessmentSection[]
  createdAt: string
  updatedAt: string
}

export interface AssessmentResponse {
  id: string
  assessmentId: string
  candidateId: string
  answers: Record<string, any>
  submittedAt: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
