import React, { useState } from 'react';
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

type TabType = 'dashboard' | 'issue' | 'records' | 'designer';
type CredentialType = 'Degree' | 'Diploma' | 'Transcript' | 'Certificate';

export function IssuerDashboard() {
  const { account, registeredIssuers, registerIssuer, issueCredential, revokeCredential, credentials, ipfsStorage } = useWeb3();
  
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isRegistering, setIsRegistering] = useState(false);
  const [issuerName, setIssuerName] = useState('');
  
  const [isIssuing, setIsIssuing] = useState(false);
  const [formData, setFormData] = useState({
    studentAddress: '',
    studentName: '',
    degree: '',
    major: '',
    gpa: '',
    graduationDate: '',
    type: 'Degree' as CredentialType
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
    if (!account || !issuerName) return;
    setIsRegistering(true);
    try {
      await registerIssuer(account, issuerName);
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
      setFormData({ studentAddress: '', studentName: '', degree: '', major: '', gpa: '', graduationDate: '', type: 'Degree' });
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
              <Button type="submit" className="w-full" disabled={isRegistering || !issuerName}>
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
      <div className={`w-64 bg-white border-r border-slate-200 flex flex-col absolute md:relative z-50 h-full transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="font-bold text-xl text-slate-900 truncate">{issuerData.name}</h2>
            <Badge variant="success" className="mt-2 text-[10px] px-2 py-0.5">
              <CheckCircle2 className="w-3 h-3 mr-1" /> Authorized
            </Badge>
          </div>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsSidebarOpen(false)}>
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
        {/* Mobile Header Toggle */}
        <div className="md:hidden mb-6 flex items-center">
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
            <motion.div key="issue" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-3xl mx-auto space-y-8">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Issue Credential</h1>
                <p className="text-slate-500 mt-1">Create a new on-chain record for a student.</p>
              </div>

              <Card>
                <CardContent className="p-6 sm:p-8">
                  <form onSubmit={handleIssue} className="space-y-6">
                    {/* Type Selection */}
                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-slate-900">Credential Type</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {(['Degree', 'Diploma', 'Transcript', 'Certificate'] as CredentialType[]).map(type => (
                          <div 
                            key={type}
                            onClick={() => setFormData({...formData, type})}
                            className={`cursor-pointer rounded-xl border p-4 text-center transition-all ${
                              formData.type === type 
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600' 
                                : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-600'
                            }`}
                          >
                            {type === 'Degree' && <GraduationCap className="w-6 h-6 mx-auto mb-2" />}
                            {type === 'Diploma' && <ScrollText className="w-6 h-6 mx-auto mb-2" />}
                            {type === 'Transcript' && <FileText className="w-6 h-6 mx-auto mb-2" />}
                            {type === 'Certificate' && <Award className="w-6 h-6 mx-auto mb-2" />}
                            <span className="text-sm font-medium">{type}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2 md:col-span-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-semibold text-slate-900">Student Wallet Address</label>
                          <button 
                            type="button" 
                            onClick={() => setFormData({...formData, studentAddress: account || ''})}
                            className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                          >
                            Use my address (Testing)
                          </button>
                        </div>
                        <Input 
                          placeholder="0x..." 
                          value={formData.studentAddress} 
                          onChange={e => setFormData({...formData, studentAddress: e.target.value})}
                          required
                          className="font-mono"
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
                        <label className="text-sm font-semibold text-slate-900">Program / Major</label>
                        <Input 
                          placeholder="Computer Science" 
                          value={formData.major} 
                          onChange={e => setFormData({...formData, major: e.target.value})}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-900">Specific Title</label>
                        <Input 
                          placeholder={formData.type === 'Degree' ? "Bachelor of Science" : "Web Development Bootcamp"} 
                          value={formData.degree} 
                          onChange={e => setFormData({...formData, degree: e.target.value})}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-slate-900">GPA / Score</label>
                          <Input 
                            placeholder="3.8" 
                            value={formData.gpa} 
                            onChange={e => setFormData({...formData, gpa: e.target.value})}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-slate-900">Issue Date</label>
                          <Input 
                            type="date"
                            value={formData.graduationDate} 
                            onChange={e => setFormData({...formData, graduationDate: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                    </div>
                    
                    {error && (
                      <div className="p-4 bg-red-50 text-red-600 text-sm rounded-lg flex items-start border border-red-100">
                        <AlertCircle className="w-5 h-5 mr-2 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <Button type="submit" size="lg" className="w-full bg-indigo-600 hover:bg-indigo-700 text-base h-12" disabled={isIssuing}>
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
                      <div className="space-y-3 text-sm font-mono text-emerald-700 break-all bg-white/60 p-4 rounded-lg border border-emerald-100/50">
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
                  <Card>
                    <CardHeader>
                      <CardTitle>Preview Data</CardTitle>
                      <CardDescription>Edit these fields to see how the certificate updates in real-time.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Type</label>
                        <select 
                          className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                          value={formData.type}
                          onChange={(e) => setFormData({...formData, type: e.target.value as CredentialType})}
                        >
                          <option value="Degree">Degree</option>
                          <option value="Diploma">Diploma</option>
                          <option value="Transcript">Transcript</option>
                          <option value="Certificate">Certificate</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Student Name</label>
                        <Input 
                          placeholder="Jane Doe"
                          value={formData.studentName} 
                          onChange={e => setFormData({...formData, studentName: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Title</label>
                        <Input 
                          placeholder="Bachelor of Science"
                          value={formData.degree} 
                          onChange={e => setFormData({...formData, degree: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Major</label>
                        <Input 
                          placeholder="Computer Science"
                          value={formData.major} 
                          onChange={e => setFormData({...formData, major: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 uppercase">GPA / Score</label>
                        <Input 
                          placeholder="3.8"
                          value={formData.gpa} 
                          onChange={e => setFormData({...formData, gpa: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Date</label>
                        <Input 
                          type="date"
                          value={formData.graduationDate || new Date().toISOString().split('T')[0]} 
                          onChange={e => setFormData({...formData, graduationDate: e.target.value})}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="xl:col-span-2 flex items-center justify-center bg-slate-200/50 p-4 sm:p-8 rounded-2xl border border-slate-200 overflow-x-auto">
                  <CertificatePreview 
                    data={{
                      studentName: formData.studentName || 'Jane Doe',
                      degree: formData.degree || 'Bachelor of Science',
                      major: formData.major || 'Computer Science',
                      gpa: formData.gpa || '3.8',
                      graduationDate: formData.graduationDate || new Date().toISOString().split('T')[0],
                      type: formData.type
                    }} 
                    issuerName={issuerData.name} 
                  />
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

function CertificatePreview({ data, issuerName }: { data: any, issuerName: string }) {
  return (
    <div className="relative w-full max-w-3xl aspect-[1.414/1] bg-white border-[12px] border-double border-slate-200 p-8 sm:p-12 shadow-2xl flex flex-col items-center justify-center text-center mx-auto min-w-[600px]">
      {/* Background Watermarks */}
      <div className="absolute top-12 left-12 w-32 h-32 opacity-[0.03] pointer-events-none">
        <Building2 className="w-full h-full" />
      </div>
      <div className="absolute bottom-12 right-12 w-32 h-32 opacity-[0.03] pointer-events-none">
        <ShieldCheck className="w-full h-full" />
      </div>
      
      {/* Header */}
      <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-800 mb-2 uppercase tracking-widest">{issuerName}</h1>
      <p className="text-xs sm:text-sm text-slate-500 uppercase tracking-[0.3em] mb-10">Official {data.type || 'Degree'} of Completion</p>
      
      {/* Body */}
      <p className="text-base sm:text-lg italic text-slate-600 mb-4 font-serif">This is to certify that</p>
      <h2 className="text-4xl sm:text-5xl font-serif text-slate-900 mb-8 border-b border-slate-300 pb-2 px-12 inline-block">
        {data.studentName}
      </h2>
      
      <p className="text-base sm:text-lg italic text-slate-600 mb-4 font-serif">has successfully completed the requirements for the</p>
      <h3 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">{data.degree}</h3>
      <p className="text-lg sm:text-xl text-slate-700 mb-2">in <span className="font-semibold">{data.major}</span></p>
      <p className="text-md sm:text-lg text-slate-600 mb-12 font-serif italic">
        graduating with a GPA of <span className="font-semibold not-italic">{data.gpa}</span>
      </p>
      
      {/* Footer */}
      <div className="flex justify-between items-end w-full px-8 sm:px-16 mt-auto">
        <div className="text-center">
          <div className="border-b border-slate-400 w-32 sm:w-40 mb-2"></div>
          <p className="text-xs sm:text-sm text-slate-500 uppercase tracking-wider">Date of Issue</p>
          <p className="font-semibold text-sm">{data.graduationDate}</p>
        </div>
        
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-amber-500 flex items-center justify-center bg-amber-50 text-amber-600 relative shadow-lg">
          <div className="absolute inset-1 border border-amber-400 rounded-full"></div>
          <ShieldCheck className="w-8 h-8 sm:w-10 sm:h-10" />
        </div>
        
        <div className="text-center">
          <div className="border-b border-slate-400 w-32 sm:w-40 mb-2"></div>
          <p className="text-xs sm:text-sm text-slate-500 uppercase tracking-wider">Authorized Signature</p>
          <p className="font-serif italic text-lg sm:text-xl -mt-1 text-slate-700">Dean of Admissions</p>
        </div>
      </div>
    </div>
  );
}
