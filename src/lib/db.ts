import Dexie, { Table } from 'dexie'
import type { Job, Candidate, CandidateNote, StageTransition, Assessment, AssessmentResponse } from '@/types'

export class TalentFlowDB extends Dexie {
  jobs!: Table<Job>
  candidates!: Table<Candidate>
  candidateNotes!: Table<CandidateNote>
  stageTransitions!: Table<StageTransition>
  assessments!: Table<Assessment>
  assessmentResponses!: Table<AssessmentResponse>

  constructor() {
    super('TalentFlowDB')
    
    this.version(1).stores({
      jobs: 'id, title, slug, status, order, createdAt',
      candidates: 'id, name, email, jobId, stage, createdAt',
      candidateNotes: 'id, candidateId, createdAt',
      stageTransitions: 'id, candidateId, timestamp',
      assessments: 'id, jobId, createdAt',
      assessmentResponses: 'id, assessmentId, candidateId, submittedAt'
    })
  }
}

export const db = new TalentFlowDB()
