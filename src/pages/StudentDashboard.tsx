import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { useWeb3, IssuedCredential } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Wallet, Share2, CheckCircle2, XCircle, Copy, ExternalLink, ShieldAlert, GraduationCap, Award, Calendar, FileText } from 'lucide-react';
import { shortenAddress } from '../lib/utils';

export function StudentDashboard() {
  const { account, getStudentCredentials, ipfsStorage, registeredIssuers } = useWeb3();
  const [selectedCred, setSelectedCred] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Wallet className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Student Wallet</h2>
        <p className="text-slate-500 mb-6">Connect your wallet to view your academic credentials.</p>
      </div>
    );
  }

  const myCredentials = getStudentCredentials(account);

  const handleCopy = (hash: string) => {
    const url = `${window.location.origin}/credential/${hash}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-white rounded-full px-3 py-1 border border-slate-200 shadow-sm mb-2">
              <Wallet className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-medium text-slate-600 tracking-wider uppercase">Digital Wallet</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">My Credentials</h1>
            <p className="text-slate-500 text-lg max-w-xl">
              Securely manage and share your verifiable academic records on the blockchain.
            </p>
          </div>
          
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex items-center space-x-4">
            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
              <Award className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total Verified</p>
              <p className="text-2xl font-bold text-slate-900">{myCredentials.filter(c => !c.isRevoked).length}</p>
            </div>
          </div>
        </div>

        {myCredentials.length === 0 ? (
          <Card className="border-dashed border-2 border-slate-200 bg-white shadow-sm">
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-6 border border-slate-100">
                <ShieldAlert className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-900 mb-2">No Credentials Found</h3>
              <p className="text-slate-500 max-w-md text-lg">
                You don't have any credentials issued to this address yet. Provide your address to your institution:
              </p>
              <div className="mt-6 bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl flex items-center space-x-3">
                <code className="text-emerald-600 font-mono text-lg">{shortenAddress(account)}</code>
                <Button size="icon" variant="ghost" className="hover:bg-slate-200 text-slate-500" onClick={() => handleCopy(account)}>
                  {copied ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Copy className="w-5 h-5" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {myCredentials.map((cred) => {
              const data = ipfsStorage[cred.ipfsHash];
              const issuer = registeredIssuers[cred.issuerAddress];
              
              return (
                <motion.div 
                  key={cred.hash}
                  whileHover={{ y: -4 }}
                  className={`relative group rounded-3xl overflow-hidden transition-all duration-300 bg-white border border-slate-200 shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-slate-200/60 ${cred.isRevoked ? 'opacity-75 grayscale' : ''}`}
                >
                  {/* Card Background & Glow */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-50/80 z-0"></div>
                  <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl z-0 group-hover:bg-emerald-500/20 transition-colors"></div>
                  
                  {cred.isRevoked && (
                    <div className="absolute inset-0 bg-red-50/90 backdrop-blur-sm z-30 flex flex-col items-center justify-center border border-red-200 rounded-3xl">
                      <XCircle className="w-12 h-12 text-red-500 mb-3" />
                      <Badge variant="destructive" className="text-lg px-6 py-2 shadow-xl bg-red-600">REVOKED</Badge>
                      <p className="text-red-800 mt-4 text-sm font-medium">This credential is no longer valid.</p>
                    </div>
                  )}
                  
                  <div className="relative z-10 p-8 h-full flex flex-col">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-8">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 shadow-sm">
                          <GraduationCap className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                          <Badge variant={cred.isRevoked ? "destructive" : "outline"} className={`text-[10px] uppercase tracking-wider border-slate-200 bg-slate-100 text-slate-600 ${!cred.isRevoked && 'text-emerald-700 bg-emerald-50 border-emerald-200'}`}>
                            {cred.isRevoked ? 'Invalid' : 'Verified Credential'}
                          </Badge>
                          <p className="text-xs text-slate-500 mt-1 font-mono">{new Date(cred.timestamp).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm">
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">ID</span>
                        <p className="text-xs font-mono text-slate-600">{shortenAddress(cred.hash)}</p>
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 space-y-6">
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900 leading-tight mb-2">
                          {data?.degree || 'Unknown Degree'}
                        </h2>
                        <p className="text-emerald-600 font-medium flex items-center text-lg">
                          {issuer?.name || 'Unknown Institution'}
                          <CheckCircle2 className="w-4 h-4 ml-2 text-emerald-500" />
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider flex items-center">
                            <FileText className="w-3 h-3 mr-1" /> Major
                          </p>
                          <p className="text-sm font-medium text-slate-900">{data?.major || 'N/A'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider flex items-center">
                            <Award className="w-3 h-3 mr-1" /> GPA
                          </p>
                          <p className="text-sm font-medium text-slate-900">{data?.gpa || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Footer Actions */}
                    <div className="mt-8 pt-6 border-t border-slate-100 flex gap-3">
                      <Button 
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20"
                        onClick={() => setSelectedCred(selectedCred === cred.hash ? null : cred.hash)}
                        disabled={cred.isRevoked}
                      >
                        <Share2 className="w-4 h-4 mr-2" />
                        {selectedCred === cred.hash ? 'Hide Proof' : 'Share Proof'}
                      </Button>
                    </div>

                    {/* Share Panel (Animated) */}
                    <AnimatePresence>
                      {selectedCred === cred.hash && !cred.isRevoked && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0, marginTop: 0 }}
                          animate={{ height: 'auto', opacity: 1, marginTop: 24 }}
                          exit={{ height: 0, opacity: 0, marginTop: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col items-center shadow-inner">
                            <div className="bg-white p-4 rounded-2xl mb-5 shadow-md border border-slate-100">
                              <QRCodeSVG value={`${window.location.origin}/credential/${cred.hash}`} size={140} level="H" />
                            </div>
                            <p className="text-xs text-slate-500 mb-3 text-center uppercase tracking-wider font-semibold">Scan to Verify</p>
                            <div className="flex items-center w-full bg-white rounded-xl p-1.5 border border-slate-200 shadow-sm">
                              <code className="text-xs text-slate-600 px-3 truncate flex-1 font-mono">
                                {`${window.location.origin}/credential/${cred.hash}`}
                              </code>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-9 w-9 text-slate-500 hover:text-slate-900 hover:bg-slate-100 shrink-0 rounded-lg"
                                onClick={() => handleCopy(cred.hash)}
                              >
                                {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                              </Button>
                            </div>
                            <div className="mt-4 flex w-full">
                              <a href={`/credential/${cred.hash}`} target="_blank" rel="noreferrer" className="w-full">
                                <Button variant="outline" className="w-full text-indigo-600 border-indigo-200 hover:bg-indigo-50">
                                  <ExternalLink className="w-4 h-4 mr-2" /> Open Public View
                                </Button>
                              </a>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
