import { useState, useEffect } from 'react'
import { useAssessment } from '@/hooks/use-api'
import { useKV } from '@github/spark/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { ArrowLeft, CheckCircle, Circle } from '@phosphor-icons/react'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import type { Question, AssessmentSection } from '@/types'

interface AssessmentDetailProps {
  jobId: string
  jobTitle: string
  onBack: () => void
}

export function AssessmentDetail({ jobId, jobTitle, onBack }: AssessmentDetailProps) {
  const { data: assessment, isLoading } = useAssessment(jobId)
  const [answers, setAnswers, deleteAnswers] = useKV<Record<string, any>>(`assessment-answers-${jobId}`, {})
  const [currentSection, setCurrentSection] = useState(0)

  const updateAnswer = (questionId: string, value: any) => {
    setAnswers((currentAnswers) => ({ ...currentAnswers, [questionId]: value }))
  }

  const handleSubmit = () => {
    if (!assessment) return
    
    const requiredQuestions = assessment.sections
      .flatMap(s => s.questions)
      .filter(q => q.validation?.required && shouldShowQuestion(q))
    
    const missingAnswers = requiredQuestions.filter(q => !isQuestionAnswered(q))
    
    if (missingAnswers.length > 0) {
      toast.error(`Please answer all required questions (${missingAnswers.length} remaining)`)
      return
    }
    
    toast.success('Assessment submitted successfully!')
  }

  const handleClearAnswers = () => {
    if (window.confirm('Are you sure you want to clear all your answers?')) {
      deleteAnswers()
      toast.info('All answers cleared')
    }
  }

  const shouldShowQuestion = (question: Question): boolean => {
    if (!question.conditional) return true
    
    const { questionId, operator, value } = question.conditional
    const answer = answers?.[questionId]
    
    if (operator === 'equals') {
      return answer === value
    } else if (operator === 'not-equals') {
      return answer !== value
    } else if (operator === 'contains') {
      return Array.isArray(answer) && Array.isArray(value)
        ? value.some(v => answer.includes(v))
        : false
    }
    
    return true
  }

  const isQuestionAnswered = (question: Question): boolean => {
    const answer = answers?.[question.id]
    
    if (!answer) return false
    
    if (Array.isArray(answer)) {
      return answer.length > 0
    }
    
    if (typeof answer === 'string') {
      return answer.trim().length > 0
    }
    
    return true
  }

  const getSectionProgress = (section: AssessmentSection): number => {
    const visibleQuestions = section.questions.filter(shouldShowQuestion)
    const answeredQuestions = visibleQuestions.filter(q => 
      q.validation?.required ? isQuestionAnswered(q) : true
    )
    
    return visibleQuestions.length > 0 
      ? (answeredQuestions.length / visibleQuestions.length) * 100 
      : 0
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded" />
          <div className="flex-1">
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i}>
                  <Skeleton className="h-4 w-32 mb-2" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!assessment) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft />
          </Button>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">{jobTitle} Assessment</h1>
            <p className="text-muted-foreground mt-1">Job-specific assessment questions</p>
          </div>
        </div>
        
        <Card className="p-12">
          <div className="flex flex-col items-center justify-center text-center gap-4">
            <div className="rounded-full bg-muted p-6">
              <Circle className="text-muted-foreground" size={32} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">No assessment available</h3>
              <p className="text-muted-foreground mt-1">
                This job doesn't have an assessment configured yet
              </p>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  const currentSectionData = assessment.sections[currentSection]
  const visibleQuestions = currentSectionData.questions.filter(shouldShowQuestion)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-semibold tracking-tight">{assessment.title}</h1>
          <p className="text-muted-foreground mt-1">{assessment.description}</p>
        </div>
        <div className="text-sm text-muted-foreground">
          Section {currentSection + 1} of {assessment.sections.length}
        </div>
      </div>

      <div className="flex gap-2">
        {assessment.sections.map((section, index) => {
          const progress = getSectionProgress(section)
          const isCompleted = progress === 100
          const isCurrent = index === currentSection
          
          return (
            <button
              key={section.id}
              onClick={() => setCurrentSection(index)}
              className={`flex-1 p-3 rounded-lg border-2 transition-all text-left ${
                isCurrent
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                {isCompleted ? (
                  <CheckCircle weight="fill" className="text-primary" size={16} />
                ) : (
                  <Circle className="text-muted-foreground" size={16} />
                )}
                <span className="text-sm font-medium">{section.title}</span>
              </div>
              <Progress value={progress} className="h-1.5" />
            </button>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{currentSectionData.title}</CardTitle>
          {currentSectionData.description && (
            <CardDescription>{currentSectionData.description}</CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-8">
          {visibleQuestions.map((question, index) => (
            <div key={question.id}>
              {index > 0 && <Separator className="mb-8" />}
              <QuestionRenderer
                question={question}
                value={answers?.[question.id]}
                onChange={(value) => updateAnswer(question.id, value)}
              />
            </div>
          ))}

          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={() => setCurrentSection(prev => Math.max(0, prev - 1))}
              disabled={currentSection === 0}
            >
              Previous Section
            </Button>
            
            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={handleClearAnswers}
              >
                Clear Answers
              </Button>
              
              {currentSection < assessment.sections.length - 1 ? (
                <Button
                  onClick={() => setCurrentSection(prev => Math.min(assessment.sections.length - 1, prev + 1))}
                >
                  Next Section
                </Button>
              ) : (
                <Button variant="default" onClick={handleSubmit}>
                  Submit Assessment
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

interface QuestionRendererProps {
  question: Question
  value: any
  onChange: (value: any) => void
}

function QuestionRenderer({ question, value, onChange }: QuestionRendererProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2">
        <Label htmlFor={question.id} className="text-base font-medium leading-relaxed">
          {question.title}
          {question.validation?.required && (
            <span className="text-destructive ml-1">*</span>
          )}
        </Label>
      </div>
      
      {question.description && (
        <p className="text-sm text-muted-foreground">{question.description}</p>
      )}

      {question.type === 'single-choice' && (
        <RadioGroup value={value || ''} onValueChange={onChange}>
          <div className="space-y-2">
            {question.options?.map((option) => (
              <div key={option} className="flex items-center space-x-2">
                <RadioGroupItem value={option} id={`${question.id}-${option}`} />
                <Label
                  htmlFor={`${question.id}-${option}`}
                  className="font-normal cursor-pointer"
                >
                  {option}
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      )}

      {question.type === 'multi-choice' && (
        <div className="space-y-2">
          {question.options?.map((option) => (
            <div key={option} className="flex items-center space-x-2">
              <Checkbox
                id={`${question.id}-${option}`}
                checked={Array.isArray(value) && value.includes(option)}
                onCheckedChange={(checked) => {
                  const current = Array.isArray(value) ? value : []
                  const updated = checked
                    ? [...current, option]
                    : current.filter(v => v !== option)
                  onChange(updated)
                }}
              />
              <Label
                htmlFor={`${question.id}-${option}`}
                className="font-normal cursor-pointer"
              >
                {option}
              </Label>
            </div>
          ))}
        </div>
      )}

      {question.type === 'short-text' && (
        <Input
          id={question.id}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Your answer"
          maxLength={question.validation?.maxLength}
        />
      )}

      {question.type === 'long-text' && (
        <div className="space-y-2">
          <Textarea
            id={question.id}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Your answer"
            rows={6}
            maxLength={question.validation?.maxLength}
          />
          {question.validation?.maxLength && (
            <p className="text-xs text-muted-foreground text-right">
              {(value || '').length} / {question.validation.maxLength} characters
            </p>
          )}
        </div>
      )}

      {question.type === 'numeric' && (
        <Input
          id={question.id}
          type="number"
          value={value || ''}
          onChange={(e) => onChange(e.target.value ? Number(e.target.value) : '')}
          placeholder="Enter a number"
          min={question.validation?.min}
          max={question.validation?.max}
        />
      )}

      {question.type === 'file-upload' && (
        <div className="space-y-2">
          <Input
            id={question.id}
            type="file"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) {
                onChange({ name: file.name, size: file.size, type: file.type })
              }
            }}
          />
          {value && (
            <Badge variant="secondary" className="mt-2">
              {value.name}
            </Badge>
          )}
        </div>
      )}

      {question.validation?.min !== undefined && question.validation?.max !== undefined && (
        <p className="text-xs text-muted-foreground">
          Range: {question.validation.min} - {question.validation.max}
        </p>
      )}
    </div>
  )
}
