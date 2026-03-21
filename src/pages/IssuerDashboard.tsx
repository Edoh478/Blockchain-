import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWeb3, IssuedCredential, CredentialData } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { 
  Building2, Plus, CheckCircle2, AlertCircle, XCircle, 
  LayoutDashboard, FileBadge, Users, Palette, Search, 
  GraduationCap, FileText, ScrollText, Award, ShieldCheck, Menu
} from 'lucide-react';
import { shortenAddress } from '../lib/utils';
import { CertificateUI } from '../components/CertificateUI';

type TabType = 'dashboard' | 'issue' | 'records' | 'designer';
type CredentialType = 'Degree' | 'Diploma' | 'Transcript' | 'Certificate';

export function IssuerDashboard() {
  const { account, registeredIssuers, registerIssuer, issueCredential, revokeCredential, credentials, ipfsStorage } = useWeb3();
  
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isRegistering, setIsRegistering] = useState(false);
  const [issuerName, setIssuerName] = useState('');
  const [walletAddress, setWalletAddress] = useState(account || '');
  
  useEffect(() => {
    if (account && !walletAddress) {
      setWalletAddress(account);
    }
  }, [account]);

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
    courses: [] as { name: string; grade: string; credits: string }[]
  });
  
  const [issueResult, setIssueResult] = useState<{ hash: string, ipfsHash: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<CredentialType | 'All'>('All');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const issuerData = account ? registeredIssuers[account] : null;
  const status = issuerData?.status;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress || !issuerName) return;
    setIsRegistering(true);
    try {
      await registerIssuer(walletAddress, issuerName);
    } catch (err: any) {
      setError(err.message);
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
        courses: []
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

  if (!issuerData) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto mt-12">
        <Card>
          <CardHeader>
            <CardTitle>Register Institution</CardTitle>
            <CardDescription>Register your address as an authorized credential issuer.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Institution Name</label>
                <Input 
                  placeholder="e.g. Stanford University" 
                  value={issuerName} 
                  onChange={e => setIssuerName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Wallet Address</label>
                <Input 
                  placeholder="0x..." 
                  value={walletAddress} 
                  onChange={e => setWalletAddress(e.target.value)}
                  required
                  className="font-mono"
                />
                <p className="text-[10px] text-slate-500">This address will be authorized to issue credentials on behalf of the institution.</p>
              </div>
              <Button type="submit" className="w-full" disabled={isRegistering || !issuerName || !walletAddress}>
                {isRegistering ? 'Registering...' : 'Register as Issuer'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  if (status === 'pending') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto mt-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-amber-600">
              <AlertCircle className="w-5 h-5 mr-2" />
              Registration Pending
            </CardTitle>
            <CardDescription>Your application is waiting for admin approval.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">
              You have requested to register as <strong>{issuerData.name}</strong>. 
              An administrator must approve your application before you can issue credentials.
            </p>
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
          <CardContent>
            <p className="text-sm text-slate-600">
              Unfortunately, your request to register as <strong>{issuerData.name}</strong> was not approved by the administrator.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const issuedCreds = Object.values(credentials).filter((c: any) => c.issuerAddress === account) as IssuedCredential[];
  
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
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="font-bold text-xl text-slate-900 truncate">{issuerData.name}</h2>
            <Badge variant="success" className="mt-2 text-[10px] px-2 py-0.5">
              <CheckCircle2 className="w-3 h-3 mr-1" /> Authorized
            </Badge>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)}>
            <XCircle className="w-5 h-5 text-slate-500" />
          </Button>
        </div>
        <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={Plus} label="Issue Credential" active={activeTab === 'issue'} onClick={() => { setActiveTab('issue'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={Users} label="Manage Records" active={activeTab === 'records'} onClick={() => { setActiveTab('records'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={Palette} label="Certificate Designer" active={activeTab === 'designer'} onClick={() => { setActiveTab('designer'); setIsSidebarOpen(false); }} />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-10 w-full">
        {/* Header Toggle */}
        <div className="mb-6 flex items-center">
          <Button variant="outline" size="sm" onClick={() => setIsSidebarOpen(true)} className="mr-3">
            <Menu className="w-4 h-4 mr-2" /> Menu
          </Button>
          <h1 className="text-xl font-bold text-slate-900 truncate">University Portal</h1>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Overview</h1>
                <p className="text-slate-500 mt-1">Manage your institution's digital credentials.</p>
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
                
                <Card className="bg-indigo-600 text-white border-none">
                  <CardContent className="p-8 flex flex-col items-center justify-center text-center h-full">
                    <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-6">
                      <Plus className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Issue New Credential</h3>
                    <p className="text-indigo-100 mb-6 max-w-sm">Mint a new verifiable degree, diploma, or transcript directly to a student's wallet.</p>
                    <Button variant="secondary" size="lg" onClick={() => setActiveTab('issue')} className="w-full sm:w-auto">
                      Get Started
                    </Button>
                  </CardContent>
                </Card>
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
                <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
                  {(['Degree', 'Diploma', 'Transcript', 'Certificate'] as CredentialType[]).map(type => (
                    <button
                      key={type}
                      onClick={() => setFormData({...formData, type})}
                      className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-all ${
                        formData.type === type 
                          ? 'bg-indigo-600 text-white shadow-md' 
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <Card className="shadow-lg border-slate-200">
                  <CardHeader className="border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        formData.type === 'Degree' ? 'bg-blue-100 text-blue-600' :
                        formData.type === 'Diploma' ? 'bg-amber-100 text-amber-600' :
                        formData.type === 'Transcript' ? 'bg-indigo-100 text-indigo-600' :
                        'bg-emerald-100 text-emerald-600'
                      }`}>
                        {formData.type === 'Degree' && <GraduationCap className="w-5 h-5" />}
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

                        {/* Type-Specific Fields */}
                        {formData.type === 'Degree' && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-slate-900">Degree Title</label>
                              <Input placeholder="Bachelor of Science" value={formData.degree} onChange={e => setFormData({...formData, degree: e.target.value})} required />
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
                      </div>
                      
                      {error && (
                        <div className="p-4 bg-red-50 text-red-600 text-sm rounded-lg flex items-start border border-red-100">
                          <AlertCircle className="w-5 h-5 mr-2 shrink-0" />
                          <span>{error}</span>
                        </div>
                      )}

                      <Button type="submit" size="lg" className="w-full bg-indigo-600 hover:bg-indigo-700 text-base h-12 shadow-lg shadow-indigo-100" disabled={isIssuing}>
                        {isIssuing ? 'Minting to Blockchain...' : `Issue ${formData.type}`}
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
                        degree: formData.degree || (formData.type === 'Degree' ? 'Bachelor of Science' : formData.type === 'Diploma' ? 'Advanced Diploma' : 'Academic Record'),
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
                          {(['Degree', 'Diploma', 'Transcript', 'Certificate'] as CredentialType[]).map(type => (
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
                              placeholder={formData.type === 'Degree' ? "Bachelor of Science" : "Advanced Diploma"}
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
                </div>

                <div className="xl:col-span-2 flex items-center justify-center bg-slate-200/50 p-4 sm:p-8 rounded-2xl border border-slate-200 overflow-x-auto min-h-[600px]">
                  <div className="scale-[0.6] sm:scale-[0.7] lg:scale-[0.8] xl:scale-[0.7] origin-top transition-transform duration-500">
                    <CertificateUI 
                      data={{
                        studentName: formData.studentName || 'Jane Doe',
                        degree: formData.degree || (formData.type === 'Degree' ? 'Bachelor of Science' : formData.type === 'Diploma' ? 'Advanced Diploma' : 'Academic Record'),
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
                        studentAddress: '0x1234...5678',
                        timestamp: Date.now(),
                        ipfsHash: 'Qm...'
                      }}
                      hash="0xabcdef1234567890"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function SidebarItem({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        active 
          ? 'bg-indigo-50 text-indigo-700 font-semibold' 
          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
      }`}
    >
      <Icon className={`w-5 h-5 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
      <span>{label}</span>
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
