import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Tag,
  Calendar,
  Sparkles,
  ArrowUpDown,
  Smile,
  ChevronRight,
  BookOpen,
  PlusCircle,
  Clock,
  Edit3,
  Trash2,
  ArrowRight,
  Check,
  X,
  Sun,
  Moon,
  Coffee,
  Scale,
  Mic,
  Flame,
  TrendingUp,
  BarChart2,
  RefreshCw,
  Compass,
  Brain,
  Feather,
  HeartHandshake
} from 'lucide-react';
import type { JournalEntry, FilterState, UserAuthProfile, JournalPersonaRole } from '../types';
import { formatDate, formatTime, getSentimentColor } from '../lib/sanitize';
import { getDraft, clearDraft, JournalDraft } from '../lib/draftManager';

interface JournalListProps {
  entries: JournalEntry[];
  currentUser?: UserAuthProfile | null;
  onSelectEntry: (entry: JournalEntry) => void;
  onNewSession: (options?: {
    prompt?: string;
    title?: string;
    persona?: JournalPersonaRole;
    openVoiceStudio?: boolean;
    openSearchGrounding?: boolean;
  }) => void;
  onUpdateTitle?: (entryId: string, newTitle: string) => Promise<void>;
  onSeedDemoEntries?: () => Promise<void>;
  onClearDemoEntries?: () => Promise<void>;
  onOpenVoiceStudio?: () => void;
  onOpenSearchGrounding?: () => void;
  onOpenAnalytics?: () => void;
}

const QUICK_PROMPTS = [
  {
    id: 'morning_intentions',
    title: 'Morning Intentions',
    subtitle: 'Clarify your core priority and energy boundaries for today',
    icon: Sun,
    accent: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    prompt: "I am setting my focus and intentions for today. Help me clarify my primary priority, my energy boundaries, and how I want to respond if friction arises.",
    persona: 'socratic' as JournalPersonaRole,
    timeOfDay: 'Morning',
  },
  {
    id: 'midday_reset',
    title: 'Midday Reset',
    subtitle: 'Pause, breathe, and release cognitive noise or tension',
    icon: Coffee,
    accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    prompt: "I need a quiet midday reset. Here is what is currently taking up mental bandwidth and creating cognitive noise. Help me untangle it calmly and regain presence.",
    persona: 'compassionate_listener' as JournalPersonaRole,
    timeOfDay: 'Midday',
  },
  {
    id: 'evening_reflection',
    title: 'Evening Synthesis',
    subtitle: 'Acknowledge wins, unpack friction, and anchor in gratitude',
    icon: Moon,
    accent: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    prompt: "I am ready to unpack today: 3 subtle moments of gratitude, one situation that challenged me, and what I learned before wrapping up the day.",
    persona: 'cbt_stoic' as JournalPersonaRole,
    timeOfDay: 'Evening',
  },
  {
    id: 'decision_crossroads',
    title: 'Dichotomy of Control',
    subtitle: 'Separate what is in your agency from external circumstances',
    icon: Scale,
    accent: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    prompt: "I am wrestling with an uncertain decision or stressful scenario. Help me apply the Stoic dichotomy of control to isolate my true agency and let go of external factors.",
    persona: 'cbt_stoic' as JournalPersonaRole,
    timeOfDay: 'Anytime',
  },
];

export function JournalList({
  entries,
  currentUser,
  onSelectEntry,
  onNewSession,
  onUpdateTitle,
  onSeedDemoEntries,
  onClearDemoEntries,
  onOpenVoiceStudio,
  onOpenSearchGrounding,
  onOpenAnalytics,
}: JournalListProps) {
  const [activeDraft, setActiveDraft] = useState<JournalDraft | null>(null);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editingCardTitle, setEditingCardTitle] = useState('');
  const [isSavingCardTitle, setIsSavingCardTitle] = useState(false);
  const [isSeedingDemo, setIsSeedingDemo] = useState(false);
  const [isClearingDemo, setIsClearingDemo] = useState(false);

  const [filterState, setFilterState] = useState<FilterState>({
    searchQuery: '',
    selectedTag: null,
    selectedSentiment: 'ALL',
    sortBy: 'newest',
    dateRange: 'all',
  });

  // Check for active draft
  useEffect(() => {
    if (currentUser?.uid) {
      const draft = getDraft(currentUser.uid);
      setActiveDraft(draft);
    } else {
      setActiveDraft(null);
    }
  }, [currentUser?.uid]);

  const handleDiscardDraft = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentUser?.uid) {
      clearDraft(currentUser.uid);
      setActiveDraft(null);
    }
  };

  const handleStartEditCardTitle = (e: React.MouseEvent, entry: JournalEntry) => {
    e.stopPropagation();
    setEditingCardId(entry.id);
    setEditingCardTitle(entry.title || '');
  };

  const handleSaveCardTitle = async (e: React.MouseEvent | React.FormEvent, entryId: string) => {
    e.stopPropagation();
    if (!onUpdateTitle) return;
    const trimmed = editingCardTitle.trim();
    if (!trimmed) return;

    setIsSavingCardTitle(true);
    try {
      await onUpdateTitle(entryId, trimmed);
      setEditingCardId(null);
    } catch (err) {
      console.error('Failed to update card title:', err);
    } finally {
      setIsSavingCardTitle(false);
    }
  };

  const handleCancelCardTitle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingCardId(null);
    setEditingCardTitle('');
  };

  const handleSeed = async () => {
    if (!onSeedDemoEntries) return;
    setIsSeedingDemo(true);
    try {
      await onSeedDemoEntries();
    } finally {
      setIsSeedingDemo(false);
    }
  };

  const handleClear = async () => {
    if (!onClearDemoEntries) return;
    setIsClearingDemo(true);
    try {
      await onClearDemoEntries();
    } finally {
      setIsClearingDemo(false);
    }
  };

  // Check if any demo entries are present
  const hasDemoEntries = useMemo(() => {
    return entries.some((e) => e.id.startsWith('demo_') || e.id.startsWith('entry_public_'));
  }, [entries]);

  // Extract all unique tags across entries
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    entries.forEach((e) => {
      e.tags?.forEach((t) => tagSet.add(t.toLowerCase()));
    });
    return Array.from(tagSet).sort();
  }, [entries]);

  // Dynamic greeting math
  const { greeting, formattedToday, userName } = useMemo(() => {
    const now = new Date();
    const hour = now.getHours();
    const g = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const today = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
    const name =
      currentUser?.displayName ||
      (currentUser?.email ? currentUser.email.split('@')[0] : 'Explorer');
    return { greeting: g, formattedToday: today, userName: name };
  }, [currentUser]);

  // Dynamic Dashboard Stats Calculations
  const stats = useMemo(() => {
    const totalCount = entries.length;

    // Calculate streak days
    const uniqueDays = new Set(
      entries.map((e) => new Date(e.createdAt).toDateString())
    );
    const streak = uniqueDays.size;

    // Estimated reflection minutes invested
    const totalWords = entries.reduce((acc, e) => acc + (e.wordCount || 100), 0);
    const minutes = totalCount > 0 ? Math.round(totalWords / 45 + totalCount * 2) : 0;

    // Dominant sentiment & average score
    const positiveCount = entries.filter((e) => e.sentiment === 'Positive').length;
    const neutralCount = entries.filter((e) => e.sentiment === 'Neutral').length;
    const mixedCount = entries.filter((e) => e.sentiment === 'Mixed').length;
    const negativeCount = entries.filter((e) => e.sentiment === 'Negative').length;

    let dominant = 'Balanced';
    if (totalCount > 0) {
      if (positiveCount >= neutralCount && positiveCount >= mixedCount && positiveCount >= negativeCount) {
        dominant = 'Positive & Uplifted';
      } else if (neutralCount >= positiveCount && neutralCount >= negativeCount) {
        dominant = 'Calm & Steady';
      } else if (mixedCount >= positiveCount) {
        dominant = 'Reflective & Dynamic';
      } else {
        dominant = 'Processing Friction';
      }
    }

    const avgScore =
      totalCount > 0
        ? Math.round(
            (entries.reduce((acc, e) => acc + (e.sentimentScore ?? 0.5), 0) / totalCount) * 100
          )
        : null;

    return {
      totalCount,
      streak,
      minutes,
      dominant,
      avgScore,
    };
  }, [entries]);

  // Filtered and sorted entries
  const filteredEntries = useMemo(() => {
    return entries
      .filter((entry) => {
        // Search query
        if (filterState.searchQuery) {
          const q = filterState.searchQuery.toLowerCase();
          const matchTitle = entry.title?.toLowerCase().includes(q);
          const matchSummary = entry.summary?.toLowerCase().includes(q);
          const matchTags = entry.tags?.some((t) => t.toLowerCase().includes(q));
          const matchTakeaways = entry.keyTakeaways?.some((t) => t.toLowerCase().includes(q));
          if (!matchTitle && !matchSummary && !matchTags && !matchTakeaways) return false;
        }

        // Tag filter
        if (filterState.selectedTag) {
          if (!entry.tags?.map((t) => t.toLowerCase()).includes(filterState.selectedTag.toLowerCase())) {
            return false;
          }
        }

        // Sentiment filter
        if (filterState.selectedSentiment !== 'ALL') {
          if (entry.sentiment !== filterState.selectedSentiment) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filterState.sortBy === 'newest') return b.createdAt - a.createdAt;
        if (filterState.sortBy === 'oldest') return a.createdAt - b.createdAt;
        if (filterState.sortBy === 'sentiment_high') return (b.sentimentScore ?? 0) - (a.sentimentScore ?? 0);
        if (filterState.sortBy === 'sentiment_low') return (a.sentimentScore ?? 0) - (b.sentimentScore ?? 0);
        return 0;
      });
  }, [entries, filterState]);

  return (
    <div className="relative z-10 max-w-6xl mx-auto py-6 sm:py-8 px-4 sm:px-6 lg:px-8 space-y-7">
      {/* 1. DASHBOARD HERO & WELCOME HEADER */}
      <div className="relative overflow-hidden rounded-3xl bg-neutral-950/80 border border-white/[0.08] p-6 sm:p-8 backdrop-blur-md shadow-xl opacity-100 visible">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative z-10 opacity-100 visible">
          <div className="space-y-1.5 max-w-xl opacity-100 visible">
            <div className="flex items-center gap-2 text-xs text-neutral-400 font-medium opacity-100 visible">
              <span>{formattedToday}</span>
              <span aria-hidden="true">·</span>
              <span className="text-neutral-300">Reflective Sanctuary</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white opacity-100 visible">
              {greeting}, {userName}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              Capture your thoughts, unpack cognitive noise with specialized AI personas, and track your emotional growth in a private, encrypted sanctuary.
            </p>
          </div>

          {/* Action CTAs in Header */}
          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            {onSeedDemoEntries && (
              <button
                id="dashboard-seed-demo-btn"
                onClick={handleSeed}
                disabled={isSeedingDemo}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700/80 hover:border-neutral-500 text-xs font-semibold text-neutral-200 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                title="Populate your dashboard with 3 rich demo reflections"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span>{isSeedingDemo ? 'Loading...' : 'Load Demo Entries'}</span>
              </button>
            )}

            {hasDemoEntries && onClearDemoEntries && (
              <button
                onClick={handleClear}
                disabled={isClearingDemo}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-neutral-900/60 hover:bg-red-500/10 border border-neutral-800 hover:border-red-500/30 text-xs font-medium text-neutral-400 hover:text-red-400 transition cursor-pointer"
                title="Remove sample demo entries from your vault"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span>{isClearingDemo ? 'Clearing...' : 'Clear Demo'}</span>
              </button>
            )}

            <button
              id="dashboard-new-reflection-btn"
              onClick={() => onNewSession()}
              className="btn-primary-cta flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-neutral-100 text-neutral-950 font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all hover:scale-[1.02] active:scale-95 cursor-pointer shrink-0"
              title="Start a new reflection session"
            >
              <PlusCircle className="w-4 h-4 text-neutral-950 shrink-0" />
              <span>New Reflection</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. MINDFUL PULSE & DASHBOARD METRICS BAR */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 opacity-100 visible">
        {/* Metric 1: Total Reflections */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141416] border border-[#2A2A2D] backdrop-blur-md flex flex-col justify-between space-y-2 opacity-100 visible shadow-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs font-medium opacity-100 visible">
            <span>Reflections</span>
            <BookOpen className="w-4 h-4 text-blue-400" />
          </div>
          <div className="opacity-100 visible">
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {stats.totalCount}
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              {stats.totalCount === 0 ? 'Start your first entry' : 'Stored in private vault'}
            </p>
          </div>
        </div>

        {/* Metric 2: Mindful Streak */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141416] border border-[#2A2A2D] backdrop-blur-md flex flex-col justify-between space-y-2 opacity-100 visible shadow-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs font-medium opacity-100 visible">
            <span>Active Streak</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="opacity-100 visible">
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {stats.streak} {stats.streak === 1 ? 'Day' : 'Days'}
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              {stats.streak === 0 ? 'Consistency brings clarity' : 'Active reflection streak'}
            </p>
          </div>
        </div>

        {/* Metric 3: Mindful Minutes */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141416] border border-[#2A2A2D] backdrop-blur-md flex flex-col justify-between space-y-2 opacity-100 visible shadow-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs font-medium opacity-100 visible">
            <span>Reflective Time</span>
            <Clock className="w-4 h-4 text-purple-400" />
          </div>
          <div className="opacity-100 visible">
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {stats.minutes} <span className="text-sm font-normal text-neutral-400">min</span>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              {stats.minutes === 0 ? '0 minutes recorded' : 'Invested in self-inquiry'}
            </p>
          </div>
        </div>

        {/* Metric 4: Dominant Mood / Sentiment */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#141416] border border-[#2A2A2D] backdrop-blur-md flex flex-col justify-between space-y-2 opacity-100 visible shadow-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs font-medium opacity-100 visible">
            <span>Emotional Pulse</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="opacity-100 visible">
            <div className="text-lg sm:text-xl font-bold text-white tracking-tight truncate flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {stats.dominant}
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              {stats.avgScore !== null ? `${stats.avgScore}% positive resonance` : 'Ready for first check-in'}
            </p>
          </div>
        </div>
      </div>

      {/* 3. DAILY REFLECTION ANCHOR (INTERACTIVE INSPIRATION PROMPT) */}
      <div className="relative overflow-hidden rounded-2xl bg-[#141416] border border-purple-500/40 p-5 sm:p-6 backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 opacity-100 visible shadow-md">
        <div className="space-y-1.5 max-w-2xl opacity-100 visible">
          <div className="flex items-center gap-2 text-[11px] text-purple-300 font-semibold uppercase tracking-wider opacity-100 visible">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Daily Reflection Anchor</span>
            <span aria-hidden="true" className="text-neutral-500">·</span>
            <span className="text-neutral-400 lowercase font-normal">Socratic introspection</span>
          </div>
          <p className="text-sm sm:text-base font-medium text-neutral-200 italic leading-relaxed opacity-100 visible">
            &ldquo;What is something you held onto tightly today that was outside your direct agency, and what would it feel like to gently loosen your grip?&rdquo;
          </p>
        </div>

        <button
          onClick={() =>
            onNewSession({
              prompt:
                'What is something I held onto tightly today that was outside my direct control, and what would it look like to consciously loosen my grip and focus only on my reaction?',
              title: 'Daily Anchor: Loosening the Grip',
              persona: 'socratic',
            })
          }
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/50 hover:border-purple-500/70 text-purple-200 text-xs font-bold transition-all shrink-0 cursor-pointer active:scale-95 opacity-100 visible"
        >
          <span>Reflect on this</span>
          <ArrowRight className="w-3.5 h-3.5 text-purple-300 transition-transform" />
        </button>
      </div>

      {/* 4. GUIDED "QUICK START" PROMPTS STUDIO */}
      <div className="space-y-3 opacity-100 visible">
        <div className="flex items-center justify-between px-1 opacity-100 visible">
          <h2 className="text-xs uppercase tracking-widest text-neutral-300 font-bold flex items-center gap-2 opacity-100 visible">
            <Compass className="w-4 h-4 text-blue-400" />
            Quick Reflection Pathways
          </h2>
          <span className="text-[11px] text-neutral-400 font-normal opacity-100 visible">
            1-click guided launch
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 opacity-100 visible">
          {QUICK_PROMPTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                onClick={() =>
                  onNewSession({
                    prompt: item.prompt,
                    title: item.title,
                    persona: item.persona,
                  })
                }
                className="relative z-10 opacity-100 visible p-4 rounded-2xl bg-[#141416] border border-[#2A2A2D] cursor-pointer flex flex-col justify-between space-y-3 shadow-md"
              >
                <div className="space-y-2 opacity-100 visible">
                  <div className="flex items-center justify-between opacity-100 visible">
                    <div className={`p-2 rounded-xl border ${item.accent} opacity-100 visible`}>
                      <Icon className="w-4 h-4 opacity-100 visible" />
                    </div>
                    <span className="text-[10px] text-neutral-400 font-semibold opacity-100 visible">
                      {item.timeOfDay}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white transition-colors opacity-100 visible">
                    {item.title}
                  </h3>
                  <p className="text-xs text-neutral-300 leading-relaxed line-clamp-2 opacity-100 visible">
                    {item.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#2A2A2D] text-[11px] text-neutral-300 transition-colors opacity-100 visible">
                  <span className="font-medium opacity-100 visible text-neutral-200">Start session</span>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400 opacity-100 visible transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. INTERACTIVE CAPABILITIES DOCK */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 opacity-100 visible">
        {/* Dock Item 1: Live Voice Studio */}
        <div
          onClick={() => {
            if (onOpenVoiceStudio) onOpenVoiceStudio();
            else onNewSession({ openVoiceStudio: true });
          }}
          className="opacity-100 visible p-4 rounded-2xl bg-[#141416] hover:bg-[#1E1E22] border border-cyan-500/30 hover:border-cyan-500/60 transition cursor-pointer flex items-center justify-between gap-3 shadow-md"
        >
          <div className="flex items-center gap-3 opacity-100 visible">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 shrink-0 opacity-100 visible">
              <Mic className="w-4 h-4" />
            </div>
            <div className="opacity-100 visible">
              <h4 className="text-xs font-bold text-white transition-colors opacity-100 visible">
                Gemini Live Voice
              </h4>
              <p className="text-[11px] text-neutral-300 opacity-100 visible">
                Spoken dialogue over WebSockets
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-cyan-400 transition opacity-100 visible" />
        </div>

        {/* Dock Item 2: Grounded Search */}
        <div
          onClick={() => {
            if (onOpenSearchGrounding) onOpenSearchGrounding();
            else onNewSession({ openSearchGrounding: true });
          }}
          className="opacity-100 visible p-4 rounded-2xl bg-[#141416] hover:bg-[#1E1E22] border border-blue-500/30 hover:border-blue-500/60 transition cursor-pointer flex items-center justify-between gap-3 shadow-md"
        >
          <div className="flex items-center gap-3 opacity-100 visible">
            <div className="p-2.5 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 shrink-0 opacity-100 visible">
              <Search className="w-4 h-4" />
            </div>
            <div className="opacity-100 visible">
              <h4 className="text-xs font-bold text-white transition-colors opacity-100 visible">
                Grounded Search
              </h4>
              <p className="text-[11px] text-neutral-300 opacity-100 visible">
                Mindful research with web citations
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-blue-400 transition opacity-100 visible" />
        </div>

        {/* Dock Item 3: Sentiment Analytics */}
        <div
          onClick={() => {
            if (onOpenAnalytics) onOpenAnalytics();
          }}
          className="opacity-100 visible p-4 rounded-2xl bg-[#141416] hover:bg-[#1E1E22] border border-purple-500/30 hover:border-purple-500/60 transition cursor-pointer flex items-center justify-between gap-3 shadow-md"
        >
          <div className="flex items-center gap-3 opacity-100 visible">
            <div className="p-2.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 shrink-0 opacity-100 visible">
              <BarChart2 className="w-4 h-4" />
            </div>
            <div className="opacity-100 visible">
              <h4 className="text-xs font-bold text-white transition-colors opacity-100 visible">
                Emotional Analytics
              </h4>
              <p className="text-[11px] text-neutral-300 opacity-100 visible">
                Mood curves &amp; psychological trends
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-purple-400 transition opacity-100 visible" />
        </div>
      </div>

      {/* 6. FILTER & SEARCH CONTROLS */}
      <div className="bg-[#141416] border border-[#2A2A2D] rounded-2xl p-4 sm:p-5 shadow-md space-y-4 backdrop-blur-md opacity-100 visible">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 opacity-100 visible">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3" />
            <input
              id="search-entries-input"
              type="text"
              value={filterState.searchQuery}
              onChange={(e) => setFilterState({ ...filterState, searchQuery: e.target.value })}
              placeholder="Search reflections, insights, tags, keywords..."
              className="w-full pl-10 pr-4 py-2.5 bg-neutral-900/80 border border-neutral-800 rounded-xl text-xs sm:text-sm text-neutral-200 placeholder-neutral-500 focus:outline-hidden focus:border-blue-500 transition"
            />
          </div>

          {/* Sort By Dropdown & New Entry Button */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
            <div className="relative flex items-center shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-neutral-500 absolute left-3 pointer-events-none" />
              <select
                id="sort-entries-select"
                value={filterState.sortBy}
                onChange={(e) => setFilterState({ ...filterState, sortBy: e.target.value as any })}
                className="pl-8 pr-8 py-2.5 bg-neutral-900/80 border border-neutral-800 rounded-xl text-xs font-medium text-neutral-200 focus:outline-hidden focus:border-blue-500 appearance-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="sentiment_high">Highest Sentiment</option>
                <option value="sentiment_low">Lowest Sentiment</option>
              </select>
            </div>

            <button
              id="new-entry-list-btn"
              onClick={() => onNewSession()}
              className="btn-primary-cta flex items-center gap-1.5 py-2.5 px-3.5 sm:px-4 bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 hover:border-neutral-400 rounded-xl text-xs font-bold shadow-sm transition shrink-0 whitespace-nowrap cursor-pointer active:scale-95"
            >
              <PlusCircle className="w-4 h-4 shrink-0 text-neutral-900" />
              <span className="text-neutral-900">New Entry</span>
            </button>
          </div>
        </div>

        {/* Sentiment Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.06]">
          <span className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mr-1 flex items-center gap-1">
            <Smile className="w-3.5 h-3.5" /> Sentiment:
          </span>
          {(['ALL', 'Positive', 'Neutral', 'Negative', 'Mixed'] as const).map((sent) => (
            <button
              key={sent}
              onClick={() => setFilterState({ ...filterState, selectedSentiment: sent })}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                filterState.selectedSentiment === sent
                  ? 'bg-neutral-800 text-white border border-neutral-700 shadow-xs'
                  : 'bg-neutral-900/60 border border-neutral-800/80 text-neutral-400 hover:text-white hover:bg-neutral-800/50'
              }`}
            >
              {sent}
            </button>
          ))}
        </div>

        {/* Available Tags Chips */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mr-1 flex items-center gap-1">
              <Tag className="w-3 h-3" /> Tags:
            </span>
            {filterState.selectedTag && (
              <button
                onClick={() => setFilterState({ ...filterState, selectedTag: null })}
                className="px-2.5 py-0.5 bg-blue-500/20 border border-blue-500/40 text-blue-400 text-xs font-semibold rounded-lg hover:bg-blue-500/30 transition cursor-pointer"
              >
                Clear #{filterState.selectedTag} ✕
              </button>
            )}
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() =>
                  setFilterState({
                    ...filterState,
                    selectedTag: filterState.selectedTag === tag ? null : tag,
                  })
                }
                className={`px-2.5 py-0.5 rounded-lg text-xs font-medium transition border cursor-pointer ${
                  filterState.selectedTag === tag
                    ? 'bg-blue-600 text-white border-blue-500 shadow-xs'
                    : 'bg-neutral-900/60 text-neutral-400 border-neutral-800 hover:border-neutral-700 hover:text-white'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 7. ACTIVE IN-PROGRESS DRAFT BANNER (if user has an autosaved draft) */}
      {activeDraft && (
        <div
          id="active-draft-card"
          className="bg-gradient-to-r from-blue-950/40 via-neutral-900/80 to-black/80 border border-blue-500/40 hover:border-blue-500/70 rounded-2xl p-5 shadow-lg transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden backdrop-blur-md"
        >
          <div className="flex items-start gap-3.5">
            <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-500/40 shrink-0 mt-0.5">
              <Edit3 className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                  Unsaved Draft
                </span>
                <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Autosaved {formatDate(activeDraft.lastUpdated)} · {formatTime(activeDraft.lastUpdated)}
                </span>
              </div>
              <h3 className="font-bold text-base text-white">
                {activeDraft.title || 'Untitled Reflection Session'}
              </h3>
              <p className="text-xs text-neutral-400 line-clamp-2 max-w-xl">
                {activeDraft.messages?.filter((m) => m.role === 'user').slice(-1)[0]?.content ||
                  activeDraft.inputText ||
                  'You have an in-progress journaling session ready to resume.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end md:self-center shrink-0">
            <button
              id="discard-draft-list-btn"
              onClick={handleDiscardDraft}
              className="px-3 py-2 text-xs font-semibold text-neutral-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              title="Discard this unsaved draft"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Discard</span>
            </button>
            <button
              id="resume-draft-list-btn"
              onClick={() => onNewSession()}
              className="btn-primary-cta px-4 py-2 bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 hover:border-neutral-400 text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <span className="text-neutral-900">Resume Draft</span>
              <ArrowRight className="w-3.5 h-3.5 text-neutral-900" />
            </button>
          </div>
        </div>
      )}

      {/* 8. ENTRIES ARCHIVE LIST & GRID */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs uppercase tracking-widest text-neutral-400 font-bold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-400" />
            Recent Reflections &amp; Archive
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-400 font-semibold">
              {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'}
            </span>
          </h2>

          {hasDemoEntries && onClearDemoEntries && (
            <button
              onClick={handleClear}
              disabled={isClearingDemo}
              className="text-xs text-neutral-500 hover:text-red-400 transition cursor-pointer"
            >
              {isClearingDemo ? 'Clearing...' : 'Clear Demo Entries'}
            </button>
          )}
        </div>

        {/* Empty State vs Entries Grid */}
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12 px-6 bg-[#141416] border border-[#2A2A2D] rounded-3xl space-y-5 backdrop-blur-md opacity-100 visible shadow-md">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-500 to-purple-600 text-white flex items-center justify-center mx-auto shadow-lg">
              <Sparkles className="w-7 h-7" />
            </div>

            <div className="max-w-md mx-auto space-y-1.5 opacity-100 visible">
              <h3 className="font-bold text-lg sm:text-xl text-white">
                {entries.length === 0 ? 'Your Private Journal Vault is Ready' : 'No matching entries found'}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                {entries.length === 0
                  ? 'Begin your first conversation with Gemini to unpack your thoughts and receive automated summaries, key takeaways, and sentiment analytics.'
                  : 'Try adjusting your search keywords, clearing your tag filters, or selecting a different sentiment tab.'}
              </p>
            </div>

            {entries.length === 0 ? (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 opacity-100 visible">
                <button
                  onClick={() => onNewSession()}
                  className="btn-primary-cta w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-white hover:bg-neutral-100 text-neutral-900 font-bold rounded-xl text-xs sm:text-sm shadow-md transition active:scale-95 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 text-neutral-900" />
                  <span>Start Your First Reflection</span>
                </button>

                {onSeedDemoEntries && (
                  <button
                    onClick={handleSeed}
                    disabled={isSeedingDemo}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-neutral-500 text-white font-semibold rounded-xl text-xs sm:text-sm shadow-sm transition active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span>{isSeedingDemo ? 'Loading...' : '✨ Load 3 Demo Reflections'}</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() =>
                  setFilterState({
                    searchQuery: '',
                    selectedTag: null,
                    selectedSentiment: 'ALL',
                    sortBy: 'newest',
                    dateRange: 'all',
                  })
                }
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-100 visible">
            {filteredEntries.map((entry) => {
              const sentStyle = getSentimentColor(entry.sentiment);
              return (
                <div
                  key={entry.id}
                  onClick={() => onSelectEntry(entry)}
                  className="opacity-100 visible group bg-[#141416] hover:bg-[#1E1E22] border border-[#2A2A2D] hover:border-white/20 rounded-2xl p-5 transition-all cursor-pointer flex flex-col justify-between space-y-4 shadow-md backdrop-blur-md"
                >
                  {/* Card Top Meta */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-neutral-400">
                        <span className="font-semibold text-neutral-300 flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${sentStyle.dot}`} />
                          {entry.sentiment}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.confidence}% confidence</span>
                      </div>

                      <span className="text-[11px] text-neutral-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(entry.createdAt)} · {formatTime(entry.createdAt)}
                      </span>
                    </div>

                    {editingCardId === entry.id ? (
                      <div
                        className="flex items-center gap-1.5 pt-0.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          value={editingCardTitle}
                          onChange={(e) => setEditingCardTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveCardTitle(e, entry.id);
                            } else if (e.key === 'Escape') {
                              e.preventDefault();
                              setEditingCardId(null);
                            }
                          }}
                          disabled={isSavingCardTitle}
                          autoFocus
                          placeholder="Session name..."
                          className="font-semibold text-sm text-white bg-neutral-900 border border-blue-500 rounded-lg px-2.5 py-1 focus:outline-hidden w-full"
                        />
                        <button
                          onClick={(e) => handleSaveCardTitle(e, entry.id)}
                          disabled={isSavingCardTitle || !editingCardTitle.trim()}
                          className="btn-primary-cta p-1.5 bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 hover:border-neutral-400 rounded-lg transition disabled:opacity-50 shrink-0 cursor-pointer active:scale-95"
                          title="Save title"
                        >
                          <Check className="w-3.5 h-3.5 text-neutral-900" />
                        </button>
                        <button
                          onClick={handleCancelCardTitle}
                          disabled={isSavingCardTitle}
                          className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded-lg transition shrink-0 cursor-pointer"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-base text-white group-hover:text-blue-400 transition-colors leading-snug flex-1">
                          {entry.title}
                        </h3>
                        {onUpdateTitle && (
                          <button
                            onClick={(e) => handleStartEditCardTitle(e, entry)}
                            className="p-1 text-neutral-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-md transition opacity-100 visible shrink-0 cursor-pointer"
                            title="Edit session name"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}

                    <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed">
                      {entry.summary}
                    </p>
                  </div>

                  {/* Card Footer: Tags & Energy */}
                  <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
                    {entry.tags && entry.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-400">
                        {entry.tags.slice(0, 3).map((t, idx) => (
                          <span key={idx} className="text-[11px] text-neutral-400">
                            #{t}
                          </span>
                        ))}
                        {entry.tags.length > 3 && (
                          <span className="text-[10px] text-neutral-500">
                            +{entry.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-neutral-500">
                      <span className="truncate">
                        Energy:{' '}
                        <strong className="font-medium text-neutral-300">
                          {entry.emotionalEnergy}
                        </strong>
                      </span>
                      <span className="flex items-center gap-1 text-blue-400 font-semibold group-hover:translate-x-0.5 transition">
                        View Takeaways <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Feed Bottom Sentinel */}
      {entries.length > 0 && (
        <div id="journal-feed-bottom-sentinel" className="h-6 w-full" aria-hidden="true" />
      )}
    </div>
  );
}
