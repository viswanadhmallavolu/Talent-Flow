import { useState } from 'react'
import { useJobs } from '@/hooks/use-api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ClipboardText, Pencil, Eye } from '@phosphor-icons/react'
import { Skeleton } from '@/components/ui/skeleton'
import { AssessmentDetail } from './AssessmentDetail'
import { AssessmentBuilder } from './AssessmentBuilder'

type ViewMode = 'builder' | 'runtime'

export function AssessmentsView() {
  const { data: jobsData, isLoading } = useJobs({ status: 'active', pageSize: 50 })
  const [selectedJob, setSelectedJob] = useState<{ id: string; title: string; mode: ViewMode } | null>(null)
  
  if (selectedJob) {
    if (selectedJob.mode === 'builder') {
      return (
        <AssessmentBuilder
          jobId={selectedJob.id}
          jobTitle={selectedJob.title}
          onBack={() => setSelectedJob(null)}
        />
      )
    }
    
    return (
      <AssessmentDetail
        jobId={selectedJob.id}
        jobTitle={selectedJob.title}
        onBack={() => setSelectedJob(null)}
      />
    )
  }
  
  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Assessments</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage job-specific assessments
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    )
  }
  
  const jobs = jobsData?.data || []
  
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Assessments</h1>
        <p className="text-muted-foreground mt-1">
          Create and manage job-specific assessments
        </p>
      </div>
      
      {jobs.length === 0 ? (
        <Card className="p-12">
          <div className="flex flex-col items-center justify-center text-center gap-4">
            <div className="rounded-full bg-muted p-6">
              <ClipboardText className="text-muted-foreground" size={32} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">No active jobs</h3>
              <p className="text-muted-foreground mt-1">
                Create active jobs first to build assessments for them
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <Card key={job.id} className="transition-all hover:shadow-lg">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{job.title}</CardTitle>
                  <Badge variant="outline">
                    <ClipboardText className="mr-1" size={14} />
                    Assessment
                  </Badge>
                </div>
                <CardDescription>
                  Build or preview assessment for this position
                </CardDescription>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Button
                  className="flex-1"
                  variant="default"
                  onClick={() => setSelectedJob({ id: job.id, title: job.title, mode: 'builder' })}
                >
                  <Pencil className="mr-2" />
                  Builder
                </Button>
                <Button
                  className="flex-1"
                  variant="outline"
                  onClick={() => setSelectedJob({ id: job.id, title: job.title, mode: 'runtime' })}
                >
                  <Eye className="mr-2" />
                  Preview
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
