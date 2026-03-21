import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ShieldCheck, CheckCircle2, XCircle, AlertTriangle, FileText, Building2, User, Calendar, GraduationCap, Fingerprint, ArrowLeft, Award, BookOpen, Hash } from 'lucide-react';
import { shortenAddress } from '../lib/utils';

import { CertificateUI } from '../components/CertificateUI';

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
            <CertificateUI data={result.data} details={result.details} hash={hash || ''} />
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
