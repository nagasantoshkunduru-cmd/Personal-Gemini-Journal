import React from 'react';
import {
  ArrowRight,
  Brain,
  Mic,
  Lock
} from 'lucide-react';
import { BackgroundVideo } from './BackgroundVideo';

interface LandingPageProps {
  onOpenLogin: () => void;
  onOpenSignUp: () => void;
  onOpenSandbox?: () => void;
  onOpenSecurityInspector?: () => void;
}

export function LandingPage({
  onOpenLogin,
  onOpenSignUp,
  onOpenSandbox,
  onOpenSecurityInspector,
}: LandingPageProps) {
  return (
    <div className="relative min-h-screen text-[#E0E0E0] flex flex-col font-sans overflow-x-hidden selection:bg-purple-500/30 selection:text-white bg-transparent">
      {/* 1. HTML5 FIXED BACKGROUND VIDEO & CLEAN READABILITY OVERLAY */}
      <BackgroundVideo />

      {/* 2. TOP NAVIGATION BAR */}
      <header className="relative z-20 w-full border-b border-white/[0.08] bg-black/40 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
          {/* Brand Logo & Name */}
          <div
            className="flex items-center gap-2.5 sm:gap-3 group cursor-pointer min-w-0 shrink"
            onClick={onOpenSignUp}
          >
            {/* Metallic Double-Star Crystal Logo - Natural aspect ratio & precise height match (36px–40px) */}
            <img
              src="/metallic_star_logo.png"
              alt="Gemini Journal Logo"
              className="h-9 sm:h-10 w-auto object-contain filter drop-shadow-[0_0_10px_rgba(255,255,255,0.35)] group-hover:scale-105 transition-transform duration-200 shrink-0 select-none"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-base sm:text-lg font-bold tracking-tight text-white truncate leading-tight">
                Gemini Journal
              </span>
              <span className="hidden sm:block text-[11px] text-neutral-400 font-medium truncate mt-0.5">
                Reflective Intelligence
              </span>
            </div>
          </div>

          {/* Navigation Action Area - Clean, Compact & Non-Overflowing */}
          <div className="flex items-center shrink-0">
            {/* Compact Crisp White "Get Started Free" Action Button */}
            <button
              id="landing-nav-get-started-btn"
              onClick={onOpenSignUp}
              className="flex items-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-bold bg-white hover:bg-neutral-100 text-neutral-900 shadow-md hover:shadow-white/20 hover:scale-[1.03] active:scale-95 transition-all cursor-pointer shrink-0"
              title="Get Started Free"
            >
              <span className="hidden sm:inline whitespace-nowrap">Get Started Free</span>
              <span className="inline sm:hidden whitespace-nowrap">Get Started</span>
              <ArrowRight className="w-3.5 h-3.5 text-neutral-900 shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* 3. HERO SECTION */}
      <main className="relative z-10 flex-1 flex flex-col justify-center items-center px-4 sm:px-6 pt-6 sm:pt-10 md:pt-14 pb-16 sm:pb-28 bg-transparent">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center w-full">
          {/* Main Heading with Colorful Gradient Accent Word */}
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.18] sm:leading-[1.12] mb-4 sm:mb-6 max-w-3xl">
            Bridge the Gap Between Thoughts &amp;{' '}
            <span className="bg-gradient-to-b from-white via-neutral-300 to-neutral-500 bg-clip-text text-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] italic font-normal pr-1 inline-block">
              Clarity
            </span>
          </h1>

          {/* Crisp Subtitle */}
          <p className="text-neutral-300 text-sm sm:text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-normal mb-8 sm:mb-10 px-2 text-balance">
            Reflect with AI • Get personalised insights • Build your self-awareness — all in one place
          </p>

          {/* Centered CTA Buttons (Responsive Flexbox avoiding mobile overlap) */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-xs sm:max-w-none mb-12 sm:mb-16">
            {/* Prominent Login Button */}
            <button
              id="landing-hero-login-btn"
              onClick={onOpenLogin}
              className="w-full sm:w-auto min-w-[140px] px-7 py-3 sm:py-3.5 rounded-full bg-black hover:bg-white/[0.06] border border-white/20 hover:border-white/40 text-white font-medium text-sm sm:text-base shadow-lg shadow-black/60 transition-all hover:scale-[1.03] active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Login</span>
            </button>

            {/* Primary Sign Up Button */}
            <button
              id="landing-hero-signup-btn"
              onClick={onOpenSignUp}
              className="w-full sm:w-auto min-w-[160px] px-7 py-3 sm:py-3.5 rounded-full bg-white hover:bg-neutral-100 text-neutral-950 font-bold text-sm sm:text-base shadow-xl shadow-white/10 hover:shadow-white/20 transition-all hover:scale-[1.03] active:scale-95 cursor-pointer flex items-center justify-center gap-2 group"
            >
              <span>Sign Up</span>
              <ArrowRight className="w-4 h-4 text-neutral-950 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Guest Sandbox Button */}
            {onOpenSandbox && (
              <button
                id="landing-hero-sandbox-btn"
                onClick={onOpenSandbox}
                className="w-full sm:w-auto min-w-[150px] px-6 py-3 sm:py-3.5 rounded-full bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-700/80 hover:border-neutral-500 text-neutral-300 hover:text-white font-medium text-sm sm:text-base shadow-lg transition-all hover:scale-[1.03] active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                title="Explore Dashboard as Guest"
              >
                <span>Guest Explorer</span>
              </button>
            )}
          </div>

          {/* 4. COSMIC CAPABILITY HIGHLIGHTS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 w-full max-w-3xl mt-2 text-left opacity-100 visible">
            <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.08] backdrop-blur-md transition-all hover:-translate-y-1 opacity-100 visible">
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3 opacity-100 visible">
                <Brain className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1 opacity-100 visible">4 Cognitive Personas</h3>
              <p className="text-xs text-neutral-400 leading-relaxed opacity-100 visible">
                Choose Socratic inquiry, CBT reframing, Creative Muse, or Compassionate active listening.
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.08] backdrop-blur-md transition-all hover:-translate-y-1 opacity-100 visible">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-3 opacity-100 visible">
                <Mic className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1 opacity-100 visible">Gemini Live Voice</h3>
              <p className="text-xs text-neutral-400 leading-relaxed opacity-100 visible">
                Real-time bidirectional speech conversation over WebSockets with live audio interruption.
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.08] backdrop-blur-md transition-all hover:-translate-y-1 opacity-100 visible">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3 opacity-100 visible">
                <Lock className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1 opacity-100 visible">Zero-Trust Isolation</h3>
              <p className="text-xs text-neutral-400 leading-relaxed opacity-100 visible">
                Owner-bound Firestore security rules and server-side secret proxy protect your private thoughts.
              </p>
            </div>
          </div>

        </div>
      </main>

      {/* 5. FOOTER */}
      <footer className="relative z-10 border-t border-white/[0.08] py-6 sm:py-8 text-neutral-400 bg-black/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-center text-center">
          <p className="text-xs text-neutral-500 font-medium">© 2026 Gemini Journal • AI powered journal</p>
        </div>
      </footer>
    </div>
  );
}
