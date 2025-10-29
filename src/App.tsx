import { useEffect, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Briefcase, Users, ClipboardText } from '@phosphor-icons/react'
import { JobsView } from '@/components/jobs/JobsView'
import { CandidatesView } from '@/components/candidates/CandidatesView'
import { CandidateProfile } from '@/components/candidates/CandidateProfile'
import { AssessmentsView } from '@/components/assessments/AssessmentsView'
import { seedDatabase } from '@/lib/seed'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1
    }
  }
})

function MainLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  
  const getActiveTab = () => {
    if (location.pathname.startsWith('/candidates')) return 'candidates'
    if (location.pathname.startsWith('/assessments')) return 'assessments'
    return 'jobs'
  }
  
  const handleTabChange = (value: string) => {
    navigate(`/${value}`)
  }
  
  const activeTab = getActiveTab()
  const isCandidateProfile = location.pathname.includes('/candidates/candidate-')
  
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold cursor-pointer" onClick={() => navigate('/jobs')}>TalentFlow</h1>
              <p className="text-sm text-muted-foreground">Hiring Management Platform</p>
            </div>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto px-6 py-8">
        {!isCandidateProfile && (
          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <TabsList className="mb-6">
              <TabsTrigger value="jobs" className="gap-2">
                <Briefcase />
                Jobs
              </TabsTrigger>
              <TabsTrigger value="candidates" className="gap-2">
                <Users />
                Candidates
              </TabsTrigger>
              <TabsTrigger value="assessments" className="gap-2">
                <ClipboardText />
                Assessments
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}
        
        <Routes>
          <Route path="/" element={<Navigate to="/jobs" replace />} />
          <Route path="/jobs" element={<JobsView />} />
          <Route path="/jobs/:jobId" element={<JobsView />} />
          <Route path="/candidates" element={<CandidatesView />} />
          <Route path="/candidates/:id" element={<CandidateProfile />} />
          <Route path="/assessments" element={<AssessmentsView />} />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  useEffect(() => {
    async function init() {
      try {
        console.log('Starting database initialization...')
        await seedDatabase()
        console.log('Database initialized successfully')
        setIsReady(true)
      } catch (err) {
        console.error('Error initializing database:', err)
        setError(err instanceof Error ? err.message : 'Unknown error')
      }
    }
    
    init()
  }, [])
  
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 max-w-md p-6 bg-card border rounded-lg">
          <div className="text-red-500 text-4xl">⚠️</div>
          <h2 className="text-xl font-bold">Initialization Error</h2>
          <p className="text-muted-foreground text-center">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Reload Page
          </button>
        </div>
      </div>
    )
  }
  
  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Loading TalentFlow...</p>
        </div>
      </div>
    )
  }
  
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <MainLayout />
      </BrowserRouter>
      <Toaster />
    </QueryClientProvider>
  )
}

export default App