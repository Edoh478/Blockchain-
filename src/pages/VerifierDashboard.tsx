import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ShieldCheck, Search, CheckCircle2, XCircle, AlertTriangle, FileText, Building2, User, Calendar, GraduationCap, ScanLine, Fingerprint, Clock, ChevronRight, UploadCloud, Loader2, Activity, QrCode, LockKeyhole } from 'lucide-react';
import { shortenAddress } from '../lib/utils';
import { toast } from 'sonner';
import { useSearchParams } from 'react-router-dom';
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
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full">
        
        <div className="mb-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700 mb-2">Official verification portal</p>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
              Academic Credential Verification
            </h1>
            <p className="text-slate-600 mt-3 max-w-2xl">
              Validate credential IDs, uploaded records, or QR references against the blockchain registry.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 w-fit">
            <LockKeyhole className="w-4 h-4" />
            Secure verification endpoint
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="bg-white border border-slate-200 shadow-[0_16px_40px_-28px_rgba(15,23,42,0.28)] rounded-lg overflow-hidden"
        >
          {/* Header Section */}
          <div className="p-6 md:p-8 border-b border-slate-200 bg-white">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-md flex items-center justify-center border border-blue-100">
                  <ScanLine className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-slate-900">Verification Request</h2>
                  <p className="text-sm text-slate-500 mt-1">Use the method that matches the record you received.</p>
                </div>
              </div>
              <div className="bg-slate-100 p-1 rounded-md inline-flex border border-slate-200 w-fit">
                <button 
                  onClick={() => setActiveTab('single')}
                  className={`px-6 py-2 rounded text-sm font-semibold transition-colors ${activeTab === 'single' ? 'bg-white shadow-sm text-blue-700 border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Single Verification
                </button>
                <button 
                  onClick={() => setActiveTab('batch')}
                  className={`px-6 py-2 rounded text-sm font-semibold transition-colors ${activeTab === 'batch' ? 'bg-white shadow-sm text-blue-700 border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Batch Verification
                </button>
              </div>
            </div>
          </div>

          {/* Search Bar Area */}
          {activeTab === 'single' ? (
            <div className="p-6 md:p-8 bg-slate-50 border-b border-slate-200">
              <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.85fr_0.85fr] gap-4">
                <form id="verify-form" onSubmit={handleVerify} className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-slate-900">Credential ID</h3>
                    <p className="text-xs text-slate-500 mt-1">Paste the credential ID, hash, or verification code.</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input 
                      placeholder="Paste credential ID or hash (0x...)" 
                      className="pl-11 h-12 text-base font-mono bg-white border-slate-300 shadow-sm rounded-md focus-visible:ring-blue-600 focus-visible:border-blue-600"
                      value={hashInput}
                      onChange={(e) => setHashInput(e.target.value)}
                    />
                  </div>
                  <Button 
                    type="submit" 
                    size="lg" 
                    className="h-12 px-8 bg-blue-700 hover:bg-blue-800 text-white rounded-md text-base font-semibold shadow-sm transition-all" 
                    disabled={isVerifying || !hashInput.trim()}
                  >
                    {isVerifying ? (
                      <span className="flex items-center"><ScanLine className="w-4 h-4 mr-2 animate-pulse" /> Verifying...</span>
                    ) : (
                      'Verify Now'
                    )}
                  </Button>
                </div>
                </form>
                <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">QR Code Scanner</h3>
                      <p className="text-xs text-slate-500 mt-1">Scan a printed or digital credential QR code.</p>
                    </div>
                    <QrCode className="w-5 h-5 text-blue-700" />
                  </div>
                  <div className="mt-5 aspect-[4/3] rounded-md border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center">
                    <div className="text-center">
                      <QrCode className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <p className="text-xs font-semibold text-slate-600">Scanner ready</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">Upload Certificate</h3>
                      <p className="text-xs text-slate-500 mt-1">Upload a certificate file for review.</p>
                    </div>
                    <UploadCloud className="w-5 h-5 text-blue-700" />
                  </div>
                  <label className="mt-5 aspect-[4/3] rounded-md border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center cursor-pointer hover:bg-white transition-colors">
                    <input type="file" accept=".pdf,.png,.jpg,.jpeg" className="sr-only" />
                    <div className="text-center px-4">
                      <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <p className="text-xs font-semibold text-slate-600">Choose file</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 md:p-10 bg-slate-50 border-b border-slate-100">
              <div className="w-full space-y-6">
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-10 text-center hover:bg-slate-100 transition-colors cursor-pointer relative bg-white">
                  <input 
                    type="file" 
                    accept=".csv" 
                    onChange={handleFileUpload} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <UploadCloud className="w-10 h-10 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-base font-semibold text-slate-900 mb-1">Upload CSV for Batch Verification</h3>
                  <p className="text-sm text-slate-500 mb-4">Ensure your CSV has a column named "hash" or "code"</p>
                  {batchFile && (
                    <div className="inline-flex items-center bg-blue-50 text-blue-700 px-3 py-1.5 rounded text-xs font-medium border border-blue-100">
                      <FileText className="w-3.5 h-3.5 mr-2" />
                      {batchFile.name} ({batchData.length} rows)
                    </div>
                  )}
                </div>
                
                <Button 
                  className="w-full h-12 bg-blue-700 hover:bg-blue-800 text-white rounded-md text-base font-semibold shadow-sm transition-all" 
                  disabled={batchData.length === 0 || isBatchVerifying}
                  onClick={handleBatchVerify}
                >
                  {isBatchVerifying ? (
                    <span className="flex items-center"><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying {batchData.length} Credentials...</span>
                  ) : (
                    <span className="flex items-center"><ScanLine className="w-4 h-4 mr-2" /> Verify {batchData.length > 0 ? batchData.length : ''} Credentials</span>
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
                className="bg-white"
              >
                {result.isValid ? (
                  <div className="p-8 md:p-10">
                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                      {/* Success Header */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between p-6 border-b border-slate-200 bg-emerald-50">
                        <div className="flex items-center space-x-4 mb-4 md:mb-0">
                          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-lg flex items-center justify-center border border-emerald-200">
                            <CheckCircle2 className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 mb-1">VERIFIED</p>
                            <h2 className="text-xl font-bold text-slate-900">Verified Authentic</h2>
                            <p className="text-emerald-700 text-sm font-medium flex items-center">
                              <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                              Cryptographic signature is valid
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                          Official Record
                        </Badge>
                      </div>

                      {/* Content Grid */}
                      <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
                        {/* Student Info */}
                        <div className="space-y-6">
                          <div className="flex items-center space-x-2 text-slate-500 border-b border-slate-100 pb-2">
                            <User className="w-4 h-4" />
                            <h3 className="text-xs font-bold uppercase tracking-wider">Recipient Details</h3>
                          </div>
                          
                          <div className="space-y-4">
                            <div>
                              <p className="text-2xl font-bold text-slate-900 mb-1">{result.data.studentName}</p>
                              <div className="inline-flex items-center text-xs font-mono text-slate-500">
                                <Fingerprint className="w-3.5 h-3.5 mr-1.5" />
                                {shortenAddress(result.details.studentAddress)}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                              <div className="flex items-start space-x-3">
                                <div className="p-2 rounded bg-slate-50 text-slate-600 border border-slate-200">
                                  <GraduationCap className="w-4 h-4" />
                                </div>
                                <div>
                                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-0.5">Degree & Major</p>
                                  <p className="text-base font-semibold text-slate-900">{result.data.degree}</p>
                                  <p className="text-sm text-slate-600">{result.data.major}</p>
                                </div>
                              </div>

                              <div className="flex items-start space-x-3">
                                <div className="p-2 rounded bg-slate-50 text-slate-600 border border-slate-200">
                                  <FileText className="w-4 h-4" />
                                </div>
                                <div>
                                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-0.5">Academic Standing</p>
                                  <p className="text-base font-semibold text-slate-900">GPA: {result.data.gpa}</p>
                                  <p className="text-sm text-slate-600">Graduated: {result.data.graduationDate}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Issuer Info */}
                        <div className="space-y-6">
                          <div className="flex items-center space-x-2 text-slate-500 border-b border-slate-100 pb-2">
                            <Building2 className="w-4 h-4" />
                            <h3 className="text-xs font-bold uppercase tracking-wider">Issuing Institution</h3>
                          </div>
                          
                          <div className="space-y-4">
                            <div className="p-4 rounded-lg bg-blue-50 border border-blue-100">
                              <p className="text-lg font-bold text-blue-900 mb-2">{result.details.issuerName}</p>
                              <div className="flex flex-wrap gap-2">
                                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-[10px] px-2 py-0.5">Verified Partner</Badge>
                                <span className="text-[10px] font-mono text-blue-800 bg-white px-2 py-0.5 rounded border border-blue-200">
                                  {shortenAddress(result.details.issuerAddress)}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-start space-x-3">
                              <div className="p-2 rounded bg-slate-50 text-slate-600 border border-slate-200">
                                <Calendar className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-0.5">Issuance Date</p>
                                <p className="text-base font-semibold text-slate-900">
                                  {new Date(result.details.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {new Date(result.details.timestamp).toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Technical Proof Footer */}
                      <div className="bg-slate-50 p-6 border-t border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Blockchain Integrity Proof</h3>
                          <div className="flex items-center text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-1 rounded border border-emerald-200">
                            <ShieldCheck className="w-3 h-3 mr-1" />
                            IMMUTABLE RECORD
                          </div>
                        </div>
                        <div className="grid grid-cols-1 gap-3 font-mono text-xs">
                          <div>
                            <p className="text-slate-500 mb-1 text-[10px] font-bold uppercase tracking-wider">Transaction Hash</p>
                            <div className="bg-white rounded p-3 border border-slate-200 flex items-center justify-between">
                              <span className="text-slate-700 break-all">{hashInput}</span>
                            </div>
                          </div>
                          <div>
                            <p className="text-slate-500 mb-1 text-[10px] font-bold uppercase tracking-wider">IPFS Content Identifier</p>
                            <div className="bg-white rounded p-3 border border-slate-200 flex items-center justify-between">
                              <span className="text-slate-700 break-all">{result.details.ipfsHash}</span>
                            </div>
                          </div>
                          <div>
                            <p className="text-slate-500 mb-1 text-[10px] font-bold uppercase tracking-wider">Verification Timestamp</p>
                            <div className="bg-white rounded p-3 border border-slate-200 text-slate-700">
                              {new Date().toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-10 text-center bg-white">
                    <div className="border border-red-200 bg-red-50 rounded-xl p-8 max-w-lg mx-auto shadow-sm">
                      <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-200">
                        <XCircle className="w-8 h-8" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 mb-3">Verification Failed</h3>
                      <p className="text-slate-700 text-base mb-6">{result.error}</p>
                      
                      {result.error.includes('revoked') && (
                        <div className="p-4 bg-white border border-amber-200 rounded-lg flex items-start text-left shadow-sm">
                          <AlertTriangle className="w-5 h-5 text-amber-600 mr-3 shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-semibold text-amber-900 text-sm mb-1">Credential Revoked</h4>
                            <p className="text-xs text-amber-800">
                              This record was cryptographically valid but has been explicitly revoked by the institution.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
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
                className="border-t border-slate-200 p-8 md:p-10 bg-white"
              >
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                    <h3 className="text-base font-bold text-slate-900 flex items-center">
                      <Activity className="w-4 h-4 mr-2 text-blue-700" />
                      Batch Verification Results
                    </h3>
                    <div className="flex space-x-4">
                      <div className="flex items-center">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 mr-1.5" />
                        <span className="text-sm font-medium text-slate-700">{batchResults.filter(r => r.isValid).length} Valid</span>
                      </div>
                      <div className="flex items-center">
                        <XCircle className="w-4 h-4 text-red-600 mr-1.5" />
                        <span className="text-sm font-medium text-slate-700">{batchResults.filter(r => !r.isValid).length} Invalid</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-[10px] text-slate-500 uppercase font-bold tracking-wider bg-slate-100 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3">Status</th>
                          <th className="px-6 py-3">Hash</th>
                          <th className="px-6 py-3">Name</th>
                          <th className="px-6 py-3">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {batchResults.map((res, i) => (
                          <tr key={i} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-3">
                              {res.isValid ? (
                                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200"><CheckCircle2 className="w-3 h-3 mr-1" /> Valid</Badge>
                              ) : (
                                <Badge className="bg-red-50 text-red-700 border-red-200"><XCircle className="w-3 h-3 mr-1" /> Invalid</Badge>
                              )}
                            </td>
                            <td className="px-6 py-3 font-mono text-xs text-slate-600">
                              {shortenAddress(res.hash)}
                            </td>
                            <td className="px-6 py-3 text-slate-900 font-medium">
                              {res.name || '-'}
                            </td>
                            <td className="px-6 py-3 text-slate-500 text-xs">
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
            className="mt-12"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center">
                <Clock className="w-4 h-4 mr-2 text-slate-500" /> 
                Recent Activity
              </h3>
              <Button variant="ghost" size="sm" className="text-slate-500 hover:text-blue-700 h-8 text-xs" onClick={() => {
                localStorage.removeItem('recentVerifications');
                setRecentVerifications([]);
              }}>
                Clear History
              </Button>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              {recentVerifications.map((item, idx) => (
                <div 
                  key={idx}
                  className="bg-white border border-slate-200 p-4 rounded-lg flex items-center justify-between hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer group"
                  onClick={() => {
                    setHashInput(item.hash);
                    const form = document.getElementById('verify-form');
                    if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
                  }}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-md flex items-center justify-center ${item.isValid ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                      {item.isValid ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{item.name || 'Academic Credential'}</p>
                      <div className="flex items-center text-xs text-slate-500 font-mono mt-0.5">
                        <span className="mr-3">{shortenAddress(item.hash)}</span>
                        <span className="flex items-center"><Clock className="w-3 h-3 mr-1" /> {new Date(item.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors" />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
