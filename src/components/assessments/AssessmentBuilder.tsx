import { useState, useEffect } from 'react'
import { useAssessment, useSaveAssessment } from '@/hooks/use-api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Plus, Trash, ArrowLeft, Eye, Pencil, DotsSixVertical } from '@phosphor-icons/react'
import { Skeleton } from '@/components/ui/skeleton'
import { AssessmentPreview } from './AssessmentPreview'
import type { Assessment, AssessmentSection, Question, QuestionType, ValidationRule, ConditionalRule } from '@/types'
import { v4 as uuidv4 } from 'uuid'

interface AssessmentBuilderProps {
  jobId: string
  jobTitle: string
  onBack: () => void
}

export function AssessmentBuilder({ jobId, jobTitle, onBack }: AssessmentBuilderProps) {
  const { data: existingAssessment, isLoading } = useAssessment(jobId)
  const saveAssessmentMutation = useSaveAssessment()
  const [showPreview, setShowPreview] = useState(false)
  const [assessment, setAssessment] = useState<Partial<Assessment>>({
    title: `${jobTitle} Assessment`,
    description: 'Please complete this assessment to help us evaluate your fit for the role',
    sections: []
  })

  useEffect(() => {
    if (existingAssessment) {
      setAssessment(existingAssessment)
    }
  }, [existingAssessment])

  const handleSave = () => {
    saveAssessmentMutation.mutate({
      jobId,
      assessment: {
        ...assessment,
        jobId,
        id: existingAssessment?.id || `assessment-${jobId}`,
        createdAt: existingAssessment?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    })
  }

  const addSection = () => {
    const newSection: AssessmentSection = {
      id: uuidv4(),
      title: 'New Section',
      description: '',
      questions: []
    }
    setAssessment(prev => ({
      ...prev,
      sections: [...(prev.sections || []), newSection]
    }))
  }

  const updateSection = (sectionId: string, updates: Partial<AssessmentSection>) => {
    setAssessment(prev => ({
      ...prev,
      sections: prev.sections?.map(s => 
        s.id === sectionId ? { ...s, ...updates } : s
      )
    }))
  }

  const deleteSection = (sectionId: string) => {
    setAssessment(prev => ({
      ...prev,
      sections: prev.sections?.filter(s => s.id !== sectionId)
    }))
  }

  const addQuestion = (sectionId: string) => {
    const newQuestion: Question = {
      id: uuidv4(),
      type: 'short-text',
      title: 'New Question',
      description: ''
    }
    
    setAssessment(prev => ({
      ...prev,
      sections: prev.sections?.map(s => 
        s.id === sectionId 
          ? { ...s, questions: [...s.questions, newQuestion] }
          : s
      )
    }))
  }

  const updateQuestion = (sectionId: string, questionId: string, updates: Partial<Question>) => {
    setAssessment(prev => ({
      ...prev,
      sections: prev.sections?.map(s => 
        s.id === sectionId
          ? {
              ...s,
              questions: s.questions.map(q => 
                q.id === questionId ? { ...q, ...updates } : q
              )
            }
          : s
      )
    }))
  }

  const deleteQuestion = (sectionId: string, questionId: string) => {
    setAssessment(prev => ({
      ...prev,
      sections: prev.sections?.map(s => 
        s.id === sectionId
          ? { ...s, questions: s.questions.filter(q => q.id !== questionId) }
          : s
      )
    }))
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (showPreview && assessment.sections && assessment.sections.length > 0) {
    return (
      <AssessmentPreview
        assessment={assessment as Assessment}
        onBack={() => setShowPreview(false)}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft />
          </Button>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Assessment Builder</h1>
            <p className="text-muted-foreground mt-1">{jobTitle}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowPreview(true)}
            disabled={!assessment.sections || assessment.sections.length === 0}
          >
            <Eye className="mr-2" />
            Preview
          </Button>
          <Button onClick={handleSave} disabled={saveAssessmentMutation.isPending}>
            {saveAssessmentMutation.isPending ? 'Saving...' : 'Save Assessment'}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assessment Details</CardTitle>
          <CardDescription>Basic information about this assessment</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="assessment-title">Title</Label>
            <Input
              id="assessment-title"
              value={assessment.title || ''}
              onChange={(e) => setAssessment(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Assessment title"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="assessment-description">Description</Label>
            <Textarea
              id="assessment-description"
              value={assessment.description || ''}
              onChange={(e) => setAssessment(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Brief description of this assessment"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Sections</h2>
          <Button onClick={addSection}>
            <Plus className="mr-2" />
            Add Section
          </Button>
        </div>

        {assessment.sections && assessment.sections.length === 0 && (
          <Card className="p-12">
            <div className="flex flex-col items-center justify-center text-center gap-4">
              <div className="rounded-full bg-muted p-6">
                <Pencil className="text-muted-foreground" size={32} />
              </div>
              <div>
                <h3 className="text-lg font-semibold">No sections yet</h3>
                <p className="text-muted-foreground mt-1">
                  Add a section to start building your assessment
                </p>
              </div>
            </div>
          </Card>
        )}

        {assessment.sections?.map((section, sectionIndex) => (
          <SectionEditor
            key={section.id}
            section={section}
            sectionIndex={sectionIndex}
            allQuestions={assessment.sections?.flatMap(s => s.questions) || []}
            onUpdate={(updates) => updateSection(section.id, updates)}
            onDelete={() => deleteSection(section.id)}
            onAddQuestion={() => addQuestion(section.id)}
            onUpdateQuestion={(questionId, updates) => updateQuestion(section.id, questionId, updates)}
            onDeleteQuestion={(questionId) => deleteQuestion(section.id, questionId)}
          />
        ))}
      </div>
    </div>
  )
}

interface SectionEditorProps {
  section: AssessmentSection
  sectionIndex: number
  allQuestions: Question[]
  onUpdate: (updates: Partial<AssessmentSection>) => void
  onDelete: () => void
  onAddQuestion: () => void
  onUpdateQuestion: (questionId: string, updates: Partial<Question>) => void
  onDeleteQuestion: (questionId: string) => void
}

function SectionEditor({
  section,
  sectionIndex,
  allQuestions,
  onUpdate,
  onDelete,
  onAddQuestion,
  onUpdateQuestion,
  onDeleteQuestion
}: SectionEditorProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <DotsSixVertical className="text-muted-foreground" />
              <Badge variant="outline">Section {sectionIndex + 1}</Badge>
            </div>
            <Input
              value={section.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="Section title"
              className="text-lg font-semibold"
            />
            <Textarea
              value={section.description || ''}
              onChange={(e) => onUpdate({ description: e.target.value })}
              placeholder="Section description (optional)"
              rows={2}
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? '−' : '+'}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onDelete}
            >
              <Trash className="text-destructive" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="space-y-4">
          <Separator />
          
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">Questions</h4>
            <Button size="sm" variant="outline" onClick={onAddQuestion}>
              <Plus className="mr-2" size={16} />
              Add Question
            </Button>
          </div>

          {section.questions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No questions yet. Add one to get started.
            </div>
          ) : (
            <div className="space-y-4">
              {section.questions.map((question, questionIndex) => (
                <QuestionEditor
                  key={question.id}
                  question={question}
                  questionIndex={questionIndex}
                  allQuestions={allQuestions}
                  onUpdate={(updates) => onUpdateQuestion(question.id, updates)}
                  onDelete={() => onDeleteQuestion(question.id)}
                />
              ))}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}

interface QuestionEditorProps {
  question: Question
  questionIndex: number
  allQuestions: Question[]
  onUpdate: (updates: Partial<Question>) => void
  onDelete: () => void
}

function QuestionEditor({ question, questionIndex, allQuestions, onUpdate, onDelete }: QuestionEditorProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)

  const questionTypes: { value: QuestionType; label: string }[] = [
    { value: 'single-choice', label: 'Single Choice' },
    { value: 'multi-choice', label: 'Multiple Choice' },
    { value: 'short-text', label: 'Short Text' },
    { value: 'long-text', label: 'Long Text' },
    { value: 'numeric', label: 'Numeric' },
    { value: 'file-upload', label: 'File Upload' }
  ]

  const needsOptions = question.type === 'single-choice' || question.type === 'multi-choice'
  const supportsRange = question.type === 'numeric'

  const addOption = () => {
    const options = question.options || []
    onUpdate({ options: [...options, `Option ${options.length + 1}`] })
  }

  const updateOption = (index: number, value: string) => {
    const options = [...(question.options || [])]
    options[index] = value
    onUpdate({ options })
  }

  const deleteOption = (index: number) => {
    const options = [...(question.options || [])]
    options.splice(index, 1)
    onUpdate({ options })
  }

  const updateValidation = (updates: Partial<ValidationRule>) => {
    onUpdate({
      validation: { ...question.validation, ...updates }
    })
  }

  const updateConditional = (updates: Partial<ConditionalRule> | null) => {
    if (updates === null) {
      onUpdate({ conditional: undefined })
    } else {
      onUpdate({
        conditional: { ...question.conditional, ...updates } as ConditionalRule
      })
    }
  }

  const eligibleConditionalQuestions = allQuestions.filter(q => 
    q.id !== question.id && 
    (q.type === 'single-choice' || q.type === 'multi-choice')
  )

  return (
    <Card className="bg-muted/30">
      <CardContent className="pt-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <DotsSixVertical className="text-muted-foreground" size={16} />
            <Badge variant="secondary" className="text-xs">Q{questionIndex + 1}</Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onDelete}
            className="h-8 w-8"
          >
            <Trash size={16} className="text-destructive" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Question Type</Label>
            <Select
              value={question.type}
              onValueChange={(value) => onUpdate({ type: value as QuestionType })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {questionTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-end gap-2">
            <div className="flex items-center space-x-2 h-10">
              <Switch
                id={`required-${question.id}`}
                checked={question.validation?.required || false}
                onCheckedChange={(checked) => updateValidation({ required: checked })}
              />
              <Label htmlFor={`required-${question.id}`}>Required</Label>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Question Title</Label>
          <Input
            value={question.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Enter your question"
          />
        </div>

        <div className="space-y-2">
          <Label>Description (optional)</Label>
          <Textarea
            value={question.description || ''}
            onChange={(e) => onUpdate({ description: e.target.value })}
            placeholder="Additional context or instructions"
            rows={2}
          />
        </div>

        {needsOptions && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Options</Label>
              <Button size="sm" variant="outline" onClick={addOption}>
                <Plus size={14} className="mr-1" />
                Add Option
              </Button>
            </div>
            <div className="space-y-2">
              {question.options?.map((option, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteOption(index)}
                  >
                    <Trash size={16} />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {question.type === 'short-text' && (
          <div className="space-y-2">
            <Label>Max Length</Label>
            <Input
              type="number"
              value={question.validation?.maxLength || ''}
              onChange={(e) => updateValidation({ maxLength: e.target.value ? Number(e.target.value) : undefined })}
              placeholder="Maximum character length"
            />
          </div>
        )}

        {question.type === 'long-text' && (
          <div className="space-y-2">
            <Label>Max Length</Label>
            <Input
              type="number"
              value={question.validation?.maxLength || ''}
              onChange={(e) => updateValidation({ maxLength: e.target.value ? Number(e.target.value) : undefined })}
              placeholder="Maximum character length"
            />
          </div>
        )}

        {supportsRange && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Min Value</Label>
              <Input
                type="number"
                value={question.validation?.min ?? ''}
                onChange={(e) => updateValidation({ min: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="Minimum value"
              />
            </div>
            <div className="space-y-2">
              <Label>Max Value</Label>
              <Input
                type="number"
                value={question.validation?.max ?? ''}
                onChange={(e) => updateValidation({ max: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="Maximum value"
              />
            </div>
          </div>
        )}

        <Separator />

        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full justify-between"
          >
            <span>Conditional Logic</span>
            <span>{showAdvanced ? '−' : '+'}</span>
          </Button>

          {showAdvanced && (
            <div className="mt-4 space-y-4 p-4 bg-background rounded-lg border">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Show this question conditionally</Label>
                <Switch
                  checked={!!question.conditional}
                  onCheckedChange={(checked) => {
                    if (!checked) {
                      updateConditional(null)
                    } else if (eligibleConditionalQuestions.length > 0) {
                      updateConditional({
                        questionId: eligibleConditionalQuestions[0].id,
                        operator: 'equals',
                        value: eligibleConditionalQuestions[0].options?.[0] || ''
                      })
                    }
                  }}
                />
              </div>

              {question.conditional && eligibleConditionalQuestions.length > 0 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Show when</Label>
                    <Select
                      value={question.conditional.questionId}
                      onValueChange={(value) => {
                        const selectedQ = allQuestions.find(q => q.id === value)
                        updateConditional({
                          questionId: value,
                          value: selectedQ?.options?.[0] || ''
                        })
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {eligibleConditionalQuestions.map(q => (
                          <SelectItem key={q.id} value={q.id}>
                            {q.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Operator</Label>
                    <Select
                      value={question.conditional.operator}
                      onValueChange={(value) => updateConditional({ operator: value as any })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="equals">Equals</SelectItem>
                        <SelectItem value="not-equals">Not Equals</SelectItem>
                        <SelectItem value="contains">Contains</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Value</Label>
                    {(() => {
                      const conditionalQ = allQuestions.find(q => q.id === question.conditional?.questionId)
                      if (conditionalQ?.options) {
                        return (
                          <Select
                            value={typeof question.conditional.value === 'string' ? question.conditional.value : ''}
                            onValueChange={(value) => updateConditional({ value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {conditionalQ.options.map(opt => (
                                <SelectItem key={opt} value={opt}>
                                  {opt}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )
                      }
                      return (
                        <Input
                          value={typeof question.conditional.value === 'string' ? question.conditional.value : ''}
                          onChange={(e) => updateConditional({ value: e.target.value })}
                          placeholder="Condition value"
                        />
                      )
                    })()}
                  </div>
                </div>
              )}

              {question.conditional && eligibleConditionalQuestions.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No eligible questions for conditions. Add single-choice or multi-choice questions first.
                </p>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
