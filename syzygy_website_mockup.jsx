import React, { useEffect, useRef, useState } from 'react'
import { motion, useAnimation, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

// Persistent site-wide background matching the hero
function SiteBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Deep space base */}
      <div className="absolute inset-0 bg-[#0b1020]" />
      {/* Soft vertical gradient like the hero */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b1020] via-[#14193a] to-[#1a1446] opacity-90" />
      {/* Glows */}
      <div className="pointer-events-none absolute -z-10 blur-3xl opacity-30">
        <div className="w-96 h-96 rounded-full bg-indigo-500/40 absolute -top-24 -left-16" />
        <div className="w-[28rem] h-[28rem] rounded-full bg-fuchsia-500/40 absolute -bottom-24 -right-10" />
        <div className="w-[22rem] h-[22rem] rounded-full bg-cyan-400/25 absolute top-1/3 -right-20" />
      </div>
      {/* Subtle vignette */}
      <div className="absolute inset-0 pointer-events-none [box-shadow:inset_0_0_200px_rgba(0,0,0,0.35)]" />
    </div>
  )
}

function OrbitingSyzygy({ onComplete }: { onComplete?: () => void }) {
  const [phase, setPhase] = useState<'orbit' | 'align' | 'reveal'>('orbit')
  const c1 = useAnimation()
  const c2 = useAnimation()
  const c3 = useAnimation()
  const logo = useAnimation()

  const t1Ref = useRef<ReturnType<typeof setTimeout> | null>(null)
  const t2Ref = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimers = () => {
    if (t1Ref.current) clearTimeout(t1Ref.current)
    if (t2Ref.current) clearTimeout(t2Ref.current)
    t1Ref.current = null
    t2Ref.current = null
  }

  const startSequence = () => {
    clearTimers()
    setPhase('orbit')

    // reset
    c1.set({ x: 0, y: -140, scale: 1 })
    c2.set({ x: 120, y: 0, scale: 1 })
    c3.set({ x: -120, y: 0, scale: 1 })
    logo.set({ opacity: 0, scale: 0.9 })

    // === 20% faster overall ===
    const orbitDuration = 8 // (was 10s) => ~20% faster per loop
    const radius = 140
    const steps = 60
    const makeCircularPath = (offset: number) => {
      const xs = Array.from({ length: steps }, (_, i) => radius * Math.cos((2 * Math.PI * i) / steps + offset))
      const ys = Array.from({ length: steps }, (_, i) => radius * Math.sin((2 * Math.PI * i) / steps + offset))
      return { xs, ys }
    }

    const p1 = makeCircularPath(0)
    const p2 = makeCircularPath((2 * Math.PI) / 3)
    const p3 = makeCircularPath((4 * Math.PI) / 3)

    const orbit = { duration: orbitDuration, ease: 'linear', repeat: Infinity as const }
    c1.start({ x: p1.xs, y: p1.ys, transition: orbit })
    c2.start({ x: p2.xs, y: p2.ys, transition: orbit })
    c3.start({ x: p3.xs, y: p3.ys, transition: orbit })

    // Align after ~0.6 loops of the (faster) orbit => 0.6*8s = 4.8s
    t1Ref.current = setTimeout(() => {
      setPhase('align')
      const alignTween = { type: 'tween', duration: 1.28, ease: 'easeInOut' } // 20% faster from 1.6s
      c1.start({ x: -120, y: 0, scale: 1, transition: alignTween })
      c2.start({ x: 0, y: 0, scale: 1, transition: alignTween })
      c3.start({ x: 120, y: 0, scale: 1, transition: alignTween })

      // Reveal after alignment + 0.5s buffer (gap unchanged)
      t2Ref.current = setTimeout(() => {
        setPhase('reveal')
        const merge = { type: 'tween', duration: 0.96, ease: 'easeInOut' } // 20% faster from 1.2s
        c1.start({ x: -28, y: 0, scale: 0.92, transition: merge })
        c2.start({ x: 0, y: 0, scale: 1.06, transition: merge })
        c3.start({ x: 28, y: 0, scale: 0.92, transition: merge })
        logo.start({ opacity: 1, scale: 1, transition: { type: 'tween', duration: 0.8, ease: 'easeOut', delay: 0.06 } }).then(() => {
          onComplete && onComplete()
        })
      }, 1280 + 500) // align duration + 0.5s
    }, 4800)
  }

  useEffect(() => {
    startSequence()
    return () => clearTimers()
  }, [])

  return (
    <div className="relative w-[360px] h-[360px] mx-auto">
      {/* Orbital guide rings */}
      <div className="absolute inset-0 rounded-full border border-white/10" />
      <div className="absolute inset-6 rounded-full border border-white/10" />
      <div className="absolute inset-12 rounded-full border border-white/10" />

      {/* Orbiters */}
      <motion.div animate={c1} initial={{ x: 0, y: -140 }} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="w-20 h-20 rounded-full bg-indigo-400 shadow-[0_0_40px_rgba(99,102,241,0.45)]" />
      </motion.div>
      <motion.div animate={c2} initial={{ x: 120, y: 0 }} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="w-24 h-24 rounded-full bg-fuchsia-400 shadow-[0_0_40px_rgba(232,121,249,0.40)]" />
      </motion.div>
      <motion.div animate={c3} initial={{ x: -120, y: 0 }} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="w-16 h-16 rounded-full bg-cyan-400 shadow-[0_0_40px_rgba(34,211,238,0.40)]" />
      </motion.div>

      {/* Syzygy badge */}
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={logo} className="absolute inset-0 flex items-center justify-center">
        <motion.div
          aria-hidden="true"
          className="w-40 h-40 md:w-48 md:h-48 rounded-full border border-white/20 backdrop-blur-sm shadow-2xl flex items-center justify-center select-none"
          style={{
            background: 'linear-gradient(135deg, #2e026d 0%, #5b21b6 30%, #7c3aed 60%, #a855f7 100%)',
            backgroundSize: '200% 200%'
          }}
          animate={{ backgroundPosition: ['0% 50%', '100% 50%'] }}
          transition={{ duration: 6, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        >
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="text-center px-4 text-lg md:text-2xl font-semibold tracking-wide">
            SYZYGY
          </motion.span>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default function SyzygyServicesMockup() {
  const [unlocked, setUnlocked] = useState(false)

  return (
    <div className="min-h-screen text-white font-sans">
      <SiteBackground />

      {/* HERO */}
      <section className="relative flex flex-col items-center justify-center text-center py-28 md:py-36 px-6 overflow-hidden">
        <OrbitingSyzygy onComplete={() => setUnlocked(true)} />

        {/* Smooth content reveal after animation (kept mounted for buttery transition) */}
        <motion.div
          initial={false}
          animate={{ opacity: unlocked ? 1 : 0, y: unlocked ? 0 : 8, filter: unlocked ? 'blur(0px)' : 'blur(2px)' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="mt-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Align People, Process, and Data</h1>
          <p className="max-w-2xl text-base md:text-lg text-gray-300 mb-8">
            Syzygy helps teams ship AI that actually works — through audits, rapid prototypes, and intelligent workflow automation.
          </p>
          <Button className="bg-indigo-500 hover:bg-indigo-600 text-white text-lg px-6 py-3 rounded-xl">Book a Strategy Call</Button>
        </motion.div>
      </section>

      {/* SERVICES */}
      <motion.section
        initial={false}
        animate={{ opacity: unlocked ? 1 : 0, y: unlocked ? 0 : 12 }}
        transition={{ duration: 0.7, ease: 'easeOut', delay: 0.06 }}
        className="py-20 px-6 md:px-10 grid md:grid-cols-3 gap-6 md:gap-10"
      >
        {[{
          title: 'AI Audits',
          desc: 'We analyze your data and workflows to find high-impact AI opportunities.'
        }, {
          title: 'Automation Systems',
          desc: 'Custom-built AI tools that streamline repetitive engineering and operations tasks.'
        }, {
          title: 'Training & Enablement',
          desc: 'Upskill your team to think and build with AI responsibly and effectively.'
        }].map((service, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.5, ease: 'easeOut', delay: 0.05 * i }}>
            <Card className="bg-white/5 backdrop-blur-sm border-white/10 text-left shadow-xl rounded-2xl hover:scale-[1.02] transition">
              <CardContent className="p-8">
                <h3 className="text-2xl font-semibold mb-3 text-indigo-300">{service.title}</h3>
                <p className="text-gray-200/90 text-base">{service.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.section>

      {/* PROOF */}
      <motion.section
        initial={false}
        animate={{ opacity: unlocked ? 1 : 0, y: unlocked ? 0 : 12 }}
        transition={{ duration: 0.7, ease: 'easeOut', delay: 0.12 }}
        className="py-20 px-6 md:px-10 text-center"
      >
        <h2 className="text-4xl font-bold mb-6">Trusted by Builders & Operators</h2>
        <p className="text-gray-300 mb-10">From manufacturing to education, our clients use Syzygy to unlock scalable automation.</p>
        <div className="grid md:grid-cols-3 gap-6 md:gap-10">
          {[1, 2, 3].map(i => (
            <Card key={i} className="bg-white/5 backdrop-blur-sm border-white/10 text-left rounded-2xl">
              <CardContent className="p-6">
                <h4 className="text-xl font-semibold text-indigo-300 mb-2">Case Study {i}</h4>
                <p className="text-gray-200/90 text-sm">Reduced quoting time by 70% through AI-powered spec parsing and risk analysis.</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.section>

      {/* FOOTER */}
      <motion.footer
        initial={false}
        animate={{ opacity: unlocked ? 1 : 0, y: unlocked ? 0 : 12 }}
        transition={{ duration: 0.7, ease: 'easeOut', delay: 0.18 }}
        className="bg-transparent py-10 text-center text-gray-400"
      >
        <p>© 2025 Syzygy Services. All rights reserved.</p>
      </motion.footer>
    </div>
  )
}
