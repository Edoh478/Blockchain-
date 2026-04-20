import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ShieldCheck, CheckCircle2, XCircle, AlertTriangle, FileText, Building2, User, Calendar, GraduationCap, Fingerprint, ArrowLeft, Award, BookOpen, Hash, Copy, Download, Linkedin, Image as ImageIcon } from 'lucide-react';
import { shortenAddress } from '../lib/utils';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';

import { CertificateUI } from '../components/CertificateUI';

export function PublicCredential() {
  const { hash } = useParams<{ hash: string }>();
  const { verifyCredential } = useWeb3();
  const [isVerifying, setIsVerifying] = useState(true);
  const [result, setResult] = useState<any>(null);
  const certificateRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const exportToImage = async () => {
    if (!certificateRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await toPng(certificateRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `credential-${hash?.substring(0, 8)}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export image', err);
      alert('Failed to export image. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const exportToPDF = async () => {
    if (!certificateRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await toPng(certificateRef.current, { cacheBust: true, pixelRatio: 2 });
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [certificateRef.current.offsetWidth, certificateRef.current.offsetHeight]
      });
      pdf.addImage(dataUrl, 'PNG', 0, 0, certificateRef.current.offsetWidth, certificateRef.current.offsetHeight);
      pdf.save(`credential-${hash?.substring(0, 8)}.pdf`);
    } catch (err) {
      console.error('Failed to export PDF', err);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const shareToLinkedIn = () => {
    if (!result?.data) return;
    
    const certUrl = `${window.location.origin}/credential/${hash}`;
    const name = encodeURIComponent(result.data.type || 'Credential');
    const organizationName = encodeURIComponent(result.details?.issuerName || 'BlockCreds');
    const issueYear = new Date(result.details?.issueDate * 1000).getFullYear();
    const issueMonth = new Date(result.details?.issueDate * 1000).getMonth() + 1;
    
    const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${name}&organizationName=${organizationName}&issueYear=${issueYear}&issueMonth=${issueMonth}&certUrl=${encodeURIComponent(certUrl)}&certId=${hash}`;
    
    window.open(linkedInUrl, '_blank');
  };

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
            <div className="space-y-8">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center mb-2">
                    <ShieldCheck className="w-5 h-5 text-indigo-600 mr-2" />
                    Credential Preview
                  </h3>
                  <p className="text-sm text-slate-600">
                    This is a public preview. To officially verify the authenticity of this record on the blockchain, copy the verification code below and use our Verify Portal.
                  </p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 w-full md:w-auto">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Verification Code</p>
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center bg-white border border-slate-200 rounded overflow-hidden">
                      <code className="text-xs font-mono text-slate-700 px-3 py-2 select-all max-w-[150px] sm:max-w-[200px] truncate">
                        {hash}
                      </code>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-slate-400 hover:text-indigo-600 rounded-none border-l border-slate-200"
                        onClick={() => {
                          navigator.clipboard.writeText(hash || '');
                          alert('Verification code copied to clipboard!');
                        }}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                    <Link to={`/verifier?code=${hash}`}>
                      <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white shrink-0">
                        Verify Now
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
                <Button 
                  variant="outline" 
                  className="flex items-center"
                  onClick={exportToImage}
                  disabled={isExporting}
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Save as Image
                </Button>
                <Button 
                  variant="outline" 
                  className="flex items-center"
                  onClick={exportToPDF}
                  disabled={isExporting}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </Button>
                <Button 
                  className="flex items-center bg-[#0a66c2] hover:bg-[#004182] text-white"
                  onClick={shareToLinkedIn}
                >
                  <Linkedin className="w-4 h-4 mr-2" />
                  Add to Profile
                </Button>
              </div>
              
              <div ref={certificateRef} className="bg-white p-4 rounded-xl">
                <CertificateUI data={result.data} details={result.details} hash={hash || ''} />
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
