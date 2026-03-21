import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { useWeb3, IssuedCredential } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Wallet, Share2, CheckCircle2, XCircle, Copy, ExternalLink, ShieldAlert, GraduationCap, Award, Calendar, FileText, Building2, ShieldCheck, Eye, X } from 'lucide-react';
import { shortenAddress } from '../lib/utils';
import { CertificateUI } from '../components/CertificateUI';

export function StudentDashboard() {
  const { account, getStudentCredentials, ipfsStorage, registeredIssuers } = useWeb3();
  const [selectedCred, setSelectedCred] = useState<string | null>(null);
  const [previewCred, setPreviewCred] = useState<IssuedCredential | null>(null);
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
                  className={`relative group rounded-sm overflow-hidden transition-all duration-300 bg-white border-4 border-double border-slate-200 shadow-xl hover:shadow-2xl ${cred.isRevoked ? 'opacity-75 grayscale' : ''}`}
                >
                  {/* Card Background & Glow */}
                  <div className="absolute inset-0 bg-[#fdfdfb] z-0"></div>
                  
                  {cred.isRevoked && (
                    <div className="absolute inset-0 bg-red-50/90 backdrop-blur-sm z-30 flex flex-col items-center justify-center border border-red-200">
                      <XCircle className="w-12 h-12 text-red-500 mb-3" />
                      <Badge variant="destructive" className="text-lg px-6 py-2 shadow-xl bg-red-600">REVOKED</Badge>
                      <p className="text-red-800 mt-4 text-sm font-medium">This credential is no longer valid.</p>
                    </div>
                  )}
                  
                  <div className="relative z-10 p-6 h-full flex flex-col border border-slate-100 m-1">
                    {/* Header */}
                    <div className="text-center mb-6">
                      <div className="flex justify-center mb-3">
                        <Building2 className="w-8 h-8 text-indigo-600/40" />
                      </div>
                      <p className="text-[10px] font-serif font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">
                        {issuer?.name || 'Unknown Institution'}
                      </p>
                      <div className="h-px w-12 bg-indigo-200 mx-auto"></div>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 text-center space-y-4">
                      <div className="space-y-1">
                        <p className="text-[10px] font-serif italic text-slate-500">
                          {data?.type === 'Certificate' ? 'Certificate of' : data?.type === 'Transcript' ? 'Academic Record for' : 'Degree of'}
                        </p>
                        <h2 className="text-xl font-serif font-bold text-slate-900 leading-tight">
                          {data?.type === 'Certificate' ? (data?.achievement || 'Achievement') : (data?.degree || 'Unknown Degree')}
                        </h2>
                        <p className="text-xs font-medium text-slate-600">
                          {data?.type === 'Certificate' ? (data?.degree || 'Professional Development') : `in ${data?.major || 'N/A'}`}
                        </p>
                      </div>
                      
                      <div className="flex items-center justify-center space-x-4 pt-2">
                        <div className="text-center">
                          <p className="text-[8px] text-slate-400 uppercase font-bold tracking-wider">
                            {data?.type === 'Transcript' ? 'GPA' : 'Grade'}
                          </p>
                          <p className="text-sm font-serif text-slate-900">{data?.gpa || 'N/A'}</p>
                        </div>
                        <div className="w-px h-8 bg-slate-100"></div>
                        <div className="text-center">
                          <p className="text-[8px] text-slate-400 uppercase font-bold tracking-wider">Date</p>
                          <p className="text-sm font-serif text-slate-900">
                            {data?.graduationDate || data?.issueDate || new Date(cred.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Verification Seal */}
                    <div className="absolute bottom-20 right-6 opacity-20 group-hover:opacity-40 transition-opacity">
                      <ShieldCheck className="w-16 h-16 text-emerald-600" />
                    </div>
                    
                    {/* Footer Actions */}
                    <div className="mt-6 pt-4 border-t border-slate-100 flex gap-3 relative z-20">
                      <Button 
                        variant="ghost"
                        className="flex-1 text-indigo-600 hover:bg-indigo-50 text-xs font-bold uppercase tracking-widest"
                        onClick={() => setPreviewCred(cred)}
                        disabled={cred.isRevoked}
                      >
                        <Eye className="w-3 h-3 mr-2" />
                        Preview
                      </Button>
                      <Button 
                        variant="ghost"
                        className="flex-1 text-slate-500 hover:bg-slate-50 text-xs font-bold uppercase tracking-widest"
                        onClick={() => setSelectedCred(selectedCred === cred.hash ? null : cred.hash)}
                        disabled={cred.isRevoked}
                      >
                        <Share2 className="w-3 h-3 mr-2" />
                        {selectedCred === cred.hash ? 'Hide' : 'Share'}
                      </Button>
                    </div>

                    {/* Share Panel (Animated) */}
                    <AnimatePresence>
                      {selectedCred === cred.hash && !cred.isRevoked && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0, marginTop: 0 }}
                          animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
                          exit={{ height: 0, opacity: 0, marginTop: 0 }}
                          className="overflow-hidden relative z-20"
                        >
                          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col items-center shadow-inner">
                            <div className="bg-white p-2 rounded-lg mb-3 shadow-sm border border-slate-100">
                              <QRCodeSVG value={`${window.location.origin}/credential/${cred.hash}`} size={100} level="H" />
                            </div>
                            <div className="flex items-center w-full bg-slate-50 rounded-lg p-1 border border-slate-200">
                              <code className="text-[10px] text-slate-500 px-2 truncate flex-1 font-mono">
                                {cred.hash}
                              </code>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-7 w-7 text-slate-400 hover:text-indigo-600 shrink-0"
                                onClick={() => handleCopy(cred.hash)}
                              >
                                {copied ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              </Button>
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

      {/* Preview Modal */}
      <AnimatePresence>
        {previewCred && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setPreviewCred(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
            >
              <div className="sticky top-0 right-0 p-4 flex justify-end z-30 pointer-events-none">
                <Button
                  variant="secondary"
                  size="icon"
                  className="rounded-full shadow-lg pointer-events-auto bg-white hover:bg-slate-100"
                  onClick={() => setPreviewCred(null)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <div className="p-4 sm:p-8 pt-0">
                <CertificateUI 
                  data={ipfsStorage[previewCred.ipfsHash]} 
                  details={{
                    issuerName: registeredIssuers[previewCred.issuerAddress]?.name || 'Unknown Institution',
                    issuerAddress: previewCred.issuerAddress,
                    studentAddress: previewCred.studentAddress,
                    timestamp: previewCred.timestamp,
                    ipfsHash: previewCred.ipfsHash
                  }} 
                  hash={previewCred.hash} 
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
