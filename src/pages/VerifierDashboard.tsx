import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ShieldCheck, Search, CheckCircle2, XCircle, AlertTriangle, FileText, Building2, User, Calendar, GraduationCap, ScanLine, Fingerprint, Clock, ExternalLink, ChevronRight, UploadCloud, Upload, Loader2, Activity, Database } from 'lucide-react';
import { shortenAddress } from '../lib/utils';
import { toast } from 'sonner';
import { Link, useSearchParams } from 'react-router-dom';
import Papa from 'papaparse';

export function VerifierDashboard() {
  const { verifyCredential } = useWeb3();
  const [searchParams] = useSearchParams();
  const [hashInput, setHashInput] = useState(searchParams.get('code') || '');
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [recentVerifications, setRecentVerifications] = useState<{hash: string, isValid: boolean, timestamp: number, name?: string}[]>([]);
  
  // Batch Verification State
  const [activeTab, setActiveTab] = useState<'single' | 'batch'>('single');
  const [batchFile, setBatchFile] = useState<File | null>(null);
  const [batchData, setBatchData] = useState<any[]>([]);
  const [isBatchVerifying, setIsBatchVerifying] = useState(false);
  const [batchResults, setBatchResults] = useState<{hash: string, isValid: boolean, name?: string, error?: string}[]>([]);

  const handleVerify = async (e: React.FormEvent, overrideHash?: string) => {
    e.preventDefault();
    const hashToVerify = overrideHash || hashInput.trim();
    if (!hashToVerify) return;
    
    setIsVerifying(true);
    setResult(null);
    
    try {
      const res = await verifyCredential(hashToVerify);
      setResult(res);
      
      const newRecent = [
        { hash: hashToVerify, isValid: res.isValid, timestamp: Date.now(), name: res.data?.studentName },
        ...recentVerifications.filter(v => v.hash !== hashToVerify)
      ].slice(0, 5);
      
      setRecentVerifications(newRecent);
      localStorage.setItem('recentVerifications', JSON.stringify(newRecent));
      
      if (res.isValid) {
        toast.success("Credential verified successfully!");
      } else {
        toast.error("Invalid credential hash.");
      }
    } catch (err: any) {
      setResult({ isValid: false, error: err.message });
      toast.error(err.message || "Verification failed");
      
      const newRecent = [
        { hash: hashToVerify, isValid: false, timestamp: Date.now() },
        ...recentVerifications.filter(v => v.hash !== hashToVerify)
      ].slice(0, 5);
      
      setRecentVerifications(newRecent);
      localStorage.setItem('recentVerifications', JSON.stringify(newRecent));
    } finally {
      setIsVerifying(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBatchFile(file);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setBatchData(results.data);
      },
      error: (error) => {
        console.error('Error parsing CSV:', error);
        alert('Failed to parse CSV file. Please check the format.');
      }
    });
  };

  const handleBatchVerify = async () => {
    if (batchData.length === 0) return;
    setIsBatchVerifying(true);
    setBatchResults([]);
    
    const results = [];
    let successCount = 0;
    for (let i = 0; i < batchData.length; i++) {
      const row = batchData[i];
      const hash = row.hash || row.credentialHash || row.code;
      
      if (!hash) {
        results.push({ hash: 'Unknown', isValid: false, error: 'Missing hash column' });
        continue;
      }
      
      try {
        const res = await verifyCredential(hash);
        if (res.isValid) successCount++;
        results.push({ hash, isValid: res.isValid, name: res.data?.studentName, error: res.isValid ? undefined : 'Invalid credential' });
      } catch (err: any) {
        results.push({ hash, isValid: false, error: err.message });
      }
    }
    
    setBatchResults(results);
    setIsBatchVerifying(false);
    
    if (successCount === batchData.length) {
      toast.success(`All ${batchData.length} credentials verified!`);
    } else {
      toast.info(`Batch verification complete. ${successCount}/${batchData.length} valid.`);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('recentVerifications');
    if (saved) {
      try {
        setRecentVerifications(JSON.parse(saved));
      } catch (e) {}
    }
    
    // Auto-verify if code is in URL
    const code = searchParams.get('code');
    if (code) {
      handleVerify(new Event('submit') as any, code);
    }
  }, []);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-white via-white to-slate-50/50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-12 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/4 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[500px] h-[500px] bg-violet-500/5 rounded-full blur-[100px]"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000003_1px,transparent_1px),linear-gradient(to_bottom,#00000003_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#fff_70%,transparent_100%)]"></div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
        
        {/* Main Glass Container */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)] rounded-[2.5rem] overflow-hidden"
        >
          {/* Header Section */}
          <div className="p-8 md:p-12 text-center space-y-4 border-b border-white/40">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-20 h-20 bg-indigo-600/10 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-indigo-200/50 shadow-inner backdrop-blur-md"
            >
              <ScanLine className="w-10 h-10" />
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
              Verify Credential
            </h1>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              Instantly verify the authenticity of academic records using secure blockchain technology.
            </p>
            
            <div className="flex justify-center mt-6">
              <div className="bg-slate-100 p-1 rounded-xl inline-flex">
                <button 
                  onClick={() => setActiveTab('single')}
                  className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'single' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Single Verification
                </button>
                <button 
                  onClick={() => setActiveTab('batch')}
                  className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'batch' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Batch Verification
                </button>
              </div>
            </div>
          </div>

          {/* Search Bar Area */}
          {activeTab === 'single' ? (
            <div className="p-8 md:p-12 bg-white/20">
              <form id="verify-form" onSubmit={handleVerify} className="max-w-3xl mx-auto">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-500"></div>
                  <div className="relative flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                      <Input 
                        placeholder="Paste credential hash (0x...)" 
                        className="pl-12 h-16 text-lg font-mono bg-white/60 border-white/80 shadow-sm rounded-xl focus-visible:ring-indigo-500 backdrop-blur-md"
                        value={hashInput}
                        onChange={(e) => setHashInput(e.target.value)}
                      />
                    </div>
                    <Button 
                      type="submit" 
                      size="lg" 
                      className="h-16 px-10 bg-indigo-600/90 backdrop-blur-md border border-indigo-400/30 hover:bg-indigo-700 text-white rounded-xl text-lg font-semibold shadow-lg shadow-indigo-200/50 transition-all" 
                      disabled={isVerifying || !hashInput.trim()}
                    >
                      {isVerifying ? (
                        <span className="flex items-center"><ScanLine className="w-5 h-5 mr-2 animate-pulse" /> Verifying...</span>
                      ) : (
                        'Verify Now'
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          ) : (
            <div className="p-8 md:p-12 bg-white/20">
              <div className="max-w-3xl mx-auto space-y-6">
                <div className="border-2 border-dashed border-slate-300 rounded-2xl p-10 text-center hover:bg-slate-50/50 transition-colors cursor-pointer relative bg-white/40 backdrop-blur-sm">
                  <input 
                    type="file" 
                    accept=".csv" 
                    onChange={handleFileUpload} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <UploadCloud className="w-12 h-12 text-indigo-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-700 mb-1">Upload CSV for Batch Verification</h3>
                  <p className="text-sm text-slate-500 mb-4">Ensure your CSV has a column named "hash" or "code"</p>
                  {batchFile && (
                    <div className="inline-flex items-center bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm font-medium border border-indigo-100">
                      <FileText className="w-4 h-4 mr-2" />
                      {batchFile.name} ({batchData.length} rows)
                    </div>
                  )}
                </div>
                
                <Button 
                  className="w-full h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-lg font-semibold shadow-lg shadow-indigo-200/50 transition-all" 
                  disabled={batchData.length === 0 || isBatchVerifying}
                  onClick={handleBatchVerify}
                >
                  {isBatchVerifying ? (
                    <span className="flex items-center"><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Verifying {batchData.length} Credentials...</span>
                  ) : (
                    <span className="flex items-center"><ScanLine className="w-5 h-5 mr-2" /> Verify {batchData.length > 0 ? batchData.length : ''} Credentials</span>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Results Area */}
          <AnimatePresence mode="wait">
            {activeTab === 'single' && result && (
              <motion.div
                key="result"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="border-t border-white/40"
              >
                {result.isValid ? (
                  <div className="p-8 md:p-12">
                    <div className="bg-white/60 backdrop-blur-md rounded-3xl border border-white/80 shadow-xl overflow-hidden">
                      {/* Success Header */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between p-8 border-b border-white/40 bg-emerald-50/30">
                        <div className="flex items-center space-x-5 mb-4 md:mb-0">
                          <div className="w-16 h-16 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
                            <CheckCircle2 className="w-9 h-9" />
                          </div>
                          <div>
                            <h2 className="text-2xl font-bold text-slate-900">Verified Authentic</h2>
                            <p className="text-emerald-600 font-medium flex items-center">
                              <ShieldCheck className="w-4 h-4 mr-1.5" />
                              Cryptographic signature is valid
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-200/50 px-4 py-2 text-sm font-bold uppercase tracking-wider backdrop-blur-sm">
                          Official Record
                        </Badge>
                      </div>

                      {/* Content Grid */}
                      <div className="p-8 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Student Info */}
                        <div className="space-y-8">
                          <div className="flex items-center space-x-3 text-slate-400">
                            <User className="w-5 h-5" />
                            <h3 className="text-xs font-bold uppercase tracking-[0.2em]">Recipient Details</h3>
                          </div>
                          
                          <div className="space-y-6">
                            <div>
                              <p className="text-3xl font-bold text-slate-900 mb-2">{result.data.studentName}</p>
                              <div className="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100/50 border border-slate-200/50 text-xs font-mono text-slate-500">
                                <Fingerprint className="w-3.5 h-3.5 mr-2" />
                                {shortenAddress(result.details.studentAddress)}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                              <div className="flex items-start space-x-4">
                                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                                  <GraduationCap className="w-5 h-5" />
                                </div>
                                <div>
                                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Degree & Major</p>
                                  <p className="text-lg font-bold text-slate-900">{result.data.degree}</p>
                                  <p className="text-slate-600">{result.data.major}</p>
                                </div>
                              </div>

                              <div className="flex items-start space-x-4">
                                <div className="p-2.5 rounded-xl bg-violet-50 text-violet-600 border border-violet-100">
                                  <FileText className="w-5 h-5" />
                                </div>
                                <div>
                                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Academic Standing</p>
                                  <p className="text-lg font-bold text-slate-900">GPA: {result.data.gpa}</p>
                                  <p className="text-slate-600">Graduated: {result.data.graduationDate}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Issuer Info */}
                        <div className="space-y-8">
                          <div className="flex items-center space-x-3 text-slate-400">
                            <Building2 className="w-5 h-5" />
                            <h3 className="text-xs font-bold uppercase tracking-[0.2em]">Issuing Institution</h3>
                          </div>
                          
                          <div className="space-y-6">
                            <div className="p-6 rounded-2xl bg-indigo-600/5 border border-indigo-600/10 relative overflow-hidden group">
                              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Building2 className="w-16 h-16" />
                              </div>
                              <p className="text-2xl font-bold text-indigo-950 mb-3">{result.details.issuerName}</p>
                              <div className="flex flex-wrap gap-2">
                                <Badge className="bg-emerald-500 text-white border-none text-[10px] px-2 py-0.5">Verified Partner</Badge>
                                <span className="text-[10px] font-mono text-indigo-600/60 bg-white/80 px-2 py-0.5 rounded border border-indigo-100">
                                  {shortenAddress(result.details.issuerAddress)}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-start space-x-4">
                              <div className="p-2.5 rounded-xl bg-slate-100 text-slate-600 border border-slate-200">
                                <Calendar className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Issuance Date</p>
                                <p className="text-lg font-bold text-slate-900">
                                  {new Date(result.details.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                </p>
                                <p className="text-sm text-slate-500">
                                  {new Date(result.details.timestamp).toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Technical Proof Footer */}
                      <div className="bg-slate-900 p-8 text-slate-400">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Blockchain Proof</h3>
                          <div className="flex items-center text-[10px] text-emerald-500 font-bold bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                            <ShieldCheck className="w-3 h-3 mr-1.5" />
                            IMMUTABLE RECORD
                          </div>
                        </div>
                        <div className="grid grid-cols-1 gap-4 font-mono text-[11px]">
                          <div className="group">
                            <p className="text-slate-600 mb-1.5 text-[10px] font-bold uppercase tracking-wider">Transaction Hash</p>
                            <div className="bg-black/40 rounded-xl p-4 border border-white/5 flex items-center justify-between group-hover:border-indigo-500/30 transition-colors">
                              <span className="text-indigo-400 break-all">{hashInput}</span>
                              <ExternalLink className="w-4 h-4 ml-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" />
                            </div>
                          </div>
                          <div className="group">
                            <p className="text-slate-600 mb-1.5 text-[10px] font-bold uppercase tracking-wider">IPFS Content Identifier</p>
                            <div className="bg-black/40 rounded-xl p-4 border border-white/5 flex items-center justify-between group-hover:border-blue-500/30 transition-colors">
                              <span className="text-blue-400 break-all">{result.details.ipfsHash}</span>
                              <ExternalLink className="w-4 h-4 ml-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center">
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-white/60 backdrop-blur-md rounded-[2rem] border border-red-100/50 p-12 max-w-xl mx-auto shadow-xl"
                    >
                      <div className="w-24 h-24 bg-red-500 text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg shadow-red-200">
                        <XCircle className="w-12 h-12" />
                      </div>
                      <h3 className="text-3xl font-bold text-slate-900 mb-4">Verification Failed</h3>
                      <p className="text-slate-600 text-lg mb-8 leading-relaxed">{result.error}</p>
                      
                      {result.error.includes('revoked') && (
                        <div className="p-6 bg-amber-50/50 backdrop-blur-sm border border-amber-200/50 rounded-2xl flex items-start text-left shadow-inner">
                          <AlertTriangle className="w-6 h-6 text-amber-600 mr-4 shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-bold text-amber-900 mb-1">Credential Revoked</h4>
                            <p className="text-sm text-amber-800 leading-relaxed">
                              This record was cryptographically valid but has been explicitly revoked by the institution.
                            </p>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Batch Results Area */}
          <AnimatePresence mode="wait">
            {activeTab === 'batch' && batchResults.length > 0 && (
              <motion.div
                key="batch-result"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="border-t border-white/40 p-8 md:p-12"
              >
                <div className="bg-white/60 backdrop-blur-md rounded-3xl border border-white/80 shadow-xl overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white/50">
                    <h3 className="text-xl font-bold text-slate-900 flex items-center">
                      <Activity className="w-5 h-5 mr-2 text-indigo-600" />
                      Batch Verification Results
                    </h3>
                    <div className="flex space-x-4">
                      <div className="flex items-center">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mr-1" />
                        <span className="text-sm font-medium text-slate-700">{batchResults.filter(r => r.isValid).length} Valid</span>
                      </div>
                      <div className="flex items-center">
                        <XCircle className="w-4 h-4 text-red-500 mr-1" />
                        <span className="text-sm font-medium text-slate-700">{batchResults.filter(r => !r.isValid).length} Invalid</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-slate-500 uppercase bg-slate-50/50 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-4 font-medium">Status</th>
                          <th className="px-6 py-4 font-medium">Hash</th>
                          <th className="px-6 py-4 font-medium">Name</th>
                          <th className="px-6 py-4 font-medium">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {batchResults.map((res, i) => (
                          <tr key={i} className={`hover:bg-slate-50/50 ${res.isValid ? 'bg-emerald-50/10' : 'bg-red-50/10'}`}>
                            <td className="px-6 py-4">
                              {res.isValid ? (
                                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100"><CheckCircle2 className="w-3 h-3 mr-1" /> Valid</Badge>
                              ) : (
                                <Badge className="bg-red-100 text-red-700 border-red-200 hover:bg-red-100"><XCircle className="w-3 h-3 mr-1" /> Invalid</Badge>
                              )}
                            </td>
                            <td className="px-6 py-4 font-mono text-xs text-slate-600">
                              {shortenAddress(res.hash)}
                            </td>
                            <td className="px-6 py-4 text-slate-700 font-medium">
                              {res.name || '-'}
                            </td>
                            <td className="px-6 py-4 text-slate-500 text-xs">
                              {res.error || 'Verified on blockchain'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Recent Verifications Section */}
        {!result && recentVerifications.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-16 max-w-4xl mx-auto"
          >
            <div className="flex items-center justify-between mb-6 px-4">
              <h3 className="text-xl font-bold text-slate-900 flex items-center">
                <Clock className="w-5 h-5 mr-3 text-indigo-500" /> 
                Recent Activity
              </h3>
              <Button variant="ghost" size="sm" className="text-slate-500 hover:text-indigo-600" onClick={() => {
                localStorage.removeItem('recentVerifications');
                setRecentVerifications([]);
              }}>
                Clear History
              </Button>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              {recentVerifications.map((item, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * idx }}
                  className="group bg-white/40 backdrop-blur-md border border-white/60 p-5 rounded-2xl flex items-center justify-between hover:bg-white/60 hover:shadow-lg transition-all cursor-pointer"
                  onClick={() => {
                    setHashInput(item.hash);
                    const form = document.getElementById('verify-form');
                    if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
                  }}
                >
                  <div className="flex items-center space-x-5">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${item.isValid ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                      {item.isValid ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{item.name || 'Academic Credential'}</p>
                      <div className="flex items-center text-xs text-slate-500 font-mono mt-1">
                        <span className="mr-3">{shortenAddress(item.hash)}</span>
                        <span className="flex items-center"><Clock className="w-3 h-3 mr-1" /> {new Date(item.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-50 text-indigo-600"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
