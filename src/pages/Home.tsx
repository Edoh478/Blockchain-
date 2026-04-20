import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Building2, Wallet, ShieldCheck, ArrowRight, Lock, Zap, Globe, CheckCircle2, ChevronRight, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useWeb3 } from '../context/Web3Context';
import { generateHeroImage, getHeroImage } from '../lib/imageGenerator';

export function Home() {
  const { account, isDemoMode, connectWallet, isConnecting } = useWeb3();
  const [heroImage, setHeroImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchHeroImage = async () => {
      try {
        // First try to get from DB
        let image = await getHeroImage();
        
        // If not in DB, generate it (initial setup)
        if (!image) {
          image = await generateHeroImage();
        }
        
        if (image) setHeroImage(image);
      } catch (error) {
        console.error("Failed to fetch hero image:", error);
      }
    };
    fetchHeroImage();
  }, []);

  return (
    <div className="flex flex-col w-full overflow-hidden">
      {/* Hero Section - Redesigned to match Bento Grid style */}
      <section className="relative pt-24 pb-20 lg:pt-32 lg:pb-32 overflow-hidden bg-white text-slate-900">
        {/* Background decorations */}
        <div className="absolute inset-0 -z-10">
          {heroImage ? (
            <div className="absolute inset-0">
              <img 
                src={heroImage} 
                alt="Hero Background" 
                className="w-full h-full object-cover opacity-10"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white"></div>
            </div>
          ) : (
            <>
              <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/4 w-[800px] h-[800px] bg-indigo-500/5 rounded-full blur-[120px]"></div>
              <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-violet-500/5 rounded-full blur-[100px]"></div>
            </>
          )}
        </div>

        <div className="container mx-auto px-4 max-w-5xl relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative bg-slate-50 rounded-[3rem] p-8 md:p-16 border border-slate-100 overflow-hidden group"
          >
            {/* Decorative blobs like in Bento Grid */}
            <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-100/50 rounded-full blur-3xl -mr-32 -mt-32 transition-transform group-hover:scale-110 duration-1000"></div>
            <div className="absolute left-0 bottom-0 w-80 h-80 bg-violet-100/50 rounded-full blur-3xl -ml-32 -mb-32 transition-transform group-hover:scale-110 duration-1000"></div>

            <div className="relative z-10 flex flex-col items-center text-center">
              {!account && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-8 px-4 py-2 bg-amber-50 border border-amber-200 rounded-full flex items-center text-amber-700 text-sm font-medium shadow-sm"
                >
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Not Connected. Use Demo Mode or Connect Wallet to start.
                </motion.div>
              )}
              
              {account && isDemoMode && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-8 px-4 py-2 bg-indigo-50 border border-indigo-200 rounded-full flex items-center text-indigo-700 text-sm font-medium shadow-sm"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  You are currently in Demo Mode. Transactions are simulated.
                </motion.div>
              )}

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
                className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight mb-8 leading-[0.95] text-slate-900"
              >
                Trustless <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
                  Verification
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                className="text-xl md:text-2xl text-slate-600 leading-relaxed mb-12 max-w-2xl mx-auto font-medium"
              >
                Issue, manage, and verify academic credentials instantly using blockchain technology. Zero fraud, zero delays, complete ownership.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
              >
                {!account ? (
                  <>
                    <Button 
                      onClick={() => connectWallet('demo')} 
                      disabled={isConnecting}
                      size="lg" 
                      className="w-full sm:w-auto h-16 px-10 text-lg font-bold rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all"
                    >
                      Try Demo Mode
                    </Button>
                    <Button 
                      onClick={() => connectWallet('web3')} 
                      disabled={isConnecting}
                      size="lg" 
                      variant="outline"
                      className="w-full sm:w-auto h-16 px-10 text-lg font-bold rounded-2xl border-slate-200 text-slate-900 hover:bg-white transition-all bg-white shadow-sm"
                    >
                      {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                    </Button>
                  </>
                ) : (
                  <>
                    <Link to="/issuer" className="w-full sm:w-auto">
                      <Button size="lg" className="w-full h-16 px-10 text-lg font-bold rounded-2xl bg-slate-900 text-white hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all">
                        Start Issuing <ArrowRight className="ml-2 h-5 w-5" />
                      </Button>
                    </Link>
                    <Link to="/verifier" className="w-full sm:w-auto">
                      <Button size="lg" variant="outline" className="w-full h-16 px-10 text-lg font-bold rounded-2xl border-slate-200 text-slate-900 hover:bg-white transition-all bg-white shadow-sm">
                        Verify Now
                      </Button>
                    </Link>
                  </>
                )}
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="mt-16 flex flex-col items-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-400"
              >
                <p>Trusted by <span className="text-slate-900">500+</span> institutions globally</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats / Trust Section - Redesigned to match Bento style */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="relative bg-slate-50 rounded-[2.5rem] p-8 md:p-12 border border-slate-100 overflow-hidden group">
            {/* Small corner gradients */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-100/40 rounded-full blur-2xl -mr-16 -mt-16 transition-transform group-hover:scale-110 duration-700"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-violet-100/40 rounded-full blur-2xl -ml-16 -mb-16 transition-transform group-hover:scale-110 duration-700"></div>
            
            <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <StatBox number="10k+" label="Credentials Issued" color="text-indigo-600" />
              <StatBox number="500+" label="Universities" color="text-violet-600" />
              <StatBox number="< 1s" label="Verification Time" color="text-emerald-600" />
              <StatBox number="100%" label="Tamper-Proof" color="text-blue-600" />
            </div>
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

function StatBox({ number, label, color = 'text-slate-900' }: { number: string, label: string, color?: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-4">
      <span className={`text-4xl md:text-5xl font-black mb-3 tracking-tight ${color}`}>{number}</span>
      <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{label}</span>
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
