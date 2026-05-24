import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'motion/react';
import { Building2, Wallet, ShieldCheck, ArrowRight, User, CheckCircle2, Lock, Globe, Zap } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useWeb3 } from '../context/Web3Context';
import { Badge } from '../components/ui/badge';

// ─── Animation Variants ────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.13 } }
};

const fadeLeft = {
  hidden: { opacity: 0, x: -40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }
};

const fadeRight = {
  hidden: { opacity: 0, x: 40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }
};

// ─── Scroll-animated section wrapper ──────────────────────────────────────────
const heroParticles = [
  { x: 12, y: 22, size: 5, depth: 0.4, delay: 0 },
  { x: 18, y: 46, size: 2, depth: 0.55, delay: 0.4 },
  { x: 26, y: 68, size: 3, depth: 0.7, delay: 1.2 },
  { x: 34, y: 36, size: 2, depth: 0.5, delay: 2.6 },
  { x: 42, y: 18, size: 4, depth: 0.5, delay: 2.1 },
  { x: 50, y: 54, size: 3, depth: 0.75, delay: 1.5 },
  { x: 62, y: 74, size: 3, depth: 0.8, delay: 0.7 },
  { x: 68, y: 16, size: 2, depth: 0.6, delay: 3.2 },
  { x: 78, y: 28, size: 5, depth: 0.45, delay: 1.7 },
  { x: 82, y: 82, size: 2, depth: 0.7, delay: 2.3 },
  { x: 88, y: 58, size: 3, depth: 0.65, delay: 2.8 },
  { x: 94, y: 40, size: 2, depth: 0.5, delay: 0.9 },
];

function ScrollReveal({ children, className = '', delay = 0, variant = fadeUp }: any) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      variants={variant}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export function Home() {
  const { account, connectWallet, isConnecting } = useWeb3();
  const heroRef = useRef<HTMLElement>(null);
  const [cursorOffset, setCursorOffset] = useState({ x: 0, y: 0 });
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const handleHeroPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setCursorOffset({
      x: ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
      y: ((event.clientY - bounds.top) / bounds.height - 0.5) * 2,
    });
  };

  return (
    <div className="flex flex-col w-full overflow-hidden bg-white">

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <section
        ref={heroRef}
        className="relative min-h-[90vh] flex items-center overflow-hidden bg-white border-b border-slate-200"
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={() => setCursorOffset({ x: 0, y: 0 })}
      >
        {/* Subtle grid background */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#e2e8f020_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f020_1px,transparent_1px)] bg-[size:40px_40px]" />
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {heroParticles.map((particle, index) => (
            <span
              key={index}
              className="hero-particle absolute rounded-full bg-blue-700/20 ring-1 ring-blue-700/10"
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                width: particle.size,
                height: particle.size,
                animationDelay: `${particle.delay}s`,
                transform: `translate3d(calc(-50% + ${cursorOffset.x * particle.depth * 18}px), calc(-50% + ${cursorOffset.y * particle.depth * 18}px), 0)`,
              }}
            />
          ))}
        </div>
        {/* Parallax blue accent */}
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="absolute inset-0 -z-10 pointer-events-none"
        >
          <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-50 clip-hero" />
        </motion.div>

        <div className="w-full px-4 sm:px-8 lg:px-16 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center max-w-7xl mx-auto">
            {/* Left */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="flex flex-col"
            >


              <motion.h1
                variants={fadeUp}
                className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.07] mb-6"
              >
                Academic Credentials.{' '}
                <span className="text-blue-700">Verified Instantly.</span>
              </motion.h1>

              <motion.p variants={fadeUp} className="text-xl text-slate-600 mb-10 max-w-xl leading-relaxed">
                A tamper-proof institutional platform for issuing, managing, and verifying academic records — trusted by universities, governments, and employers worldwide.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4">
                {!account ? (
                  <>
                    <Button
                      onClick={() => connectWallet('demo')}
                      disabled={isConnecting}
                      size="lg"
                      className="h-13 px-8 text-base font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white shadow-sm transition-all hover:shadow-blue-200 hover:shadow-lg w-full sm:w-auto"
                    >
                      Try Demo Mode
                    </Button>
                    <Button
                      onClick={() => connectWallet('web3')}
                      disabled={isConnecting}
                      size="lg"
                      variant="outline"
                      className="h-13 px-8 text-base font-semibold rounded-lg border-slate-300 text-slate-700 hover:bg-slate-50 bg-white shadow-sm transition-all w-full sm:w-auto"
                    >
                      {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                    </Button>
                  </>
                ) : (
                  <>
                    <Link to="/issuer" className="w-full sm:w-auto">
                      <Button size="lg" className="h-13 px-8 text-base font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white shadow-sm w-full">
                        Start Issuing <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                    <Link to="/verifier" className="w-full sm:w-auto">
                      <Button size="lg" variant="outline" className="h-13 px-8 text-base font-semibold rounded-lg border-slate-300 text-slate-700 hover:bg-slate-50 bg-white shadow-sm w-full">
                        Verify Credential
                      </Button>
                    </Link>
                  </>
                )}
              </motion.div>

              <motion.div variants={fadeUp} className="flex items-center gap-6 mt-10 pt-10 border-t border-slate-100">
                {[['SOC 2 Compliant', CheckCircle2], ['Zero-Knowledge Proof', Lock], ['GDPR Ready', Globe]].map(([label, Icon]: any) => (
                  <div key={label as string} className="flex items-center gap-2 text-sm text-slate-500">
                    <Icon className="w-4 h-4 text-blue-600" />
                    <span>{label}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right: Interactive credential card */}
            <motion.div
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:block"
            >
              <motion.div
                whileHover={{ y: -6, boxShadow: '0 24px 48px -12px rgba(29,78,216,0.15)' }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                className="bg-white rounded-xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-slate-200 overflow-hidden"
              >
                <div className="h-1 w-full bg-blue-700" />
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                      <span className="font-semibold text-slate-900">Official Academic Record</span>
                    </div>
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.8 }}
                    >
                      <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 px-3 py-1 text-xs font-bold">✓ Verified Authentic</Badge>
                    </motion.div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Student Name</p>
                      <p className="text-2xl font-bold text-slate-900">Edwin Msilimba</p>
                    </div>
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Degree</p>
                        <p className="font-semibold text-slate-900">B.S. Computer Science</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Institution</p>
                        <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <Building2 className="w-4 h-4 text-slate-400" />
                          Stanford University
                        </p>
                      </div>
                    </div>
                    <div className="pt-5 border-t border-slate-100">
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-2">Blockchain Hash</p>
                      <p className="font-mono text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200 truncate">
                        0x7f83b165...200126d9069
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── STATS TICKER ──────────────────────────────────────────────────────── */}
      <section className="py-5 bg-blue-700 border-y border-blue-800 overflow-hidden">
        <div className="flex items-center">
          <div className="animate-ticker flex items-center whitespace-nowrap gap-0">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center shrink-0">
                <TickerStat number="10M+" label="Credentials Issued" />
                <TickerDot />
                <TickerStat number="500+" label="Universities" />
                <TickerDot />
                <TickerStat number="< 1s" label="Verification Time" />
                <TickerDot />
                <TickerStat number="100%" label="Tamper-Proof" />
                <TickerDot />
              </div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.333%); }
        }
        .animate-ticker {
          animation: ticker 22s linear infinite;
        }
        .animate-ticker:hover {
          animation-play-state: paused;
        }
        .hero-particle {
          animation: particle-drift 8s ease-in-out infinite;
          transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        @keyframes particle-drift {
          0%, 100% { opacity: 0.22; margin-top: 0; }
          50% { opacity: 0.42; margin-top: -10px; }
        }
      `}</style>

      {/* ── TRUSTED BY ─────────────────────────────────────────────────────────── */}
      <section className="py-14 bg-white border-b border-slate-100">
        <ScrollReveal className="w-full px-4 sm:px-8 lg:px-16 text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-8">Trusted by leading institutions worldwide</p>
          <div className="flex flex-wrap justify-center items-center gap-10 md:gap-20 opacity-40 grayscale">
            {['Stanford', 'MIT', 'Oxford', 'Cambridge', 'Harvard'].map((name) => (
              <motion.span
                key={name}
                whileHover={{ opacity: 1, scale: 1.08 }}
                className="text-2xl font-black font-serif text-slate-800 cursor-default transition-all"
              >
                {name}
              </motion.span>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────────────────── */}
      <section className="py-28 bg-slate-50 border-b border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto">
          <ScrollReveal className="text-center mb-16">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-3">The Process</p>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Verification Workflow</h2>
            <p className="text-lg text-slate-600 max-w-xl mx-auto">A structured, blockchain-secured process from issuance to instant verification.</p>
          </ScrollReveal>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              { step: '01', icon: Building2, title: 'Institution Issues', desc: 'University mints a cryptographic proof of the academic record to the immutable blockchain ledger.' },
              { step: '02', icon: Wallet, title: 'Student Receives', desc: 'The student receives their verifiable credential and controls who they share it with.' },
              { step: '03', icon: ShieldCheck, title: 'Employer Verifies', desc: 'Any employer can instantly verify authenticity in under a second — no middlemen.' },
            ].map((item) => (
              <motion.div key={item.step} variants={fadeUp}>
                <motion.div
                  whileHover={{ y: -6, boxShadow: '0 20px 40px -8px rgba(0,0,0,0.08)' }}
                  transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                  className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm relative h-full flex flex-col"
                >
                  <div className="text-[11px] font-black tracking-widest text-blue-600 mb-6">{item.step}</div>
                  <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center mb-5 text-slate-500">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-slate-600 leading-relaxed text-sm">{item.desc}</p>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FEATURES SPLIT ────────────────────────────────────────────────────── */}
      <section className="py-28 bg-white border-b border-slate-200 overflow-hidden">
        <div className="w-full px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <ScrollReveal variant={fadeLeft}>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-3">Why Blockchain?</p>
              <h2 className="text-4xl font-bold text-slate-900 mb-6">Immutable. Instant. Trustworthy.</h2>
              <p className="text-lg text-slate-600 leading-relaxed mb-8">
                Traditional credential verification takes days and requires trusting third-party services. Blockchain eliminates the middle layer entirely — every record is cryptographically anchored and publicly auditable.
              </p>
              <div className="space-y-4">
                {[
                  ['No more fraud', 'Credentials are cryptographically impossible to forge.'],
                  ['Instant verification', 'From hours to milliseconds — anywhere in the world.'],
                  ['Student owns their data', 'Records belong to the graduate, not the institution.'],
                ].map(([title, desc]) => (
                  <motion.div
                    key={title}
                    whileHover={{ x: 4 }}
                    className="flex items-start gap-4 p-4 rounded-lg hover:bg-slate-50 transition-colors cursor-default"
                  >
                    <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-700" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">{title}</p>
                      <p className="text-slate-500 text-sm">{desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal variant={fadeRight}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 150, damping: 20 }}
                className="bg-slate-900 rounded-xl p-8 font-mono text-sm overflow-hidden border border-slate-700"
              >
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="ml-2 text-slate-500 text-xs">verification.json</span>
                </div>
                <div className="space-y-2 text-xs leading-6">
                  <p><span className="text-blue-400">{"{"}</span></p>
                  <p className="pl-4"><span className="text-emerald-400">"status"</span>: <span className="text-amber-300">"VERIFIED"</span>,</p>
                  <p className="pl-4"><span className="text-emerald-400">"studentName"</span>: <span className="text-amber-300">"Edwin Msilimba"</span>,</p>
                  <p className="pl-4"><span className="text-emerald-400">"degree"</span>: <span className="text-amber-300">"B.S. Computer Science"</span>,</p>
                  <p className="pl-4"><span className="text-emerald-400">"institution"</span>: <span className="text-amber-300">"Stanford University"</span>,</p>
                  <p className="pl-4"><span className="text-emerald-400">"issuerVerified"</span>: <span className="text-blue-300">true</span>,</p>
                  <p className="pl-4"><span className="text-emerald-400">"hash"</span>: <span className="text-slate-400">"0x7f83b165..."</span>,</p>
                  <p className="pl-4"><span className="text-emerald-400">"timestamp"</span>: <span className="text-amber-300">"2024-06-15T09:41:02Z"</span></p>
                  <p><span className="text-blue-400">{"}"}</span></p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-700 flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 text-xs font-bold">Verified in 0.4s · Block #19,284,731</span>
                </div>
              </motion.div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ── PORTAL CARDS ──────────────────────────────────────────────────────── */}
      <section className="py-28 bg-slate-50">
        <div className="w-full px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto">
          <ScrollReveal className="text-center mb-16">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-3">Platform Portals</p>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">One Platform. Every Stakeholder.</h2>
            <p className="text-lg text-slate-600 max-w-xl mx-auto">Dedicated interfaces built for every participant in the academic credential ecosystem.</p>
          </ScrollReveal>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              { to: '/issuer', icon: Building2, title: 'Issuer Portal', tag: 'For Universities', desc: 'Issue, revoke, and manage verified digital credentials with full audit trail.' },
              { to: '/student', icon: User, title: 'Student Portal', tag: 'For Graduates', desc: 'Own your credentials. Share them instantly. Control your academic identity.' },
              { to: '/verifier', icon: ShieldCheck, title: 'Verifier Portal', tag: 'For Employers', desc: 'Verify credential authenticity in under a second. No account needed.' },
            ].map((item, i) => (
              <motion.div key={item.to} variants={fadeUp}>
                <Link to={item.to} className="block group h-full">
                  <motion.div
                    whileHover={{ y: -8, boxShadow: '0 24px 48px -12px rgba(29,78,216,0.12)' }}
                    transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                    className="h-full p-8 rounded-xl border border-slate-200 bg-white flex flex-col overflow-hidden relative"
                  >
                    {/* Hover blue accent line */}
                    <motion.div
                      className="absolute top-0 left-0 right-0 h-0.5 bg-blue-600"
                      initial={{ scaleX: 0 }}
                      whileHover={{ scaleX: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                    <div className="text-[10px] font-bold uppercase tracking-widest text-blue-600 mb-5">{item.tag}</div>
                    <motion.div
                      className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center mb-5 text-slate-500"
                      whileHover={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}
                      transition={{ duration: 0.2 }}
                    >
                      <item.icon className="w-6 h-6 group-hover:text-blue-600 transition-colors" />
                    </motion.div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed flex-grow">{item.desc}</p>
                    <div className="flex items-center text-sm font-bold text-blue-700 mt-6">
                      Access Portal
                      <motion.span
                        className="ml-2 inline-block"
                        animate={{ x: [0, 4, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.3 }}
                      >
                        <ArrowRight className="w-4 h-4" />
                      </motion.span>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CTA BANNER ────────────────────────────────────────────────────────── */}
      {!account && (
        <section className="py-20 bg-blue-700">
          <ScrollReveal className="w-full px-4 sm:px-8 lg:px-16 text-center max-w-3xl mx-auto">
            <h2 className="text-4xl font-bold text-white mb-4">Ready to get started?</h2>
            <p className="text-blue-200 text-lg mb-8">Join hundreds of institutions already issuing tamper-proof credentials on the blockchain.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Button
                  onClick={() => connectWallet('demo')}
                  size="lg"
                  className="px-10 h-12 font-semibold bg-white text-blue-700 hover:bg-blue-50 rounded-lg shadow-sm"
                >
                  Try Demo Mode
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link to="/verifier">
                  <Button size="lg" variant="outline" className="px-10 h-12 font-semibold border-white text-white bg-transparent hover:bg-blue-800 rounded-lg">
                    Verify a Credential
                  </Button>
                </Link>
              </motion.div>
            </div>
          </ScrollReveal>
        </section>
      )}
    </div>
  );
}

// ─── Ticker Helpers ─────────────────────────────────────────────────────────
function TickerStat({ number, label }: { number: string; label: string }) {
  return (
    <div className="flex items-center space-x-4 px-10 py-1">
      <span className="text-2xl font-extrabold text-white tracking-tight">{number}</span>
      <span className="text-sm font-semibold text-blue-200 uppercase tracking-widest">{label}</span>
    </div>
  );
}

function TickerDot() {
  return <span className="text-blue-400 text-lg font-bold px-2">◆</span>;
}
