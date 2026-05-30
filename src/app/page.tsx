'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import {
  Sparkles, TrendingUp, Brain, Captions, Smartphone,
  Download, Upload, ScanSearch, Edit3, ArrowRight, Check,
  Zap, Play, ChevronRight, Star, BarChart3, Activity, Film,
  Menu, X, FileVideo, CloudUpload, Loader2, Terminal,
  Pause, SkipForward, Volume2, Maximize, PictureInPicture2,
  Eye, Flame, Lightbulb
} from 'lucide-react'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer
} from 'recharts'

/* ──────────── Animation helpers ──────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

/* ──────────── Section wrapper ──────────── */
function AnimatedSection({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.section
      ref={ref}
      id={id}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={staggerContainer}
      className={className}
    >
      {children}
    </motion.section>
  )
}

/* ──────────── Data ──────────── */
const features = [
  {
    icon: Sparkles,
    title: 'AI Scan Otomatis',
    desc: 'Agen AI menganalisis video dan menemukan momen terbaik secara otomatis',
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    icon: TrendingUp,
    title: 'Skor Viralitas',
    desc: 'Setiap klip mendapat skor 0-100 dengan breakdown Hook, Pacing, dan Relevansi',
    gradient: 'from-fuchsia-500 to-pink-600',
  },
  {
    icon: Brain,
    title: '3 Strategi AI',
    desc: 'Pilih mode Viral Shorts, Deep Insight, atau Custom Agent sesuai kebutuhanmu',
    gradient: 'from-cyan-500 to-blue-600',
  },
  {
    icon: Captions,
    title: 'Subtitle Otomatis',
    desc: '3 gaya subtitle: TikTok Bold, Beast Red, Clean Modern',
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    icon: Smartphone,
    title: 'Reframing 9:16',
    desc: 'Konversi landscape ke portrait dengan Face Tracking, Split Duo, atau Manual',
    gradient: 'from-emerald-500 to-green-600',
  },
  {
    icon: Download,
    title: 'Export Multi-Format',
    desc: 'Download MP4, SRT subtitle, atau XML timeline',
    gradient: 'from-rose-500 to-red-600',
  },
]

const steps = [
  {
    num: '1',
    icon: Upload,
    title: 'Upload Video',
    desc: 'Unggah file lokal (drag & drop), impor dari Google Drive, atau gunakan video demo',
  },
  {
    num: '2',
    icon: ScanSearch,
    title: 'AI Menganalisis',
    desc: 'AI mentranskripsi video dan mengidentifikasi 3-6 klip terbaik dengan skor viralitas',
  },
  {
    num: '3',
    icon: Edit3,
    title: 'Edit & Export',
    desc: 'Edit klip di editor visual, pilih subtitle & reframing, lalu export',
  },
]

const radarData = [
  { metric: 'Hook', value: 88 },
  { metric: 'Pacing', value: 76 },
  { metric: 'Relevansi', value: 92 },
  { metric: 'Skor', value: 85 },
  { metric: 'Emosi', value: 70 },
]

const barData = [
  { name: 'Klip 1', viral: 92, deep: 67 },
  { name: 'Klip 2', viral: 85, deep: 78 },
  { name: 'Klip 3', viral: 78, deep: 90 },
  { name: 'Klip 4', viral: 95, deep: 60 },
  { name: 'Klip 5', viral: 70, deep: 85 },
]

const pricingPlans = [
  {
    name: 'Starter',
    price: 'Gratis',
    period: '',
    badge: 'Gratis',
    badgeColor: 'bg-white/10 text-white/70',
    features: [
      '5 video/bulan',
      'AI Scan dasar',
      'Export SRT',
      'Subtitle TikTok Bold',
    ],
    cta: 'Mulai Gratis',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: 'Rp 149.000',
    period: '/bulan',
    badge: 'Populer',
    badgeColor: 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white',
    features: [
      'Unlimited video',
      '3 Strategi AI',
      'Semua gaya subtitle',
      'Face Tracking & Split Duo',
      'Export MP4, SRT, XML',
      'Dashboard analitik lengkap',
    ],
    cta: 'Mulai Sekarang',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    badge: 'Hubungi Kami',
    badgeColor: 'bg-white/10 text-white/70',
    features: [
      'Semua fitur Pro',
      'API Access',
      'Tim & Kolaborasi',
      'Priority Support',
      'Custom Integration',
    ],
    cta: 'Hubungi Kami',
    highlighted: false,
  },
]

/* ──────────── Demo Modal Data ──────────── */
const demoClips = [
  {
    title: 'Rahasia Content Viral yang Jarang Diketahui',
    start: '02:15',
    end: '02:58',
    score: 95,
    category: 'viral' as const,
    hook: 96, pacing: 88, relevance: 94,
    takeaway: 'Opening hook yang kuat dengan pertanyaan provokatif',
  },
  {
    title: 'Kesalahan Besar Kreator Pemula',
    start: '08:32',
    end: '09:15',
    score: 87,
    category: 'viral' as const,
    hook: 82, pacing: 90, relevance: 88,
    takeaway: 'Kontras emosional yang menarik perhatian',
  },
  {
    title: 'Framework 3 Langkah untuk Konsisten',
    start: '15:47',
    end: '16:33',
    score: 82,
    category: 'deep' as const,
    hook: 75, pacing: 85, relevance: 90,
    takeaway: 'Insight actionable yang bisa langsung diterapkan',
  },
  {
    title: 'Mengapa 90% Konten Gagal di 3 Detik Pertama',
    start: '22:10',
    end: '23:02',
    score: 91,
    category: 'viral' as const,
    hook: 94, pacing: 86, relevance: 92,
    takeaway: 'Statistik mengejutkan + solusi konkret',
  },
  {
    title: 'Mindset Kreator vs Mindset Konsumen',
    start: '31:05',
    end: '32:18',
    score: 78,
    category: 'deep' as const,
    hook: 70, pacing: 80, relevance: 85,
    takeaway: 'Perspektif filosofis yang mendalam',
  },
]

const terminalLogs = [
  { text: '> Menginisialisasi AI Agent v4.0...', color: 'text-white/50' },
  { text: '> Model: universal-3-pro (AssemblyAI)', color: 'text-cyan-400/70' },
  { text: '> Mengunggah audio ke transcriber...', color: 'text-white/50' },
  { text: '✓ Audio berhasil diunggah (24.3 MB)', color: 'text-emerald-400/70' },
  { text: '> Memulai transkripsi...', color: 'text-violet-400/70' },
  { text: '> Memproses 2,847 ucapan...', color: 'text-white/50' },
  { text: '✓ Transkripsi selesai (durasi: 34:52)', color: 'text-emerald-400/70' },
  { text: '> Mengirim ke AI Analyzer (OpenRouter)...', color: 'text-fuchsia-400/70' },
  { text: '> Strategi: Viral Shorts Creator ✨', color: 'text-amber-400/70' },
  { text: '> Menganalisis pola engagement...', color: 'text-violet-400/70' },
  { text: '> Mendeteksi hook potency...', color: 'text-white/50' },
  { text: '> Menghitung skor viralitas per segmen...', color: 'text-fuchsia-400/70' },
  { text: '> Mengidentifikasi 5 momen terbaik...', color: 'text-cyan-400/70' },
  { text: '✓ Analisis selesai! 5 klip ditemukan', color: 'text-emerald-400/70' },
]

/* ──────────── Viral Score Ring ──────────── */
function ViralScoreRing({ score, size = 180 }: { score: number; size?: number }) {
  const radius = (size / 2) - 20
  const circumference = 2 * Math.PI * radius
  const center = size / 2
  const offset = circumference - (score / 100) * circumference
  return (
    <div className="relative flex items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={`scoreGrad-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="50%" stopColor="#d946ef" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <circle cx={center} cy={center} r={radius} stroke="rgba(255,255,255,0.06)" strokeWidth="10" fill="none" />
        <circle
          cx={center} cy={center} r={radius}
          stroke={`url(#scoreGrad-${size})`} strokeWidth="10" fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`font-bold bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent ${size > 150 ? 'text-4xl' : 'text-2xl'}`}>
          {score}
        </span>
        <span className="text-xs text-white/50 mt-1">Viral Score</span>
      </div>
    </div>
  )
}

/* ──────────── Stat Card ──────────── */
function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4 flex flex-col gap-1">
      <span className="text-xs text-white/50 uppercase tracking-wider">{label}</span>
      <span className={`text-2xl font-bold ${color}`}>{value}</span>
    </div>
  )
}

/* ──────────── Waveform Visualizer ──────────── */
function WaveformVisualizer() {
  const bars = 48
  return (
    <div className="flex items-center justify-center gap-[2px] h-16">
      {Array.from({ length: bars }).map((_, i) => {
        const height = Math.sin(i * 0.4) * 30 + Math.random() * 20 + 10
        return (
          <motion.div
            key={i}
            className="w-[3px] rounded-full bg-gradient-to-t from-violet-500/60 to-fuchsia-500/60"
            initial={{ height: 4 }}
            animate={{ height: [4, height, 4] }}
            transition={{
              duration: 0.8 + Math.random() * 0.6,
              repeat: Infinity,
              delay: i * 0.03,
              ease: 'easeInOut',
            }}
          />
        )
      })}
    </div>
  )
}

/* ════════════════════════════════════════════
   DEMO MODAL
   ════════════════════════════════════════════ */
function DemoModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [scanProgress, setScanProgress] = useState(0)
  const [visibleLogs, setVisibleLogs] = useState(0)
  const [visibleClips, setVisibleClips] = useState(0)
  const [dashboardReady, setDashboardReady] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Reset everything when modal opens
  const resetDemo = useCallback(() => {
    setCurrentStep(0)
    setUploadProgress(0)
    setScanProgress(0)
    setVisibleLogs(0)
    setVisibleClips(0)
    setDashboardReady(false)
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

  useEffect(() => {
    if (isOpen) {
      resetDemo()
      // Auto-start after a brief pause
      timerRef.current = setTimeout(() => runDemoSequence(), 500)
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [isOpen, resetDemo])

  const runDemoSequence = () => {
    // Step 0: Upload animation
    setCurrentStep(0)
    let up = 0
    const uploadInterval = setInterval(() => {
      up += Math.random() * 12 + 3
      if (up >= 100) {
        up = 100
        clearInterval(uploadInterval)
        setUploadProgress(100)
        // Move to scanning after brief pause
        timerRef.current = setTimeout(() => {
          setCurrentStep(1)
          runScanSequence()
        }, 800)
      }
      setUploadProgress(Math.min(up, 100))
    }, 200)
  }

  const runScanSequence = () => {
    let logIdx = 0
    let scan = 0

    const logInterval = setInterval(() => {
      logIdx++
      setVisibleLogs(logIdx)
      scan = (logIdx / terminalLogs.length) * 100
      setScanProgress(Math.min(scan, 99))
      if (logIdx >= terminalLogs.length) {
        clearInterval(logInterval)
        setScanProgress(100)
        timerRef.current = setTimeout(() => {
          setCurrentStep(2)
          runClipsSequence()
        }, 800)
      }
    }, 450)
  }

  const runClipsSequence = () => {
    let clipIdx = 0
    const clipInterval = setInterval(() => {
      clipIdx++
      setVisibleClips(clipIdx)
      if (clipIdx >= demoClips.length) {
        clearInterval(clipInterval)
        timerRef.current = setTimeout(() => {
          setCurrentStep(3)
          setDashboardReady(true)
        }, 1200)
      }
    }, 500)
  }

  // Close on Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  const stepLabels = ['Upload', 'AI Scan', 'Hasil Klip', 'Dashboard']

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 30 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative z-10 w-[95vw] max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/10 bg-[#0c0c14] shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white/90">Demo Interaktif AI Clipper</h3>
                  <p className="text-[11px] text-white/30">Simulasi langkah demi langkah</p>
                </div>
              </div>

              {/* Step indicators */}
              <div className="hidden sm:flex items-center gap-2">
                {stepLabels.map((label, i) => (
                  <div key={label} className="flex items-center gap-2">
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-500 ${
                      i <= currentStep
                        ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                        : 'bg-white/5 text-white/30 border border-white/5'
                    }`}>
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                        i < currentStep
                          ? 'bg-violet-500 text-white'
                          : i === currentStep
                            ? 'bg-violet-500/30 text-violet-300'
                            : 'bg-white/10 text-white/30'
                      }`}>
                        {i < currentStep ? '✓' : i + 1}
                      </div>
                      {label}
                    </div>
                    {i < stepLabels.length - 1 && (
                      <div className={`w-6 h-[2px] rounded transition-all duration-500 ${
                        i < currentStep ? 'bg-violet-500/50' : 'bg-white/5'
                      }`} />
                    )}
                  </div>
                ))}
              </div>

              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto max-h-[calc(90vh-64px)] p-6">
              <AnimatePresence mode="wait">
                {/* ── STEP 0: UPLOAD ── */}
                {currentStep === 0 && (
                  <motion.div
                    key="upload"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-4">
                      <h4 className="text-lg font-bold text-white/90 mb-1">Langkah 1: Upload Video</h4>
                      <p className="text-sm text-white/40">Drag & drop atau pilih file dari komputer kamu</p>
                    </div>

                    {/* Upload area */}
                    <div className="relative border-2 border-dashed border-violet-500/30 rounded-2xl p-8 text-center bg-violet-500/5 hover:border-violet-500/50 transition-all">
                      <motion.div
                        animate={uploadProgress > 0 ? { scale: 0.9, opacity: 0.5 } : { scale: 1, opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <CloudUpload className="w-16 h-16 text-violet-400/60 mx-auto mb-4" />
                        <p className="text-sm text-white/50 mb-1">podcast_tips_kreator.mp4</p>
                        <p className="text-xs text-white/30">348 MB • Durasi 34:52</p>
                      </motion.div>

                      {/* Progress overlay */}
                      {uploadProgress > 0 && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0c0c14]/80 rounded-2xl">
                          <FileVideo className="w-10 h-10 text-violet-400 mb-3" />
                          <p className="text-sm font-medium text-white/80 mb-3">Mengunggah video...</p>
                          <div className="w-64 h-2 rounded-full bg-white/10 overflow-hidden">
                            <motion.div
                              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                              initial={{ width: 0 }}
                              animate={{ width: `${uploadProgress}%` }}
                              transition={{ duration: 0.3 }}
                            />
                          </div>
                          <p className="text-xs text-white/40 mt-2">{Math.round(uploadProgress)}%</p>
                        </div>
                      )}
                    </div>

                    {/* Quick stats */}
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { icon: Film, label: 'Format', value: 'MP4 / MOV / WebM' },
                        { icon: Maximize, label: 'Maks Size', value: '500 MB' },
                        { icon: CloudUpload, label: 'Cloud Import', value: 'Drive / Bunny' },
                      ].map(item => (
                        <div key={item.label} className="bg-white/[0.03] border border-white/5 rounded-xl p-3 text-center">
                          <item.icon className="w-4 h-4 text-violet-400/60 mx-auto mb-1" />
                          <p className="text-[11px] text-white/30">{item.label}</p>
                          <p className="text-xs font-medium text-white/60">{item.value}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* ── STEP 1: AI SCANNING ── */}
                {currentStep === 1 && (
                  <motion.div
                    key="scanning"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-5"
                  >
                    <div className="text-center mb-4">
                      <h4 className="text-lg font-bold text-white/90 mb-1">Langkah 2: AI Menganalisis Video</h4>
                      <p className="text-sm text-white/40">Agen AI mentranskripsi dan mengidentifikasi momen terbaik</p>
                    </div>

                    {/* Waveform */}
                    <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <button className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center">
                          <Pause className="w-3 h-3 text-white/60" />
                        </button>
                        <span className="text-[11px] text-white/30 font-mono">02:15 / 34:52</span>
                        <div className="flex-1 h-1 rounded-full bg-white/10 relative ml-2">
                          <div className="absolute left-[6%] w-[2.5%] h-full rounded-full bg-violet-500/60" />
                          <div className="absolute left-[24%] w-[2.5%] h-full rounded-full bg-fuchsia-500/60" />
                          <div className="absolute left-[45%] w-[2.5%] h-full rounded-full bg-cyan-500/60" />
                          <div className="absolute left-[64%] w-[2.5%] h-full rounded-full bg-violet-500/60" />
                          <div className="absolute left-[89%] w-[2.5%] h-full rounded-full bg-fuchsia-500/60" />
                          <div className="absolute left-[6%] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-lg shadow-white/30" />
                        </div>
                        <Volume2 className="w-3.5 h-3.5 text-white/30" />
                      </div>
                      <WaveformVisualizer />
                    </div>

                    {/* Progress */}
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${scanProgress}%` }}
                          transition={{ duration: 0.4 }}
                        />
                      </div>
                      <span className="text-xs text-white/40 font-mono w-10 text-right">{Math.round(scanProgress)}%</span>
                    </div>

                    {/* Terminal logs */}
                    <div className="bg-black/40 border border-white/5 rounded-xl p-4 h-56 overflow-y-auto font-mono text-[12px] leading-relaxed scrollbar-thin">
                      {terminalLogs.slice(0, visibleLogs).map((log, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.2 }}
                          className={log.color}
                        >
                          {log.text}
                        </motion.div>
                      ))}
                      {visibleLogs < terminalLogs.length && (
                        <motion.span
                          animate={{ opacity: [1, 0] }}
                          transition={{ duration: 0.5, repeat: Infinity }}
                          className="text-violet-400"
                        >
                          ▌
                        </motion.span>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* ── STEP 2: CLIP RESULTS ── */}
                {currentStep === 2 && (
                  <motion.div
                    key="clips"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-4"
                  >
                    <div className="text-center mb-4">
                      <h4 className="text-lg font-bold text-white/90 mb-1">Langkah 3: Hasil Klip Ditemukan!</h4>
                      <p className="text-sm text-white/40">AI menemukan {demoClips.length} klip potensial dari videomu</p>
                    </div>

                    {/* Clips grid */}
                    <div className="grid sm:grid-cols-2 gap-3">
                      {demoClips.slice(0, visibleClips).map((clip, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 20, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ type: 'spring', damping: 20 }}
                          className="group bg-white/[0.03] border border-white/10 rounded-xl p-4 hover:border-white/20 transition-all"
                        >
                          {/* Thumbnail area */}
                          <div className="relative h-28 rounded-lg bg-gradient-to-br from-violet-900/30 to-fuchsia-900/30 mb-3 overflow-hidden flex items-center justify-center">
                            <Film className="w-8 h-8 text-white/10" />
                            {/* Play overlay */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
                              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                <Play className="w-4 h-4 text-white ml-0.5" />
                              </div>
                            </div>
                            {/* Time badge */}
                            <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 text-[10px] text-white/70 font-mono">
                              {clip.start} - {clip.end}
                            </div>
                            {/* Score badge */}
                            <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                              clip.score >= 90 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                            }`}>
                              {clip.score}/100
                            </div>
                            {/* Category badge */}
                            <div className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-semibold flex items-center gap-1 ${
                              clip.category === 'viral' ? 'bg-rose-500/20 text-rose-400' : 'bg-cyan-500/20 text-cyan-400'
                            }`}>
                              {clip.category === 'viral' ? <Flame className="w-3 h-3" /> : <Lightbulb className="w-3 h-3" />}
                              {clip.category === 'viral' ? 'Viral' : 'Deep'}
                            </div>
                          </div>

                          {/* Title */}
                          <h5 className="text-sm font-semibold text-white/80 mb-2 line-clamp-1">{clip.title}</h5>

                          {/* Diagnostics */}
                          <div className="space-y-1.5">
                            {[
                              { label: 'Hook', value: clip.hook, color: 'bg-violet-500' },
                              { label: 'Pacing', value: clip.pacing, color: 'bg-fuchsia-500' },
                              { label: 'Relevansi', value: clip.relevance, color: 'bg-cyan-500' },
                            ].map(d => (
                              <div key={d.label} className="flex items-center gap-2">
                                <span className="text-[10px] text-white/30 w-14">{d.label}</span>
                                <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                                  <motion.div
                                    className={`h-full rounded-full ${d.color}`}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${d.value}%` }}
                                    transition={{ duration: 0.8, delay: 0.3 }}
                                  />
                                </div>
                                <span className="text-[10px] text-white/30 w-7 text-right">{d.value}</span>
                              </div>
                            ))}
                          </div>

                          <p className="text-[10px] text-white/25 mt-2 italic">&ldquo;{clip.takeaway}&rdquo;</p>
                        </motion.div>
                      ))}
                    </div>

                    {visibleClips >= demoClips.length && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center pt-2"
                      >
                        <p className="text-xs text-violet-400/60 flex items-center justify-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          AI selesai menganalisis — menuju dashboard...
                        </p>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* ── STEP 3: DASHBOARD ── */}
                {currentStep === 3 && dashboardReady && (
                  <motion.div
                    key="dashboard"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-5"
                  >
                    <div className="text-center mb-2">
                      <h4 className="text-lg font-bold text-white/90 mb-1">Dashboard Analitik</h4>
                      <p className="text-sm text-white/40">Pantau performa klip kamu secara real-time</p>
                    </div>

                    {/* Stats row */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="grid grid-cols-2 sm:grid-cols-4 gap-3"
                    >
                      {[
                        { label: 'Rata-rata Skor', value: '86.6', color: 'text-violet-400', icon: TrendingUp },
                        { label: 'Total Klip', value: '5', color: 'text-amber-400', icon: Film },
                        { label: 'Klip Viral', value: '3', color: 'text-rose-400', icon: Flame },
                        { label: 'Klip Deep', value: '2', color: 'text-cyan-400', icon: Lightbulb },
                      ].map((stat, i) => (
                        <motion.div
                          key={stat.label}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 + i * 0.1 }}
                          className="bg-white/[0.04] border border-white/5 rounded-xl p-3 text-center"
                        >
                          <stat.icon className={`w-4 h-4 ${stat.color} mx-auto mb-1`} />
                          <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
                          <p className="text-[10px] text-white/30">{stat.label}</p>
                        </motion.div>
                      ))}
                    </motion.div>

                    {/* Score ring + Charts */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.8 }}
                      className="grid md:grid-cols-[200px_1fr] gap-4"
                    >
                      {/* Score ring */}
                      <div className="flex flex-col items-center justify-center bg-white/[0.03] border border-white/5 rounded-xl p-4">
                        <ViralScoreRing score={87} size={130} />
                        <p className="mt-2 text-xs text-white/40">Potensi Viral</p>
                      </div>

                      {/* Mini radar */}
                      <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4">
                        <h5 className="text-xs font-semibold text-white/60 mb-2">Profil Viralitas</h5>
                        <ResponsiveContainer width="100%" height={160}>
                          <RadarChart data={radarData}>
                            <PolarGrid stroke="rgba(255,255,255,0.06)" />
                            <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} />
                            <Radar
                              name="Skor"
                              dataKey="value"
                              stroke="#8b5cf6"
                              fill="#8b5cf6"
                              fillOpacity={0.15}
                              strokeWidth={2}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: 'rgba(15,15,25,0.95)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: '#e2e8f0',
                                fontSize: '11px',
                              }}
                            />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                    </motion.div>

                    {/* Bar chart */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.2 }}
                      className="bg-white/[0.03] border border-white/5 rounded-xl p-4"
                    >
                      <h5 className="text-xs font-semibold text-white/60 mb-3">Perbandingan Skor Klip</h5>
                      <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={barData} barGap={4}>
                          <XAxis
                            dataKey="name"
                            tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }}
                            axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 9 }}
                            axisLine={false}
                            tickLine={false}
                            domain={[0, 100]}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'rgba(15,15,25,0.95)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#e2e8f0',
                              fontSize: '11px',
                            }}
                          />
                          <Bar dataKey="viral" name="Viral" fill="#8b5cf6" radius={[3, 3, 0, 0]} />
                          <Bar dataKey="deep" name="Deep" fill="#06b6d4" radius={[3, 3, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                      <div className="flex items-center justify-center gap-4 mt-2">
                        <div className="flex items-center gap-1 text-[10px] text-white/30">
                          <div className="w-2 h-2 rounded-sm bg-violet-500" /> Viral
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-white/30">
                          <div className="w-2 h-2 rounded-sm bg-cyan-500" /> Deep
                        </div>
                      </div>
                    </motion.div>

                    {/* CTA */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.6 }}
                      className="text-center pt-2 pb-2"
                    >
                      <p className="text-sm text-white/50 mb-4">Ingin merasakan pengalaman ini langsung?</p>
                      <button
                        onClick={onClose}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white transition-all hover:scale-105 shadow-lg shadow-violet-500/25"
                      >
                        Mulai Gratis Sekarang
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ════════════════════════════════════════════
   MAIN PAGE
   ════════════════════════════════════════════ */
export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)

  // Track scroll for navbar
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { label: 'Fitur', href: '#fitur' },
    { label: 'Cara Kerja', href: '#cara-kerja' },
    { label: 'Dashboard', href: '#dashboard' },
    { label: 'Harga', href: '#harga' },
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white overflow-x-hidden">
      {/* ── Ambient background glow ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-violet-600/10 blur-[128px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-fuchsia-600/10 blur-[128px]" />
        <div className="absolute bottom-0 left-1/3 w-[500px] h-[500px] rounded-full bg-cyan-600/8 blur-[128px]" />
      </div>

      {/* ── Demo Modal ── */}
      <DemoModal isOpen={demoOpen} onClose={() => setDemoOpen(false)} />

      {/* ── NAVIGATION ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-white/5' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <a href="#" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                AI Clipper
              </span>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white">
                PRO
              </span>
            </a>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm text-white/60 hover:text-white transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Desktop CTA */}
            <a
              href="#harga"
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white transition-all hover:scale-105"
            >
              Mulai Gratis
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden text-white/70"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden bg-[#0a0a0f]/95 backdrop-blur-xl border-b border-white/5 px-4 pb-4"
          >
            {navLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-3 text-sm text-white/60 hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#harga"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white"
            >
              Mulai Gratis
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </motion.div>
        )}
      </nav>

      {/* ── HERO SECTION ── */}
      <AnimatedSection className="relative z-10 pt-28 pb-20 sm:pt-36 sm:pb-28 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left – Copy */}
            <div className="flex flex-col gap-6">
              <motion.div variants={fadeUp} className="flex flex-wrap gap-2">
                {['AI-Powered', '10x Lebih Cepat', 'Viral Score'].map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10 text-white/70"
                  >
                    <Sparkles className="w-3 h-3 text-violet-400" />
                    {tag}
                  </span>
                ))}
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight"
              >
                Ubah Video Panjang Jadi{' '}
                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                  Klip Viral
                </span>{' '}
                dengan AI
              </motion.h1>

              <motion.p variants={fadeUp} className="text-lg text-white/50 max-w-xl">
                Agen AI secara otonom mendeteksi momen terbaik di video panjangmu, memberi skor viralitas, dan menghasilkan klip pendek siap posting ke TikTok, YouTube Shorts &amp; Instagram Reels.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
                <a
                  href="#harga"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white transition-all hover:scale-105 shadow-lg shadow-violet-500/25"
                >
                  Mulai Sekarang
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  onClick={() => setDemoOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold border border-white/10 text-white/80 hover:bg-white/5 transition-all hover:scale-105 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Lihat Demo
                </button>
              </motion.div>

              {/* Social proof mini */}
              <motion.div variants={fadeUp} className="flex items-center gap-4 mt-2">
                <div className="flex -space-x-2">
                  {[0,1,2,3].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-[#0a0a0f] bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-[10px] font-bold text-white">
                      {['A','B','C','D'][i]}
                    </div>
                  ))}
                </div>
                <div className="text-xs text-white/40">
                  <span className="text-white/70 font-semibold">2,400+</span> kreator sudah bergabung
                </div>
              </motion.div>
            </div>

            {/* Right – Dashboard Mockup */}
            <motion.div variants={fadeUp} className="relative">
              {/* Decorative floating elements */}
              <motion.div
                animate={{ y: [0, -12, 0], rotate: [0, 3, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-6 -right-4 z-20 hidden sm:block"
              >
                <div className="px-3 py-2 rounded-lg bg-white/5 backdrop-blur-xl border border-white/10 text-xs font-medium text-white/80 shadow-lg">
                  <Star className="w-3.5 h-3.5 inline-block mr-1 text-amber-400" />
                  Skor 95/100
                </div>
              </motion.div>
              <motion.div
                animate={{ y: [0, 10, 0], rotate: [0, -2, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute -bottom-4 -left-4 z-20 hidden sm:block"
              >
                <div className="px-3 py-2 rounded-lg bg-white/5 backdrop-blur-xl border border-white/10 text-xs font-medium text-white/80 shadow-lg">
                  <TrendingUp className="w-3.5 h-3.5 inline-block mr-1 text-emerald-400" />
                  Viral Potensial
                </div>
              </motion.div>

              {/* Main mockup */}
              <div
                className="relative rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-1 cursor-pointer hover:border-violet-500/30 transition-colors"
                onClick={() => setDemoOpen(true)}
              >
                <div className="rounded-xl bg-gradient-to-b from-white/[0.05] to-transparent overflow-hidden">
                  {/* Mockup top bar */}
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500/60" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                      <div className="w-3 h-3 rounded-full bg-green-500/60" />
                    </div>
                    <div className="flex-1 mx-4">
                      <div className="h-5 rounded-md bg-white/5 max-w-xs mx-auto flex items-center justify-center text-[10px] text-white/30">
                        app.aiclipper.id/dashboard
                      </div>
                    </div>
                  </div>

                  {/* Mockup content */}
                  <div className="p-4 space-y-4">
                    {/* Top row */}
                    <div className="grid grid-cols-4 gap-3">
                      {[
                        { label: 'Avg Score', val: '84', color: 'text-violet-400' },
                        { label: 'Total Klip', val: '24', color: 'text-amber-400' },
                        { label: 'Viral', val: '8', color: 'text-rose-400' },
                        { label: 'Deep', val: '6', color: 'text-cyan-400' },
                      ].map(s => (
                        <div key={s.label} className="rounded-lg bg-white/[0.04] p-2.5 text-center">
                          <div className={`text-lg font-bold ${s.color}`}>{s.val}</div>
                          <div className="text-[10px] text-white/30">{s.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Chart area placeholders */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-lg bg-white/[0.04] p-3 h-36 flex items-center justify-center">
                        <BarChart3 className="w-12 h-12 text-violet-500/30" />
                      </div>
                      <div className="rounded-lg bg-white/[0.04] p-3 h-36 flex items-center justify-center">
                        <Activity className="w-12 h-12 text-fuchsia-500/30" />
                      </div>
                    </div>

                    {/* Clip list placeholder */}
                    <div className="space-y-2">
                      {['Klip 1 — Skor 92 🔥', 'Klip 2 — Skor 85', 'Klip 3 — Skor 78'].map((c, i) => (
                        <div key={i} className="flex items-center gap-2 rounded-lg bg-white/[0.04] px-3 py-2">
                          <Film className="w-3.5 h-3.5 text-white/30" />
                          <span className="text-[11px] text-white/40">{c}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Click to see demo overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/30 rounded-2xl">
                  <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 backdrop-blur-sm text-sm font-medium text-white/90">
                    <Play className="w-4 h-4" />
                    Lihat Demo Interaktif
                  </div>
                </div>
              </div>

              {/* Background glow behind mockup */}
              <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-r from-violet-600/20 via-fuchsia-600/20 to-cyan-600/20 blur-3xl" />
            </motion.div>
          </div>
        </div>
      </AnimatedSection>

      {/* ── FEATURES SECTION ── */}
      <AnimatedSection id="fitur" className="relative z-10 py-20 sm:py-28 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
              Fitur yang{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                Mengubah
              </span>{' '}
              Cara Kamu Membuat Konten
            </h2>
            <p className="text-white/40 max-w-xl mx-auto">
              Semua yang kamu butuhkan untuk mengubah video panjang menjadi konten viral, dalam satu platform.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                transition={{ delay: i * 0.1 }}
                className="group relative bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all duration-300 hover:scale-[1.02]"
              >
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-4 shadow-lg group-hover:shadow-xl transition-shadow`}>
                  <f.icon className="w-5 h-5 text-white" />
                </div>

                <h3 className="text-lg font-bold mb-2 text-white/90">{f.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{f.desc}</p>

                {/* Hover glow */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* ── HOW IT WORKS SECTION ── */}
      <AnimatedSection id="cara-kerja" className="relative z-10 py-20 sm:py-28 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
              Cara Kerja —{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                Semudah 1-2-3
              </span>
            </h2>
            <p className="text-white/40 max-w-xl mx-auto">
              Tiga langkah sederhana dari video panjang ke klip viral.
            </p>
          </motion.div>

          {/* Steps – horizontal on desktop, vertical on mobile */}
          <div className="relative">
            {/* Connecting line – desktop */}
            <div className="hidden lg:block absolute top-16 left-[16.67%] right-[16.67%] h-[2px] bg-gradient-to-r from-violet-500/30 via-fuchsia-500/30 to-cyan-500/30" />

            <div className="grid lg:grid-cols-3 gap-10 lg:gap-8">
              {steps.map((s, i) => (
                <motion.div
                  key={s.num}
                  variants={fadeUp}
                  transition={{ delay: i * 0.15 }}
                  className="relative flex flex-col items-center text-center"
                >
                  {/* Number circle */}
                  <div className="relative z-10 w-16 h-16 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-violet-500/25 mb-6">
                    {s.num}
                  </div>

                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                    <s.icon className="w-5 h-5 text-violet-400" />
                  </div>

                  <h3 className="text-lg font-bold mb-2 text-white/90">{s.title}</h3>
                  <p className="text-sm text-white/40 leading-relaxed max-w-xs">{s.desc}</p>

                  {/* Mobile vertical connector */}
                  {i < steps.length - 1 && (
                    <div className="lg:hidden w-[2px] h-10 bg-gradient-to-b from-fuchsia-500/30 to-transparent mt-6" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* ── DASHBOARD VISUALIZATION ── */}
      <AnimatedSection id="dashboard" className="relative z-10 py-20 sm:py-28 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
              Dashboard Analitik{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                Real-Time
              </span>
            </h2>
            <p className="text-white/40 max-w-xl mx-auto">
              Pantau performa klip kamu dengan visualisasi data yang interaktif dan detail.
            </p>
          </motion.div>

          {/* Dashboard container */}
          <motion.div
            variants={fadeUp}
            className="relative bg-white/[0.02] backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-8 overflow-hidden"
          >
            {/* Dashboard header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                  <BarChart3 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white/90">Dashboard Analitik</h3>
                  <p className="text-[11px] text-white/30">Update terakhir: barusan</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Live
                </span>
              </div>
            </div>

            {/* Top row: Score ring + stat cards */}
            <div className="grid lg:grid-cols-[280px_1fr] gap-6 mb-8">
              {/* Viral Score Ring */}
              <div className="flex flex-col items-center justify-center bg-white/[0.03] border border-white/5 rounded-xl p-6">
                <ViralScoreRing score={85} />
                <p className="mt-3 text-sm text-white/50">Potensi Viral Rata-rata</p>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 gap-4">
                <StatCard label="Rata-rata Skor" value="84" color="text-violet-400" />
                <StatCard label="Total Klip" value="24" color="text-amber-400" />
                <StatCard label="Klip Viral" value="8" color="text-rose-400" />
                <StatCard label="Klip Deep" value="6" color="text-cyan-400" />
              </div>
            </div>

            {/* Charts row */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Radar Chart */}
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4 sm:p-6">
                <h4 className="text-sm font-semibold text-white/70 mb-4">Profil Viralitas</h4>
                <ResponsiveContainer width="100%" height={280}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
                    <Radar
                      name="Skor"
                      dataKey="value"
                      stroke="#8b5cf6"
                      fill="#8b5cf6"
                      fillOpacity={0.2}
                      strokeWidth={2}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15,15,25,0.95)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        color: '#e2e8f0',
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Bar Chart */}
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4 sm:p-6">
                <h4 className="text-sm font-semibold text-white/70 mb-4">Perbandingan Skor Klip</h4>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={barData} barGap={4}>
                    <XAxis
                      dataKey="name"
                      tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                      axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      domain={[0, 100]}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15,15,25,0.95)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        color: '#e2e8f0',
                      }}
                    />
                    <Bar dataKey="viral" name="Viral" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="deep" name="Deep" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
                {/* Legend */}
                <div className="flex items-center justify-center gap-6 mt-3">
                  <div className="flex items-center gap-1.5 text-xs text-white/40">
                    <div className="w-2.5 h-2.5 rounded-sm bg-violet-500" /> Viral Shorts
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-white/40">
                    <div className="w-2.5 h-2.5 rounded-sm bg-cyan-500" /> Deep Insight
                  </div>
                </div>
              </div>
            </div>

            {/* Background decorative glow */}
            <div className="absolute -bottom-20 -right-20 w-[400px] h-[400px] rounded-full bg-violet-600/5 blur-[100px] pointer-events-none" />
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ── PRICING SECTION ── */}
      <AnimatedSection id="harga" className="relative z-10 py-20 sm:py-28 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
              Pilih Paket yang{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                Cocok untukmu
              </span>
            </h2>
            <p className="text-white/40 max-w-xl mx-auto">
              Mulai gratis, upgrade kapan saja. Tanpa kartu kredit.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-start">
            {pricingPlans.map((plan, i) => (
              <motion.div
                key={plan.name}
                variants={fadeUp}
                transition={{ delay: i * 0.1 }}
                className={`relative bg-white/[0.03] backdrop-blur-xl rounded-2xl p-6 sm:p-8 transition-all duration-300 hover:scale-[1.02] ${
                  plan.highlighted
                    ? 'border-2 border-violet-500/50 shadow-lg shadow-violet-500/10'
                    : 'border border-white/10'
                }`}
              >
                {/* Badge */}
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold mb-6 ${plan.badgeColor}`}>
                  {plan.badge}
                </span>

                <h3 className="text-xl font-bold text-white/90 mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-3xl font-extrabold text-white">{plan.price}</span>
                  {plan.period && <span className="text-sm text-white/40">{plan.period}</span>}
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map(feat => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-white/50">
                      <Check className="w-4 h-4 mt-0.5 text-violet-400 shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>

                <a
                  href="#"
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all hover:scale-105 ${
                    plan.highlighted
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg shadow-violet-500/25'
                      : 'bg-white/5 border border-white/10 text-white/70 hover:bg-white/10'
                  }`}
                >
                  {plan.cta}
                  <ChevronRight className="w-4 h-4" />
                </a>

                {/* Highlighted glow */}
                {plan.highlighted && (
                  <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-violet-500/10 via-transparent to-fuchsia-500/10 pointer-events-none" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* ── CTA SECTION ── */}
      <AnimatedSection className="relative z-10 py-20 sm:py-28 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div variants={fadeUp} className="relative bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-14 overflow-hidden">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
              Siap Membuat Konten{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                Viral?
              </span>
            </h2>
            <p className="text-white/40 max-w-lg mx-auto mb-8">
              Bergabung dengan 2,400+ kreator yang sudah menggunakan AI Clipper untuk mengubah video mereka menjadi klip yang mendunia.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href="#harga"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white transition-all hover:scale-105 shadow-lg shadow-violet-500/25"
              >
                Mulai Gratis Sekarang
                <ArrowRight className="w-5 h-5" />
              </a>
              <button
                onClick={() => setDemoOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-4 rounded-xl text-sm font-semibold border border-white/10 text-white/70 hover:bg-white/5 transition-all hover:scale-105 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                Lihat Demo
              </button>
            </div>

            {/* Decorative glow */}
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-violet-600/10 blur-[100px] pointer-events-none" />
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ── FOOTER ── */}
      <footer className="relative z-10 border-t border-white/5 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            {/* Logo + tagline */}
            <div className="flex flex-col items-center sm:items-start gap-2">
              <a href="#" className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                  <Zap className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-base font-bold bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                  AI Clipper
                </span>
              </a>
              <p className="text-xs text-white/30">Ubah video panjang jadi klip viral dengan AI</p>
            </div>

            {/* Links */}
            <div className="flex items-center gap-6">
              {navLinks.map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-xs text-white/30 hover:text-white/60 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <p className="text-xs text-white/20">&copy; 2026 AI Clipper. Semua hak dilindungi.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
