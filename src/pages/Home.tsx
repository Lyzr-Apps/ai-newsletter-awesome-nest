import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Loader2,
  CheckCircle,
  XCircle,
  Settings,
  Send,
  Mail,
  Clock,
  TrendingUp,
  ExternalLink,
  Sparkles
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import { cn } from '@/lib/utils'

// =============================================================================
// AGENT CONFIGURATION - REAL ID FROM WORKFLOW
// =============================================================================
const AGENT_ID = "6960f9e6c57d451439d4b8cf"
const EMAIL_RECIPIENT = "kapale.shreyas@gmail.com"

// =============================================================================
// TYPES - BASED ON ACTUAL TEST RESPONSE
// =============================================================================

interface NewsItem {
  title: string
  source: string
  url: string
  summary: string
  category: string
  relevance_score: number
}

interface DigestResult {
  news_items: NewsItem[]
  total_stories_found: number
  stories_curated: number
  email_sent: boolean
  email_recipient: string
  digest_summary: string
}

interface HistoryEntry {
  id: string
  date: string
  count: number
  status: 'success' | 'error'
  timestamp: string
}

// =============================================================================
// CATEGORY CONFIGURATION
// =============================================================================

const CATEGORIES = [
  { id: 'research', label: 'AI Research', defaultOn: true },
  { id: 'llms', label: 'LLMs', defaultOn: true },
  { id: 'vision', label: 'Computer Vision', defaultOn: false },
  { id: 'robotics', label: 'Robotics', defaultOn: false },
  { id: 'startup', label: 'AI Startups', defaultOn: true },
  { id: 'ethics', label: 'Ethics & Policy', defaultOn: false },
]

// =============================================================================
// SAMPLE HISTORY DATA
// =============================================================================

const SAMPLE_HISTORY: HistoryEntry[] = [
  {
    id: '1',
    date: 'Jan 8, 2026',
    count: 6,
    status: 'success',
    timestamp: '2026-01-08T10:30:00Z'
  },
  {
    id: '2',
    date: 'Jan 7, 2026',
    count: 5,
    status: 'success',
    timestamp: '2026-01-07T10:30:00Z'
  },
  {
    id: '3',
    date: 'Jan 6, 2026',
    count: 7,
    status: 'success',
    timestamp: '2026-01-06T10:30:00Z'
  },
]

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function Home() {
  // State
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(
    new Set(CATEGORIES.filter(c => c.defaultOn).map(c => c.id))
  )
  const [storyCount, setStoryCount] = useState([6])
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<NormalizedAgentResponse | null>(null)
  const [lastSent, setLastSent] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>(SAMPLE_HISTORY)

  // Toggle category
  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev => {
      const newSet = new Set(prev)
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId)
      } else {
        newSet.add(categoryId)
      }
      return newSet
    })
  }

  // Send digest
  const sendDigest = async () => {
    if (selectedCategories.size === 0) {
      setResponse({
        status: 'error',
        result: {},
        message: 'Please select at least one category'
      })
      return
    }

    setLoading(true)
    setResponse(null)

    try {
      // Build message based on selected categories
      const categoryLabels = CATEGORIES
        .filter(c => selectedCategories.has(c.id))
        .map(c => c.label)
        .join(', ')

      const message = `Generate and send an AI news digest with top stories about ${categoryLabels}. Include ${storyCount[0]} stories total.`

      const result = await callAIAgent(message, AGENT_ID)

      setResponse(result.response)

      if (result.success && result.response.status === 'success') {
        const now = new Date()
        setLastSent(now.toLocaleString())

        // Add to history
        const newEntry: HistoryEntry = {
          id: `${Date.now()}`,
          date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          count: (result.response.result as DigestResult).stories_curated || storyCount[0],
          status: 'success',
          timestamp: now.toISOString()
        }
        setHistory([newEntry, ...history])
      }
    } catch (error) {
      setResponse({
        status: 'error',
        result: {},
        message: error instanceof Error ? error.message : 'Network error occurred'
      })
    } finally {
      setLoading(false)
    }
  }

  const digestResult = response?.result as DigestResult | undefined

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e27] via-[#1a0b2e] to-[#0a0e27]">
      {/* Header Bar */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00d9ff] to-[#8b5cf6] flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">AI News Digest</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white/70 hover:text-white hover:bg-white/10"
            >
              <Settings className="h-5 w-5" />
            </Button>
            <Avatar className="h-9 w-9 border-2 border-[#00d9ff]/30">
              <AvatarFallback className="bg-gradient-to-br from-[#00d9ff] to-[#8b5cf6] text-white text-sm">
                KS
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-6">
          {/* Left Column - Main Content */}
          <div className="space-y-6">
            {/* Hero Action Card */}
            <Card
              className="border-white/10 bg-white/5 backdrop-blur-md shadow-xl"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <CardHeader>
                <CardTitle className="text-white text-2xl">Generate & Send Digest</CardTitle>
                <CardDescription className="text-white/60">
                  Curate latest AI news and send to your inbox
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Recipient Display */}
                <div className="flex items-center gap-3 p-4 rounded-lg bg-white/5 border border-white/10">
                  <Mail className="h-5 w-5 text-[#00d9ff]" />
                  <div className="flex-1">
                    <div className="text-sm text-white/60">Sending to</div>
                    <div className="text-white font-medium">{EMAIL_RECIPIENT}</div>
                  </div>
                  {lastSent && (
                    <div className="text-right">
                      <div className="text-xs text-white/40">Last sent</div>
                      <div className="text-xs text-white/60">{lastSent}</div>
                    </div>
                  )}
                </div>

                {/* Send Button */}
                <Button
                  onClick={sendDigest}
                  disabled={loading || selectedCategories.size === 0}
                  className={cn(
                    "w-full h-14 text-lg font-semibold",
                    "bg-gradient-to-r from-[#00d9ff] to-[#8b5cf6]",
                    "hover:from-[#00c0e6] hover:to-[#7c4ce0]",
                    "shadow-lg shadow-[#00d9ff]/30",
                    "transition-all duration-300",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Curating latest AI news...
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5 mr-2" />
                      Send News Digest
                    </>
                  )}
                </Button>

                {/* Status Messages */}
                {response && !loading && (
                  <div className={cn(
                    "p-4 rounded-lg border flex items-start gap-3",
                    response.status === 'success'
                      ? "bg-green-500/10 border-green-500/30"
                      : "bg-red-500/10 border-red-500/30"
                  )}>
                    {response.status === 'success' ? (
                      <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <div className={cn(
                        "font-medium",
                        response.status === 'success' ? "text-green-400" : "text-red-400"
                      )}>
                        {response.status === 'success'
                          ? `Digest sent to ${EMAIL_RECIPIENT}`
                          : 'Failed to send digest'
                        }
                      </div>
                      {response.message && (
                        <div className="text-sm text-white/60 mt-1">
                          {response.message}
                        </div>
                      )}
                      {digestResult && response.status === 'success' && (
                        <div className="text-sm text-white/60 mt-1">
                          {digestResult.stories_curated} stories curated from {digestResult.total_stories_found} found
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Preferences Panel */}
            <Card
              className="border-white/10 bg-white/5 backdrop-blur-md"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <CardHeader>
                <CardTitle className="text-white">Preferences</CardTitle>
                <CardDescription className="text-white/60">
                  Customize your digest settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Categories */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-white/80">
                    Categories
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((category) => {
                      const isSelected = selectedCategories.has(category.id)
                      return (
                        <button
                          key={category.id}
                          onClick={() => toggleCategory(category.id)}
                          className={cn(
                            "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                            "border flex items-center gap-2",
                            isSelected
                              ? "bg-gradient-to-r from-[#00d9ff]/20 to-[#8b5cf6]/20 border-[#00d9ff]/50 text-white"
                              : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                          )}
                        >
                          <div className={cn(
                            "w-2 h-2 rounded-full transition-colors",
                            isSelected ? "bg-[#00d9ff]" : "bg-white/30"
                          )} />
                          {category.label}
                        </button>
                      )
                    })}
                  </div>
                  {selectedCategories.size === 0 && (
                    <p className="text-xs text-red-400">
                      Please select at least one category
                    </p>
                  )}
                </div>

                <Separator className="bg-white/10" />

                {/* Story Count Slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-white/80">
                      Number of Stories
                    </label>
                    <span className="text-2xl font-bold text-[#00d9ff]">
                      {storyCount[0]}
                    </span>
                  </div>
                  <Slider
                    value={storyCount}
                    onValueChange={setStoryCount}
                    min={5}
                    max={10}
                    step={1}
                    className="py-4"
                  />
                  <div className="flex justify-between text-xs text-white/40">
                    <span>5 stories</span>
                    <span>10 stories</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* News Items Display */}
            {digestResult?.news_items && digestResult.news_items.length > 0 && (
              <Card
                className="border-white/10 bg-white/5 backdrop-blur-md"
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}
              >
                <CardHeader>
                  <CardTitle className="text-white">Curated Stories</CardTitle>
                  <CardDescription className="text-white/60">
                    {digestResult.digest_summary}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {digestResult.news_items.map((item, index) => (
                      <div
                        key={index}
                        className="p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className="bg-[#8b5cf6]/20 border-[#8b5cf6]/50 text-[#8b5cf6] text-xs"
                              >
                                {item.category}
                              </Badge>
                              <span className="text-xs text-white/40">{item.source}</span>
                            </div>
                            <h4 className="text-white font-medium leading-snug">
                              {item.title}
                            </h4>
                            <p className="text-sm text-white/60 leading-relaxed">
                              {item.summary}
                            </p>
                            <div className="flex items-center gap-4 text-xs">
                              <div className="flex items-center gap-1 text-white/40">
                                <TrendingUp className="h-3 w-3" />
                                Relevance: {(item.relevance_score * 100).toFixed(0)}%
                              </div>
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-[#00d9ff] hover:text-[#00c0e6] transition-colors"
                              >
                                Read more
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - History Sidebar */}
          <div className="space-y-6">
            <Card
              className="border-white/10 bg-white/5 backdrop-blur-md sticky top-6"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Clock className="h-5 w-5 text-[#00d9ff]" />
                  Recent Digests
                </CardTitle>
                <CardDescription className="text-white/60">
                  Your digest history
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px] pr-4">
                  <div className="space-y-3">
                    {history.map((entry, index) => (
                      <div
                        key={entry.id}
                        className="relative"
                      >
                        {/* Timeline line */}
                        {index < history.length - 1 && (
                          <div className="absolute left-[11px] top-8 bottom-[-12px] w-px bg-white/10" />
                        )}

                        {/* Entry card */}
                        <div className="flex items-start gap-3">
                          {/* Status indicator */}
                          <div className={cn(
                            "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
                            entry.status === 'success'
                              ? "bg-green-500/20 border-2 border-green-500"
                              : "bg-red-500/20 border-2 border-red-500"
                          )}>
                            {entry.status === 'success' ? (
                              <CheckCircle className="h-3 w-3 text-green-500" />
                            ) : (
                              <XCircle className="h-3 w-3 text-red-500" />
                            )}
                          </div>

                          {/* Content */}
                          <div className="flex-1 bg-white/5 border border-white/10 rounded-lg p-3 hover:bg-white/10 transition-colors">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-white">
                                {entry.date}
                              </span>
                              <Badge
                                variant="outline"
                                className="bg-[#00d9ff]/20 border-[#00d9ff]/50 text-[#00d9ff] text-xs"
                              >
                                {entry.count} stories
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className={cn(
                                "text-xs",
                                entry.status === 'success' ? "text-green-400" : "text-red-400"
                              )}>
                                {entry.status === 'success' ? 'Sent successfully' : 'Failed'}
                              </span>
                              <button className="text-xs text-[#00d9ff] hover:text-[#00c0e6] transition-colors">
                                View
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
