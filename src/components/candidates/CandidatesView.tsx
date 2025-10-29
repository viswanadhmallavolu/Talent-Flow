import { useState } from 'react'
import { Plus, List, Kanban } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CandidatesList } from './CandidatesList'
import { CandidatesKanban } from './CandidatesKanban'

export function CandidatesView() {
  const [view, setView] = useState<'list' | 'kanban'>('list')
  
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Candidates</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage candidates through the hiring pipeline
          </p>
        </div>
        <Tabs value={view} onValueChange={(v) => setView(v as 'list' | 'kanban')}>
          <TabsList>
            <TabsTrigger value="list" className="gap-2">
              <List />
              List
            </TabsTrigger>
            <TabsTrigger value="kanban" className="gap-2">
              <Kanban />
              Board
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      
      {view === 'list' ? <CandidatesList /> : <CandidatesKanban />}
    </div>
  )
}
