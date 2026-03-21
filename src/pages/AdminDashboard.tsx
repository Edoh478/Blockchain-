import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { 
  ShieldAlert, Check, X, Building2, Menu, XCircle, Search, Settings, 
  Activity, FileText, AlertTriangle, CheckCircle2, SlidersHorizontal, 
  PauseCircle, GraduationCap, ExternalLink, UserCheck, History, Info,
  ChevronRight, ArrowLeft, Globe, MapPin, Mail, Code2, Cpu
} from 'lucide-react';
import { shortenAddress } from '../lib/utils';

type TabType = 'approvals' | 'manage' | 'audit' | 'progress' | 'settings' | 'explorer' | 'contract';

export function AdminDashboard() {
  const { account, registeredIssuers, credentials, ipfsStorage, registeredStudents, approveIssuer, rejectIssuer, suspendIssuer, updateIssuer, isAdmin, setDemoAdmin } = useWeb3();
  const [activeTab, setActiveTab] = useState<TabType>('approvals');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedIssuerAddress, setSelectedIssuerAddress] = useState<string | null>(null);
  
  // Progress View State
  const [editingProgress, setEditingProgress] = useState<string | null>(null);
  const [progressValue, setProgressValue] = useState<number>(0);
  const [progressNotes, setProgressNotes] = useState<string>('');

  if (!isAdmin) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-50 p-4">
        <Card className="max-w-md w-full border-red-100 shadow-xl">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
              <ShieldAlert className="w-8 h-8 text-red-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-slate-900">Access Denied</CardTitle>
            <CardDescription>
              This dashboard is restricted to platform administrators only.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-slate-600 mb-6">
              Your current wallet address is not authorized to access administrative functions.
            </p>
            <div className="space-y-3">
              <Button 
                className="w-full bg-slate-900 hover:bg-slate-800"
                onClick={() => window.location.href = '/'}
              >
                Return to Home
              </Button>
              <Button 
                variant="outline"
                className="w-full border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                onClick={() => setDemoAdmin(true)}
              >
                Demo Admin Access
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const issuersList = Object.entries(registeredIssuers).map(([address, data]: [string, any]) => ({
    address,
    ...data
  }));

  const pendingIssuers = issuersList.filter(i => i.status === 'pending');
  const processedIssuers = issuersList.filter(i => i.status !== 'pending');
  const approvedIssuers = issuersList.filter(i => i.status === 'approved' || i.status === 'suspended');

  // Audit Stats
  const auditStats = useMemo(() => {
    const stats: Record<string, { count: number, recentCount: number, missingRef: number, unverified: number }> = {};
    const oneDayAgo = Date.now() - (1000 * 60 * 60 * 24);
    
    Object.values(credentials).forEach((cred: any) => {
      if (!stats[cred.issuerAddress]) {
        stats[cred.issuerAddress] = { count: 0, recentCount: 0, missingRef: 0, unverified: 0 };
      }
      stats[cred.issuerAddress].count++;
      if (cred.timestamp > oneDayAgo) {
        stats[cred.issuerAddress].recentCount++;
      }
      // Check if IPFS data has internalRef
      const data = ipfsStorage[cred.ipfsHash];
      if (!data?.internalRef) {
        stats[cred.issuerAddress].missingRef++;
      }
      
      // Check if student is verified by this university
      const student = registeredStudents[cred.studentAddress];
      if (student && !student.verifiedByUniversities?.[cred.issuerAddress]) {
        stats[cred.issuerAddress].unverified++;
      }
    });
    return stats;
  }, [credentials, ipfsStorage, registeredStudents]);

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <ShieldAlert className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Admin Portal</h2>
        <p className="text-slate-500 mb-6">Please connect your wallet to access the admin dashboard.</p>
      </div>
    );
  }

  const handleSaveProgress = async (address: string) => {
    await updateIssuer(address, { progress: progressValue, notes: progressNotes });
    setEditingProgress(null);
  };

  const navItems = [
    { id: 'approvals', label: 'Approving Universities', icon: CheckCircle2 },
    { id: 'manage', label: 'Managing Institutions', icon: Building2 },
    { id: 'explorer', label: 'University Explorer', icon: Search },
    { id: 'audit', label: 'Auditing University', icon: Activity },
    { id: 'contract', label: 'Smart Contract', icon: Code2 },
    { id: 'progress', label: 'Validation Progress', icon: SlidersHorizontal },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  const renderContent = () => {
    switch (activeTab) {
      case 'approvals':
        return (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
              <CardTitle className="flex items-center text-xl text-slate-800">
                <CheckCircle2 className="w-5 h-5 mr-2 text-indigo-600" /> Pending Approvals
              </CardTitle>
              <CardDescription>Review institutions waiting to become authorized issuers.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {pendingIssuers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <CheckCircle2 className="w-12 h-12 text-slate-300 mb-3" />
                  <p>No pending registrations.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {pendingIssuers.map((issuer) => (
                    <div key={issuer.address} className="border border-slate-200 rounded-2xl bg-white shadow-sm overflow-hidden">
                      <div className="p-6 border-b border-slate-100 bg-slate-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center space-x-4">
                          {issuer.logoUrl ? (
                            <img src={issuer.logoUrl} alt={issuer.name} className="w-12 h-12 rounded-lg object-contain bg-white p-1 border border-slate-200" />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200">
                              <Building2 className="w-6 h-6 text-slate-400" />
                            </div>
                          )}
                          <div>
                            <h3 className="font-bold text-lg text-slate-900">{issuer.name}</h3>
                            <Badge variant="outline" className="bg-white text-slate-500 border-slate-200">{issuer.institutionType}</Badge>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            onClick={() => rejectIssuer(issuer.address)}
                          >
                            <X className="w-4 h-4 mr-2" /> Reject
                          </Button>
                          <Button 
                            size="sm"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20"
                            onClick={() => approveIssuer(issuer.address)}
                          >
                            <Check className="w-4 h-4 mr-2" /> Approve
                          </Button>
                        </div>
                      </div>
                      
                      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                        <div className="space-y-4">
                          <div>
                            <span className="text-slate-400 block uppercase text-[10px] font-bold tracking-wider mb-1">Wallet Address</span>
                            <code className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded break-all">{issuer.address}</code>
                          </div>
                          <div>
                            <span className="text-slate-400 block uppercase text-[10px] font-bold tracking-wider mb-1">Website</span>
                            <a href={issuer.website} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline flex items-center">
                              {issuer.website}
                            </a>
                          </div>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <span className="text-slate-400 block uppercase text-[10px] font-bold tracking-wider mb-1">Contact Email</span>
                            <span className="text-slate-700">{issuer.contactEmail}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block uppercase text-[10px] font-bold tracking-wider mb-1">Location</span>
                            <span className="text-slate-700">{issuer.location}</span>
                          </div>
                        </div>

                        <div>
                          <span className="text-slate-400 block uppercase text-[10px] font-bold tracking-wider mb-1">Institution Description</span>
                          <p className="text-slate-600 leading-relaxed line-clamp-4 italic">"{issuer.description}"</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      case 'manage':
        return (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
              <CardTitle className="flex items-center text-xl text-slate-800">
                <Building2 className="w-5 h-5 mr-2 text-indigo-600" /> Managing Institutions
              </CardTitle>
              <CardDescription>Manage status of processed and active institutions.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {processedIssuers.length === 0 ? (
                <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  No processed registrations yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {processedIssuers.map((issuer) => (
                    <div key={issuer.address} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 border border-slate-200 rounded-xl bg-white shadow-sm gap-4">
                      <div>
                        <div className="flex items-center space-x-3 mb-1">
                          <h3 className="font-semibold text-lg text-slate-900">{issuer.name}</h3>
                          {issuer.status === 'approved' && <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-emerald-200">Active</Badge>}
                          {issuer.status === 'suspended' && <Badge variant="destructive" className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-200">Suspended</Badge>}
                          {issuer.status === 'rejected' && <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-100 border-red-200">Rejected</Badge>}
                        </div>
                        <p className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded inline-block">{issuer.address}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-indigo-600 hover:bg-indigo-50"
                          onClick={() => {
                            setSelectedIssuerAddress(issuer.address);
                            setActiveTab('explorer');
                          }}
                        >
                          <Search className="w-4 h-4 mr-1" /> View Activity
                        </Button>
                        {issuer.status === 'approved' && (
                          <Button size="sm" variant="outline" className="text-amber-600 border-amber-200 hover:bg-amber-50" onClick={() => suspendIssuer(issuer.address)}>
                            <PauseCircle className="w-4 h-4 mr-1" /> Suspend
                          </Button>
                        )}
                        {(issuer.status === 'suspended' || issuer.status === 'rejected') && (
                          <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50" onClick={() => approveIssuer(issuer.address)}>
                            <CheckCircle2 className="w-4 h-4 mr-1" /> Re-Approve
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      case 'explorer':
        const selectedIssuer = selectedIssuerAddress ? registeredIssuers[selectedIssuerAddress] : null;
        const issuerCredentials = Object.values(credentials as Record<string, any>).filter(c => c.issuerAddress === selectedIssuerAddress);
        const issuerStudents = Object.entries(registeredStudents as Record<string, any>).filter(([_, s]) => s.registeredUniversities?.includes(selectedIssuerAddress || ''));
        
        return (
          <div className="space-y-6">
            {!selectedIssuerAddress ? (
              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                  <CardTitle className="flex items-center text-xl text-slate-800">
                    <Search className="w-5 h-5 mr-2 text-indigo-600" /> University Explorer
                  </CardTitle>
                  <CardDescription>Select an institution to view its detailed activity and history.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {processedIssuers.map((issuer) => (
                      <button
                        key={issuer.address}
                        onClick={() => setSelectedIssuerAddress(issuer.address)}
                        className="flex items-center p-4 border border-slate-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50/30 transition-all text-left group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200 group-hover:bg-white transition-colors mr-3">
                          <Building2 className="w-5 h-5 text-slate-400 group-hover:text-indigo-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-900 truncate">{issuer.name}</p>
                          <p className="text-[10px] font-mono text-slate-500">{shortenAddress(issuer.address)}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-400" />
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-center justify-between">
                  <Button variant="ghost" onClick={() => setSelectedIssuerAddress(null)} className="text-slate-600 hover:text-slate-900">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Explorer
                  </Button>
                  <Badge className={selectedIssuer?.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}>
                    {selectedIssuer?.status.toUpperCase()}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Institution Profile */}
                  <Card className="lg:col-span-1 border-slate-200 shadow-sm h-fit">
                    <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-2">
                          {selectedIssuer?.logoUrl ? (
                            <img src={selectedIssuer.logoUrl} alt="" className="w-full h-full object-contain" />
                          ) : (
                            <Building2 className="w-6 h-6 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{selectedIssuer?.name}</CardTitle>
                          <CardDescription className="text-[10px] font-mono">{selectedIssuerAddress}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center text-sm text-slate-600">
                          <Globe className="w-4 h-4 mr-2 text-slate-400" />
                          <a href={selectedIssuer?.website} target="_blank" className="text-indigo-600 hover:underline truncate">{selectedIssuer?.website}</a>
                        </div>
                        <div className="flex items-center text-sm text-slate-600">
                          <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                          <span>{selectedIssuer?.location}</span>
                        </div>
                        <div className="flex items-center text-sm text-slate-600">
                          <Mail className="w-4 h-4 mr-2 text-slate-400" />
                          <span>{selectedIssuer?.contactEmail}</span>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-slate-100">
                        <p className="text-xs text-slate-500 leading-relaxed italic">"{selectedIssuer?.description}"</p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Activity Stats */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <Card className="border-slate-200 shadow-sm">
                        <CardContent className="p-4 flex items-center space-x-4">
                          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Credentials</p>
                            <p className="text-xl font-bold text-slate-900">{issuerCredentials.length}</p>
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="border-slate-200 shadow-sm">
                        <CardContent className="p-4 flex items-center space-x-4">
                          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                            <UserCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Candidates</p>
                            <p className="text-xl font-bold text-slate-900">{issuerStudents.length}</p>
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="border-slate-200 shadow-sm">
                        <CardContent className="p-4 flex items-center space-x-4">
                          <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                            <History className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Audit Score</p>
                            <p className="text-xl font-bold text-slate-900">{selectedIssuer?.progress || 0}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Recent Issuance */}
                    <Card className="border-slate-200 shadow-sm">
                      <CardHeader className="border-b border-slate-100 pb-3">
                        <CardTitle className="text-sm font-bold flex items-center">
                          <History className="w-4 h-4 mr-2 text-indigo-600" /> Recent Issuance History
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">Student</th>
                                <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">Credential</th>
                                <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">Ref ID</th>
                                <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase text-right">Date</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {issuerCredentials.length === 0 ? (
                                <tr>
                                  <td colSpan={4} className="px-4 py-8 text-center text-slate-400 text-xs italic">No credentials issued yet.</td>
                                </tr>
                              ) : (
                                (issuerCredentials as any[]).sort((a, b) => b.timestamp - a.timestamp).map((cred) => {
                                  const data = ipfsStorage[cred.ipfsHash];
                                  return (
                                    <tr key={cred.hash} className="hover:bg-slate-50/50 transition-colors">
                                      <td className="px-4 py-3">
                                        <p className="text-xs font-bold text-slate-900">{data?.studentName}</p>
                                        <p className="text-[9px] font-mono text-slate-400">{shortenAddress(cred.studentAddress)}</p>
                                      </td>
                                      <td className="px-4 py-3">
                                        <Badge variant="outline" className="text-[9px]">{data?.type || 'Degree'}</Badge>
                                        <p className="text-[10px] text-slate-600 mt-0.5">{data?.degree}</p>
                                      </td>
                                      <td className="px-4 py-3">
                                        {data?.internalRef ? (
                                          <code className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded">{data.internalRef}</code>
                                        ) : (
                                          <span className="text-[9px] text-slate-300 italic">N/A</span>
                                        )}
                                      </td>
                                      <td className="px-4 py-3 text-right">
                                        <p className="text-[10px] text-slate-500">{new Date(cred.timestamp).toLocaleDateString()}</p>
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Registered Candidates */}
                    <Card className="border-slate-200 shadow-sm">
                      <CardHeader className="border-b border-slate-100 pb-3">
                        <CardTitle className="text-sm font-bold flex items-center">
                          <UserCheck className="w-4 h-4 mr-2 text-indigo-600" /> Registered Candidates
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4">
                          {issuerStudents.length === 0 ? (
                            <p className="col-span-2 text-center py-4 text-slate-400 text-xs italic">No candidates registered with this institution.</p>
                          ) : (
                            (issuerStudents as [string, any][]).map(([addr, student]) => {
                              const isVerified = student.verifiedByUniversities?.[selectedIssuerAddress || ''];
                              return (
                                <div key={addr} className="flex items-center p-3 border border-slate-100 rounded-lg bg-slate-50/50">
                                  <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center mr-3">
                                    <UserCheck className={`w-4 h-4 ${isVerified ? 'text-emerald-600' : 'text-slate-300'}`} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-slate-900 truncate">{student.name}</p>
                                    <p className="text-[9px] font-mono text-slate-400">{shortenAddress(addr)}</p>
                                  </div>
                                  <Badge className={`text-[8px] px-1.5 h-4 ${isVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                                    {isVerified ? 'VERIFIED' : 'PENDING'}
                                  </Badge>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Audit & Status History */}
                    <Card className="border-slate-200 shadow-sm">
                      <CardHeader className="border-b border-slate-100 pb-3">
                        <CardTitle className="text-sm font-bold flex items-center">
                          <Activity className="w-4 h-4 mr-2 text-indigo-600" /> Audit & Status History
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="divide-y divide-slate-100">
                          {useWeb3().auditLogs
                            .filter(log => log.details.includes(selectedIssuer?.name) || log.actor === selectedIssuerAddress)
                            .slice(0, 5)
                            .map((log) => (
                              <div key={log.id} className="p-4 flex items-start space-x-3">
                                <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                                  log.type === 'success' ? 'bg-emerald-500' :
                                  log.type === 'danger' ? 'bg-red-500' :
                                  log.type === 'warning' ? 'bg-amber-500' : 'bg-indigo-500'
                                }`} />
                                <div>
                                  <p className="text-xs font-bold text-slate-900">{log.action}</p>
                                  <p className="text-[10px] text-slate-500 mt-0.5">{log.details}</p>
                                  <p className="text-[9px] text-slate-400 mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                                </div>
                              </div>
                            ))
                          }
                          {useWeb3().auditLogs.filter(log => log.details.includes(selectedIssuer?.name) || log.actor === selectedIssuerAddress).length === 0 && (
                            <p className="p-8 text-center text-slate-400 text-xs italic">No specific audit history for this institution.</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Revocation History */}
                    <Card className="border-slate-200 shadow-sm">
                      <CardHeader className="border-b border-slate-100 pb-3">
                        <CardTitle className="text-sm font-bold flex items-center">
                          <AlertTriangle className="w-4 h-4 mr-2 text-red-600" /> Revocation History
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="divide-y divide-slate-100">
                          {issuerCredentials.filter(c => c.isRevoked).length === 0 ? (
                            <p className="p-8 text-center text-slate-400 text-xs italic">No credentials have been revoked by this institution.</p>
                          ) : (
                            issuerCredentials.filter(c => c.isRevoked).map((cred) => {
                              const data = ipfsStorage[cred.ipfsHash];
                              return (
                                <div key={cred.hash} className="p-4 flex items-start justify-between">
                                  <div className="flex items-start space-x-3">
                                    <div className="mt-1 p-1.5 rounded-lg bg-red-50 text-red-600">
                                      <XCircle className="w-4 h-4" />
                                    </div>
                                    <div>
                                      <p className="text-xs font-bold text-slate-900">{data?.studentName}</p>
                                      <p className="text-[10px] text-slate-500">{data?.degree}</p>
                                      <p className="text-[9px] text-slate-400 mt-1">Revoked on {new Date(cred.timestamp).toLocaleDateString()}</p>
                                    </div>
                                  </div>
                                  <Badge variant="outline" className="text-[8px] text-red-600 border-red-200">REVOKED</Badge>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      case 'contract':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-1 border-slate-200 shadow-sm">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                  <CardTitle className="text-lg flex items-center">
                    <Cpu className="w-5 h-5 mr-2 text-indigo-600" /> Contract Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-emerald-700 uppercase">Status</span>
                      <Badge className="bg-emerald-500">ACTIVE</Badge>
                    </div>
                    <p className="text-xs text-emerald-600">The CredentialRegistry contract is deployed and enforcing platform rules.</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Contract Address</p>
                      <code className="text-[10px] block p-2 bg-slate-100 rounded border border-slate-200 break-all">
                        0x71C7656EC7ab88b098defB751B7401B5f6d8976F
                      </code>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Network</p>
                      <p className="text-sm font-medium text-slate-700">Ethereum Mainnet (Simulated)</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Compiler Version</p>
                      <p className="text-sm font-medium text-slate-700">solc v0.8.19</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2 border-slate-200 shadow-sm">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                  <CardTitle className="text-lg flex items-center">
                    <Code2 className="w-5 h-5 mr-2 text-indigo-600" /> Source Code (CredentialRegistry.sol)
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="bg-slate-900 p-4 overflow-x-auto max-h-[500px] overflow-y-auto">
                    <pre className="text-[10px] text-indigo-300 font-mono leading-relaxed">
{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CredentialRegistry {
    address public admin;

    struct Issuer {
        string name;
        bool isApproved;
        bool isSuspended;
    }

    struct Credential {
        address issuer;
        address student;
        string ipfsHash;
        uint256 timestamp;
        bool isRevoked;
    }

    mapping(address => Issuer) public issuers;
    mapping(bytes32 => Credential) public credentials;
    
    // Rules enforced by the Smart Contract:
    // 1. Only Admin can verify universities
    // 2. Only Verified Universities can issue degrees
    // 3. Degrees are permanent and linked to issuer

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier onlyApprovedIssuer() {
        require(issuers[msg.sender].isApproved && !issuers[msg.sender].isSuspended, "Not authorized");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function approveIssuer(address _issuer) public onlyAdmin {
        issuers[_issuer].isApproved = true;
    }

    function issueCredential(address _student, string memory _ipfsHash) public onlyApprovedIssuer returns (bytes32) {
        bytes32 hash = keccak256(abi.encodePacked(msg.sender, _student, _ipfsHash, block.timestamp));
        credentials[hash] = Credential(msg.sender, _student, _ipfsHash, block.timestamp, false);
        return hash;
    }
}`}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case 'audit':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-slate-200 shadow-sm bg-indigo-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <Activity className="w-5 h-5 text-indigo-200" />
                    <Badge className="bg-indigo-500 text-white border-indigo-400">Live</Badge>
                  </div>
                  <p className="text-3xl font-bold">99.9%</p>
                  <p className="text-xs text-indigo-100 mt-1 uppercase font-bold tracking-wider">Platform Integrity</p>
                </CardContent>
              </Card>
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <span className="text-xs font-bold text-slate-400 uppercase">Alerts</span>
                  </div>
                  <p className="text-3xl font-bold text-slate-900">2</p>
                  <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-wider">Pending Investigations</p>
                </CardContent>
              </Card>
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <ShieldAlert className="w-5 h-5 text-red-500" />
                    <span className="text-xs font-bold text-slate-400 uppercase">Risk</span>
                  </div>
                  <p className="text-3xl font-bold text-slate-900">Low</p>
                  <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-wider">Overall Risk Score</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                <CardTitle className="flex items-center text-xl text-slate-800">
                  <Activity className="w-5 h-5 mr-2 text-indigo-600" /> Institution Risk Assessment
                </CardTitle>
                <CardDescription>Monitoring issuance patterns to detect potential fraudulent activity.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {approvedIssuers.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    No approved institutions to audit.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {approvedIssuers.map((issuer) => {
                      const stats = auditStats[issuer.address] || { count: 0, recentCount: 0, missingRef: 0, unverified: 0 };
                      const riskScore = (stats.recentCount > 10 ? 40 : 0) + 
                                       (stats.count > 0 && (stats.missingRef / stats.count) > 0.5 ? 30 : 0) +
                                       (stats.unverified > 0 ? 50 : 0);
                      
                      return (
                        <div key={issuer.address} className="p-5 border border-slate-200 rounded-xl bg-white shadow-sm flex flex-col">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="font-semibold text-lg text-slate-900">{issuer.name}</h3>
                              <p className="text-xs font-mono text-slate-500 mt-1">{shortenAddress(issuer.address)}</p>
                            </div>
                            <div className={`p-2 rounded-lg ${riskScore > 50 ? 'bg-red-50 text-red-600' : riskScore > 20 ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                              <ShieldAlert className="w-5 h-5" />
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Total Issued</span>
                              <span className="text-xl font-bold text-slate-900">{stats.count}</span>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Risk Level</span>
                              <span className={`text-sm font-bold block ${riskScore > 50 ? 'text-red-600' : riskScore > 20 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                {riskScore > 50 ? 'High Risk' : riskScore > 20 ? 'Medium Risk' : 'Low Risk'}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div className="space-y-2">
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-500">Evidence Coverage</span>
                                <span className="font-medium text-slate-700">{stats.count > 0 ? Math.round(((stats.count - stats.missingRef) / stats.count) * 100) : 100}%</span>
                              </div>
                              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div 
                                  className="bg-indigo-600 h-full transition-all duration-500" 
                                  style={{ width: `${stats.count > 0 ? ((stats.count - stats.missingRef) / stats.count) * 100 : 100}%` }}
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <p className="text-[10px] font-bold text-slate-400 uppercase">Risk Indicators</p>
                              <div className="flex flex-wrap gap-2">
                                {stats.recentCount > 10 && <Badge variant="outline" className="text-[9px] text-red-600 border-red-200 bg-red-50">High Velocity</Badge>}
                                {stats.unverified > 0 && <Badge variant="outline" className="text-[9px] text-amber-600 border-amber-200 bg-amber-50">Unverified Students</Badge>}
                                {stats.missingRef > 0 && <Badge variant="outline" className="text-[9px] text-slate-600 border-slate-200 bg-slate-50">Missing Internal Refs</Badge>}
                                {riskScore === 0 && <Badge variant="outline" className="text-[9px] text-emerald-600 border-emerald-200 bg-emerald-50">Clean Record</Badge>}
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t border-slate-100">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="w-full text-indigo-600 hover:bg-indigo-50"
                              onClick={() => {
                                setSelectedIssuerAddress(issuer.address);
                                setActiveTab('explorer');
                              }}
                            >
                              Deep Dive Activity
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                <CardTitle className="flex items-center text-xl text-slate-800">
                  <FileText className="w-5 h-5 mr-2 text-indigo-600" /> Global Audit Logs
                </CardTitle>
                <CardDescription>Comprehensive history of all administrative and issuance actions.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Action</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Details</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Actor</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(useWeb3().auditLogs || []).map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className={`w-2 h-2 rounded-full mr-2 ${
                                log.type === 'success' ? 'bg-emerald-500' :
                                log.type === 'danger' ? 'bg-red-500' :
                                log.type === 'warning' ? 'bg-amber-500' : 'bg-indigo-500'
                              }`} />
                              <span className="text-sm font-bold text-slate-900">{log.action}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-xs text-slate-600 max-w-xs truncate">{log.details}</p>
                          </td>
                          <td className="px-6 py-4">
                            <Badge variant="outline" className="text-[10px] font-mono">{shortenAddress(log.actor)}</Badge>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-xs text-slate-500">{new Date(log.timestamp).toLocaleString()}</p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'progress':
        return (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
              <CardTitle className="flex items-center text-xl text-slate-800">
                <SlidersHorizontal className="w-5 h-5 mr-2 text-indigo-600" /> Validation Progress
              </CardTitle>
              <CardDescription>Update university progress and information to maintain validation status.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {approvedIssuers.length === 0 ? (
                <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  No approved institutions available.
                </div>
              ) : (
                <div className="space-y-6">
                  {approvedIssuers.map((issuer) => (
                    <div key={issuer.address} className="p-5 border border-slate-200 rounded-xl bg-white shadow-sm">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                        <div>
                          <h3 className="font-semibold text-lg text-slate-900">{issuer.name}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="outline" className="bg-slate-50 text-slate-600">Score: {issuer.progress}/100</Badge>
                            {issuer.progress < 50 && <Badge variant="destructive" className="bg-red-100 text-red-800">At Risk</Badge>}
                            {issuer.progress >= 80 && <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">Excellent</Badge>}
                          </div>
                        </div>
                        {editingProgress !== issuer.address && (
                          <Button 
                            variant="outline" 
                            onClick={() => {
                              setEditingProgress(issuer.address);
                              setProgressValue(issuer.progress);
                              setProgressNotes(issuer.notes);
                            }}
                          >
                            Update Progress
                          </Button>
                        )}
                      </div>

                      {editingProgress === issuer.address ? (
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-4 mt-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Validation Score (0-100)</label>
                            <Input 
                              type="number" 
                              min="0" 
                              max="100" 
                              value={progressValue} 
                              onChange={(e) => setProgressValue(Number(e.target.value))}
                              className="w-full md:w-1/3 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Audit Notes / Requirements</label>
                            <Input 
                              value={progressNotes} 
                              onChange={(e) => setProgressNotes(e.target.value)}
                              placeholder="e.g., Needs updated accreditation documents"
                              className="bg-white"
                            />
                          </div>
                          <div className="flex space-x-2 pt-2">
                            <Button onClick={() => handleSaveProgress(issuer.address)} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                              Save Changes
                            </Button>
                            <Button variant="ghost" onClick={() => setEditingProgress(null)}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        issuer.notes && (
                          <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-lg flex items-start">
                            <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 mr-2 shrink-0" />
                            <p className="text-sm text-amber-800">{issuer.notes}</p>
                          </div>
                        )
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      case 'settings':
        return (
          <div className="space-y-6">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                <CardTitle className="flex items-center text-xl text-slate-800">
                  <Settings className="w-5 h-5 mr-2 text-indigo-600" /> System Settings
                </CardTitle>
                <CardDescription>Configure global platform parameters and administrative controls.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-8">
                {/* Admin Account Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 flex items-center">
                      <UserCheck className="w-4 h-4 mr-2 text-indigo-500" /> Administrative Access
                    </h3>
                    <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/50">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Current Administrator</p>
                      <div className="flex items-center justify-between">
                        <code className="text-xs font-mono text-slate-700 truncate mr-2">{account}</code>
                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">Authorized</Badge>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="w-full">
                      Transfer Ownership
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 flex items-center">
                      <Cpu className="w-4 h-4 mr-2 text-indigo-500" /> Platform Configuration
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 border border-slate-100 rounded-lg bg-white">
                        <div>
                          <p className="text-sm font-medium text-slate-800">Maintenance Mode</p>
                          <p className="text-[10px] text-slate-500">Disable all issuance and registrations</p>
                        </div>
                        <div className="w-10 h-5 bg-slate-200 rounded-full relative cursor-pointer">
                          <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full shadow-sm" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-3 border border-slate-100 rounded-lg bg-white">
                        <div>
                          <p className="text-sm font-medium text-slate-800">Public Registration</p>
                          <p className="text-[10px] text-slate-500">Allow new institutions to apply</p>
                        </div>
                        <div className="w-10 h-5 bg-indigo-600 rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full shadow-sm" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Economic Parameters */}
                <div className="pt-6 border-t border-slate-100">
                  <h3 className="font-semibold text-slate-900 mb-4 flex items-center">
                    <SlidersHorizontal className="w-4 h-4 mr-2 text-indigo-500" /> Economic Parameters
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Issuance Fee (ETH)</label>
                      <Input type="number" defaultValue="0.001" step="0.0001" className="h-9" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Verification Fee (ETH)</label>
                      <Input type="number" defaultValue="0" step="0.0001" className="h-9" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Platform Royalty (%)</label>
                      <Input type="number" defaultValue="2.5" step="0.1" className="h-9" />
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">
                      Update Parameters
                    </Button>
                  </div>
                </div>

                {/* Security Section */}
                <div className="pt-6 border-t border-slate-100">
                  <h3 className="font-semibold text-slate-900 mb-4 flex items-center">
                    <ShieldAlert className="w-4 h-4 mr-2 text-red-500" /> Emergency Controls
                  </h3>
                  <div className="p-4 border border-red-100 bg-red-50/50 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-red-900">Global Pause</p>
                      <p className="text-xs text-red-700">Immediately freeze all contract interactions in case of exploit.</p>
                    </div>
                    <Button variant="destructive" size="sm">
                      ACTIVATE CIRCUIT BREAKER
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-200">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden mr-4 text-slate-600"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Admin Portal</h1>
              <p className="text-slate-500 mt-1">
                Manage institutions, audits, and platform settings.
              </p>
            </div>
          </div>
          <Badge variant="outline" className="px-3 py-1.5 text-sm bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm hidden sm:flex items-center">
            <ShieldAlert className="w-4 h-4 mr-2" /> Administrator
          </Badge>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar (Desktop) */}
          <div className="hidden md:block w-64 shrink-0">
            <nav className="space-y-1.5 sticky top-8">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    activeTab === item.id
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-indigo-100' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.id === 'approvals' && pendingIssuers.length > 0 && (
                    <span className={`ml-auto text-xs py-0.5 px-2 rounded-full ${activeTab === item.id ? 'bg-indigo-500 text-white' : 'bg-indigo-100 text-indigo-700'}`}>
                      {pendingIssuers.length}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          {/* Mobile Sidebar Overlay */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
                  onClick={() => setIsMobileMenuOpen(false)}
                />
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                  className="fixed inset-y-0 left-0 w-3/4 max-w-sm bg-white shadow-2xl z-50 md:hidden flex flex-col"
                >
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center space-x-2">
                      <ShieldAlert className="w-6 h-6 text-indigo-600" />
                      <span className="font-bold text-lg text-slate-900">Admin Menu</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)} className="text-slate-500 hover:bg-slate-200">
                      <XCircle className="w-6 h-6" />
                    </Button>
                  </div>
                  <div className="p-4 overflow-y-auto flex-1">
                    <nav className="space-y-1.5">
                      {navItems.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveTab(item.id);
                            setIsMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-colors ${
                            activeTab === item.id
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-indigo-600' : 'text-slate-400'}`} />
                          <span>{item.label}</span>
                          {item.id === 'approvals' && pendingIssuers.length > 0 && (
                            <span className="ml-auto bg-indigo-100 text-indigo-700 text-xs py-0.5 px-2 rounded-full">
                              {pendingIssuers.length}
                            </span>
                          )}
                        </button>
                      ))}
                    </nav>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
