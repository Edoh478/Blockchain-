import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Building2, Wallet, ShieldCheck, ArrowRight, Lock, Zap, Globe, CheckCircle2, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/button';

export function Home() {
  return (
    <div className="flex flex-col w-full overflow-hidden">
      {/* Hero Section - Redesigned Split Layout */}
      <section className="relative pt-24 pb-20 lg:pt-32 lg:pb-32 overflow-hidden bg-[#0a0a0a] text-white">
        {/* Background decorations */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/4 w-[800px] h-[800px] bg-indigo-500/15 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-violet-500/15 rounded-full blur-[100px]"></div>
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        </div>

        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-8 items-center">
            
            {/* Left Content */}
            <div className="max-w-2xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm font-medium mb-8"
              >
                <Zap className="w-4 h-4" />
                <span>The new standard for academic credentials</span>
              </motion.div>
              
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
                className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.05]"
              >
                Trustless <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
                  Verification
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                className="text-lg md:text-xl text-slate-400 leading-relaxed mb-10 max-w-xl"
              >
                Issue, manage, and verify academic credentials instantly using blockchain technology. Zero fraud, zero delays, complete ownership.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
                className="flex flex-col sm:flex-row items-center gap-4"
              >
                <Link to="/issuer" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full h-14 px-8 text-base rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_0_40px_-10px_rgba(79,70,229,0.5)] border border-indigo-500/50 transition-all">
                    Start Issuing <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/verifier" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full h-14 px-8 text-base rounded-full border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white transition-all bg-slate-900/50 backdrop-blur-sm">
                    Verify a Credential
                  </Button>
                </Link>
                <Link to="/directory" className="hidden sm:block w-full sm:w-auto">
                  <Button size="lg" variant="ghost" className="w-full h-14 px-8 text-base rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-all">
                    Directory
                  </Button>
                </Link>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="mt-12 flex items-center gap-4 text-sm text-slate-400"
              >
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-[#0a0a0a] bg-slate-800 flex items-center justify-center overflow-hidden">
                      <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="User" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
                <p>Trusted by <span className="text-white font-medium">500+</span> institutions globally</p>
              </motion.div>
            </div>

            {/* Right Visual / Graphic */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
              className="relative hidden lg:block"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-violet-500/20 rounded-[2.5rem] blur-2xl transform rotate-3"></div>
              <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-[2rem] p-8 shadow-2xl overflow-hidden">
                {/* Simulated App UI */}
                <div className="flex items-center justify-between mb-8 border-b border-slate-800 pb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 shadow-inner">
                      <ShieldCheck className="w-6 h-6 text-indigo-400" />
                    </div>
                    <div>
                      <div className="text-base font-medium text-slate-200">Verification Status</div>
                      <div className="text-sm text-slate-500 font-mono">Live Network</div>
                    </div>
                  </div>
                  <div className="px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium flex items-center gap-2 shadow-[0_0_15px_-3px_rgba(16,185,129,0.3)]">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                    Verified
                  </div>
                </div>
                
                <div className="space-y-4">
                  {[
                    { label: 'Credential Hash', value: '0x8f...3b9a', icon: Lock },
                    { label: 'Issuer', value: 'Stanford University', icon: Building2 },
                    { label: 'Recipient', value: 'Alex Johnson', icon: Wallet },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-5 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800/60 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-slate-900/50">
                          <item.icon className="w-4 h-4 text-slate-400" />
                        </div>
                        <span className="text-sm text-slate-400">{item.label}</span>
                      </div>
                      <span className="text-sm font-medium text-slate-200">{item.value}</span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-8 pt-6 border-t border-slate-800">
                  <div className="flex justify-between items-end mb-3">
                    <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Network Sync</span>
                    <span className="text-xs text-indigo-400 font-mono">100%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 w-full animate-[shimmer_2s_infinite]"></div>
                  </div>
                  <div className="mt-4 flex justify-between text-xs text-slate-500 font-mono">
                    <span>Block: 14,239,011</span>
                    <span>Confirmations: 24</span>
                  </div>
                </div>
              </div>
              
              {/* Floating Element */}
              <motion.div 
                animate={{ y: [-10, 10, -10] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -right-10 -bottom-10 bg-slate-800/90 backdrop-blur-md border border-slate-700 p-5 rounded-2xl shadow-2xl flex items-center gap-4 z-20"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-200">Zero Fraud</div>
                  <div className="text-xs text-slate-400">Cryptographically secured</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats / Trust Section */}
      <section className="py-10 border-b border-slate-800 bg-[#0a0a0a]">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-slate-800">
            <StatBox number="10k+" label="Credentials Issued" dark />
            <StatBox number="500+" label="Universities" dark />
            <StatBox number="< 1s" label="Verification Time" dark />
            <StatBox number="100%" label="Tamper-Proof" dark />
          </div>
        </div>
      </section>


      {/* Role Portals */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">One Platform, Three Experiences</h2>
            <p className="text-lg text-slate-600">Tailored portals designed specifically for the needs of issuers, students, and verifiers.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <RoleCard
              to="/issuer"
              icon={Building2}
              title="Issuer Portal"
              description="Universities and institutions can issue, revoke, and manage digital credentials securely on-chain."
              color="bg-blue-50 text-blue-600"
              borderColor="hover:border-blue-200"
              delay={0.1}
            />
            <RoleCard
              to="/student"
              icon={Wallet}
              title="Student Wallet"
              description="Students own their data. Store, manage, and share verifiable proofs of education with anyone."
              color="bg-indigo-50 text-indigo-600"
              borderColor="hover:border-indigo-200"
              delay={0.2}
            />
            <RoleCard
              to="/verifier"
              icon={ShieldCheck}
              title="Verifier Portal"
              description="Employers can instantly verify the authenticity and origin of academic credentials with zero friction."
              color="bg-emerald-50 text-emerald-600"
              borderColor="hover:border-emerald-200"
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-24 bg-white border-b border-slate-100">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">How BlockCreds Works</h2>
            <p className="text-lg text-slate-600">A seamless, trustless flow from issuance to verification.</p>
          </div>

          <div className="relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 z-0"></div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center relative">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold absolute -top-6 left-1/2 -translate-x-1/2 shadow-lg shadow-blue-200">1</div>
                <div className="mt-6 mb-4 flex justify-center text-blue-600"><Building2 className="w-10 h-10" /></div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Institution Issues</h3>
                <p className="text-slate-600">A verified university mints a cryptographic proof of the degree to the blockchain.</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center relative">
                <div className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl font-bold absolute -top-6 left-1/2 -translate-x-1/2 shadow-lg shadow-indigo-200">2</div>
                <div className="mt-6 mb-4 flex justify-center text-indigo-600"><Wallet className="w-10 h-10" /></div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Student Receives</h3>
                <p className="text-slate-600">The student receives the credential in their wallet and can share a public verification link.</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center relative">
                <div className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center text-xl font-bold absolute -top-6 left-1/2 -translate-x-1/2 shadow-lg shadow-emerald-200">3</div>
                <div className="mt-6 mb-4 flex justify-center text-emerald-600"><ShieldCheck className="w-10 h-10" /></div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Employer Verifies</h3>
                <p className="text-slate-600">Employers scan the QR code or enter the hash to instantly verify authenticity.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Why Blockchain for Education?</h2>
            <p className="text-lg text-slate-600 max-w-2xl">Traditional credentialing is slow, prone to fraud, and siloed. BlockCreds fixes this.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-slate-50 rounded-3xl p-8 border border-slate-100 flex flex-col justify-center relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-100 rounded-full blur-3xl -mr-20 -mt-20 transition-transform group-hover:scale-110"></div>
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-indigo-600 mb-6">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">Cryptographically Secure</h3>
                <p className="text-slate-600 text-lg max-w-md">Credentials are hashed and anchored to the blockchain. Once issued, they cannot be forged, altered, or destroyed by malicious actors.</p>
              </div>
            </div>
            
            <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 flex flex-col justify-center relative overflow-hidden group">
              <div className="absolute right-0 bottom-0 w-40 h-40 bg-emerald-100 rounded-full blur-3xl -mr-10 -mb-10 transition-transform group-hover:scale-110"></div>
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-emerald-600 mb-6">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Instant Verification</h3>
                <p className="text-slate-600">Reduce verification time from weeks to milliseconds. No more calling universities.</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 flex flex-col justify-center relative overflow-hidden group">
              <div className="absolute left-0 bottom-0 w-40 h-40 bg-violet-100 rounded-full blur-3xl -ml-10 -mb-10 transition-transform group-hover:scale-110"></div>
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-violet-600 mb-6">
                  <Globe className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Self-Sovereign</h3>
                <p className="text-slate-600">Students own their data in their personal wallets, independent of the issuing institution.</p>
              </div>
            </div>

            <div className="md:col-span-2 bg-slate-900 rounded-3xl p-8 border border-slate-800 flex flex-col justify-center relative overflow-hidden group text-white">
              <div className="absolute right-0 top-1/2 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -mr-20 -translate-y-1/2 transition-transform group-hover:scale-110"></div>
              <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                <div>
                  <h3 className="text-2xl font-bold mb-3">Ready to modernize your credentials?</h3>
                  <p className="text-slate-400 text-lg max-w-md">Join hundreds of institutions already using BlockCreds to issue verifiable degrees.</p>
                </div>
                <Link to="/issuer">
                  <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100 rounded-full px-8">
                    Get Started <ChevronRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatBox({ number, label, dark = false }: { number: string, label: string, dark?: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center p-4">
      <span className={`text-3xl md:text-4xl font-extrabold mb-2 ${dark ? 'text-white' : 'text-slate-900'}`}>{number}</span>
      <span className={`text-sm font-medium uppercase tracking-wider ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</span>
    </div>
  );
}

function RoleCard({ to, icon: Icon, title, description, color, borderColor, delay }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5, delay }}
      className="h-full"
    >
      <Link to={to} className="block h-full group">
        <div className={`h-full p-8 rounded-3xl border border-slate-200 bg-white hover:shadow-xl transition-all duration-300 ${borderColor} flex flex-col`}>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${color} transition-transform group-hover:scale-110 duration-300`}>
            <Icon className="w-7 h-7" />
          </div>
          <h3 className="text-2xl font-bold mb-3 text-slate-900 group-hover:text-indigo-600 transition-colors">{title}</h3>
          <p className="text-slate-600 text-base mb-8 leading-relaxed flex-grow">{description}</p>
          <div className="flex items-center text-sm font-bold text-indigo-600 mt-auto">
            Enter Portal <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform duration-300" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
