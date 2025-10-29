import { db } from './db'
import type { Job, Candidate, Assessment, StageTransition, CandidateStage, QuestionType } from '@/types'

const jobTitles = [
  'Senior Frontend Engineer',
  'Backend Developer',
  'Full Stack Engineer',
  'DevOps Engineer',
  'Product Manager',
  'UX Designer',
  'Data Scientist',
  'QA Engineer',
  'Mobile Developer',
  'Technical Writer',
  'Engineering Manager',
  'Solutions Architect',
  'Cloud Engineer',
  'Security Engineer',
  'ML Engineer',
  'Site Reliability Engineer',
  'UI/UX Designer',
  'Product Designer',
  'Growth Manager',
  'Sales Engineer',
  'Customer Success Manager',
  'Marketing Manager',
  'Content Strategist',
  'HR Manager',
  'Recruiter'
]

const tags = [
  'Remote', 'Hybrid', 'On-site', 'Full-time', 'Contract', 
  'Senior', 'Mid-level', 'Junior', 'Lead', 'Principal',
  'Engineering', 'Design', 'Product', 'Data', 'Operations'
]

const firstNames = [
  'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason',
  'Isabella', 'William', 'Mia', 'James', 'Charlotte', 'Benjamin', 'Amelia',
  'Lucas', 'Harper', 'Henry', 'Evelyn', 'Alexander', 'Abigail', 'Michael',
  'Emily', 'Daniel', 'Elizabeth', 'Matthew', 'Sofia', 'David', 'Avery',
  'Joseph', 'Ella', 'Samuel', 'Scarlett', 'Jackson', 'Grace', 'Sebastian',
  'Chloe', 'Jack', 'Victoria', 'Aiden', 'Riley', 'Owen', 'Aria', 'Luke',
  'Lily', 'Dylan', 'Aubrey', 'Carter', 'Zoey', 'Jayden'
]

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
  'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez',
  'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark',
  'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King',
  'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores', 'Green',
  'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell',
  'Carter', 'Roberts'
]

const stages: CandidateStage[] = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected']

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function randomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

function randomItems<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

async function seedJobs(): Promise<Job[]> {
  const jobs: Job[] = []
  const now = new Date().toISOString()
  
  for (let i = 0; i < 25; i++) {
    const title = jobTitles[i]
    const isArchived = Math.random() < 0.3
    
    jobs.push({
      id: `job-${i + 1}`,
      title,
      slug: generateSlug(title),
      status: isArchived ? 'archived' : 'active',
      tags: randomItems(tags, Math.floor(Math.random() * 4) + 2),
      order: i,
      createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now
    })
  }
  
  await db.jobs.bulkAdd(jobs)
  return jobs
}

async function seedCandidates(jobs: Job[]): Promise<Candidate[]> {
  const candidates: Candidate[] = []
  
  for (let i = 0; i < 1000; i++) {
    const firstName = randomItem(firstNames)
    const lastName = randomItem(lastNames)
    const name = `${firstName} ${lastName}`
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i > 50 ? i : ''}@example.com`
    const stage = randomItem(stages)
    const job = randomItem(jobs)
    const createdAt = new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString()
    
    candidates.push({
      id: `candidate-${i + 1}`,
      name,
      email,
      jobId: job.id,
      stage,
      createdAt,
      updatedAt: createdAt
    })
  }
  
  await db.candidates.bulkAdd(candidates)
  return candidates
}

async function seedStageTransitions(candidates: Candidate[]): Promise<void> {
  const transitions: StageTransition[] = []
  
  for (const candidate of candidates) {
    const createdAt = new Date(candidate.createdAt).getTime()
    
    transitions.push({
      id: `transition-${candidate.id}-0`,
      candidateId: candidate.id,
      fromStage: null,
      toStage: 'applied',
      timestamp: candidate.createdAt
    })
    
    const currentStageIndex = stages.indexOf(candidate.stage)
    let timestamp = createdAt
    
    for (let i = 1; i <= currentStageIndex; i++) {
      timestamp += Math.random() * 7 * 24 * 60 * 60 * 1000
      
      transitions.push({
        id: `transition-${candidate.id}-${i}`,
        candidateId: candidate.id,
        fromStage: stages[i - 1],
        toStage: stages[i],
        timestamp: new Date(timestamp).toISOString()
      })
    }
  }
  
  await db.stageTransitions.bulkAdd(transitions)
}

async function seedAssessments(jobs: Job[]): Promise<void> {
  const assessments: Assessment[] = []
  
  const questionTypes: QuestionType[] = ['single-choice', 'multi-choice', 'short-text', 'long-text', 'numeric', 'file-upload']
  
  for (let i = 0; i < 3; i++) {
    const job = jobs[i]
    const now = new Date().toISOString()
    
    const sections = [
      {
        id: `section-${i}-1`,
        title: 'Technical Skills',
        description: 'Evaluate your technical knowledge and experience',
        questions: [
          {
            id: `q-${i}-1`,
            type: 'single-choice' as QuestionType,
            title: 'How many years of professional experience do you have?',
            options: ['0-2 years', '3-5 years', '6-10 years', '10+ years'],
            validation: { required: true }
          },
          {
            id: `q-${i}-2`,
            type: 'multi-choice' as QuestionType,
            title: 'Which programming languages are you proficient in?',
            options: ['JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C++'],
            validation: { required: true }
          },
          {
            id: `q-${i}-3`,
            type: 'short-text' as QuestionType,
            title: 'What is your GitHub username?',
            validation: { maxLength: 50 }
          },
          {
            id: `q-${i}-4`,
            type: 'numeric' as QuestionType,
            title: 'Rate your expertise with React (1-10)',
            validation: { required: true, min: 1, max: 10 }
          }
        ]
      },
      {
        id: `section-${i}-2`,
        title: 'Work Experience',
        questions: [
          {
            id: `q-${i}-5`,
            type: 'long-text' as QuestionType,
            title: 'Describe your most significant technical achievement',
            description: 'Please provide specific details about the project, your role, and the impact',
            validation: { required: true, maxLength: 1000 }
          },
          {
            id: `q-${i}-6`,
            type: 'single-choice' as QuestionType,
            title: 'Have you led a team before?',
            options: ['Yes', 'No'],
            validation: { required: true }
          },
          {
            id: `q-${i}-7`,
            type: 'long-text' as QuestionType,
            title: 'If yes, describe your leadership experience',
            conditional: {
              questionId: `q-${i}-6`,
              operator: 'equals' as const,
              value: 'Yes'
            },
            validation: { maxLength: 500 }
          }
        ]
      },
      {
        id: `section-${i}-3`,
        title: 'Additional Information',
        questions: [
          {
            id: `q-${i}-8`,
            type: 'file-upload' as QuestionType,
            title: 'Upload your resume (PDF)',
            validation: { required: true }
          },
          {
            id: `q-${i}-9`,
            type: 'short-text' as QuestionType,
            title: 'LinkedIn Profile URL',
            validation: { maxLength: 200 }
          },
          {
            id: `q-${i}-10`,
            type: 'multi-choice' as QuestionType,
            title: 'What work arrangements are you open to?',
            options: ['Remote', 'Hybrid', 'On-site'],
            validation: { required: true }
          },
          {
            id: `q-${i}-11`,
            type: 'numeric' as QuestionType,
            title: 'Expected salary (in thousands)',
            validation: { min: 0, max: 500 }
          },
          {
            id: `q-${i}-12`,
            type: 'long-text' as QuestionType,
            title: 'Why are you interested in this position?',
            validation: { required: true, maxLength: 500 }
          }
        ]
      }
    ]
    
    assessments.push({
      id: `assessment-${job.id}`,
      jobId: job.id,
      title: `${job.title} Assessment`,
      description: 'Please complete this assessment to help us evaluate your fit for the role',
      sections,
      createdAt: now,
      updatedAt: now
    })
  }
  
  await db.assessments.bulkAdd(assessments)
}

export async function seedDatabase(): Promise<void> {
  const jobCount = await db.jobs.count()
  
  if (jobCount > 0) {
    console.log('Database already seeded')
    return
  }
  
  console.log('Seeding database...')
  
  const jobs = await seedJobs()
  console.log(`✓ Seeded ${jobs.length} jobs`)
  
  const candidates = await seedCandidates(jobs)
  console.log(`✓ Seeded ${candidates.length} candidates`)
  
  await seedStageTransitions(candidates)
  console.log(`✓ Seeded stage transitions`)
  
  await seedAssessments(jobs)
  console.log(`✓ Seeded assessments`)
  
  console.log('Database seeded successfully!')
}
