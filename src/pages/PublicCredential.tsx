import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ShieldCheck, CheckCircle2, XCircle, AlertTriangle, FileText, Building2, User, Calendar, GraduationCap, Fingerprint, ArrowLeft } from 'lucide-react';
import { shortenAddress } from '../lib/utils';

export function PublicCredential() {
  const { hash } = useParams<{ hash: string }>();
  const { verifyCredential } = useWeb3();
  const [isVerifying, setIsVerifying] = useState(true);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const verify = async () => {
      if (!hash) return;
      setIsVerifying(true);
      try {
        const res = await verifyCredential(hash);
        setResult(res);
      } catch (err: any) {
        setResult({ isValid: false, error: err.message });
      } finally {
        setIsVerifying(false);
      }
    };

    verify();
  }, [hash, verifyCredential]);

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Verifying Credential...</h2>
        <p className="text-slate-500 font-mono text-sm">{hash}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <Link to="/">
            <Button variant="ghost" className="text-slate-500 hover:text-slate-900">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
            </Button>
          </Link>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <span className="font-bold text-slate-900 tracking-tight">BlockCreds</span>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full"
        >
          {result?.isValid ? (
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
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 px-4 py-1.5 text-sm font-semibold uppercase tracking-wider hidden sm:inline-flex">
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
                    <span className="text-emerald-400 break-all">{hash}</span>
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
              <p className="text-slate-600 text-lg max-w-md mx-auto mb-8">{result?.error || "Invalid credential hash."}</p>
              
              {result?.error?.includes('revoked') && (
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
      </div>
    </div>
  );
}
