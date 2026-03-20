import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ShieldCheck, Search, CheckCircle2, XCircle, AlertTriangle, FileText, Building2, User, Calendar, GraduationCap, ScanLine, Fingerprint, Clock, ExternalLink } from 'lucide-react';
import { shortenAddress } from '../lib/utils';
import { Link } from 'react-router-dom';

export function VerifierDashboard() {
  const { verifyCredential } = useWeb3();
  const [hashInput, setHashInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [recentVerifications, setRecentVerifications] = useState<{hash: string, isValid: boolean, timestamp: number, name?: string}[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('recentVerifications');
    if (saved) {
      try {
        setRecentVerifications(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hashInput.trim()) return;
    
    setIsVerifying(true);
    setResult(null);
    
    try {
      const res = await verifyCredential(hashInput.trim());
      setResult(res);
      
      const newRecent = [
        { hash: hashInput.trim(), isValid: res.isValid, timestamp: Date.now(), name: res.data?.studentName },
        ...recentVerifications.filter(v => v.hash !== hashInput.trim())
      ].slice(0, 5);
      
      setRecentVerifications(newRecent);
      localStorage.setItem('recentVerifications', JSON.stringify(newRecent));
    } catch (err: any) {
      setResult({ isValid: false, error: err.message });
      
      const newRecent = [
        { hash: hashInput.trim(), isValid: false, timestamp: Date.now() },
        ...recentVerifications.filter(v => v.hash !== hashInput.trim())
      ].slice(0, 5);
      
      setRecentVerifications(newRecent);
      localStorage.setItem('recentVerifications', JSON.stringify(newRecent));
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-10">
        
        {/* Header Section */}
        <div className="text-center space-y-6 mb-12 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -z-10"></div>
          <div className="w-20 h-20 bg-white text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-900/5 border border-indigo-100 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-transparent opacity-50"></div>
            <ScanLine className="w-10 h-10 relative z-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
            Verify Credential
          </h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Enter a cryptographic hash or scan a QR code to instantly verify the authenticity of an academic record on the blockchain.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-3xl mx-auto">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-2xl blur opacity-20 transition duration-1000 group-hover:opacity-30"></div>
          <Card className="relative border-0 shadow-2xl overflow-hidden rounded-2xl bg-white/90 backdrop-blur-xl">
            <div className="p-2 sm:p-4">
              <form id="verify-form" onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                  <Input 
                    placeholder="Paste credential hash (0x...)" 
                    className="pl-12 h-16 text-lg font-mono bg-slate-50/50 border-slate-200 shadow-inner rounded-xl focus-visible:ring-indigo-500"
                    value={hashInput}
                    onChange={(e) => setHashInput(e.target.value)}
                  />
                </div>
                <Button 
                  type="submit" 
                  size="lg" 
                  className="h-16 px-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-lg font-semibold shadow-lg shadow-indigo-600/20 transition-all" 
                  disabled={isVerifying || !hashInput.trim()}
                >
                  {isVerifying ? (
                    <span className="flex items-center"><ScanLine className="w-5 h-5 mr-2 animate-pulse" /> Scanning...</span>
                  ) : (
                    'Verify Now'
                  )}
                </Button>
              </form>
            </div>
          </Card>
        </div>

        {/* Results Area */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="max-w-3xl mx-auto mt-12"
            >
              {result.isValid ? (
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative">
                  {/* Decorative Background */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-bl-[100px] -z-10"></div>
                  <div className="absolute top-8 right-8 text-emerald-100/50 -z-10">
                    <ShieldCheck className="w-48 h-48" />
                  </div>

                  {/* Success Header */}
                  <div className="flex items-center justify-between p-8 border-b border-slate-100 bg-white/50 backdrop-blur-sm">
                    <div className="flex items-center space-x-4">
                      <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner border border-emerald-200">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900">Verified Authentic</h2>
                        <p className="text-emerald-600 font-medium">Cryptographic signature is valid</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 px-4 py-1.5 text-sm font-semibold uppercase tracking-wider">
                      Official Record
                    </Badge>
                  </div>

                  {/* Content Grid */}
                  <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
                    {/* Student Info */}
                    <div className="space-y-6 relative">
                      <div className="flex items-center space-x-2 text-slate-400 mb-2">
                        <User className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-widest">Recipient</h3>
                      </div>
                      
                      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                        <p className="text-xl font-bold text-slate-900 mb-1">{result.data.studentName}</p>
                        <div className="flex items-center text-xs text-slate-500 font-mono bg-white px-2 py-1 rounded border border-slate-200 inline-flex">
                          <Fingerprint className="w-3 h-3 mr-1" />
                          {shortenAddress(result.details.studentAddress)}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-start space-x-3">
                          <GraduationCap className="w-5 h-5 text-indigo-500 mt-0.5" />
                          <div>
                            <p className="text-sm text-slate-500 font-medium">Degree</p>
                            <p className="text-base font-bold text-slate-900">{result.data.degree}</p>
                            <p className="text-sm text-slate-600 mt-0.5">{result.data.major}</p>
                          </div>
                        </div>

                        <div className="flex items-start space-x-3">
                          <FileText className="w-5 h-5 text-indigo-500 mt-0.5" />
                          <div>
                            <p className="text-sm text-slate-500 font-medium">Academic Standing</p>
                            <p className="text-base font-bold text-slate-900">GPA: {result.data.gpa}</p>
                            <p className="text-sm text-slate-600 mt-0.5">Graduated: {result.data.graduationDate}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Issuer Info */}
                    <div className="space-y-6">
                      <div className="flex items-center space-x-2 text-slate-400 mb-2">
                        <Building2 className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-widest">Issuer</h3>
                      </div>
                      
                      <div className="bg-indigo-50 rounded-2xl p-5 border border-indigo-100">
                        <p className="text-xl font-bold text-indigo-950 mb-1">{result.details.issuerName}</p>
                        <div className="flex items-center mt-2">
                          <Badge variant="success" className="text-[10px] px-2 py-0.5 mr-2 bg-emerald-100 text-emerald-700 border-none">Verified Institution</Badge>
                          <span className="text-xs text-indigo-600/70 font-mono bg-white/50 px-2 py-0.5 rounded border border-indigo-200/50">
                            {shortenAddress(result.details.issuerAddress)}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-start space-x-3">
                          <Calendar className="w-5 h-5 text-slate-400 mt-0.5" />
                          <div>
                            <p className="text-sm text-slate-500 font-medium">Issuance Date</p>
                            <p className="text-base font-bold text-slate-900">
                              {new Date(result.details.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {new Date(result.details.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Technical Proof Footer */}
                  <div className="bg-slate-900 p-6 sm:p-8 text-slate-400">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Cryptographic Proof</h3>
                      <ShieldCheck className="w-4 h-4 text-emerald-500/50" />
                    </div>
                    <div className="space-y-3 font-mono text-[11px] sm:text-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center bg-black/50 rounded-lg p-3 border border-white/5">
                        <span className="text-slate-500 w-24 shrink-0 mb-1 sm:mb-0">Tx Hash:</span>
                        <span className="text-emerald-400 break-all">{hashInput}</span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center bg-black/50 rounded-lg p-3 border border-white/5">
                        <span className="text-slate-500 w-24 shrink-0 mb-1 sm:mb-0">IPFS URI:</span>
                        <span className="text-blue-400 break-all">{result.details.ipfsHash}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-3xl shadow-2xl border border-red-100 overflow-hidden text-center p-10 relative">
                  <div className="absolute top-0 left-0 w-full h-2 bg-red-500"></div>
                  <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 border-8 border-white shadow-lg">
                    <XCircle className="w-12 h-12 text-red-500" />
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-3">Verification Failed</h3>
                  <p className="text-slate-600 text-lg max-w-md mx-auto mb-8">{result.error}</p>
                  
                  {result.error.includes('revoked') && (
                    <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start text-left max-w-lg mx-auto shadow-inner">
                      <AlertTriangle className="w-6 h-6 text-amber-600 mr-3 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-amber-900 mb-1">Credential Revoked</h4>
                        <p className="text-sm text-amber-800 leading-relaxed">
                          This credential was cryptographically valid but has been explicitly revoked by the issuing institution. It should not be accepted as valid proof.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recent Verifications */}
        {!result && recentVerifications.length > 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-3xl mx-auto mt-12"
          >
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-slate-400" /> Recent Verifications
            </h3>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="divide-y divide-slate-100">
                {recentVerifications.map((item, idx) => (
                  <div key={idx} className="p-4 hover:bg-slate-50 flex items-center justify-between transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.isValid ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                        {item.isValid ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{item.name || 'Unknown Credential'}</p>
                        <p className="text-xs font-mono text-slate-500">{shortenAddress(item.hash)}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="text-xs text-slate-400">{new Date(item.timestamp).toLocaleDateString()}</span>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                        onClick={() => {
                          setHashInput(item.hash);
                          // Trigger form submit programmatically
                          const form = document.getElementById('verify-form');
                          if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
                        }}
                      >
                        Verify Again
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
