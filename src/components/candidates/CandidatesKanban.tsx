import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useCandidates, useUpdateCandidate } from '@/hooks/use-api'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { Candidate, CandidateStage } from '@/types'

const stages: CandidateStage[] = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected']

const stageLabels: Record<CandidateStage, string> = {
  applied: 'Applied',
  screen: 'Screening',
  tech: 'Technical',
  offer: 'Offer',
  hired: 'Hired',
  rejected: 'Rejected'
}

const stageColors: Record<CandidateStage, string> = {
  applied: 'bg-blue-500',
  screen: 'bg-purple-500',
  tech: 'bg-orange-500',
  offer: 'bg-green-500',
  hired: 'bg-emerald-600',
  rejected: 'bg-red-500'
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

interface CandidateCardProps {
  candidate: Candidate
  onClick?: () => void
}

function CandidateCard({ candidate, onClick }: CandidateCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: candidate.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="touch-none"
    >
      <Card 
        className="p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
        onClick={(e) => {
          if (onClick && !isDragging) {
            e.stopPropagation()
            onClick()
          }
        }}
        {...attributes}
        {...listeners}
      >
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className={`text-white text-sm ${stageColors[candidate.stage]}`}>
              {getInitials(candidate.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{candidate.name}</p>
            <p className="text-xs text-muted-foreground truncate">
              {candidate.email}
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}

export function CandidatesKanban() {
  const [activeId, setActiveId] = useState<string | null>(null)
  const navigate = useNavigate()
  const { data, isLoading } = useCandidates({ pageSize: 1000 })
  const updateCandidate = useUpdateCandidate()
  
  const candidatesByStage = useMemo(() => {
    const byStage: Record<CandidateStage, Candidate[]> = {
      applied: [],
      screen: [],
      tech: [],
      offer: [],
      hired: [],
      rejected: []
    }
    
    data?.data.forEach(candidate => {
      byStage[candidate.stage].push(candidate)
    })
    
    return byStage
  }, [data])
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8
      }
    })
  )
  
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    
    if (!over) {
      setActiveId(null)
      return
    }
    
    const activeId = active.id as string
    const overId = over.id as string
    
    const activeCandidate = data?.data.find(c => c.id === activeId)
    if (!activeCandidate) {
      setActiveId(null)
      return
    }
    
    const targetStage = stages.find(stage => overId === stage)
    
    if (targetStage && targetStage !== activeCandidate.stage) {
      updateCandidate.mutate({
        id: activeId,
        stage: targetStage
      })
    }
    
    setActiveId(null)
  }
  
  const activeCandidate = useMemo(
    () => data?.data.find(c => c.id === activeId),
    [activeId, data]
  )
  
  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-x-auto">
        {stages.map(stage => (
          <Card key={stage} className="flex-shrink-0 w-80">
            <CardHeader>
              <CardTitle className="text-base">{stageLabels[stage]}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>
    )
  }
  
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map(stage => {
          const candidates = candidatesByStage[stage]
          
          return (
            <Card key={stage} className="flex-shrink-0 w-80">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold">
                    {stageLabels[stage]}
                  </CardTitle>
                  <Badge variant="secondary" className="font-normal">
                    {candidates.length}
                  </Badge>
                </div>
              </CardHeader>
              
              <SortableContext
                id={stage}
                items={candidates.map(c => c.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="px-6">
                  <ScrollArea className="h-[calc(100vh-280px)] pr-2">
                    <div className="flex flex-col gap-2 pb-4">
                      {candidates.map(candidate => (
                        <CandidateCard 
                          key={candidate.id} 
                          candidate={candidate}
                          onClick={() => navigate(`/candidates/${candidate.id}`)}
                        />
                      ))}
                      <div
                        id={stage}
                        className="min-h-[60px] rounded-lg border-2 border-dashed border-muted flex items-center justify-center text-muted-foreground text-sm"
                      >
                        {candidates.length === 0 ? 'Drop here' : ''}
                      </div>
                    </div>
                  </ScrollArea>
                </div>
              </SortableContext>
            </Card>
          )
        })}
      </div>
      
      <DragOverlay>
        {activeCandidate ? (
          <Card className="p-3 w-80 shadow-xl">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className={`text-white text-sm ${stageColors[activeCandidate.stage]}`}>
                  {getInitials(activeCandidate.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{activeCandidate.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {activeCandidate.email}
                </p>
              </div>
            </div>
          </Card>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
