import { useState, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useVirtualizer } from '@tanstack/react-virtual'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useCandidates } from '@/hooks/use-api'
import type { CandidateStage } from '@/types'

const stageColors: Record<CandidateStage, string> = {
  applied: 'bg-blue-500',
  screen: 'bg-purple-500',
  tech: 'bg-orange-500',
  offer: 'bg-green-500',
  hired: 'bg-emerald-600',
  rejected: 'bg-red-500'
}

const stageLabels: Record<CandidateStage, string> = {
  applied: 'Applied',
  screen: 'Screening',
  tech: 'Technical',
  offer: 'Offer',
  hired: 'Hired',
  rejected: 'Rejected'
}

export function CandidatesList() {
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState<string>('all')
  const parentRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  
  const { data, isLoading } = useCandidates({
    search,
    stage: stage === 'all' ? undefined : stage,
    pageSize: 1000
  })
  
  const candidates = data?.data || []
  
  const virtualizer = useVirtualizer({
    count: candidates.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    overscan: 10
  })
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }
  
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-4">
        <div className="relative flex-1">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={stage} onValueChange={setStage}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stages</SelectItem>
            <SelectItem value="applied">Applied</SelectItem>
            <SelectItem value="screen">Screening</SelectItem>
            <SelectItem value="tech">Technical</SelectItem>
            <SelectItem value="offer">Offer</SelectItem>
            <SelectItem value="hired">Hired</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-64 mt-2" />
                </div>
                <Skeleton className="h-6 w-20" />
              </div>
            </Card>
          ))}
        </div>
      ) : candidates.length === 0 ? (
        <Card className="p-12">
          <div className="flex flex-col items-center justify-center text-center">
            <p className="text-muted-foreground">No candidates found</p>
          </div>
        </Card>
      ) : (
        <div
          ref={parentRef}
          className="h-[calc(100vh-320px)] overflow-auto"
        >
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative'
            }}
          >
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const candidate = candidates[virtualItem.index]
              
              return (
                <div
                  key={virtualItem.key}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`
                  }}
                >
                  <Card className="p-4 mr-2 mb-2 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/candidates/${candidate.id}`)}>
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarFallback className={`text-white ${stageColors[candidate.stage]}`}>
                          {getInitials(candidate.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{candidate.name}</p>
                        <p className="text-sm text-muted-foreground truncate">
                          {candidate.email}
                        </p>
                      </div>
                      <Badge className={`${stageColors[candidate.stage]} text-white border-0`}>
                        {stageLabels[candidate.stage]}
                      </Badge>
                    </div>
                  </Card>
                </div>
              )
            })}
          </div>
        </div>
      )}
      
      {!isLoading && candidates.length > 0 && (
        <p className="text-sm text-muted-foreground text-center">
          Showing {candidates.length} candidate{candidates.length !== 1 ? 's' : ''}
        </p>
      )}
    </div>
  )
}
