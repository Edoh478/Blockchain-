import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWeb3, IssuedCredential, CredentialData, StudentProfile } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../components/ui/dialog";
import { 
  Building2, Plus, CheckCircle2, AlertCircle, XCircle, 
  LayoutDashboard, FileBadge, Users, Palette, Search, 
  GraduationCap, FileText, ScrollText, Award, ShieldCheck, Menu,
  Shield, Key, Lock, User, UserCheck, Clock, Database, Save, Trash2, History, Activity, Pencil, X, Bell, Megaphone, ShieldAlert, HelpCircle, Send, MessageSquare, Mail, Loader2, Upload, UploadCloud, ExternalLink, Copy
} from 'lucide-react';
import { toast } from 'sonner';
import { shortenAddress } from '../lib/utils';
import { CertificateUI } from '../components/CertificateUI';
import Papa from 'papaparse';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

type TabType = 'dashboard' | 'issue' | 'batch' | 'records' | 'designer' | 'audit' | 'candidates' | 'database' | 'notifications' | 'support' | 'analytics';
type CredentialType = 'Degree' | 'Diploma' | 'Transcript' | 'Certificate' | "Master's Degree" | 'Doctorate' | 'Skill Badge' | 'Micro-Credential';

export function IssuerDashboard() {
  const { 
    account, registeredIssuers, registerIssuer, issueCredential, 
    revokeCredential, credentials, ipfsStorage, registeredStudents, 
    auditLogs, verifyStudentAtUniversity, broadcasts, platformSettings,
    supportMessages, sendSupportMessage, applyForCredentialType, updateIssuer,
    isDemoMode
  } = useWeb3();

  const contractAddress = localStorage.getItem('blockcreds_contract_address');
  const isWeb3MissingContract = !isDemoMode && !contractAddress;
  
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isRegistering, setIsRegistering] = useState(false);
  const [showSecurityInfo, setShowSecurityInfo] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null);
  const [dbSearchQuery, setDbSearchQuery] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<StudentProfile | null>(null);
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [registrationData, setRegistrationData] = useState({
    name: '',
    website: '',
    location: '',
    description: '',
    contactEmail: '',
    institutionType: 'University',
    logoUrl: ''
  });
  const [walletAddress, setWalletAddress] = useState(account || '');
  const [typeToApply, setTypeToApply] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  
  // Batch Issuance State
  const [batchData, setBatchData] = useState<any[]>([]);
  const [isBatchIssuing, setIsBatchIssuing] = useState(false);
  const [batchResults, setBatchResults] = useState<{success: number, failed: number, errors: string[]}>({ success: 0, failed: 0, errors: [] });
  const [batchFile, setBatchFile] = useState<File | null>(null);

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

  const handleBatchIssue = async () => {
    if (!account || batchData.length === 0) return;
    setIsBatchIssuing(true);
    setBatchResults({ success: 0, failed: 0, errors: [] });
    
    let successCount = 0;
    let failedCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < batchData.length; i++) {
      const row = batchData[i];
      try {
        if (!row.studentAddress || !row.type || !row.title) {
          throw new Error(`Row ${i + 1}: Missing required fields (studentAddress, type, title)`);
        }
        
        await issueCredential(row.studentAddress, {
          type: row.type as CredentialType,
          title: row.title,
          description: row.description || '',
          issueDate: row.issueDate || new Date().toISOString().split('T')[0],
          issuerName: registeredIssuers[account].name,
          major: row.major || '',
          gpa: row.gpa || '',
          achievement: row.achievement || '',
          totalCredits: row.totalCredits || '',
          courses: [], // Simplified for batch
          internalRef: row.internalRef || ''
        });
        successCount++;
      } catch (err: any) {
        failedCount++;
        errors.push(`Row ${i + 1}: ${err.message}`);
      }
    }
    
    setBatchResults({ success: successCount, failed: failedCount, errors });
    setIsBatchIssuing(false);
  };
  
  const handleApplyForType = async () => {
    if (!typeToApply) return;
    setIsApplying(true);
    try {
      await applyForCredentialType(typeToApply);
      setTypeToApply(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsApplying(false);
    }
  };
  
  useEffect(() => {
    if (account && !walletAddress) {
      setWalletAddress(account);
    }
    if (account) {
      fetchDbStudents();
    }
  }, [account]);

  const fetchDbStudents = async () => {
    if (!account) return;
    setIsDbLoading(true);
    try {
      const response = await fetch(`/api/students?issuerAddress=${account}`);
      if (response.ok) {
        const data = await response.json();
        setDbStudents(data);
      }
    } catch (err) {
      console.error("Failed to fetch students from DB:", err);
    } finally {
      setIsDbLoading(false);
    }
  };

  const handleAddDbStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account || !newDbStudent.name || !newDbStudent.internalRef) return;
    try {
      const response = await fetch(`/api/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...newDbStudent, 
          issuerAddress: account,
          id: editingStudentId // Include ID if editing
        })
      });
      if (response.ok) {
        setNewDbStudent({ name: '', email: '', internalRef: '', studentAddress: '' });
        setEditingStudentId(null);
        fetchDbStudents();
      }
    } catch (err) {
      console.error("Failed to add/update student in DB:", err);
    }
  };

  const handleEditDbStudent = (student: any) => {
    setNewDbStudent({
      name: student.name,
      email: student.email || '',
      internalRef: student.internalRef,
      studentAddress: student.studentAddress || ''
    });
    setEditingStudentId(student.id);
  };

  const handleDeleteDbStudent = async (id: number) => {
    if (!account || !confirm("Are you sure you want to delete this student record?")) return;
    try {
      const response = await fetch(`/api/students/${id}?issuerAddress=${account}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        fetchDbStudents();
      }
    } catch (err) {
      console.error("Failed to delete student from DB:", err);
    }
  };

  const [isIssuing, setIsIssuing] = useState(false);
  const [formData, setFormData] = useState({
    studentAddress: '',
    studentName: '',
    degree: '',
    major: '',
    gpa: '',
    graduationDate: '',
    type: 'Degree' as CredentialType,
    // New fields
    achievement: '',
    issueDate: '',
    totalCredits: '',
    courses: [] as { name: string; grade: string; credits: string }[],
    internalRef: '',
    isSBT: false
  });
  
  const [issueResult, setIssueResult] = useState<{ hash: string, ipfsHash: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<CredentialType | 'All'>('All');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState<string | null>(null);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [isSendingSupport, setIsSendingSupport] = useState(false);
  const [showSupportForm, setShowSupportForm] = useState(false);
  const [isSavingTheme, setIsSavingTheme] = useState(false);
  const [themeData, setThemeData] = useState({
    primaryColor: '#4f46e5',
    secondaryColor: '#e0e7ff',
    fontFamily: 'sans-serif'
  });

  const handleSendSupport = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!supportSubject || !supportMessage) return;
    setIsSendingSupport(true);
    try {
      await sendSupportMessage(supportSubject, supportMessage);
      setSupportSubject('');
      setSupportMessage('');
      setShowSupportForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSendingSupport(false);
    }
  };

  const handleSaveTheme = async () => {
    if (!account) return;
    setIsSavingTheme(true);
    try {
      await updateIssuer(account, { theme: themeData });
      alert('Certificate theme saved successfully.');
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to save theme.');
    } finally {
      setIsSavingTheme(false);
    }
  };

  const handleVerifyStudent = async (addr: string) => {
    setIsVerifying(addr);
    setError(null);
    try {
      // 1. Check if student exists in university's internal database
      const dbMatch = dbStudents.find(s => 
        (s.studentAddress && s.studentAddress.toLowerCase() === addr.toLowerCase()) ||
        (s.email && registeredStudents[addr]?.email && s.email.toLowerCase() === registeredStudents[addr].email.toLowerCase())
      );

      if (!dbMatch) {
        throw new Error("This student was not found in your institution's internal database. Please add them to your records first.");
      }

      // 2. Perform blockchain verification
      await verifyStudentAtUniversity(addr);
      
      // 3. If there's a DB match but no address linked, update the DB record
      if (!dbMatch.studentAddress) {
        await fetch(`/api/students`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            id: dbMatch.id,
            studentAddress: addr,
            issuerAddress: account 
          })
        });
        fetchDbStudents();
      }
    } catch (err: any) {
      setError(err.message || "Failed to verify student.");
    } finally {
      setIsVerifying(null);
    }
  };
  const [issueStudentSearch, setIssueStudentSearch] = useState('');
  const [issueDegreeSearch, setIssueDegreeSearch] = useState('');
  const [showStudentResults, setShowStudentResults] = useState(false);
  const [showDegreeResults, setShowDegreeResults] = useState(false);
  const [dbStudents, setDbStudents] = useState<any[]>([]);
  const [isDbLoading, setIsDbLoading] = useState(false);
  const [newDbStudent, setNewDbStudent] = useState({ name: '', email: '', internalRef: '', studentAddress: '' });
  const [isReapplying, setIsReapplying] = useState(false);

  const issuerData = account ? registeredIssuers[account] : null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress || !registrationData.name) return;
    setIsRegistering(true);
    try {
      await registerIssuer(walletAddress, registrationData);
      setIsReapplying(false);
      toast.success("Successfully registered!");
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message || "Failed to register issuer");
    } finally {
      setIsRegistering(false);
    }
  };

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;
    setIsIssuing(true);
    setError(null);
    setIssueResult(null);
    try {
      const { studentAddress, ...data } = formData;
      const result = await issueCredential(studentAddress, {
        ...data,
        issuerName: registeredIssuers[account].name
      });
      setIssueResult(result);
      setFormData({ 
        studentAddress: '', 
        studentName: '', 
        degree: '', 
        major: '', 
        gpa: '', 
        graduationDate: '', 
        type: formData.type,
        achievement: '',
        issueDate: '',
        totalCredits: '',
        courses: [],
        internalRef: '',
        isSBT: false
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsIssuing(false);
    }
  };

  const handleRevoke = async (hash: string) => {
    if (window.confirm("Are you sure you want to revoke this credential? This action cannot be undone.")) {
      try {
        await revokeCredential(hash);
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Building2 className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Issuer Portal</h2>
        <p className="text-slate-500 mb-6">Please connect your wallet to access the issuer dashboard.</p>
      </div>
    );
  }

  if (!issuerData || isReapplying) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto mt-12 mb-20">
        {isWeb3MissingContract && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center space-x-3">
            <ShieldAlert className="w-6 h-6 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-bold text-amber-900">CONTRACT ADDRESS NOT SET</p>
              <p className="text-xs text-amber-700">You are connected to a real wallet, but the smart contract address is missing. Please set it in the <a href="/settings" className="underline font-bold">Settings</a> page to register.</p>
            </div>
          </div>
        )}
        <Card className="shadow-xl border-slate-200">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-2xl">{isReapplying ? 'Re-apply for Approval' : 'Register Institution'}</CardTitle>
            <CardDescription>Provide detailed information to register as an authorized credential issuer.</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleRegister} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900">Institution Name</label>
                  <Input 
                    placeholder="e.g. Stanford University" 
                    value={registrationData.name} 
                    onChange={e => setRegistrationData({...registrationData, name: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900">Institution Type</label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={registrationData.institutionType}
                    onChange={e => setRegistrationData({...registrationData, institutionType: e.target.value})}
                    required
                  >
                    <option value="University">University</option>
                    <option value="College">College</option>
                    <option value="Bootcamp">Bootcamp</option>
                    <option value="High School">High School</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900">Official Website</label>
                  <Input 
                    placeholder="https://www.example.edu" 
                    value={registrationData.website} 
                    onChange={e => setRegistrationData({...registrationData, website: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900">Contact Email</label>
                  <Input 
                    type="email"
                    placeholder="registrar@example.edu" 
                    value={registrationData.contactEmail} 
                    onChange={e => setRegistrationData({...registrationData, contactEmail: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900">Location</label>
                  <Input 
                    placeholder="City, Country" 
                    value={registrationData.location} 
                    onChange={e => setRegistrationData({...registrationData, location: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900">Logo URL (Optional)</label>
                  <Input 
                    placeholder="https://example.com/logo.png" 
                    value={registrationData.logoUrl} 
                    onChange={e => setRegistrationData({...registrationData, logoUrl: e.target.value})}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-900">Institution Description</label>
                  <textarea 
                    className="flex min-h-[100px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Briefly describe your institution's mission and credentials issued..." 
                    value={registrationData.description} 
                    onChange={e => setRegistrationData({...registrationData, description: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-900">Authorized Wallet Address</label>
                  <Input 
                    placeholder="0x..." 
                    value={walletAddress} 
                    onChange={e => setWalletAddress(e.target.value)}
                    required
                    className="font-mono"
                  />
                  <p className="text-[10px] text-slate-500">This address will be authorized to issue credentials on behalf of the institution.</p>
                </div>
              </div>
              <div className="space-y-3">
                <Button type="submit" className="w-full h-12 text-base bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100" disabled={isRegistering || !registrationData.name || !walletAddress}>
                  {isRegistering ? 'Submitting Application...' : (isReapplying ? 'Submit Re-application' : 'Register Institution')}
                </Button>
                {isReapplying && (
                  <Button 
                    type="button" 
                    variant="ghost" 
                    className="w-full text-slate-500 hover:text-slate-700" 
                    onClick={() => setIsReapplying(false)}
                  >
                    Cancel Re-application
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  if (status === 'pending') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto mt-12 mb-20">
        {isWeb3MissingContract && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center space-x-3">
            <ShieldAlert className="w-6 h-6 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-bold text-amber-900">CONTRACT ADDRESS NOT SET</p>
              <p className="text-xs text-amber-700">You are connected to a real wallet, but the smart contract address is missing. Please set it in the <a href="/settings" className="underline font-bold">Settings</a> page to register.</p>
            </div>
          </div>
        )}
        <Card className="shadow-xl border-slate-200">
          <CardHeader className="bg-amber-50/50 border-b border-amber-100">
            <CardTitle className="flex items-center text-amber-600 text-2xl">
              <AlertCircle className="w-6 h-6 mr-2" />
              Registration Pending
            </CardTitle>
            <CardDescription className="text-amber-700/70">Your application is waiting for admin approval.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-amber-100 shadow-sm space-y-4">
              <div className="flex items-center space-x-4">
                {issuerData.logoUrl ? (
                  <img src={issuerData.logoUrl} alt={issuerData.name} className="w-16 h-16 rounded-lg object-contain bg-slate-50 p-2 border border-slate-100" />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200">
                    <Building2 className="w-8 h-8 text-slate-400" />
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{issuerData.name}</h3>
                  <Badge variant="outline" className="bg-slate-50 text-slate-500 border-slate-200">{issuerData.institutionType}</Badge>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-400 block uppercase text-[10px] font-bold tracking-wider">Website</span>
                  <a href={issuerData.website} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">{issuerData.website}</a>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase text-[10px] font-bold tracking-wider">Contact</span>
                  <span className="text-slate-700">{issuerData.contactEmail}</span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase text-[10px] font-bold tracking-wider">Location</span>
                  <span className="text-slate-700">{issuerData.location}</span>
                </div>
              </div>
              
              <div className="pt-4 border-t border-slate-100">
                <span className="text-slate-400 block uppercase text-[10px] font-bold tracking-wider mb-1">Description</span>
                <p className="text-slate-600 leading-relaxed italic">"{issuerData.description}"</p>
              </div>
            </div>

            <div className="p-4 bg-amber-50 rounded-lg border border-amber-100 flex items-start space-x-3">
              <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800">
                Our administrators are currently reviewing your institution's credentials. This process typically takes 1-2 business days. You will be notified once your status is updated.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              {!showSupportForm ? (
                <Button 
                  variant="outline" 
                  className="w-full text-indigo-600 border-indigo-200 hover:bg-indigo-50"
                  onClick={() => setShowSupportForm(true)}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Contact Support / Request Migration
                </Button>
              ) : (
                <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="font-semibold text-slate-800 flex items-center">
                    <MessageSquare className="w-4 h-4 mr-2 text-indigo-600" />
                    Send Message to Admin
                  </h4>
                  <div className="space-y-3">
                    <Input 
                      placeholder="Subject (e.g., Data Migration Request)" 
                      value={supportSubject}
                      onChange={(e) => setSupportSubject(e.target.value)}
                      className="bg-white"
                    />
                    <textarea 
                      className="flex min-h-[100px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all"
                      placeholder="Describe your issue. If requesting a migration, please provide your old wallet address..." 
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                    />
                    <div className="flex justify-end space-x-2">
                      <Button variant="ghost" onClick={() => setShowSupportForm(false)}>Cancel</Button>
                      <Button 
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                        onClick={() => handleSendSupport()}
                        disabled={isSendingSupport || !supportSubject || !supportMessage}
                      >
                        {isSendingSupport ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                        Send Message
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  if (status === 'rejected') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto mt-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-red-600">
              <XCircle className="w-5 h-5 mr-2" />
              Registration Rejected
            </CardTitle>
            <CardDescription>Your application to become an issuer was declined.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm text-slate-600">
              Unfortunately, your request to register as <strong>{issuerData.name}</strong> was not approved by the administrator.
            </p>
            
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <Button 
                variant="default" 
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                onClick={() => {
                  setRegistrationData({
                    name: issuerData.name || '',
                    website: issuerData.website || '',
                    location: issuerData.location || '',
                    description: issuerData.description || '',
                    contactEmail: issuerData.contactEmail || '',
                    institutionType: issuerData.institutionType || 'University',
                    logoUrl: issuerData.logoUrl || ''
                  });
                  setIsReapplying(true);
                }}
              >
                <FileText className="w-4 h-4 mr-2" />
                Update Details & Re-apply
              </Button>
              {!showSupportForm ? (
                <Button 
                  variant="outline" 
                  className="w-full text-indigo-600 border-indigo-200 hover:bg-indigo-50"
                  onClick={() => setShowSupportForm(true)}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Appeal Decision / Contact Support
                </Button>
              ) : (
                <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="font-semibold text-slate-800 flex items-center">
                    <MessageSquare className="w-4 h-4 mr-2 text-indigo-600" />
                    Send Message to Admin
                  </h4>
                  <div className="space-y-3">
                    <Input 
                      placeholder="Subject" 
                      value={supportSubject}
                      onChange={(e) => setSupportSubject(e.target.value)}
                      className="bg-white"
                    />
                    <textarea 
                      className="flex min-h-[100px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all"
                      placeholder="Describe your issue..." 
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                    />
                    <div className="flex justify-end space-x-2">
                      <Button variant="ghost" onClick={() => setShowSupportForm(false)}>Cancel</Button>
                      <Button 
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                        onClick={() => handleSendSupport()}
                        disabled={isSendingSupport || !supportSubject || !supportMessage}
                      >
                        {isSendingSupport ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                        Send Message
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  if (status === 'suspended') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto mt-12">
        {isWeb3MissingContract && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center space-x-3">
            <ShieldAlert className="w-6 h-6 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-bold text-amber-900">CONTRACT ADDRESS NOT SET</p>
              <p className="text-xs text-amber-700">You are connected to a real wallet, but the smart contract address is missing. Please set it in the <a href="/settings" className="underline font-bold">Settings</a> page to register.</p>
            </div>
          </div>
        )}
        <Card className="border-red-200 shadow-xl">
          <CardHeader className="bg-red-50/50 border-b border-red-100">
            <CardTitle className="flex items-center text-red-600">
              <ShieldAlert className="w-6 h-6 mr-2" />
              Account Suspended
            </CardTitle>
            <CardDescription className="text-red-700/70">Your issuer account has been temporarily suspended.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <p className="text-sm text-slate-700 leading-relaxed">
              Your institution (<strong>{issuerData.name}</strong>) has been suspended by the platform administrators. You cannot issue new credentials or verify students at this time.
            </p>
            
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <Button 
                variant="default" 
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                onClick={() => {
                  setRegistrationData({
                    name: issuerData.name || '',
                    website: issuerData.website || '',
                    location: issuerData.location || '',
                    description: issuerData.description || '',
                    contactEmail: issuerData.contactEmail || '',
                    institutionType: issuerData.institutionType || 'University',
                    logoUrl: issuerData.logoUrl || ''
                  });
                  setIsReapplying(true);
                }}
              >
                <FileText className="w-4 h-4 mr-2" />
                Update Details & Re-apply
              </Button>
              {!showSupportForm ? (
                <Button 
                  variant="outline" 
                  className="w-full text-indigo-600 border-indigo-200 hover:bg-indigo-50"
                  onClick={() => setShowSupportForm(true)}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Contact Support
                </Button>
              ) : (
                <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="font-semibold text-slate-800 flex items-center">
                    <MessageSquare className="w-4 h-4 mr-2 text-indigo-600" />
                    Send Message to Admin
                  </h4>
                  <div className="space-y-3">
                    <Input 
                      placeholder="Subject" 
                      value={supportSubject}
                      onChange={(e) => setSupportSubject(e.target.value)}
                      className="bg-white"
                    />
                    <textarea 
                      className="flex min-h-[100px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all"
                      placeholder="Describe your issue..." 
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                    />
                    <div className="flex justify-end space-x-2">
                      <Button variant="ghost" onClick={() => setShowSupportForm(false)}>Cancel</Button>
                      <Button 
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                        onClick={() => handleSendSupport()}
                        disabled={isSendingSupport || !supportSubject || !supportMessage}
                      >
                        {isSendingSupport ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                        Send Message
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const issuedCreds = Object.values(credentials).filter((c: any) => c.issuerAddress === account) as IssuedCredential[];
  const myBroadcasts = broadcasts.filter(b => !b.target || b.target === account?.toLowerCase());
  const unreadCount = myBroadcasts.length; // Simple for now
  
  // Enrich credentials with IPFS data for filtering
  const enrichedCreds = issuedCreds.map(cred => ({
    ...cred,
    data: ipfsStorage[cred.ipfsHash]
  }));

  const filteredCreds = enrichedCreds.filter(cred => {
    const matchesSearch = cred.data?.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          cred.studentAddress.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'All' || cred.data?.type === filterType;
    return matchesSearch && matchesType;
  });

  const stats = {
    total: issuedCreds.length,
    active: issuedCreds.filter(c => !c.isRevoked).length,
    revoked: issuedCreds.filter(c => c.isRevoked).length,
    students: new Set(issuedCreds.map(c => c.studentAddress)).size
  };

  const filteredIssueStudents = Object.entries(registeredStudents as Record<string, StudentProfile>)
    .filter(([addr, s]) => 
      s.name.toLowerCase().includes(issueStudentSearch.toLowerCase()) || 
      addr.toLowerCase().includes(issueStudentSearch.toLowerCase()) ||
      s.studentId?.toLowerCase().includes(issueStudentSearch.toLowerCase())
    );

  const filteredIssueDegrees = Array.from(new Set(enrichedCreds.map(c => c.data?.degree).filter(Boolean)))
    .filter(d => d?.toLowerCase().includes(issueDegreeSearch.toLowerCase()));

  return (
    <div className="flex h-[calc(100vh-4rem)] -mx-4 sm:-mx-6 lg:-mx-8 overflow-hidden bg-slate-50 relative">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`w-64 bg-white border-r border-slate-200 flex flex-col fixed inset-y-0 left-0 z-50 transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-slate-100 flex flex-col space-y-4">
          <div className="flex justify-between items-start">
            {issuerData.logoUrl ? (
              <img src={issuerData.logoUrl} alt={issuerData.name} className="w-12 h-12 rounded-lg object-contain bg-slate-50 p-1 border border-slate-100" />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center border border-indigo-100">
                <Building2 className="w-6 h-6 text-indigo-600" />
              </div>
            )}
            <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)} className="md:hidden -mr-2 -mt-2">
              <XCircle className="w-5 h-5 text-slate-500" />
            </Button>
          </div>
          <div>
            <h2 className="font-bold text-lg text-slate-900 leading-tight">{issuerData.name}</h2>
            <div className="flex flex-wrap gap-1 mt-2">
              <Badge variant="success" className="text-[9px] px-1.5 py-0">
                <CheckCircle2 className="w-2.5 h-2.5 mr-1" /> Authorized
              </Badge>
              <Badge variant="outline" className="text-[9px] px-1.5 py-0 bg-slate-50 text-slate-500 border-slate-200">
                {issuerData.institutionType}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={Database} label="Student Database (SQL)" active={activeTab === 'database'} onClick={() => { setActiveTab('database'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={UserCheck} label="Candidates" active={activeTab === 'candidates'} onClick={() => { setActiveTab('candidates'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={Plus} label="Issue Credential" active={activeTab === 'issue'} onClick={() => { setActiveTab('issue'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={UploadCloud} label="Batch Issue" active={activeTab === 'batch'} onClick={() => { setActiveTab('batch'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={Users} label="Manage Records" active={activeTab === 'records'} onClick={() => { setActiveTab('records'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={Bell} label="Notifications" active={activeTab === 'notifications'} badge={unreadCount > 0 ? unreadCount : undefined} onClick={() => { setActiveTab('notifications'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={ShieldCheck} label="Audit Trail" active={activeTab === 'audit'} onClick={() => { setActiveTab('audit'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={Activity} label="Analytics" active={activeTab === 'analytics'} onClick={() => { setActiveTab('analytics'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={Palette} label="Certificate Designer" active={activeTab === 'designer'} onClick={() => { setActiveTab('designer'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={HelpCircle} label="Contact Admin" active={activeTab === 'support'} onClick={() => { setActiveTab('support'); setIsSidebarOpen(false); }} />
        </div>
        
        {/* Security Info Toggle */}
        <div className="p-4 border-t border-slate-100">
          <Button 
            variant="ghost" 
            className="w-full justify-start text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
            onClick={() => setShowSecurityInfo(true)}
          >
            <Shield className="w-4 h-4 mr-2" />
            Security Info
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-10 w-full">
        {/* Header Toggle */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center">
            <Button variant="outline" size="sm" onClick={() => setIsSidebarOpen(true)} className="mr-3">
              <Menu className="w-4 h-4 mr-2" /> Menu
            </Button>
            <h1 className="text-xl font-bold text-slate-900 truncate">University Portal</h1>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="relative"
            onClick={() => setActiveTab('notifications')}
          >
            <Bell className="w-5 h-5 text-slate-600" />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                {unreadCount}
              </span>
            )}
          </Button>
        </div>

        {platformSettings.isPaused && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center space-x-3 animate-pulse">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-red-900">PLATFORM PAUSED</p>
              <p className="text-xs text-red-700">The platform is currently undergoing security maintenance. All transactions are temporarily disabled.</p>
            </div>
          </div>
        )}

        {isWeb3MissingContract && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center space-x-3">
            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-amber-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-amber-900">CONTRACT ADDRESS NOT SET</p>
              <p className="text-xs text-amber-700">You are connected to a real wallet, but the smart contract address is missing. Please set it in the <a href="/settings" className="underline font-bold">Settings</a> page to issue credentials.</p>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {activeTab === 'analytics' && (
            <motion.div key="analytics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900">Analytics Dashboard</h1>
                  <p className="text-slate-500 mt-1">Insights and metrics on your issued credentials.</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <FileBadge className="w-5 h-5 mr-2 text-indigo-600" /> Credentials by Type
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="h-80">
                    {enrichedCreds.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-slate-500">No data available</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={Object.entries(
                              enrichedCreds.reduce((acc, cred) => {
                                const type = cred.data?.type || 'Unknown';
                                acc[type] = (acc[type] || 0) + 1;
                                return acc;
                              }, {} as Record<string, number>)
                            ).map(([name, value]) => ({ name, value }))}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {Object.keys(
                              enrichedCreds.reduce((acc, cred) => {
                                const type = cred.data?.type || 'Unknown';
                                acc[type] = (acc[type] || 0) + 1;
                                return acc;
                              }, {} as Record<string, number>)
                            ).map((entry, index) => {
                              const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
                              return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                            })}
                          </Pie>
                          <RechartsTooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-slate-200 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <Activity className="w-5 h-5 mr-2 text-indigo-600" /> Issuance Timeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="h-80">
                    {enrichedCreds.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-slate-500">No data available</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={Object.entries(
                            enrichedCreds.reduce((acc, cred) => {
                              const date = new Date(cred.timestamp).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
                              acc[date] = (acc[date] || 0) + 1;
                              return acc;
                            }, {} as Record<string, number>)
                          ).map(([date, count]) => ({ date, count })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())}
                          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} allowDecimals={false} />
                          <RechartsTooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                          />
                          <Line type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>
                
                <Card className="border-slate-200 shadow-sm lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <GraduationCap className="w-5 h-5 mr-2 text-indigo-600" /> Top Majors / Degrees
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="h-80">
                    {enrichedCreds.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-slate-500">No data available</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={Object.entries(
                            enrichedCreds.reduce((acc, cred) => {
                              const major = cred.data?.major || cred.data?.degree || 'Unspecified';
                              if (major !== 'Unspecified') {
                                acc[major] = (acc[major] || 0) + 1;
                              }
                              return acc;
                            }, {} as Record<string, number>)
                          ).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5)}
                          layout="vertical"
                          margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                          <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} allowDecimals={false} />
                          <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }} width={90} />
                          <RechartsTooltip 
                            cursor={{ fill: '#f1f5f9' }}
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                          />
                          <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} barSize={32} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back, {issuerData.name}</h1>
                  <p className="text-slate-500 mt-1">Manage your institution's digital credentials and student records.</p>
                </div>
                <div className="flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full border border-emerald-100 text-sm font-medium">
                  <Lock className="w-4 h-4" />
                  <span>Secure Session: {shortenAddress(account)}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Issued" value={stats.total} icon={FileBadge} color="text-blue-600" bg="bg-blue-50" />
                <StatCard title="Active Credentials" value={stats.active} icon={CheckCircle2} color="text-emerald-600" bg="bg-emerald-50" />
                <StatCard title="Revoked" value={stats.revoked} icon={XCircle} color="text-red-600" bg="bg-red-50" />
                <StatCard title="Unique Students" value={stats.students} icon={Users} color="text-indigo-600" bg="bg-indigo-50" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {issuedCreds.length === 0 ? (
                      <p className="text-slate-500 text-sm">No recent activity.</p>
                    ) : (
                      <div className="space-y-4">
                        {enrichedCreds.sort((a,b) => b.timestamp - a.timestamp).slice(0, 5).map(cred => (
                          <div key={cred.hash} className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                            <div>
                              <p className="font-medium text-sm text-slate-900">Issued {cred.data?.type || 'Degree'} to {cred.data?.studentName || shortenAddress(cred.studentAddress)}</p>
                              <p className="text-xs text-slate-500">{new Date(cred.timestamp).toLocaleString()}</p>
                            </div>
                            <Badge variant={cred.isRevoked ? "destructive" : "outline"} className="text-[10px]">
                              {cred.isRevoked ? 'Revoked' : 'Active'}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
                
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <Users className="w-5 h-5 mr-2 text-indigo-600" /> Registered Students
                    </CardTitle>
                    <CardDescription>Students available for issuance.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {Object.entries(registeredStudents).slice(0, 5).map(([addr, studentData]) => {
                        const student = studentData as StudentProfile;
                        return (
                          <div key={addr} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all">
                            {student.avatarUrl ? (
                              <img src={student.avatarUrl} alt={student.name} className="w-10 h-10 rounded-full object-cover" />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                                <User className="w-5 h-5 text-slate-400" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold text-slate-900 truncate">{student.name}</p>
                              <p className="text-xs text-slate-500 truncate">{shortenAddress(addr)}</p>
                            </div>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-indigo-600" onClick={() => {
                              setFormData({...formData, studentAddress: addr, studentName: student.name});
                              setActiveTab('issue');
                            }}>
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        );
                      })}
                      {Object.keys(registeredStudents).length === 0 && (
                        <div className="text-center py-6 text-slate-400 italic text-sm">
                          No students registered yet.
                        </div>
                      )}
                      <div className="pt-4 border-t border-slate-100 mt-2">
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Students must register their profiles in their dashboard before they appear here for quick selection.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'database' && (
            <motion.div key="database" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900">Student Database (SQL)</h1>
                  <p className="text-slate-500 mt-1">Manage your internal student records using a SQL database (XAMPP-style).</p>
                </div>
                <div className="flex items-center space-x-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full border border-indigo-100 text-sm font-medium">
                  <Database className="w-4 h-4" />
                  <span>SQLite Active</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-1 border-slate-200 shadow-sm">
                  <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                    <CardTitle className="text-lg flex items-center">
                      {editingStudentId ? <Pencil className="w-5 h-5 mr-2 text-indigo-600" /> : <Plus className="w-5 h-5 mr-2 text-indigo-600" />}
                      {editingStudentId ? 'Edit Record' : 'Add New Record'}
                    </CardTitle>
                    <CardDescription>
                      {editingStudentId ? 'Update existing student record.' : 'Insert a new student into the SQL database.'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <form onSubmit={handleAddDbStudent} className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-900">Student Name</label>
                        <Input 
                          placeholder="John Smith" 
                          value={newDbStudent.name}
                          onChange={e => setNewDbStudent({...newDbStudent, name: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-900">Student Email</label>
                        <Input 
                          type="email"
                          placeholder="john@example.edu" 
                          value={newDbStudent.email}
                          onChange={e => setNewDbStudent({...newDbStudent, email: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-900">Internal Reference ID</label>
                        <Input 
                          placeholder="SIS-2026-001" 
                          value={newDbStudent.internalRef}
                          onChange={e => setNewDbStudent({...newDbStudent, internalRef: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-900">Wallet Address (Optional)</label>
                        <Input 
                          placeholder="0x..." 
                          value={newDbStudent.studentAddress}
                          onChange={e => setNewDbStudent({...newDbStudent, studentAddress: e.target.value})}
                          className="font-mono text-xs"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700">
                          <Save className="w-4 h-4 mr-2" /> {editingStudentId ? 'Update Record' : 'Save to Database'}
                        </Button>
                        {editingStudentId && (
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => {
                              setEditingStudentId(null);
                              setNewDbStudent({ name: '', email: '', internalRef: '', studentAddress: '' });
                            }}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-2 border-slate-200 shadow-sm">
                  <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <CardTitle className="text-lg flex items-center">
                          <History className="w-5 h-5 mr-2 text-indigo-600" /> Database Records
                        </CardTitle>
                        <CardDescription>Current records stored in the SQL database file.</CardDescription>
                      </div>
                      <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input 
                          placeholder="Search records..." 
                          className="pl-9 h-9 bg-white"
                          value={dbSearchQuery}
                          onChange={(e) => setDbSearchQuery(e.target.value)}
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Student Name</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Internal Ref</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Wallet Address</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {dbStudents
                            .filter(s => 
                              s.name.toLowerCase().includes(dbSearchQuery.toLowerCase()) || 
                              s.internalRef.toLowerCase().includes(dbSearchQuery.toLowerCase()) ||
                              (s.email && s.email.toLowerCase().includes(dbSearchQuery.toLowerCase()))
                            )
                            .map((student) => (
                              <tr key={student.id} className={`hover:bg-slate-50/50 transition-colors ${editingStudentId === student.id ? 'bg-indigo-50/50' : ''}`}>
                                <td className="px-6 py-4">
                                  <p className="text-sm font-bold text-slate-900">{student.name}</p>
                                  {student.email && <p className="text-[10px] text-slate-500">{student.email}</p>}
                                </td>
                                <td className="px-6 py-4">
                                  <Badge variant="outline" className="bg-slate-50 font-mono text-xs">{student.internalRef}</Badge>
                                </td>
                                <td className="px-6 py-4">
                                  <p className="text-[10px] font-mono text-slate-500">{student.studentAddress ? shortenAddress(student.studentAddress) : 'Not Linked'}</p>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex items-center justify-end space-x-1">
                                    <Button 
                                      size="sm" 
                                      variant="ghost" 
                                      className="text-indigo-600 hover:text-indigo-700 font-bold text-[10px] uppercase tracking-wider"
                                      onClick={() => {
                                        setFormData({
                                          ...formData,
                                          studentAddress: student.studentAddress || '',
                                          studentName: student.name,
                                          internalRef: student.internalRef
                                        });
                                        setActiveTab('issue');
                                      }}
                                    >
                                      Use
                                    </Button>
                                    <Button 
                                      size="icon" 
                                      variant="ghost" 
                                      className="h-8 w-8 text-slate-400 hover:text-indigo-600"
                                      onClick={() => handleEditDbStudent(student)}
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </Button>
                                    <Button 
                                      size="icon" 
                                      variant="ghost" 
                                      className="h-8 w-8 text-slate-400 hover:text-red-500"
                                      onClick={() => handleDeleteDbStudent(student.id)}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          {dbStudents.length === 0 && (
                            <tr>
                              <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic text-sm">
                                No records found in the database. Add a student to get started.
                              </td>
                            </tr>
                          )}
                          {dbStudents.length > 0 && dbStudents.filter(s => 
                              s.name.toLowerCase().includes(dbSearchQuery.toLowerCase()) || 
                              s.internalRef.toLowerCase().includes(dbSearchQuery.toLowerCase())
                            ).length === 0 && (
                            <tr>
                              <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic text-sm">
                                No records match your search.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div className="p-4 bg-slate-50 border-t border-slate-100">
                      <div className="flex items-start space-x-3">
                        <Shield className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Security & Multi-tenancy Note</p>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            This database uses <strong>Row-Level Security (Multi-tenancy)</strong>. Records are cryptographically isolated by your Issuer Wallet Address. Only you can view, manage, or use these records for credential issuance. The physical SQL file is stored securely on the application server.
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'candidates' && (
            <motion.div key="candidates" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Registered Candidates</h1>
                <p className="text-slate-500 mt-1">Review and verify students who have registered with your institution.</p>
              </div>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Student Applications</CardTitle>
                    <CardDescription>Students who selected {issuerData.name} during registration.</CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-white">
                    {Object.values(registeredStudents as Record<string, StudentProfile>).filter(s => s.registeredUniversities?.includes(account || '')).length} Total
                  </Badge>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100">
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Student</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contact</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Student ID</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {Object.entries(registeredStudents as Record<string, StudentProfile>)
                          .filter(([_, s]) => s.registeredUniversities?.includes(account || ''))
                          .map(([addr, student]) => {
                            const isVerified = student.verifiedByUniversities?.[account || ''];
                            const dbMatch = dbStudents.find(s => 
                              (s.studentAddress && s.studentAddress.toLowerCase() === addr.toLowerCase()) ||
                              (s.email && s.email.toLowerCase() === student.email.toLowerCase())
                            );
                            
                            return (
                              <tr key={addr} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                  <div className="flex items-center space-x-3">
                                    {student.avatarUrl ? (
                                      <img src={student.avatarUrl} alt={student.name} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                                    ) : (
                                      <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100">
                                        <User className="w-5 h-5 text-indigo-600" />
                                      </div>
                                    )}
                                    <div>
                                      <div className="flex items-center space-x-2">
                                        <p className="text-sm font-bold text-slate-900">{student.name}</p>
                                        {dbMatch && (
                                          <Badge variant="outline" className="text-[8px] px-1 py-0 bg-indigo-50 text-indigo-700 border-indigo-100">
                                            DB Match: {dbMatch.internalRef}
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-[10px] font-mono text-slate-400">{shortenAddress(addr)}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <p className="text-sm text-slate-600">{student.email}</p>
                                </td>
                                <td className="px-6 py-4">
                                  <p className="text-sm text-slate-600 font-mono">{student.studentId || dbMatch?.internalRef || 'N/A'}</p>
                                </td>
                                <td className="px-6 py-4">
                                  {isVerified ? (
                                    <Badge variant="success" className="bg-emerald-50 text-emerald-700 border-emerald-100">
                                      <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-100">
                                      <Clock className="w-3 h-3 mr-1" /> Pending Review
                                    </Badge>
                                  )}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex items-center justify-end space-x-2">
                                    <Button 
                                      size="sm" 
                                      variant="ghost" 
                                      className="text-indigo-600 hover:text-indigo-700 font-bold text-[10px] uppercase tracking-wider h-8"
                                      onClick={() => {
                                        setSelectedCandidate(student);
                                        setIsProfileDialogOpen(true);
                                      }}
                                    >
                                      View Profile
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="ghost" 
                                      className="text-indigo-600 hover:text-indigo-700 font-bold text-[10px] uppercase tracking-wider h-8"
                                      onClick={() => {
                                        setFormData({
                                          ...formData,
                                          studentAddress: addr,
                                          studentName: student.name,
                                          internalRef: student.studentId || dbMatch?.internalRef || ''
                                        });
                                        setActiveTab('issue');
                                      }}
                                    >
                                      Use
                                    </Button>
                                    {!isVerified && (
                                      <Button 
                                        size="sm" 
                                        className="bg-emerald-600 hover:bg-emerald-700 h-8 text-[10px] font-bold uppercase tracking-wider text-white"
                                        onClick={() => handleVerifyStudent(addr)}
                                        disabled={isVerifying === addr}
                                      >
                                        {isVerifying === addr ? 'Verifying...' : 'Verify'}
                                      </Button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        {Object.values(registeredStudents as Record<string, StudentProfile>).filter(s => s.registeredUniversities?.includes(account || '')).length === 0 && (
                          <tr>
                            <td colSpan={5} className="px-6 py-12 text-center">
                              <div className="flex flex-col items-center justify-center text-slate-400">
                                <Users className="w-12 h-12 mb-3 opacity-20" />
                                <p className="text-sm font-medium">No candidates have registered with your institution yet.</p>
                                <p className="text-xs mt-1">Students must select your university during their registration process.</p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div key="notifications" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900">Notifications</h1>
                  <p className="text-slate-500 mt-1">Important updates and broadcasts from the platform administration.</p>
                </div>
              </div>

              <div className="space-y-4">
                {myBroadcasts.length === 0 ? (
                  <Card className="border-dashed border-2 border-slate-200 bg-slate-50/50">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <Bell className="w-12 h-12 text-slate-300 mb-4" />
                      <p className="text-slate-500 font-medium">No notifications yet.</p>
                    </CardContent>
                  </Card>
                ) : (
                  myBroadcasts.map((broadcast) => (
                    <Card key={broadcast.id} className={`border-l-4 ${
                      broadcast.type === 'urgent' ? 'border-l-red-500' : 
                      broadcast.type === 'warning' ? 'border-l-amber-500' : 'border-l-indigo-500'
                    } shadow-sm transition-all hover:shadow-md`}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Megaphone className={`w-4 h-4 ${
                              broadcast.type === 'urgent' ? 'text-red-500' : 
                              broadcast.type === 'warning' ? 'text-amber-500' : 'text-indigo-500'
                            }`} />
                            <CardTitle className="text-lg">{broadcast.title}</CardTitle>
                          </div>
                          <span className="text-xs text-slate-400">{new Date(broadcast.timestamp).toLocaleString()}</span>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{broadcast.message}</p>
                        <div className="mt-4 flex items-center justify-between">
                          <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
                            {broadcast.target ? 'Direct Message' : 'Global Broadcast'}
                          </Badge>
                          {broadcast.type === 'urgent' && (
                            <Badge className="bg-red-100 text-red-700 border-red-200">Action Required</Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'batch' && (
            <motion.div key="batch" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-6xl mx-auto space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900">Batch Issue</h1>
                  <p className="text-slate-500 mt-1">Upload a CSV file to issue multiple credentials at once.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                  <Card className="border-slate-200 shadow-sm overflow-hidden">
                    <CardHeader className="bg-slate-50 border-b border-slate-100">
                      <CardTitle className="text-lg flex items-center">
                        <UploadCloud className="w-5 h-5 mr-2 text-indigo-600" />
                        Upload CSV
                      </CardTitle>
                      <CardDescription>
                        Ensure your CSV has the following headers: studentAddress, type, title, description, issueDate, major, gpa, achievement, totalCredits, internalRef
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                      <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
                        <input 
                          type="file" 
                          accept=".csv" 
                          onChange={handleFileUpload} 
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <Upload className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                        <p className="text-sm font-medium text-slate-700">Click or drag CSV file to upload</p>
                        <p className="text-xs text-slate-500 mt-1">{batchFile ? batchFile.name : 'No file selected'}</p>
                      </div>

                      {batchData.length > 0 && (
                        <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                          <p className="text-sm text-indigo-800 font-medium">
                            <CheckCircle2 className="w-4 h-4 inline mr-2" />
                            Parsed {batchData.length} rows successfully.
                          </p>
                        </div>
                      )}

                      <Button 
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white" 
                        size="lg"
                        disabled={batchData.length === 0 || isBatchIssuing}
                        onClick={handleBatchIssue}
                      >
                        {isBatchIssuing ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Issuing {batchData.length} Credentials...
                          </>
                        ) : (
                          <>
                            <Award className="w-4 h-4 mr-2" />
                            Issue {batchData.length > 0 ? batchData.length : ''} Credentials
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                <div className="lg:col-span-2 space-y-6">
                  {(batchResults.success > 0 || batchResults.failed > 0) && (
                    <Card className="border-slate-200 shadow-sm">
                      <CardHeader className="bg-slate-50 border-b border-slate-100">
                        <CardTitle className="text-lg flex items-center">
                          <Activity className="w-5 h-5 mr-2 text-indigo-600" />
                          Batch Results
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-6">
                        <div className="grid grid-cols-2 gap-4 mb-6">
                          <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex flex-col items-center justify-center">
                            <span className="text-3xl font-bold text-emerald-600">{batchResults.success}</span>
                            <span className="text-sm text-emerald-800 font-medium">Successfully Issued</span>
                          </div>
                          <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex flex-col items-center justify-center">
                            <span className="text-3xl font-bold text-red-600">{batchResults.failed}</span>
                            <span className="text-sm text-red-800 font-medium">Failed</span>
                          </div>
                        </div>

                        {batchResults.errors.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-sm font-bold text-slate-700">Errors:</h4>
                            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 max-h-60 overflow-y-auto">
                              <ul className="space-y-1 text-xs text-red-600 font-mono">
                                {batchResults.errors.map((err, i) => (
                                  <li key={i}>{err}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {batchData.length > 0 && (
                    <Card className="border-slate-200 shadow-sm">
                      <CardHeader className="bg-slate-50 border-b border-slate-100">
                        <CardTitle className="text-lg flex items-center">
                          <Database className="w-5 h-5 mr-2 text-indigo-600" />
                          Preview Data
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0 overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                            <tr>
                              <th className="px-4 py-3 font-medium">Student Address</th>
                              <th className="px-4 py-3 font-medium">Type</th>
                              <th className="px-4 py-3 font-medium">Title</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {batchData.slice(0, 10).map((row, i) => (
                              <tr key={i} className="hover:bg-slate-50/50">
                                <td className="px-4 py-3 font-mono text-xs text-slate-600">{shortenAddress(row.studentAddress || '')}</td>
                                <td className="px-4 py-3 text-slate-700">{row.type}</td>
                                <td className="px-4 py-3 text-slate-700">{row.title}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {batchData.length > 10 && (
                          <div className="p-3 text-center text-xs text-slate-500 border-t border-slate-100 bg-slate-50">
                            Showing 10 of {batchData.length} rows
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'issue' && (
            <motion.div key="issue" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-6xl mx-auto space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900">Issue Credential</h1>
                  <p className="text-slate-500 mt-1">Create a new on-chain record for a student.</p>
                </div>
                <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm overflow-x-auto max-w-full">
                  {(['Degree', "Master's Degree", 'Doctorate', 'Diploma', 'Transcript', 'Certificate', 'Skill Badge', 'Micro-Credential'] as CredentialType[]).map(type => {
                    const isAllowed = issuerData?.allowedCredentialTypes?.includes(type) || ['Skill Badge', 'Micro-Credential'].includes(type);
                    const isPending = issuerData?.pendingCredentialTypes?.includes(type);
                    
                    return (
                      <button
                        key={type}
                        onClick={() => {
                          if (isAllowed) {
                            setFormData({...formData, type});
                          } else if (!isPending) {
                            setTypeToApply(type);
                          }
                        }}
                        className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-all whitespace-nowrap flex items-center space-x-2 ${
                          formData.type === type 
                            ? 'bg-indigo-600 text-white shadow-md' 
                            : isAllowed
                              ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                              : isPending
                                ? 'text-amber-500 bg-amber-50 cursor-not-allowed'
                                : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'
                        }`}
                      >
                        <span>{type}</span>
                        {!isAllowed && isPending && <Clock className="w-3 h-3 ml-1" />}
                        {!isAllowed && !isPending && <Lock className="w-3 h-3 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Search Helpers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-400" />
                  </div>
                  <Input 
                    placeholder="Search registered students..." 
                    className="pl-10 bg-white border-slate-200"
                    value={issueStudentSearch}
                    onChange={(e) => {
                      setIssueStudentSearch(e.target.value);
                      setShowStudentResults(true);
                    }}
                    onFocus={() => setShowStudentResults(true)}
                  />
                  <AnimatePresence>
                    {showStudentResults && issueStudentSearch && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-60 overflow-y-auto"
                      >
                        {/* SQL DB Results First */}
                        {dbStudents.filter(s => 
                          s.name.toLowerCase().includes(issueStudentSearch.toLowerCase()) || 
                          s.internalRef.toLowerCase().includes(issueStudentSearch.toLowerCase()) ||
                          (s.email && s.email.toLowerCase().includes(issueStudentSearch.toLowerCase()))
                        ).length > 0 && (
                          <div className="p-2 bg-slate-50 text-[9px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">From SQL Database (XAMPP-style)</div>
                        )}
                        {dbStudents.filter(s => 
                          s.name.toLowerCase().includes(issueStudentSearch.toLowerCase()) || 
                          s.internalRef.toLowerCase().includes(issueStudentSearch.toLowerCase()) ||
                          (s.email && s.email.toLowerCase().includes(issueStudentSearch.toLowerCase()))
                        ).map(student => (
                          <button
                            key={`db-${student.id}`}
                            className="w-full text-left px-4 py-3 hover:bg-indigo-50 flex items-center space-x-3 border-b border-slate-50 last:border-0"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                studentAddress: student.studentAddress || '',
                                studentName: student.name,
                                internalRef: student.internalRef
                              });
                              setIssueStudentSearch('');
                              setShowStudentResults(false);
                            }}
                          >
                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                              <Database className="w-4 h-4 text-indigo-600" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">{student.name}</p>
                              <p className="text-[10px] text-slate-500">Ref: {student.internalRef} {student.studentAddress ? `• ${shortenAddress(student.studentAddress)}` : ''}</p>
                            </div>
                          </button>
                        ))}

                        {/* Registered Students Results */}
                        {filteredIssueStudents.length > 0 && (
                          <div className="p-2 bg-slate-50 text-[9px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 border-t mt-1">From Registered Candidates</div>
                        )}
                        {filteredIssueStudents.map(([addr, student]) => (
                          <button
                            key={addr}
                            className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center space-x-3 border-b border-slate-50 last:border-0"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                studentAddress: addr,
                                studentName: student.name
                              });
                              setIssueStudentSearch('');
                              setShowStudentResults(false);
                            }}
                          >
                            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center">
                              <User className="w-4 h-4 text-indigo-600" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">{student.name}</p>
                              <p className="text-[10px] text-slate-500">{shortenAddress(addr)} {student.studentId ? `• ${student.studentId}` : ''}</p>
                            </div>
                          </button>
                        ))}

                        {dbStudents.filter(s => s.name.toLowerCase().includes(issueStudentSearch.toLowerCase())).length === 0 && filteredIssueStudents.length === 0 && (
                          <div className="px-4 py-3 text-sm text-slate-500 italic">No matching students found.</div>
                        )}

                        <div className="p-2 bg-slate-50 border-t border-slate-100 sticky bottom-0">
                          <button 
                            className="w-full text-[10px] font-bold text-indigo-600 uppercase tracking-wider py-1"
                            onClick={() => setShowStudentResults(false)}
                          >
                            Close
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                    <GraduationCap className="h-4 w-4 text-slate-400" />
                  </div>
                  <Input 
                    placeholder="Search degree titles..." 
                    className="pl-10 bg-white border-slate-200"
                    value={issueDegreeSearch}
                    onChange={(e) => {
                      setIssueDegreeSearch(e.target.value);
                      setShowDegreeResults(true);
                    }}
                    onFocus={() => setShowDegreeResults(true)}
                  />
                  <AnimatePresence>
                    {showDegreeResults && issueDegreeSearch && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-60 overflow-y-auto"
                      >
                        {filteredIssueDegrees.length > 0 ? (
                          filteredIssueDegrees.map((degree) => (
                            <button
                              key={degree}
                              className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center space-x-3 border-b border-slate-50 last:border-0"
                              onClick={() => {
                                setFormData({
                                  ...formData,
                                  degree: degree || ''
                                });
                                setIssueDegreeSearch('');
                                setShowDegreeResults(false);
                              }}
                            >
                              <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
                                <ScrollText className="w-4 h-4 text-amber-600" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900">{degree}</p>
                                <p className="text-[10px] text-slate-500">Previously issued title</p>
                              </div>
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-sm text-slate-500 italic">No matching titles found.</div>
                        )}
                        <div className="p-2 bg-slate-50 border-t border-slate-100">
                          <button 
                            className="w-full text-[10px] font-bold text-indigo-600 uppercase tracking-wider py-1"
                            onClick={() => setShowDegreeResults(false)}
                          >
                            Close
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <Card className="shadow-lg border-slate-200">
                  <CardHeader className="border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        ['Degree', "Master's Degree", 'Doctorate'].includes(formData.type) ? 'bg-blue-100 text-blue-600' :
                        formData.type === 'Diploma' ? 'bg-amber-100 text-amber-600' :
                        formData.type === 'Transcript' ? 'bg-indigo-100 text-indigo-600' :
                        'bg-emerald-100 text-emerald-600'
                      }`}>
                        {['Degree', "Master's Degree", 'Doctorate'].includes(formData.type) && <GraduationCap className="w-5 h-5" />}
                        {formData.type === 'Diploma' && <ScrollText className="w-5 h-5" />}
                        {formData.type === 'Transcript' && <FileText className="w-5 h-5" />}
                        {formData.type === 'Certificate' && <Award className="w-5 h-5" />}
                      </div>
                      <div>
                        <CardTitle className="text-lg">Issue {formData.type}</CardTitle>
                        <CardDescription>Fill in the details for the {formData.type.toLowerCase()}.</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <form onSubmit={handleIssue} className="space-y-6">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-semibold text-slate-900">Student Wallet Address</label>
                            <button 
                              type="button" 
                              onClick={() => setFormData({...formData, studentAddress: account || ''})}
                              className="text-[10px] text-indigo-600 hover:text-indigo-700 font-bold uppercase tracking-wider"
                            >
                              Use my address
                            </button>
                          </div>
                          <Input 
                            placeholder="0x..." 
                            value={formData.studentAddress} 
                            onChange={e => setFormData({...formData, studentAddress: e.target.value})}
                            required
                            className="font-mono text-sm"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-slate-900">Student Full Name</label>
                          <Input 
                            placeholder="Jane Doe" 
                            value={formData.studentName} 
                            onChange={e => setFormData({...formData, studentName: e.target.value})}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-semibold text-slate-900">Internal Record Reference</label>
                            <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-wider bg-slate-50">Audit Evidence</Badge>
                          </div>
                          <Input 
                            placeholder="e.g. SIS-2026-XF92 (Internal University ID)" 
                            value={formData.internalRef} 
                            onChange={e => setFormData({...formData, internalRef: e.target.value})}
                            className="bg-slate-50/50"
                          />
                          <p className="text-[10px] text-slate-400">Linking this to your internal Student Information System (SIS) provides verifiable evidence for audits.</p>
                        </div>

                        {/* Type-Specific Fields */}
                        {['Degree', "Master's Degree", 'Doctorate'].includes(formData.type) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-slate-900">Degree Title</label>
                              <Input placeholder={formData.type === "Master's Degree" ? "Master of Science" : formData.type === "Doctorate" ? "Doctor of Philosophy" : "Bachelor of Science"} value={formData.degree} onChange={e => setFormData({...formData, degree: e.target.value})} required />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-slate-900">Major / Field</label>
                              <Input placeholder="Computer Science" value={formData.major} onChange={e => setFormData({...formData, major: e.target.value})} required />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-slate-900">GPA</label>
                              <Input placeholder="3.85" value={formData.gpa} onChange={e => setFormData({...formData, gpa: e.target.value})} required />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-slate-900">Graduation Date</label>
                              <Input type="date" value={formData.graduationDate} onChange={e => setFormData({...formData, graduationDate: e.target.value})} required />
                            </div>
                          </div>
                        )}

                        {formData.type === 'Diploma' && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                            <div className="space-y-2 md:col-span-2">
                              <label className="text-sm font-semibold text-slate-900">Diploma Name</label>
                              <Input placeholder="Advanced Diploma in Software Engineering" value={formData.degree} onChange={e => setFormData({...formData, degree: e.target.value})} required />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-slate-900">Final Grade</label>
                              <Input placeholder="Distinction" value={formData.gpa} onChange={e => setFormData({...formData, gpa: e.target.value})} required />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-slate-900">Completion Date</label>
                              <Input type="date" value={formData.graduationDate} onChange={e => setFormData({...formData, graduationDate: e.target.value})} required />
                            </div>
                          </div>
                        )}

                        {formData.type === 'Transcript' && (
                          <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-900">Program of Study</label>
                                <Input placeholder="B.Sc. Computer Science" value={formData.major} onChange={e => setFormData({...formData, major: e.target.value})} required />
                              </div>
                              <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-900">Issue Date</label>
                                <Input type="date" value={formData.graduationDate} onChange={e => setFormData({...formData, graduationDate: e.target.value})} required />
                              </div>
                            </div>
                            
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <label className="text-sm font-semibold text-slate-900">Courses & Grades</label>
                                <Button 
                                  type="button" 
                                  variant="outline" 
                                  size="sm" 
                                  className="h-7 text-[10px] font-bold uppercase tracking-wider"
                                  onClick={() => setFormData({
                                    ...formData, 
                                    courses: [...formData.courses, { name: '', grade: '', credits: '' }]
                                  })}
                                >
                                  Add Course
                                </Button>
                              </div>
                              <div className="space-y-2">
                                {formData.courses.map((course, index) => (
                                  <div key={index} className="flex gap-2 items-start">
                                    <Input 
                                      placeholder="Course Name" 
                                      className="flex-1" 
                                      value={course.name}
                                      onChange={(e) => {
                                        const newCourses = [...formData.courses];
                                        newCourses[index].name = e.target.value;
                                        setFormData({...formData, courses: newCourses});
                                      }}
                                    />
                                    <Input 
                                      placeholder="Cr" 
                                      className="w-16" 
                                      value={course.credits}
                                      onChange={(e) => {
                                        const newCourses = [...formData.courses];
                                        newCourses[index].credits = e.target.value;
                                        setFormData({...formData, courses: newCourses});
                                      }}
                                    />
                                    <Input 
                                      placeholder="Gr" 
                                      className="w-16" 
                                      value={course.grade}
                                      onChange={(e) => {
                                        const newCourses = [...formData.courses];
                                        newCourses[index].grade = e.target.value;
                                        setFormData({...formData, courses: newCourses});
                                      }}
                                    />
                                    <Button 
                                      type="button" 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-10 w-10 text-slate-400 hover:text-red-500"
                                      onClick={() => {
                                        const newCourses = formData.courses.filter((_, i) => i !== index);
                                        setFormData({...formData, courses: newCourses});
                                      }}
                                    >
                                      <XCircle className="w-4 h-4" />
                                    </Button>
                                  </div>
                                ))}
                                {formData.courses.length === 0 && (
                                  <p className="text-xs text-slate-400 italic text-center py-4 border border-dashed border-slate-200 rounded-lg">No courses added yet. Default courses will be used for preview.</p>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-2">
                              <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-900">Total Credits</label>
                                <Input placeholder="120.0" value={formData.totalCredits} onChange={e => setFormData({...formData, totalCredits: e.target.value})} required />
                              </div>
                              <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-900">Cumulative GPA</label>
                                <Input placeholder="3.85" value={formData.gpa} onChange={e => setFormData({...formData, gpa: e.target.value})} required />
                              </div>
                            </div>
                          </div>
                        )}

                        {formData.type === 'Certificate' && (
                          <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-slate-900">Certificate Title</label>
                              <Input placeholder="Professional Data Scientist" value={formData.achievement} onChange={e => setFormData({...formData, achievement: e.target.value})} required />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-slate-900">Achievement Description</label>
                              <Input placeholder="Completion of 6-month intensive bootcamp" value={formData.degree} onChange={e => setFormData({...formData, degree: e.target.value})} required />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-900">Issue Date</label>
                                <Input type="date" value={formData.graduationDate} onChange={e => setFormData({...formData, graduationDate: e.target.value})} required />
                              </div>
                              <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-900">Grade / Score</label>
                                <Input placeholder="Pass / 95%" value={formData.gpa} onChange={e => setFormData({...formData, gpa: e.target.value})} />
                              </div>
                            </div>
                          </div>
                        )}
                        {['Skill Badge', 'Micro-Credential'].includes(formData.type) && (
                          <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-slate-900">{formData.type} Name</label>
                              <Input placeholder={formData.type === 'Skill Badge' ? "Advanced React Patterns" : "Full-Stack Web Development"} value={formData.achievement} onChange={e => setFormData({...formData, achievement: e.target.value})} required />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-slate-900">Description / Subject</label>
                              <Input placeholder="Briefly describe the skill or credential..." value={formData.degree} onChange={e => setFormData({...formData, degree: e.target.value})} required />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-900">Issue Date</label>
                                <Input type="date" value={formData.graduationDate} onChange={e => setFormData({...formData, graduationDate: e.target.value})} required />
                              </div>
                              <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-900">Level / Score</label>
                                <Input placeholder="Advanced / 90%" value={formData.gpa} onChange={e => setFormData({...formData, gpa: e.target.value})} />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* SBT Toggle */}
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="space-y-0.5">
                          <div className="flex items-center space-x-2">
                            <ShieldCheck className="w-4 h-4 text-indigo-600" />
                            <label className="text-sm font-bold text-slate-900 uppercase tracking-tight">Soulbound Token (SBT)</label>
                          </div>
                          <p className="text-xs text-slate-500">SBTs are non-transferable and permanently linked to the student's wallet.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, isSBT: !formData.isSBT })}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${formData.isSBT ? 'bg-indigo-600' : 'bg-slate-200'}`}
                        >
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.isSBT ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                      </div>

                      {error && (
                        <div className="p-4 bg-red-50 text-red-600 text-sm rounded-lg flex items-start border border-red-100">
                          <AlertCircle className="w-5 h-5 mr-2 shrink-0" />
                          <span>{error}</span>
                        </div>
                      )}

                      <Button 
                        type="submit" 
                        size="lg" 
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-base h-12 shadow-lg shadow-indigo-100" 
                        disabled={isIssuing || !issuerData?.allowedCredentialTypes?.includes(formData.type)}
                      >
                        {isIssuing ? 'Minting to Blockchain...' : !issuerData?.allowedCredentialTypes?.includes(formData.type) ? 'Credential Type Not Approved' : `Issue ${formData.type}`}
                      </Button>
                    </form>

                    {issueResult && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }} 
                        className="mt-6 p-5 bg-emerald-50 border border-emerald-200 rounded-xl overflow-hidden"
                      >
                        <h4 className="text-emerald-800 font-bold text-base mb-3 flex items-center">
                          <CheckCircle2 className="w-5 h-5 mr-2" /> Successfully Issued!
                        </h4>
                        <div className="space-y-3 text-[10px] font-mono text-emerald-700 break-all bg-white/60 p-4 rounded-lg border border-emerald-100/50">
                          <div>
                            <span className="font-bold text-emerald-900 block mb-1">Transaction Hash:</span> 
                            {issueResult.hash}
                          </div>
                          <div>
                            <span className="font-bold text-emerald-900 block mb-1">IPFS URI:</span> 
                            {issueResult.ipfsHash}
                          </div>
                        </div>
                        <div className="mt-4 flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1 bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            onClick={() => window.open(`/portfolio/${formData.studentAddress}`, '_blank')}
                          >
                            <ExternalLink className="w-4 h-4 mr-2" /> View Portfolio
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1 bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            onClick={() => {
                              navigator.clipboard.writeText(`${window.location.origin}/portfolio/${formData.studentAddress}`);
                              alert('Portfolio link copied!');
                            }}
                          >
                            <Copy className="w-4 h-4 mr-2" /> Copy Link
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </CardContent>
                </Card>

                <div className="space-y-6 sticky top-10">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Live Preview</h3>
                    <Badge variant="outline" className="bg-white text-[10px] font-bold">Real-time</Badge>
                  </div>
                  <div className="scale-[0.5] sm:scale-[0.6] lg:scale-[0.5] xl:scale-[0.6] origin-top-left overflow-hidden rounded-2xl shadow-2xl border border-slate-200 bg-white min-h-[600px]">
                    <CertificateUI 
                      data={{
                        studentName: formData.studentName || 'Jane Doe',
                        degree: formData.degree || (['Degree', "Master's Degree", 'Doctorate'].includes(formData.type) ? (formData.type === "Master's Degree" ? 'Master of Science' : formData.type === "Doctorate" ? 'Doctor of Philosophy' : 'Bachelor of Science') : formData.type === 'Diploma' ? 'Advanced Diploma' : 'Academic Record'),
                        major: formData.major || (formData.type === 'Transcript' ? 'Computer Science' : 'Information Technology'),
                        gpa: formData.gpa || '3.8',
                        graduationDate: formData.graduationDate || new Date().toISOString().split('T')[0],
                        type: formData.type,
                        achievement: formData.achievement,
                        totalCredits: formData.totalCredits,
                        courses: formData.courses.length > 0 ? formData.courses : undefined
                      }} 
                      details={{
                        issuerName: issuerData.name,
                        issuerAddress: account,
                        issuerLogoUrl: issuerData.logoUrl,
                        issuerLocation: issuerData.location,
                        studentAddress: formData.studentAddress || '0x1234...5678',
                        timestamp: Date.now(),
                        ipfsHash: 'Qm...'
                      }}
                      hash="0xabcdef1234567890"
                    />
                  </div>
                  <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                    <div className="flex items-start space-x-3">
                      <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                      <p className="text-xs text-indigo-700 leading-relaxed">
                        This preview shows exactly how the credential will appear to the student and verifiers. All data is cryptographically signed by your institution.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'records' && (
            <motion.div key="records" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manage Records</h1>
                  <p className="text-slate-500 mt-1">View and manage all issued credentials.</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input 
                      placeholder="Search student..." 
                      className="pl-9 w-full sm:w-64"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <select 
                    className="h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as any)}
                  >
                    <option value="All">All Types</option>
                    <option value="Degree">Degrees</option>
                    <option value="Diploma">Diplomas</option>
                    <option value="Transcript">Transcripts</option>
                    <option value="Certificate">Certificates</option>
                  </select>
                </div>
              </div>

              <Card>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4 font-medium">Student</th>
                        <th className="px-6 py-4 font-medium">Credential</th>
                        <th className="px-6 py-4 font-medium">Type</th>
                        <th className="px-6 py-4 font-medium">Date</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                        <th className="px-6 py-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCreds.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                            No records found matching your criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredCreds.sort((a,b) => b.timestamp - a.timestamp).map((cred) => (
                          <tr key={cred.hash} className="bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="font-medium text-slate-900">{cred.data?.studentName || 'Unknown'}</div>
                              <div className="text-xs font-mono text-slate-500 mt-1">{shortenAddress(cred.studentAddress)}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="font-medium text-slate-900">{cred.data?.degree || 'N/A'}</div>
                              <div className="text-xs text-slate-500 mt-1">{cred.data?.major || 'N/A'}</div>
                            </td>
                            <td className="px-6 py-4">
                              <Badge variant="secondary" className="bg-slate-100 text-slate-700 hover:bg-slate-200">
                                {cred.data?.type || 'Degree'}
                              </Badge>
                            </td>
                            <td className="px-6 py-4 text-slate-600">
                              {new Date(cred.timestamp).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">
                              {cred.isRevoked ? (
                                <Badge variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-200 border-none">Revoked</Badge>
                              ) : (
                                <Badge variant="success" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-none">Active</Badge>
                              )}
                            </td>
                            <td className="px-6 py-4 text-right">
                              {!cred.isRevoked && (
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  onClick={() => handleRevoke(cred.hash)}
                                >
                                  Revoke
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'audit' && (
            <motion.div key="audit" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900">University Audit Trail</h1>
                  <p className="text-slate-500 mt-1">A transparent, immutable record of all institutional actions on the blockchain.</p>
                </div>
                <div className="flex items-center space-x-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full border border-indigo-100 text-sm font-medium">
                  <Shield className="w-4 h-4" />
                  <span>Blockchain Verified</span>
                </div>
              </div>

              <Card className="border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Action History</CardTitle>
                      <CardDescription>Chronological log of all events related to your institution.</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" className="text-xs">
                      <Search className="w-3.5 h-3.5 mr-2" /> Export Logs
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/30 border-b border-slate-100">
                          <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Timestamp</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Details</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actor</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {auditLogs.filter(log => log.actor === account || log.actor === 'Admin' || log.actor === 'System').map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                              {new Date(log.timestamp).toLocaleString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="text-sm font-bold text-slate-900">{log.action}</span>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600 max-w-md">
                              {log.details}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-500">
                              {log.actor === 'Admin' || log.actor === 'System' ? log.actor : shortenAddress(log.actor)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right">
                              <Badge 
                                variant={
                                  log.type === 'success' ? 'success' : 
                                  log.type === 'danger' ? 'destructive' : 
                                  log.type === 'warning' ? 'warning' : 'outline'
                                }
                                className="text-[10px] uppercase tracking-wider font-bold"
                              >
                                {log.type === 'success' ? 'Confirmed' : 
                                 log.type === 'danger' ? 'Failed' : 
                                 log.type === 'warning' ? 'Alert' : 'Info'}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-indigo-600 text-white border-none shadow-indigo-200 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="bg-white/20 p-3 rounded-xl">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-indigo-100 text-xs font-bold uppercase tracking-wider">Audit Integrity</p>
                        <h3 className="text-xl font-bold">Immutable</h3>
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-indigo-100 leading-relaxed">
                      Logs are cryptographically linked to blockchain blocks, ensuring they cannot be altered or deleted.
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900 text-white border-none shadow-slate-200 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="bg-white/10 p-3 rounded-xl">
                        <Search className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Transparency</p>
                        <h3 className="text-xl font-bold">Publicly Verifiable</h3>
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-slate-400 leading-relaxed">
                      Any third party with the transaction hash can verify the authenticity of these actions independently.
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-white border-slate-200 shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="bg-emerald-50 p-3 rounded-xl">
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Compliance</p>
                        <h3 className="text-xl font-bold text-slate-900">Standardized</h3>
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                      Our audit format follows international academic standards for digital record keeping.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'designer' && (
            <motion.div key="designer" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Certificate Designer</h1>
                <p className="text-slate-500 mt-1">Preview how your credentials look when verified.</p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-1 space-y-6">
                  <Card className="shadow-md">
                    <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                      <CardTitle className="text-lg">Preview Data</CardTitle>
                      <CardDescription>Edit these fields to see how the certificate updates in real-time.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 p-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Credential Type</label>
                        <div className="grid grid-cols-2 gap-2">
                          {(['Degree', "Master's Degree", 'Doctorate', 'Diploma', 'Transcript', 'Certificate'] as CredentialType[]).map(type => (
                            <button
                              key={type}
                              onClick={() => setFormData({...formData, type})}
                              className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider rounded-md border transition-all ${
                                formData.type === type 
                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' 
                                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Student Name</label>
                        <Input 
                          placeholder="Jane Doe"
                          value={formData.studentName} 
                          onChange={e => setFormData({...formData, studentName: e.target.value})}
                        />
                      </div>

                      {formData.type === 'Certificate' ? (
                        <>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Certificate Title</label>
                            <Input 
                              placeholder="Professional Data Scientist"
                              value={formData.achievement} 
                              onChange={e => setFormData({...formData, achievement: e.target.value})}
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Description</label>
                            <Input 
                              placeholder="Completion of intensive bootcamp"
                              value={formData.degree} 
                              onChange={e => setFormData({...formData, degree: e.target.value})}
                            />
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Title</label>
                            <Input 
                              placeholder={['Degree', "Master's Degree", 'Doctorate'].includes(formData.type) ? (formData.type === "Master's Degree" ? "Master of Science" : formData.type === "Doctorate" ? "Doctor of Philosophy" : "Bachelor of Science") : "Advanced Diploma"}
                              value={formData.degree} 
                              onChange={e => setFormData({...formData, degree: e.target.value})}
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Major / Program</label>
                            <Input 
                              placeholder="Computer Science"
                              value={formData.major} 
                              onChange={e => setFormData({...formData, major: e.target.value})}
                            />
                          </div>
                        </>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{formData.type === 'Transcript' ? 'GPA' : 'Grade'}</label>
                          <Input 
                            placeholder="3.8"
                            value={formData.gpa} 
                            onChange={e => setFormData({...formData, gpa: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Date</label>
                          <Input 
                            type="date"
                            value={formData.graduationDate || new Date().toISOString().split('T')[0]} 
                            onChange={e => setFormData({...formData, graduationDate: e.target.value})}
                          />
                        </div>
                      </div>

                      {formData.type === 'Transcript' && (
                        <div className="pt-2">
                          <p className="text-[10px] text-slate-500 italic">Course data is managed in the 'Issue' tab for transcripts.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="shadow-md">
                    <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                      <CardTitle className="text-lg">Theme Settings</CardTitle>
                      <CardDescription>Customize the visual appearance of your certificates.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 p-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Primary Color</label>
                        <div className="flex items-center space-x-2">
                          <input type="color" value={themeData.primaryColor} onChange={e => setThemeData({...themeData, primaryColor: e.target.value})} className="w-10 h-10 rounded cursor-pointer" />
                          <Input value={themeData.primaryColor} onChange={e => setThemeData({...themeData, primaryColor: e.target.value})} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Secondary Color</label>
                        <div className="flex items-center space-x-2">
                          <input type="color" value={themeData.secondaryColor} onChange={e => setThemeData({...themeData, secondaryColor: e.target.value})} className="w-10 h-10 rounded cursor-pointer" />
                          <Input value={themeData.secondaryColor} onChange={e => setThemeData({...themeData, secondaryColor: e.target.value})} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Font Family</label>
                        <select 
                          className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                          value={themeData.fontFamily}
                          onChange={e => setThemeData({...themeData, fontFamily: e.target.value})}
                        >
                          <option value="sans-serif">Sans Serif</option>
                          <option value="serif">Serif</option>
                          <option value="monospace">Monospace</option>
                        </select>
                      </div>
                      <Button onClick={handleSaveTheme} disabled={isSavingTheme} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
                        {isSavingTheme ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Save Theme
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                <div className="xl:col-span-2 flex items-center justify-center bg-slate-200/50 p-4 sm:p-8 rounded-2xl border border-slate-200 overflow-x-auto min-h-[600px]">
                  <div className="scale-[0.6] sm:scale-[0.7] lg:scale-[0.8] xl:scale-[0.7] origin-top transition-transform duration-500">
                    <CertificateUI 
                      data={{
                        studentName: formData.studentName || 'Jane Doe',
                        degree: formData.degree || (['Degree', "Master's Degree", 'Doctorate'].includes(formData.type) ? (formData.type === "Master's Degree" ? 'Master of Science' : formData.type === "Doctorate" ? 'Doctor of Philosophy' : 'Bachelor of Science') : formData.type === 'Diploma' ? 'Advanced Diploma' : 'Academic Record'),
                        major: formData.major || (formData.type === 'Transcript' ? 'Computer Science' : 'Information Technology'),
                        gpa: formData.gpa || '3.8',
                        graduationDate: formData.graduationDate || new Date().toISOString().split('T')[0],
                        type: formData.type,
                        achievement: formData.achievement,
                        totalCredits: formData.totalCredits,
                        courses: formData.courses.length > 0 ? formData.courses : undefined
                      }} 
                      details={{
                        issuerName: issuerData.name,
                        issuerAddress: account,
                        issuerLogoUrl: issuerData.logoUrl,
                        issuerLocation: issuerData.location,
                        studentAddress: '0x1234...5678',
                        timestamp: Date.now(),
                        ipfsHash: 'Qm...',
                        theme: themeData
                      }}
                      hash="0xabcdef1234567890"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'support' && (
            <motion.div key="support" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8 pb-20">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900">Contact Administrator</h1>
                  <p className="text-slate-500 mt-1">Submit a support ticket or inquiry to the platform administrators.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <Card className="border-slate-200 shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center">
                        <MessageSquare className="w-5 h-5 mr-2 text-indigo-600" /> New Support Ticket
                      </CardTitle>
                      <CardDescription>Describe your issue or request in detail.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSendSupport} className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Subject</label>
                          <Input 
                            placeholder="e.g., Request for verification, Technical issue..." 
                            value={supportSubject}
                            onChange={(e) => setSupportSubject(e.target.value)}
                            required
                            className="bg-slate-50 border-slate-200 focus:bg-white transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Message</label>
                          <textarea 
                            className="flex min-h-[150px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 focus:bg-white transition-all"
                            placeholder="Provide as much detail as possible..." 
                            value={supportMessage}
                            onChange={(e) => setSupportMessage(e.target.value)}
                            required
                          />
                        </div>
                        <Button 
                          type="submit" 
                          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-11 shadow-lg shadow-indigo-100"
                          disabled={isSendingSupport || !supportSubject || !supportMessage}
                        >
                          {isSendingSupport ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Sending...
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4 mr-2" />
                              Submit Ticket
                            </>
                          )}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  <div className="space-y-4">
                    <h3 className="font-bold text-slate-900 flex items-center">
                      <History className="w-4 h-4 mr-2 text-slate-400" /> Ticket History
                    </h3>
                    {supportMessages.filter(m => m.sender === account?.toLowerCase()).length === 0 ? (
                      <div className="p-12 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center bg-white">
                        <MessageSquare className="w-12 h-12 text-slate-200 mb-4" />
                        <p className="text-slate-500 font-medium">No support tickets found.</p>
                        <p className="text-xs text-slate-400 mt-1">Your communication history with admins will appear here.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {supportMessages
                          .filter(m => m.sender === account?.toLowerCase())
                          .sort((a, b) => b.timestamp - a.timestamp)
                          .map((msg) => (
                            <Card key={msg.id} className="border-slate-200 shadow-sm overflow-hidden">
                              <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center">
                                    <MessageSquare className="w-4 h-4 text-slate-400" />
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-bold text-slate-900">{msg.subject}</h4>
                                    <p className="text-[10px] text-slate-500">{new Date(msg.timestamp).toLocaleString()}</p>
                                  </div>
                                </div>
                                <Badge className={
                                  msg.status === 'open' ? "bg-amber-100 text-amber-700" :
                                  msg.status === 'replied' ? "bg-indigo-100 text-indigo-700" :
                                  "bg-slate-100 text-slate-700"
                                }>
                                  {msg.status.toUpperCase()}
                                </Badge>
                              </div>
                              <CardContent className="p-4 space-y-4">
                                <div className="p-3 bg-white border border-slate-100 rounded-lg text-sm text-slate-700">
                                  {msg.message}
                                </div>
                                {msg.reply && (
                                  <div className="mt-4 pl-4 border-l-2 border-indigo-200 space-y-2">
                                    <div className="flex items-center space-x-2">
                                      <Badge className="bg-indigo-600 text-white text-[9px] px-1.5 py-0">ADMIN REPLY</Badge>
                                      <span className="text-[10px] text-slate-400">{msg.replyTimestamp ? new Date(msg.replyTimestamp).toLocaleString() : ''}</span>
                                    </div>
                                    <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-sm text-slate-800 italic">
                                      {msg.reply}
                                    </div>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  <Card className="bg-indigo-600 text-white border-none shadow-lg shadow-indigo-200">
                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg mb-4">Need Immediate Help?</h3>
                      <div className="space-y-4">
                        <div className="flex items-start space-x-3">
                          <Mail className="w-5 h-5 text-indigo-200 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-indigo-200 uppercase">Email Support</p>
                            <p className="text-sm">support@vericred.io</p>
                          </div>
                        </div>
                        <div className="flex items-start space-x-3">
                          <Clock className="w-5 h-5 text-indigo-200 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-indigo-200 uppercase">Response Time</p>
                            <p className="text-sm">Typically within 24 hours</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-slate-200 shadow-sm">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold">FAQ</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 mb-1">How do I verify my institution?</h4>
                        <p className="text-[11px] text-slate-600">Submit a request here with your official accreditation documents attached (via IPFS link or description).</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 mb-1">Can I change my wallet address?</h4>
                        <p className="text-[11px] text-slate-600">For security reasons, wallet changes must be handled by the system administrator after identity verification.</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {/* Security Info Modal */}
      <AnimatePresence>
        {showSecurityInfo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setShowSecurityInfo(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-6 h-6 text-indigo-600" />
                  <h3 className="font-bold text-xl text-slate-900">Security & Authentication</h3>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setShowSecurityInfo(false)}>
                  <XCircle className="w-6 h-6 text-slate-400" />
                </Button>
              </div>
              <div className="p-6 space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-indigo-50 p-3 rounded-xl">
                    <Key className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1">Wallet-Based Identity</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Your identity is tied to your cryptographic wallet address. Only the person who holds the private keys for <strong>{shortenAddress(account)}</strong> can access this dashboard.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-emerald-50 p-3 rounded-xl">
                    <ShieldCheck className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1">Admin Verification</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Even with a connected wallet, you cannot issue credentials until an administrator has verified your institution's identity and approved your address.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-amber-50 p-3 rounded-xl">
                    <Lock className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1">Immutable Records</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Every credential you issue is cryptographically signed and stored on the blockchain. This ensures that records cannot be tampered with by unauthorized parties.
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100">
                <Button className="w-full bg-slate-900 text-white" onClick={() => setShowSecurityInfo(false)}>
                  I Understand
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Apply for Credential Type Dialog */}
      <Dialog open={!!typeToApply} onOpenChange={(open) => !open && setTypeToApply(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Apply for Credential Type</DialogTitle>
            <DialogDescription>
              You are requesting permission to issue <strong>{typeToApply}</strong> credentials. This request will be reviewed by the platform administrators.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 flex items-start space-x-3">
              <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <p className="text-sm text-indigo-900">
                To maintain the integrity of the platform, certain credential types require administrative approval before they can be issued.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTypeToApply(null)} disabled={isApplying}>
              Cancel
            </Button>
            <Button onClick={handleApplyForType} disabled={isApplying} className="bg-indigo-600 hover:bg-indigo-700">
              {isApplying ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Applying...
                </>
              ) : (
                'Submit Application'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Profile Dialog */}
      <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
        <DialogContent className="sm:max-w-[500px] border-none shadow-2xl p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Student Profile - {selectedCandidate?.name}</DialogTitle>
            <DialogDescription>Detailed information about the student</DialogDescription>
          </DialogHeader>
          <div className="bg-indigo-600 h-24 relative">
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute right-2 top-2 text-white/70 hover:text-white hover:bg-white/10"
              onClick={() => setIsProfileDialogOpen(false)}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
          <div className="px-6 pb-8 -mt-12 relative z-10">
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-xl mb-4">
                <div className="w-full h-full rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden">
                  {selectedCandidate?.avatarUrl ? (
                    <img 
                      src={selectedCandidate.avatarUrl} 
                      alt={selectedCandidate.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User className="w-10 h-10 text-slate-300" />
                  )}
                </div>
              </div>
              <h2 className="text-2xl font-bold text-slate-900">{selectedCandidate?.name}</h2>
              <p className="text-slate-500 font-medium">{selectedCandidate?.email}</p>
              <div className="flex items-center mt-2 space-x-2">
                <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-100 font-mono">
                  {selectedCandidate?.studentId || 'No ID'}
                </Badge>
                <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200 font-mono">
                  {selectedCandidate?.walletAddress ? shortenAddress(selectedCandidate.walletAddress) : 'No Wallet'}
                </Badge>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Course</p>
                <p className="text-sm font-semibold text-slate-900">{selectedCandidate?.course || 'N/A'}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Year</p>
                <p className="text-sm font-semibold text-slate-900">{selectedCandidate?.year || 'N/A'}</p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg shadow-sm">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center mr-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Verification Status</span>
                </div>
                <Badge className={selectedCandidate?.verifiedByUniversities?.[account || ''] ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}>
                  {selectedCandidate?.verifiedByUniversities?.[account || ''] ? 'Verified' : 'Pending'}
                </Badge>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <div className="flex gap-3">
                <Button 
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                  onClick={() => {
                    if (selectedCandidate) {
                      setFormData({
                        ...formData,
                        studentAddress: selectedCandidate.walletAddress,
                        studentName: selectedCandidate.name,
                        internalRef: selectedCandidate.studentId || ''
                      });
                      setIsProfileDialogOpen(false);
                      setActiveTab('issue');
                    }
                  }}
                >
                  Issue Credential
                </Button>
                {!selectedCandidate?.verifiedByUniversities?.[account || ''] && (
                  <Button 
                    variant="outline" 
                    className="flex-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                    onClick={() => {
                      if (selectedCandidate) {
                        handleVerifyStudent(selectedCandidate.walletAddress);
                        setIsProfileDialogOpen(false);
                      }
                    }}
                  >
                    Verify Now
                  </Button>
                )}
              </div>
              <Button 
                variant="outline" 
                className="w-full border-slate-200 text-slate-600 hover:bg-slate-50"
                onClick={() => {
                  if (selectedCandidate) {
                    window.open(`/portfolio/${selectedCandidate.walletAddress}`, '_blank');
                  }
                }}
              >
                <ExternalLink className="w-4 h-4 mr-2" /> View Public Portfolio
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SidebarItem({ icon: Icon, label, active, onClick, badge }: { icon: any, label: string, active: boolean, onClick: () => void, badge?: string | number }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
        active 
          ? 'bg-indigo-50 text-indigo-700 font-semibold' 
          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
      }`}
    >
      <div className="flex items-center space-x-3">
        <Icon className={`w-5 h-5 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
        <span>{label}</span>
      </div>
      {badge !== undefined && (
        <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
          {badge}
        </span>
      )}
    </button>
  );
}

function StatCard({ title, value, icon: Icon, color, bg }: { title: string, value: number, icon: any, color: string, bg: string }) {
  return (
    <Card>
      <CardContent className="p-6 flex items-center space-x-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bg} ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
        </div>
      </CardContent>
    </Card>
  );
}
