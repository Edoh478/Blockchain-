import React from 'react';
import { ShieldCheck, Building2, GraduationCap, Fingerprint, Hash, Award } from 'lucide-react';
import { shortenAddress } from '../lib/utils';

interface CertificateUIProps {
  data: {
    studentName: string;
    degree?: string;
    major?: string;
    graduationDate?: string;
    gpa?: string;
    type?: string;
    // Transcript specific
    courses?: { name: string; grade: string; credits: string }[];
    totalCredits?: string;
    // Certificate specific
    achievement?: string;
    issueDate?: string;
  };
  details: {
    issuerName: string;
    issuerAddress: string;
    issuerLogoUrl?: string;
    issuerLocation?: string;
    studentAddress: string;
    timestamp: number;
    ipfsHash: string;
  };
  hash: string;
}

export function CertificateUI({ data, details, hash }: CertificateUIProps) {
  const type = data.type || 'Degree';

  // Transcript Layout
  if (type === 'Transcript') {
    return (
      <div className="bg-white rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.1)] border-t-[12px] border-indigo-600 overflow-hidden relative p-1 max-w-4xl mx-auto min-h-[800px]">
        <div className="p-8 md:p-12 relative">
          {/* Header */}
          <div className="flex justify-between items-start mb-12 border-b pb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-1 uppercase tracking-tight">
                {details.issuerName}
              </h2>
              <p className="text-sm font-medium text-indigo-600 uppercase tracking-widest">Official Academic Transcript</p>
            </div>
            <div className="text-right">
              <div className="w-16 h-16 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-200 ml-auto mb-2 overflow-hidden">
                {details.issuerLogoUrl ? (
                  <img src={details.issuerLogoUrl} alt={details.issuerName} className="w-full h-full object-contain p-1" />
                ) : (
                  <Building2 className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <p className="text-[10px] font-mono text-slate-400">{shortenAddress(details.issuerAddress)}</p>
              {details.issuerLocation && (
                <p className="text-[9px] text-slate-400 uppercase mt-1">{details.issuerLocation}</p>
              )}
            </div>
          </div>

          {/* Student Info */}
          <div className="grid grid-cols-2 gap-8 mb-12 bg-slate-50 p-6 rounded-xl border border-slate-100">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Student Name</p>
              <p className="text-lg font-semibold text-slate-900">{data.studentName}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Student ID</p>
              <p className="text-sm font-mono text-slate-600">{shortenAddress(details.studentAddress)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Program</p>
              <p className="text-sm font-medium text-slate-900">{data.major}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Issue Date</p>
              <p className="text-sm font-medium text-slate-900">{data.graduationDate}</p>
            </div>
          </div>

          {/* Course Table */}
          <div className="mb-12">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-slate-900">
                  <th className="py-3 text-left font-bold uppercase tracking-wider">Course Description</th>
                  <th className="py-3 text-center font-bold uppercase tracking-wider w-24">Credits</th>
                  <th className="py-3 text-right font-bold uppercase tracking-wider w-24">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data.courses || [
                  { name: 'Advanced Blockchain Architecture', grade: 'A', credits: '4.0' },
                  { name: 'Cryptographic Protocols', grade: 'A-', credits: '3.0' },
                  { name: 'Decentralized Systems', grade: 'B+', credits: '4.0' },
                  { name: 'Smart Contract Security', grade: 'A', credits: '3.0' }
                ]).map((course, i) => (
                  <tr key={i}>
                    <td className="py-4 font-medium text-slate-800">{course.name}</td>
                    <td className="py-4 text-center text-slate-600">{course.credits}</td>
                    <td className="py-4 text-right font-bold text-slate-900">{course.grade}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-900">
                  <td className="py-4 font-bold text-slate-900">Cumulative Totals</td>
                  <td className="py-4 text-center font-bold text-slate-900">{data.totalCredits || '14.0'}</td>
                  <td className="py-4 text-right font-bold text-indigo-600">GPA: {data.gpa}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Verification */}
          <div className="mt-auto pt-12 border-t border-slate-100 flex justify-between items-end">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Hash className="w-4 h-4 text-indigo-600" />
                <div>
                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Verification Hash</p>
                  <p className="text-[10px] font-mono text-slate-600">{hash}</p>
                </div>
              </div>
              <div className="bg-slate-50 px-3 py-1.5 rounded border border-slate-200 inline-block">
                <p className="text-[8px] font-mono text-slate-500">
                  {`${window.location.origin}/credential/${hash}`}
                </p>
              </div>
            </div>
            <div className="text-center">
              <div className="w-24 h-24 rounded-full border-4 border-indigo-100 flex items-center justify-center bg-indigo-50/50 mb-2">
                <ShieldCheck className="w-10 h-10 text-indigo-600" />
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Registrar Seal</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Certificate Layout (Landscape-ish)
  if (type === 'Certificate') {
    return (
      <div className="bg-slate-900 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-[20px] border-slate-800 overflow-hidden relative p-1 max-w-4xl mx-auto aspect-[1.414/1]">
        <div className="h-full border border-slate-700 p-12 flex flex-col items-center justify-center text-center relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-[0.05] pointer-events-none">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500 via-transparent to-transparent"></div>
          </div>

          <div className="relative z-10 space-y-8">
            <div className="flex justify-center mb-4">
              <Award className="w-16 h-16 text-amber-400" />
            </div>
            
            <div className="space-y-2">
              <p className="text-amber-400 font-bold uppercase tracking-[0.4em] text-sm">Certificate of Achievement</p>
              <h2 className="text-2xl font-bold text-white uppercase tracking-widest">{details.issuerName}</h2>
            </div>

            <div className="space-y-4">
              <p className="text-slate-400 italic font-serif text-lg">This certificate is proudly presented to</p>
              <h3 className="text-5xl font-serif font-bold text-white border-b border-slate-700 pb-4 px-12 inline-block">
                {data.studentName}
              </h3>
            </div>

            <div className="space-y-2">
              <p className="text-slate-400 italic font-serif text-lg">for outstanding performance and completion of</p>
              <h4 className="text-3xl font-bold text-amber-200">
                {data.achievement || data.degree}
              </h4>
            </div>

            <div className="pt-8 flex justify-between items-center w-full max-w-2xl mx-auto">
              <div className="text-left">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Date of Issue</p>
                <p className="text-white font-medium">{data.issueDate || data.graduationDate}</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full border-2 border-amber-400/30 flex items-center justify-center bg-amber-400/10">
                  <ShieldCheck className="w-8 h-8 text-amber-400" />
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Credential ID</p>
                <p className="text-white font-mono text-xs">{shortenAddress(hash)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Master's Degree Layout
  if (type === "Master's Degree") {
    return (
      <div className="bg-[#0f172a] rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.4)] border-[16px] border-[#1e293b] overflow-hidden relative p-1 max-w-4xl mx-auto">
        <div className="border-2 border-amber-500/20 p-12 md:p-20 relative">
          {/* Gold Corner Accents */}
          <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-amber-500/40"></div>
          <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-amber-500/40"></div>
          <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-amber-500/40"></div>
          <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-amber-500/40"></div>

          <div className="text-center space-y-10">
            <div className="space-y-4">
              <div className="flex justify-center mb-6">
                <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center border-2 border-amber-500/30 shadow-xl overflow-hidden">
                  {details.issuerLogoUrl ? (
                    <img src={details.issuerLogoUrl} alt={details.issuerName} className="w-full h-full object-contain p-2" />
                  ) : (
                    <Building2 className="w-12 h-12 text-amber-500" />
                  )}
                </div>
              </div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white uppercase tracking-wider">
                {details.issuerName}
              </h2>
              <div className="flex items-center justify-center space-x-4">
                <div className="h-px w-20 bg-amber-500/50"></div>
                <p className="text-sm font-bold text-amber-500 uppercase tracking-[0.4em]">Master of Arts & Sciences</p>
                <div className="h-px w-20 bg-amber-500/50"></div>
              </div>
            </div>

            <div className="space-y-6">
              <p className="text-lg font-serif italic text-slate-400">By authority of the Board of Regents and upon recommendation of the Faculty, the degree of</p>
              <h4 className="text-4xl font-bold text-amber-400 uppercase tracking-wide py-2">
                {data.degree}
              </h4>
              <p className="text-lg font-serif italic text-slate-400">has been conferred upon</p>
              <h3 className="text-5xl font-serif font-bold text-white py-4 border-b border-slate-800 inline-block px-12">
                {data.studentName}
              </h3>
              <p className="text-lg font-serif italic text-slate-400">who has successfully completed the prescribed course of study in</p>
              <p className="text-2xl font-medium text-slate-200">{data.major}</p>
            </div>

            <div className="pt-12 flex justify-between items-end">
              <div className="text-left space-y-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Date of Graduation</p>
                <p className="text-white font-serif">{data.graduationDate}</p>
              </div>
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-amber-500/20 flex items-center justify-center bg-amber-500/5">
                  <Award className="w-16 h-16 text-amber-500" />
                </div>
                <div className="absolute -bottom-2 -right-2 bg-emerald-500 rounded-full p-1.5 shadow-lg">
                  <ShieldCheck className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-right space-y-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Academic Honors</p>
                <p className="text-white font-serif">GPA: {data.gpa}</p>
              </div>
            </div>

            <div className="pt-8 flex items-center justify-center space-x-2 text-[10px] font-mono text-slate-500">
              <Fingerprint className="w-3 h-3" />
              <span>Verified Blockchain Record: {shortenAddress(hash)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Diploma Layout
  if (type === 'Diploma') {
    return (
      <div className="bg-[#fcfaf2] rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.1)] border-[16px] border-[#2c3e50] overflow-hidden relative p-1 max-w-4xl mx-auto">
        <div className="border-4 border-[#c0392b]/20 p-12 md:p-20 relative">
          <div className="text-center space-y-12">
            <div className="space-y-4">
              <h2 className="text-4xl font-serif font-bold text-[#2c3e50] uppercase tracking-tighter">
                {details.issuerName}
              </h2>
              <div className="flex items-center justify-center space-x-4">
                <div className="h-px w-16 bg-[#c0392b]"></div>
                <p className="text-sm font-bold text-[#c0392b] uppercase tracking-[0.3em]">Diploma</p>
                <div className="h-px w-16 bg-[#c0392b]"></div>
              </div>
            </div>

            <div className="space-y-6">
              <p className="text-xl font-serif italic text-slate-700">The Board of Trustees by virtue of the authority vested in them by law and on recommendation of the Faculty has conferred upon</p>
              <h3 className="text-5xl font-serif font-bold text-[#2c3e50] py-4">
                {data.studentName}
              </h3>
              <p className="text-xl font-serif italic text-slate-700">the degree of</p>
              <h4 className="text-3xl font-bold text-[#2c3e50] uppercase tracking-wide">
                {data.degree}
              </h4>
              <p className="text-xl font-serif italic text-slate-700">with all the rights, privileges and honors appertaining thereto.</p>
            </div>

            <div className="pt-12 flex justify-between items-end">
              <div className="text-center space-y-2">
                <div className="h-px w-48 bg-slate-400 mb-2"></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">President</p>
              </div>
              <div className="relative">
                <div className="w-28 h-28 rounded-full border-4 border-[#c0392b]/30 flex items-center justify-center bg-[#c0392b]/5">
                  <GraduationCap className="w-12 h-12 text-[#c0392b]" />
                </div>
                <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-1 shadow-md">
                  <ShieldCheck className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
              <div className="text-center space-y-2">
                <div className="h-px w-48 bg-slate-400 mb-2"></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Secretary</p>
              </div>
            </div>

            <div className="pt-8 text-[10px] font-mono text-slate-400">
              Verification Hash: {hash}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default Degree Layout (The one we already had)
  return (
    <div className="bg-white rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.1)] border-[12px] border-double border-slate-200 overflow-hidden relative p-1 max-w-4xl mx-auto">
      <div className="border border-slate-300 p-8 md:p-16 relative">
        {/* Decorative Corners */}
        <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-indigo-200"></div>
        <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-indigo-200"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-indigo-200"></div>
        <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-indigo-200"></div>

        {/* Watermark */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
          <GraduationCap className="w-96 h-96 rotate-[-15deg]" />
        </div>

        {/* Header */}
        <div className="text-center mb-12 relative z-10">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center border-2 border-indigo-100 shadow-inner overflow-hidden">
              {details.issuerLogoUrl ? (
                <img src={details.issuerLogoUrl} alt={details.issuerName} className="w-full h-full object-contain p-2" />
              ) : (
                <Building2 className="w-10 h-10 text-indigo-600" />
              )}
            </div>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 mb-2 tracking-tight">
            {details.issuerName}
          </h2>
          {details.issuerLocation && (
            <p className="text-xs text-slate-500 uppercase tracking-widest mb-2">{details.issuerLocation}</p>
          )}
          <div className="h-0.5 w-24 bg-indigo-600 mx-auto mb-4"></div>
          <p className="text-sm font-medium text-slate-500 uppercase tracking-[0.2em]">Official Academic Record</p>
        </div>

        {/* Main Certificate Body */}
        <div className="text-center space-y-8 relative z-10">
          <p className="text-lg font-serif italic text-slate-600">This is to certify that</p>
          
          <div className="py-4">
            <h3 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 border-b-2 border-slate-100 inline-block px-8 pb-2">
              {data.studentName}
            </h3>
          </div>

          <p className="text-lg font-serif italic text-slate-600">has successfully completed the requirements for the degree of</p>

          <div className="space-y-2">
            <h4 className="text-2xl md:text-3xl font-bold text-indigo-900">
              {data.degree}
            </h4>
            <p className="text-xl font-medium text-slate-700">
              in {data.major}
            </p>
          </div>

          <div className="pt-8 grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
            <div className="text-center md:text-left space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Date of Graduation</p>
              <p className="text-lg font-serif text-slate-900">{data.graduationDate}</p>
            </div>

            <div className="flex justify-center">
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-emerald-500/20 flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full bg-emerald-50 flex flex-col items-center justify-center border-2 border-emerald-500/30">
                    <ShieldCheck className="w-10 h-10 text-emerald-600" />
                    <span className="text-[8px] font-bold text-emerald-700 uppercase mt-1">Verified</span>
                  </div>
                </div>
                {/* Seal Ribbon */}
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex space-x-1">
                  <div className="w-3 h-8 bg-emerald-600 rounded-b-sm"></div>
                  <div className="w-3 h-8 bg-emerald-600 rounded-b-sm"></div>
                </div>
              </div>
            </div>

            <div className="text-center md:text-right space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Academic Standing</p>
              <p className="text-lg font-serif text-slate-900">GPA: {data.gpa}</p>
            </div>
          </div>
        </div>

        {/* Footer / Blockchain Metadata */}
        <div className="mt-20 pt-12 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <Fingerprint className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Student ID Hash</p>
                <p className="text-xs font-mono text-slate-600">{shortenAddress(details.studentAddress)}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <Hash className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Transaction Hash</p>
                <p className="text-xs font-mono text-slate-600">{shortenAddress(hash)}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:items-end justify-center">
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Verification Link</p>
              <div className="bg-slate-50 px-3 py-1.5 rounded border border-slate-200 inline-block">
                <p className="text-[10px] font-mono text-slate-500 truncate max-w-[200px]">
                  {`${window.location.origin}/credential/${hash}`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

