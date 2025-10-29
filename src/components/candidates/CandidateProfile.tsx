import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Clock, PaperPlaneRight, At } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { db } from '@/lib/db'
import { useCandidateTimeline } from '@/hooks/use-api'
import { CandidateNotes } from './CandidateNotes'
import type { Candidate } from '@/types'

const stageColors: Record<string, string> = {
  applied: 'bg-blue-500',
  screen: 'bg-purple-500',
  tech: 'bg-orange-500',
  offer: 'bg-green-500',
  hired: 'bg-emerald-600',
  rejected: 'bg-red-500'
}

const stageLabels: Record<string, string> = {
  applied: 'Applied',
  screen: 'Screening',
  tech: 'Technical',
  offer: 'Offer',
  hired: 'Hired',
  rejected: 'Rejected'
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function formatDate(dateString: string) {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date)
}

export function CandidateProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  
  const { data: candidate, isLoading } = useQuery({
    queryKey: ['candidate', id],
    queryFn: async () => {
      const result = await db.candidates.get(id!)
      if (!result) throw new Error('Candidate not found')
      return result
    },
    enabled: !!id
  })
  
  const { data: job } = useQuery({
    queryKey: ['job', candidate?.jobId],
    queryFn: async () => {
      if (!candidate?.jobId) return null
      return await db.jobs.get(candidate.jobId)
    },
    enabled: !!candidate?.jobId
  })
  
  const { data: timeline, isLoading: timelineLoading } = useCandidateTimeline(id!)
  
  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Button variant="ghost" className="w-fit gap-2">
          <ArrowLeft />
          Back to Candidates
        </Button>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <Skeleton className="h-8 w-64" />
            </CardHeader>
          </Card>
        </div>
      </div>
    )
  }
  
  if (!candidate) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-muted-foreground">Candidate not found</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/candidates')}>
          Back to Candidates
        </Button>
      </div>
    )
  }
  
  return (
    <div className="flex flex-col gap-6">
      <Button variant="ghost" className="w-fit gap-2" onClick={() => navigate('/candidates')}>
        <ArrowLeft />
        Back to Candidates
      </Button>
      
      <div className="flex items-start gap-6">
        <Avatar className="h-20 w-20">
          <AvatarFallback className={`text-white text-2xl ${stageColors[candidate.stage]}`}>
            {getInitials(candidate.name)}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <h1 className="text-3xl font-semibold tracking-tight">{candidate.name}</h1>
          <p className="text-muted-foreground mt-1">{candidate.email}</p>
          <div className="flex items-center gap-3 mt-3">
            <Badge className={`${stageColors[candidate.stage]} text-white border-0`}>
              {stageLabels[candidate.stage]}
            </Badge>
            {job && (
              <p className="text-sm text-muted-foreground">
                Applied for: <span className="font-medium text-foreground">{job.title}</span>
              </p>
            )}
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock />
              Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            {timelineLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-5 w-32 mb-2" />
                      <Skeleton className="h-4 w-48" />
                    </div>
                  </div>
                ))}
              </div>
            ) : timeline && timeline.length > 0 ? (
              <div className="relative">
                <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-border" />
                
                <div className="space-y-6">
                  {timeline.map((transition, index) => (
                    <div key={transition.id} className="relative flex gap-4">
                      <div className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full ${
                        index === 0 ? stageColors[transition.toStage] : 'bg-muted'
                      } text-white`}>
                        {index === 0 ? '✓' : ''}
                      </div>
                      
                      <div className="flex-1 pt-1">
                        <div className="flex items-center gap-2">
                          <Badge variant={index === 0 ? 'default' : 'secondary'}>
                            {stageLabels[transition.toStage]}
                          </Badge>
                          {transition.fromStage && (
                            <span className="text-sm text-muted-foreground">
                              from {stageLabels[transition.fromStage]}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {formatDate(transition.timestamp)}
                        </p>
                        {transition.note && (
                          <p className="text-sm mt-2 p-3 bg-muted rounded-md">
                            {transition.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">No timeline data available</p>
            )}
          </CardContent>
        </Card>
        
        <div className="space-y-6">
          <CandidateNotes candidateId={id!} />
        </div>
      </div>
    </div>
  )
}
