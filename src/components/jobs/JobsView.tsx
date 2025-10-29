import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Plus, MagnifyingGlass, Funnel, DotsSixVertical, Archive, ArchiveBox } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { useJobs, useJob, useUpdateJob, useReorderJob } from '@/hooks/use-api'
import { JobDialog } from './JobDialog'
import type { Job } from '@/types'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@/lib/utils'

function SortableJobCard({ job, onClick }: { job: Job; onClick: () => void }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: job.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  }

  const updateJob = useUpdateJob()

  const handleToggleArchive = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await updateJob.mutateAsync({
      id: job.id,
      status: job.status === 'active' ? 'archived' : 'active'
    })
  }

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn(
        "cursor-pointer transition-all hover:shadow-lg relative group",
        isDragging && "shadow-2xl"
      )}
      onClick={onClick}
    >
      <div
        className="absolute left-2 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity z-10"
        {...attributes}
        {...listeners}
      >
        <DotsSixVertical className="text-muted-foreground" size={20} />
      </div>
      
      <CardHeader className="pl-10">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg">{job.title}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={job.status === 'active' ? 'default' : 'secondary'}>
              {job.status}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={handleToggleArchive}
              title={job.status === 'active' ? 'Archive' : 'Unarchive'}
            >
              {job.status === 'active' ? (
                <Archive className="text-muted-foreground" size={16} />
              ) : (
                <ArchiveBox className="text-muted-foreground" size={16} />
              )}
            </Button>
          </div>
        </div>
        <CardDescription>/{job.slug}</CardDescription>
      </CardHeader>
      <CardContent className="pl-10">
        <div className="flex flex-wrap gap-2">
          {job.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export function JobsView() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  
  const { data, isLoading } = useJobs({
    search,
    status: status === 'all' ? undefined : status,
    page,
    pageSize: 12
  })

  const { data: deepLinkedJob, isLoading: isLoadingDeepLinked } = useJob(jobId || '')

  const reorderJob = useReorderJob()

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  )

  useEffect(() => {
    if (jobId && deepLinkedJob) {
      setSelectedJob(deepLinkedJob)
      navigate('/jobs', { replace: true })
    }
  }, [jobId, deepLinkedJob, navigate])

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over || active.id === over.id || !data?.data) {
      return
    }

    const jobs = data.data
    const oldIndex = jobs.findIndex(job => job.id === active.id)
    const newIndex = jobs.findIndex(job => job.id === over.id)

    if (oldIndex !== -1 && newIndex !== -1) {
      const fromOrder = jobs[oldIndex].order
      const toOrder = jobs[newIndex].order

      await reorderJob.mutateAsync({
        id: active.id as string,
        fromOrder,
        toOrder
      })
    }
  }
  
  const activeJob = data?.data.find(job => job.id === activeId)
  
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Jobs</h1>
          <p className="text-muted-foreground mt-1">
            Manage job postings and positions
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="mr-2" />
          Create Job
        </Button>
      </div>
      
      <div className="flex gap-4">
        <div className="relative flex-1">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search jobs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-48">
            <Funnel className="mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3 mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : data?.data.length === 0 ? (
        <Card className="p-12">
          <div className="flex flex-col items-center justify-center text-center gap-4">
            <div className="rounded-full bg-muted p-6">
              <Plus className="text-muted-foreground" size={32} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">No jobs found</h3>
              <p className="text-muted-foreground mt-1">
                Get started by creating your first job posting
              </p>
            </div>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="mr-2" />
              Create Job
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={data?.data.map(job => job.id) || []}
              strategy={verticalListSortingStrategy}
            >
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data?.data.map((job) => (
                  <SortableJobCard
                    key={job.id}
                    job={job}
                    onClick={() => setSelectedJob(job)}
                  />
                ))}
              </div>
            </SortableContext>

            <DragOverlay>
              {activeJob ? (
                <Card className="cursor-grabbing shadow-2xl">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg">{activeJob.title}</CardTitle>
                      <Badge variant={activeJob.status === 'active' ? 'default' : 'secondary'}>
                        {activeJob.status}
                      </Badge>
                    </div>
                    <CardDescription>/{activeJob.slug}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {activeJob.tags.map((tag) => (
                        <Badge key={tag} variant="outline">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : null}
            </DragOverlay>
          </DndContext>
          
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {data.totalPages}
              </span>
              <Button
                variant="outline"
                disabled={page === data.totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
      
      {isCreateDialogOpen && (
        <JobDialog
          open={isCreateDialogOpen}
          onClose={() => setIsCreateDialogOpen(false)}
        />
      )}
      
      {selectedJob && (
        <JobDialog
          open={!!selectedJob}
          onClose={() => setSelectedJob(null)}
          job={selectedJob}
        />
      )}
    </div>
  )
}
