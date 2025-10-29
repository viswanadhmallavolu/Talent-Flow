import { useState, useRef, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { At, PaperPlaneRight } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { db } from '@/lib/db'
import { toast } from 'sonner'
import type { CandidateNote } from '@/types'

const teamMembers = [
  'Sarah Johnson',
  'Michael Chen',
  'Emily Rodriguez',
  'David Kim',
  'Jessica Williams',
  'Robert Taylor',
  'Amanda Martinez',
  'James Anderson',
  'Lisa Thompson',
  'Christopher Lee'
]

interface CandidateNotesProps {
  candidateId: string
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
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(hours / 24)
  
  if (hours < 1) return 'just now'
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric'
  }).format(date)
}

export function CandidateNotes({ candidateId }: CandidateNotesProps) {
  const [content, setContent] = useState('')
  const [showMentions, setShowMentions] = useState(false)
  const [mentionSearch, setMentionSearch] = useState('')
  const [mentionPosition, setMentionPosition] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const queryClient = useQueryClient()
  
  const { data: notes, isLoading } = useQuery({
    queryKey: ['candidate-notes', candidateId],
    queryFn: async () => {
      const results = await db.candidateNotes
        .where('candidateId')
        .equals(candidateId)
        .reverse()
        .sortBy('createdAt')
      return results
    }
  })
  
  const addNoteMutation = useMutation({
    mutationFn: async (noteContent: string) => {
      const mentions = Array.from(noteContent.matchAll(/@(\w+\s*\w*)/g)).map(m => m[1].trim())
      
      const note: CandidateNote = {
        id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        candidateId,
        content: noteContent,
        mentions,
        createdAt: new Date().toISOString(),
        createdBy: 'Current User'
      }
      
      await db.candidateNotes.add(note)
      return note
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidate-notes', candidateId] })
      setContent('')
      toast.success('Note added successfully')
    },
    onError: () => {
      toast.error('Failed to add note')
    }
  })
  
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setContent(value)
    
    const cursorPosition = e.target.selectionStart
    const textBeforeCursor = value.slice(0, cursorPosition)
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@')
    
    if (lastAtSymbol !== -1 && lastAtSymbol === cursorPosition - 1) {
      setShowMentions(true)
      setMentionSearch('')
      setMentionPosition(cursorPosition)
    } else if (lastAtSymbol !== -1 && textBeforeCursor.slice(lastAtSymbol + 1).indexOf(' ') === -1) {
      const search = textBeforeCursor.slice(lastAtSymbol + 1)
      setShowMentions(true)
      setMentionSearch(search)
      setMentionPosition(lastAtSymbol)
    } else {
      setShowMentions(false)
    }
  }
  
  const insertMention = (name: string) => {
    const beforeMention = content.slice(0, mentionPosition)
    const afterMention = content.slice(textareaRef.current?.selectionStart || content.length)
    const newContent = `${beforeMention}@${name} ${afterMention}`
    
    setContent(newContent)
    setShowMentions(false)
    setMentionSearch('')
    
    setTimeout(() => {
      textareaRef.current?.focus()
      const newCursorPos = mentionPosition + name.length + 2
      textareaRef.current?.setSelectionRange(newCursorPos, newCursorPos)
    }, 0)
  }
  
  const handleSubmit = () => {
    if (!content.trim()) return
    addNoteMutation.mutate(content)
  }
  
  const filteredMembers = mentionSearch
    ? teamMembers.filter(m => m.toLowerCase().includes(mentionSearch.toLowerCase()))
    : teamMembers
  
  const renderNoteContent = (noteContent: string) => {
    const parts = noteContent.split(/(@\w+\s*\w*)/)
    
    return parts.map((part, index) => {
      if (part.startsWith('@')) {
        return (
          <span key={index} className="text-accent font-medium">
            {part}
          </span>
        )
      }
      return <span key={index}>{part}</span>
    })
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <At />
          Notes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="relative">
            <Textarea
              ref={textareaRef}
              placeholder="Add a note... Use @ to mention team members"
              value={content}
              onChange={handleTextChange}
              className="min-h-[100px] resize-none"
              id="candidate-note-input"
            />
            
            {showMentions && filteredMembers.length > 0 && (
              <Card className="absolute bottom-full mb-2 w-full max-h-48 overflow-y-auto z-10 shadow-lg">
                <div className="p-2">
                  {filteredMembers.map((member) => (
                    <button
                      key={member}
                      onClick={() => insertMention(member)}
                      className="w-full text-left px-3 py-2 rounded hover:bg-accent/10 transition-colors flex items-center gap-2"
                    >
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs bg-primary text-white">
                          {getInitials(member)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{member}</span>
                    </button>
                  ))}
                </div>
              </Card>
            )}
          </div>
          
          <Button
            onClick={handleSubmit}
            disabled={!content.trim() || addNoteMutation.isPending}
            className="w-full gap-2"
          >
            <PaperPlaneRight />
            Add Note
          </Button>
        </div>
        
        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : notes && notes.length > 0 ? (
            notes.map((note) => (
              <div key={note.id} className="flex gap-3 p-3 bg-muted/50 rounded-lg">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs bg-secondary text-white">
                    {getInitials(note.createdBy)}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium">{note.createdBy}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(note.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap break-words">
                    {renderNoteContent(note.content)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              No notes yet. Add the first note above.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
