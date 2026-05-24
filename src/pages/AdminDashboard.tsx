import React, { useState, useMemo, useEffect } from 'react';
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
  ChevronRight, ArrowLeft, Globe, MapPin, Mail, Code2, Cpu, Loader2, MessageSquare, Send, Copy, Clock
} from 'lucide-react';
import { ethers } from 'ethers';
import { toast } from 'sonner';
import { shortenAddress } from '../lib/utils';

type TabType = 'approvals' | 'employer_approvals' | 'manage' | 'audit' | 'progress' | 'settings' | 'explorer' | 'contract' | 'fraud' | 'broadcast' | 'migration' | 'support';

export function AdminDashboard() {
  const { 
    account, registeredIssuers, credentials, ipfsStorage, registeredStudents, 
    registeredEmployers, approveEmployer, rejectEmployer,
    approveIssuer, rejectIssuer, suspendIssuer, updateIssuer, isAdmin, 
    setDemoAdmin, auditLogs, sendBroadcast, platformSettings, 
    updatePlatformSettings, transferOwnership, migrateUniversityData,
    supportMessages, replyToSupportMessage, approveCredentialType, rejectCredentialType
  } = useWeb3();
  const [activeTab, setActiveTab] = useState<TabType>('approvals');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedIssuerAddress, setSelectedIssuerAddress] = useState<string | null>(null);
  
  // Loading States
  const [isScanning, setIsScanning] = useState(false);
  const [suspendingIssuers, setSuspendingIssuers] = useState<Set<string>>(new Set());
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);
  const [isVerifyingSQL, setIsVerifyingSQL] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastType, setBroadcastType] = useState<'info' | 'warning' | 'urgent'>('info');
  const [broadcastTarget, setBroadcastTarget] = useState('all');
  const [isTransferring, setIsTransferring] = useState(false);
  const [isUpdatingParams, setIsUpdatingParams] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [isReplying, setIsReplying] = useState<string | null>(null);

  const handleReplySupport = async (messageId: string) => {
    const reply = replyText[messageId];
    if (!reply) return;
    setIsReplying(messageId);
    try {
      await replyToSupportMessage(messageId, reply);
      setReplyText(prev => ({ ...prev, [messageId]: '' }));
    } catch (err) {
      console.error(err);
    } finally {
      setIsReplying(null);
    }
  };
  
  // Settings Form State
  const [newAdminAddress, setNewAdminAddress] = useState('');
  const [issuanceFee, setIssuanceFee] = useState(platformSettings.issuanceFee);
  const [verificationFee, setVerificationFee] = useState(platformSettings.verificationFee);
  const [royalty, setRoyalty] = useState(platformSettings.royalty);

  // Migration Form State
  const [sourceIssuer, setSourceIssuer] = useState('');
  const [destIssuer, setDestIssuer] = useState('');
  
  // Progress View State
  const [editingProgress, setEditingProgress] = useState<string | null>(null);
  const [progressValue, setProgressValue] = useState<number>(0);
  const [progressNotes, setProgressNotes] = useState<string>('');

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

  const pendingCredentialApplications = useMemo(() => {
    return Object.entries(registeredIssuers).flatMap(([address, issuerData]) => {
      const issuer = issuerData as any;
      if (issuer.pendingCredentialTypes && issuer.pendingCredentialTypes.length > 0) {
        return issuer.pendingCredentialTypes.map((type: string) => ({
          address,
          issuerName: issuer.name,
          type
        }));
      }
      return [];
    });
  }, [registeredIssuers]);

  if (!isAdmin) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-50 p-4">
        <Card className="max-w-md w-full border-red-100 shadow-sm">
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
                className="w-full border-blue-200 text-blue-600 hover:bg-blue-50"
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

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <ShieldAlert className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Admin Portal</h2>
        <p className="text-slate-500 mb-6">Please connect your wallet to access the admin dashboard.</p>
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

  const handleSaveProgress = async (address: string) => {
    setIsUpdatingProgress(true);
    try {
      await updateIssuer(address, { progress: progressValue, notes: progressNotes });
      setEditingProgress(null);
    } finally {
      setIsUpdatingProgress(false);
    }
  };

  const handleSuspend = async (address: string) => {
    setSuspendingIssuers(prev => new Set(prev).add(address));
    try {
      await suspendIssuer(address);
    } finally {
      setSuspendingIssuers(prev => {
        const next = new Set(prev);
        next.delete(address);
        return next;
      });
    }
  };

  const handleApprove = async (address: string) => {
    setSuspendingIssuers(prev => new Set(prev).add(address));
    try {
      await approveIssuer(address);
    } finally {
      setSuspendingIssuers(prev => {
        const next = new Set(prev);
        next.delete(address);
        return next;
      });
    }
  };

  const handleRunScan = async () => {
    setIsScanning(true);
    // Simulate deep scan
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsScanning(false);
  };

  const handleVerifySQLIntegrity = async () => {
    setIsVerifyingSQL(true);
    setVerificationStatus('idle');
    // Simulate SQL integrity check
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsVerifyingSQL(false);
    setVerificationStatus('success');
    // Reset status after 5 seconds
    setTimeout(() => setVerificationStatus('idle'), 5000);
  };

  const handleSendBroadcast = async () => {
    if (!broadcastTitle || !broadcastMessage) return;
    setIsBroadcasting(true);
    try {
      await sendBroadcast(
        broadcastTitle,
        broadcastMessage,
        broadcastType,
        broadcastTarget === 'all' ? undefined : broadcastTarget
      );
      setBroadcastTitle('');
      setBroadcastMessage('');
      setBroadcastTarget('all');
    } finally {
      setIsBroadcasting(false);
    }
  };

  const handleTransferOwnership = async () => {
    if (!newAdminAddress || !ethers.isAddress(newAdminAddress)) {
      return;
    }
    setIsTransferring(true);
    try {
      await transferOwnership(newAdminAddress);
      setNewAdminAddress('');
      toast.success("Ownership transferred successfully!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to transfer ownership");
    } finally {
      setIsTransferring(false);
    }
  };

  const handleUpdateParams = async () => {
    setIsUpdatingParams(true);
    try {
      await updatePlatformSettings({
        issuanceFee,
        verificationFee,
        royalty
      });
      toast.success("Platform settings updated!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to update platform settings");
    } finally {
      setIsUpdatingParams(false);
    }
  };

  const handleMigrateData = async () => {
    if (!sourceIssuer || !destIssuer || sourceIssuer === destIssuer) return;
    setIsMigrating(true);
    try {
      await migrateUniversityData(sourceIssuer, destIssuer);
      setSourceIssuer('');
      setDestIssuer('');
      toast.success("Data migration completed!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to migrate data");
    } finally {
      setIsMigrating(false);
    }
  };

  const toggleMaintenanceMode = () => {
    updatePlatformSettings({ maintenanceMode: !platformSettings.maintenanceMode });
  };

  const togglePublicRegistration = () => {
    updatePlatformSettings({ publicRegistration: !platformSettings.publicRegistration });
  };

  const toggleGlobalPause = () => {
    updatePlatformSettings({ isPaused: !platformSettings.isPaused });
  };

  const navItems = [
    { id: 'approvals', label: 'Institution Approvals', icon: CheckCircle2 },
    { id: 'employer_approvals', label: 'Employer Approvals', icon: Building2 },
    { id: 'manage', label: 'Institution Registry', icon: Building2 },
    { id: 'explorer', label: 'Institution Search', icon: Search },
    { id: 'audit', label: 'Audit Logs', icon: Activity },
    { id: 'fraud', label: 'Risk Review', icon: ShieldAlert },
    { id: 'broadcast', label: 'Communications', icon: Mail },
    { id: 'migration', label: 'Data Migration', icon: History },
    { id: 'support', label: 'Support Tickets', icon: MessageSquare },
    { id: 'contract', label: 'Blockchain Records', icon: Code2 },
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
                <CheckCircle2 className="w-5 h-5 mr-2 text-blue-600" /> Pending Approvals
              </CardTitle>
              <CardDescription>Review institutions waiting to become authorized issuers.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {pendingIssuers.length === 0 && pendingCredentialApplications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <CheckCircle2 className="w-12 h-12 text-slate-300 mb-3" />
                  <p>No pending approvals.</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {pendingIssuers.length > 0 && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2">Institution Registrations</h3>
                      {pendingIssuers.map((issuer) => (
                        <div key={issuer.address} className="border border-slate-200 rounded-lg bg-white shadow-sm overflow-hidden">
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
                                className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-600/20"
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
                                <a href={issuer.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center">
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

                  {pendingCredentialApplications.length > 0 && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2">Credential Type Applications</h3>
                      {pendingCredentialApplications.map((app, index) => (
                        <div key={`${app.address}-${app.type}-${index}`} className="border border-slate-200 rounded-lg bg-white shadow-sm overflow-hidden">
                          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center border border-blue-100">
                                <GraduationCap className="w-6 h-6 text-blue-600" />
                              </div>
                              <div>
                                <h3 className="font-bold text-lg text-slate-900">{app.issuerName}</h3>
                                <div className="flex items-center space-x-2 mt-1">
                                  <span className="text-sm text-slate-500">Requesting permission to issue:</span>
                                  <Badge className="bg-blue-100 text-blue-800 border-blue-200">{app.type}</Badge>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-3">
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                onClick={() => rejectCredentialType(app.address, app.type)}
                              >
                                <X className="w-4 h-4 mr-2" /> Reject
                              </Button>
                              <Button 
                                size="sm"
                                className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-600/20"
                                onClick={() => approveCredentialType(app.address, app.type)}
                              >
                                <Check className="w-4 h-4 mr-2" /> Approve
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        );
      case 'employer_approvals':
        const pendingEmployers = Object.entries(registeredEmployers).filter(([_, data]) => !(data as any).verified);
        return (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
              <CardTitle className="flex items-center text-xl text-slate-800">
                <Building2 className="w-5 h-5 mr-2 text-blue-600" /> Employer Approvals
              </CardTitle>
              <CardDescription>Review employers waiting to access the talent portal.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {pendingEmployers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <CheckCircle2 className="w-12 h-12 text-slate-300 mb-3" />
                  <p>No pending employer approvals.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingEmployers.map(([address, employerData]) => {
                    const employer = employerData as any;
                    return (
                      <div key={address} className="border border-slate-200 rounded-lg bg-white shadow-sm overflow-hidden">
                        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center border border-blue-100">
                              <Building2 className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="font-bold text-lg text-slate-900">{employer.company}</h3>
                              <p className="text-sm text-slate-500">Contact: {employer.name} Ã¢â‚¬Â¢ {employer.industry}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                              onClick={() => rejectEmployer(address)}
                            >
                              <X className="w-4 h-4 mr-2" /> Reject
                            </Button>
                            <Button 
                              size="sm"
                              className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-600/20"
                              onClick={() => approveEmployer(address)}
                            >
                              <Check className="w-4 h-4 mr-2" /> Approve
                            </Button>
                          </div>
                        </div>
                        <div className="px-6 pb-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-slate-400 block uppercase text-[10px] font-bold tracking-wider mb-1">Website</span>
                            <a href={employer.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                              {employer.website}
                            </a>
                          </div>
                          <div>
                            <span className="text-slate-400 block uppercase text-[10px] font-bold tracking-wider mb-1">Wallet Address</span>
                            <code className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded break-all">{address}</code>
                          </div>
                        </div>
                      </div>
                    );
                  })}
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
                <Building2 className="w-5 h-5 mr-2 text-blue-600" /> Managing Institutions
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
                          {issuer.status === 'approved' && <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200">Active</Badge>}
                          {issuer.status === 'suspended' && <Badge variant="destructive" className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-200">Suspended</Badge>}
                          {issuer.status === 'rejected' && <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-100 border-red-200">Rejected</Badge>}
                        </div>
                        <p className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded inline-block">{issuer.address}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-blue-600 hover:bg-blue-50"
                          onClick={() => {
                            setSelectedIssuerAddress(issuer.address);
                            setActiveTab('explorer');
                          }}
                        >
                          <Search className="w-4 h-4 mr-1" /> View Activity
                        </Button>
                        {issuer.status === 'approved' && (
                          <div className="flex items-center space-x-2">
                            <Button size="sm" variant="outline" className="text-amber-600 border-amber-200 hover:bg-amber-50" onClick={() => handleSuspend(issuer.address)} disabled={suspendingIssuers.has(issuer.address)}>
                              {suspendingIssuers.has(issuer.address) ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <PauseCircle className="w-4 h-4 mr-1" />} 
                              Suspend
                            </Button>
                          </div>
                        )}
                      {(issuer.status === 'suspended' || issuer.status === 'rejected') && (
                        <div className="flex items-center space-x-2">
                          <Button size="sm" variant="outline" className="text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => handleApprove(issuer.address)} disabled={suspendingIssuers.has(issuer.address)}>
                            {suspendingIssuers.has(issuer.address) ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-1" />} 
                            Re-Approve
                          </Button>
                        </div>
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
                    <Search className="w-5 h-5 mr-2 text-blue-600" /> University Explorer
                  </CardTitle>
                  <CardDescription>Select an institution to view its detailed activity and history.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {processedIssuers.map((issuer) => (
                      <button
                        key={issuer.address}
                        onClick={() => setSelectedIssuerAddress(issuer.address)}
                        className="flex items-center p-4 border border-slate-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/30 transition-all text-left group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200 group-hover:bg-white transition-colors mr-3">
                          <Building2 className="w-5 h-5 text-slate-400 group-hover:text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-900 truncate">{issuer.name}</p>
                          <p className="text-[10px] font-mono text-slate-500">{shortenAddress(issuer.address)}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-400" />
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-">
                <div className="flex items-center justify-between">
                  <Button variant="ghost" onClick={() => setSelectedIssuerAddress(null)} className="text-slate-600 hover:text-slate-900">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Explorer
                  </Button>
                  <Badge className={selectedIssuer?.status === 'approved' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'}>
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
                          <a href={selectedIssuer?.website} target="_blank" className="text-blue-600 hover:underline truncate">{selectedIssuer?.website}</a>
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
                          <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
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
                          <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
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
                          <History className="w-4 h-4 mr-2 text-blue-600" /> Recent Issuance History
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
                          <UserCheck className="w-4 h-4 mr-2 text-blue-600" /> Registered Candidates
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
                                    <UserCheck className={`w-4 h-4 ${isVerified ? 'text-blue-600' : 'text-slate-300'}`} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-slate-900 truncate">{student.name}</p>
                                    <p className="text-[9px] font-mono text-slate-400">{shortenAddress(addr)}</p>
                                  </div>
                                  <Badge className={`text-[8px] px-1.5 h-4 ${isVerified ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-600'}`}>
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
                          <Activity className="w-4 h-4 mr-2 text-blue-600" /> Audit & Status History
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="divide-y divide-slate-100">
                          {auditLogs
                            .filter(log => log.details.includes(selectedIssuer?.name) || log.actor === selectedIssuerAddress)
                            .slice(0, 5)
                            .map((log) => (
                              <div key={log.id} className="p-4 flex items-start space-x-3">
                                <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                                  log.type === 'success' ? 'bg-blue-500' :
                                  log.type === 'danger' ? 'bg-red-500' :
                                  log.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                                }`} />
                                <div>
                                  <p className="text-xs font-bold text-slate-900">{log.action}</p>
                                  <p className="text-[10px] text-slate-500 mt-0.5">{log.details}</p>
                                  <p className="text-[9px] text-slate-400 mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                                </div>
                              </div>
                            ))
                          }
                          {auditLogs.filter(log => log.details.includes(selectedIssuer?.name) || log.actor === selectedIssuerAddress).length === 0 && (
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
                    <Cpu className="w-5 h-5 mr-2 text-blue-600" /> Contract Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-blue-700 uppercase">Status</span>
                      <Badge className="bg-blue-500">ACTIVE</Badge>
                    </div>
                    <p className="text-xs text-blue-600">The CredentialRegistry contract is deployed and enforcing platform rules.</p>
                  </div>

                  <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-blue-700 uppercase">SQL Smart Sync</span>
                      <Badge className="bg-blue-500">SYNCED</Badge>
                    </div>
                    <p className="text-xs text-blue-600">Off-chain SQL records are cryptographically hashed and anchored to the blockchain.</p>
                    <Button 
                      size="sm" 
                      className="w-full mt-3 bg-blue-600 hover:bg-blue-700 text-white h-7 text-[10px]"
                      onClick={handleVerifySQLIntegrity}
                      disabled={isVerifyingSQL}
                    >
                      {isVerifyingSQL ? (
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                      ) : (
                        <Activity className="w-3 h-3 mr-1" />
                      )}
                      {isVerifyingSQL ? 'Verifying...' : 'Verify SQL Integrity'}
                    </Button>
                    {verificationStatus === 'success' && (
                      <div className="mt-2 flex items-center justify-center text-blue-600 text-[10px] font-bold animate-in fade-in slide-in-">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        SQL INTEGRITY VERIFIED
                      </div>
                    )}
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
                    <Code2 className="w-5 h-5 mr-2 text-blue-600" /> Source Code (CredentialRegistry.sol)
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="bg-slate-900 p-4 overflow-x-auto max-h-[500px] overflow-y-auto">
                    <pre className="text-[10px] text-blue-300 font-mono leading-relaxed">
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
      case 'fraud':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-slate-200 shadow-sm overflow-hidden">
                <div className="h-2 bg-red-500" />
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Suspicious Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-bold text-slate-900">
                      {Object.values(auditStats as Record<string, any>).filter(s => s.unverified > 0 || s.missingRef > 0).length}
                    </span>
                    <span className="text-sm text-red-600 font-medium flex items-center">
                      <AlertTriangle className="w-4 h-4 mr-1" /> Flagged
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Institutions with data inconsistencies</p>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm overflow-hidden">
                <div className="h-2 bg-amber-500" />
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Integrity Gap</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-bold text-slate-900">
                      {Object.values(auditStats as Record<string, any>).reduce((acc, s) => acc + s.missingRef, 0)}
                    </span>
                    <span className="text-sm text-amber-600 font-medium">Orphaned Records</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Credentials missing SQL reference</p>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm overflow-hidden">
                <div className="h-2 bg-blue-500" />
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Scan Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse" />
                    <span className="text-lg font-bold text-slate-900">Real-time Monitoring</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Last full system scan: Just now</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="flex items-center text-xl text-slate-800">
                    <ShieldAlert className="w-5 h-5 mr-2 text-red-600" /> Fraud Detection Engine
                  </CardTitle>
                  <CardDescription>Automated scanning for credential forgery and institutional malpractice.</CardDescription>
                </div>
                <Button 
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={handleRunScan}
                  disabled={isScanning}
                >
                  {isScanning ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Scanning...
                    </>
                  ) : (
                    <>
                      <Activity className="w-4 h-4 mr-2" /> Run Deep Scan
                    </>
                  )}
                </Button>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  {/* Fraud Alerts List */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center">
                      <AlertTriangle className="w-4 h-4 mr-2 text-red-600" /> Active Alerts
                    </h3>
                    
                    {Object.entries(auditStats as Record<string, any>).filter(([_, s]) => s.unverified > 0 || s.missingRef > 0 || s.recentCount > 15).length === 0 ? (
                      <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <CheckCircle2 className="w-12 h-12 text-blue-500 mx-auto mb-3 opacity-20" />
                        <p className="text-slate-500">No high-risk patterns detected in the current block.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4">
                        {Object.entries(auditStats as Record<string, any>)
                          .filter(([_, s]) => s.unverified > 0 || s.missingRef > 0 || s.recentCount > 15)
                          .map(([address, stats]) => {
                            const issuer = registeredIssuers[address];
                            return (
                              <div key={address} className="p-4 border border-red-100 bg-red-50/30 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-start space-x-4">
                                  <div className="p-2 rounded-lg bg-red-100 text-red-600">
                                    <ShieldAlert className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-slate-900">{issuer?.name || 'Unknown Institution'}</h4>
                                    <p className="text-xs text-slate-500 font-mono">{address}</p>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                      {(stats as any).unverified > 0 && (
                                        <Badge variant="destructive" className="text-[10px] bg-red-600">
                                          {(stats as any).unverified} Unverified Issuances
                                        </Badge>
                                      )}
                                      {(stats as any).missingRef > 0 && (
                                        <Badge variant="outline" className="text-[10px] border-red-200 text-red-700 bg-white">
                                          {(stats as any).missingRef} SQL Sync Failures
                                        </Badge>
                                      )}
                                      {(stats as any).recentCount > 15 && (
                                        <Badge variant="outline" className="text-[10px] border-amber-200 text-amber-700 bg-white">
                                          Abnormal Issuance Velocity
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Button size="sm" variant="outline" className="border-slate-200" onClick={() => {
                                    setSelectedIssuerAddress(address);
                                    setActiveTab('explorer');
                                  }}>
                                    Investigate
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="destructive" 
                                    onClick={() => handleSuspend(address)}
                                    disabled={suspendingIssuers.has(address)}
                                  >
                                    {suspendingIssuers.has(address) ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Suspend Access'}
                                  </Button>
                                </div>
                              </div>
                            );
                          })
                        }
                      </div>
                    )}
                  </div>

                  {/* Fraud Detection Rules */}
                  <div className="pt-6 border-t border-slate-100">
                    <h3 className="text-sm font-bold text-slate-900 mb-4">Detection Heuristics</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center space-x-2 mb-2">
                          <Cpu className="w-4 h-4 text-blue-600" />
                          <span className="text-xs font-bold text-slate-700 uppercase">Velocity Analysis</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Flags institutions issuing more than 15 credentials within a 24-hour window. Prevents automated credential farming.
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center space-x-2 mb-2">
                          <History className="w-4 h-4 text-blue-600" />
                          <span className="text-xs font-bold text-slate-700 uppercase">SQL-Blockchain Sync</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Cross-references blockchain records with the central SQL database. Flags "orphaned" credentials missing internal institutional references.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Management Tip */}
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start">
                    <Info className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-blue-900">Management Tip</h4>
                      <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                        To update an institution's validation score or add audit notes after an investigation, use the 
                        <button 
                          onClick={() => setActiveTab('progress')}
                          className="mx-1 font-bold underline hover:text-blue-900 transition-colors"
                        >
                          Validation Progress
                        </button> 
                        tab.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'audit':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-slate-200 shadow-sm bg-blue-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <Activity className="w-5 h-5 text-blue-200" />
                    <Badge className="bg-blue-500 text-white border-blue-400">Live</Badge>
                  </div>
                  <p className="text-3xl font-bold">99.9%</p>
                  <p className="text-xs text-blue-100 mt-1 uppercase font-bold tracking-wider">Platform Integrity</p>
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
                  <Activity className="w-5 h-5 mr-2 text-blue-600" /> Institution Risk Assessment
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
                            <div className={`p-2 rounded-lg ${riskScore > 50 ? 'bg-red-50 text-red-600' : riskScore > 20 ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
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
                              <span className={`text-sm font-bold block ${riskScore > 50 ? 'text-red-600' : riskScore > 20 ? 'text-amber-600' : 'text-blue-600'}`}>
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
                                  className="bg-blue-600 h-full transition-all duration-500" 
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
                                {riskScore === 0 && <Badge variant="outline" className="text-[9px] text-blue-600 border-blue-200 bg-blue-50">Clean Record</Badge>}
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t border-slate-100">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="w-full text-blue-600 hover:bg-blue-50"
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
                  <FileText className="w-5 h-5 mr-2 text-blue-600" /> Global Audit Logs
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
                      {(auditLogs || []).map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className={`w-2 h-2 rounded-full mr-2 ${
                                log.type === 'success' ? 'bg-blue-500' :
                                log.type === 'danger' ? 'bg-red-500' :
                                log.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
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
                <SlidersHorizontal className="w-5 h-5 mr-2 text-blue-600" /> Validation Progress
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
                            {issuer.progress >= 80 && <Badge className="bg-blue-100 text-blue-800 border-blue-200">Excellent</Badge>}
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
                            <Button 
                              onClick={() => handleSaveProgress(issuer.address)} 
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                              disabled={isUpdatingProgress}
                            >
                              {isUpdatingProgress ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                              Save Changes
                            </Button>
                            <Button variant="ghost" onClick={() => setEditingProgress(null)} disabled={isUpdatingProgress}>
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
      case 'broadcast':
        return (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
              <CardTitle className="flex items-center text-xl text-slate-800">
                <Mail className="w-5 h-5 mr-2 text-blue-600" /> Platform Broadcast
              </CardTitle>
              <CardDescription>Send notifications and updates to all registered universities or specific institutions.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="max-w-2xl space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Target Audience</label>
                    <select 
                      className="w-full p-2 border border-slate-200 rounded-lg bg-white text-sm"
                      value={broadcastTarget}
                      onChange={(e) => setBroadcastTarget(e.target.value)}
                    >
                      <option value="all">All Universities</option>
                      {approvedIssuers.map(issuer => (
                        <option key={issuer.address} value={issuer.address}>{issuer.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Broadcast Type</label>
                      <select 
                        className="w-full p-2 border border-slate-200 rounded-lg bg-white text-sm"
                        value={broadcastType}
                        onChange={(e) => setBroadcastType(e.target.value as any)}
                      >
                        <option value="info">Information</option>
                        <option value="warning">Warning</option>
                        <option value="urgent">Urgent Alert</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                      <Input 
                        placeholder="e.g., Scheduled Maintenance"
                        value={broadcastTitle}
                        onChange={(e) => setBroadcastTitle(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Message Body</label>
                    <textarea 
                      className="w-full p-3 border border-slate-200 rounded-lg bg-white text-sm min-h-[150px]"
                      placeholder="Enter the message content here..."
                      value={broadcastMessage}
                      onChange={(e) => setBroadcastMessage(e.target.value)}
                    />
                  </div>

                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={handleSendBroadcast}
                    disabled={isBroadcasting || !broadcastTitle || !broadcastMessage}
                  >
                    {isBroadcasting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Mail className="w-4 h-4 mr-2" />}
                    {isBroadcasting ? 'Sending Broadcast...' : 'Send Broadcast'}
                  </Button>
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 mb-4">Recent Broadcasts</h3>
                  <div className="space-y-3">
                    {auditLogs.filter(log => log.action === 'Broadcast Sent').slice(0, 5).map(log => (
                      <div key={log.id} className="p-3 bg-slate-50 border border-slate-100 rounded-lg flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{log.details}</p>
                          <p className="text-[10px] text-slate-500 mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                        </div>
                        <Badge variant="outline" className="text-[9px]">SENT</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      case 'migration':
        return (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
              <CardTitle className="flex items-center text-xl text-slate-800">
                <History className="w-5 h-5 mr-2 text-blue-600" /> Data Migration
              </CardTitle>
              <CardDescription>Transfer issued credentials and student verifications between institutions.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="max-w-2xl space-y-8">
                <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-amber-900">Critical Operation</p>
                    <p className="text-xs text-amber-700">
                      This will re-assign all credentials and student records from the source university to the destination. 
                      The source university will be suspended after migration. This action is recorded in the audit log.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Source University (Old)</label>
                    <select 
                      className="w-full p-2.5 border border-slate-200 rounded-lg bg-white text-sm"
                      value={sourceIssuer}
                      onChange={(e) => setSourceIssuer(e.target.value)}
                    >
                      <option value="">Select source...</option>
                      {processedIssuers.map(issuer => (
                        <option key={issuer.address} value={issuer.address}>{issuer.name} ({shortenAddress(issuer.address)})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Destination University (New)</label>
                    <select 
                      className="w-full p-2.5 border border-slate-200 rounded-lg bg-white text-sm"
                      value={destIssuer}
                      onChange={(e) => setDestIssuer(e.target.value)}
                    >
                      <option value="">Select destination...</option>
                      {processedIssuers.map(issuer => (
                        <option key={issuer.address} value={issuer.address}>{issuer.name} ({shortenAddress(issuer.address)})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-4">
                  <Button 
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white h-11"
                    onClick={handleMigrateData}
                    disabled={isMigrating || !sourceIssuer || !destIssuer || sourceIssuer === destIssuer}
                  >
                    {isMigrating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Migrating Data...
                      </>
                    ) : (
                      <>
                        <History className="w-4 h-4 mr-2" />
                        Execute Data Migration
                      </>
                    )}
                  </Button>
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 mb-4">Recent Migrations</h3>
                  <div className="space-y-3">
                    {auditLogs.filter(log => log.action === 'University Data Migration').slice(0, 5).map(log => (
                      <div key={log.id} className="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                        <p className="text-sm font-medium text-slate-900">{log.details}</p>
                        <p className="text-[10px] text-slate-500 mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                      </div>
                    ))}
                    {auditLogs.filter(log => log.action === 'University Data Migration').length === 0 && (
                      <p className="text-xs text-slate-400 italic">No migration history found.</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      case 'settings':
        return (
          <div className="space-y-6">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                <CardTitle className="flex items-center text-xl text-slate-800">
                  <Settings className="w-5 h-5 mr-2 text-blue-600" /> System Settings
                </CardTitle>
                <CardDescription>Configure global platform parameters and administrative controls.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-8">
                {/* Admin Account Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 flex items-center">
                      <UserCheck className="w-4 h-4 mr-2 text-blue-500" /> Administrative Access
                    </h3>
                    <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/50">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Current Administrator</p>
                      <div className="flex items-center justify-between">
                        <code className="text-xs font-mono text-slate-700 truncate mr-2">{platformSettings.adminAddress}</code>
                        <Badge className="bg-blue-100 text-blue-700 border-blue-200">Authorized</Badge>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Input 
                        placeholder="New Admin Address (0x...)" 
                        value={newAdminAddress}
                        onChange={(e) => setNewAdminAddress(e.target.value)}
                        className="h-9 text-xs"
                      />
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={handleTransferOwnership}
                        disabled={isTransferring}
                      >
                        {isTransferring ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Transfer Ownership'}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 flex items-center">
                      <Cpu className="w-4 h-4 mr-2 text-blue-500" /> Platform Configuration
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 border border-slate-100 rounded-lg bg-white">
                        <div>
                          <p className="text-sm font-medium text-slate-800">Maintenance Mode</p>
                          <p className="text-[10px] text-slate-500">Disable all issuance and registrations</p>
                        </div>
                        <div 
                          className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${platformSettings.maintenanceMode ? 'bg-amber-500' : 'bg-slate-200'}`}
                          onClick={toggleMaintenanceMode}
                        >
                          <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${platformSettings.maintenanceMode ? 'right-1' : 'left-1'}`} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-3 border border-slate-100 rounded-lg bg-white">
                        <div>
                          <p className="text-sm font-medium text-slate-800">Public Registration</p>
                          <p className="text-[10px] text-slate-500">Allow new institutions to apply</p>
                        </div>
                        <div 
                          className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${platformSettings.publicRegistration ? 'bg-blue-600' : 'bg-slate-200'}`}
                          onClick={togglePublicRegistration}
                        >
                          <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${platformSettings.publicRegistration ? 'right-1' : 'left-1'}`} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Economic Parameters */}
                <div className="pt-6 border-t border-slate-100">
                  <h3 className="font-semibold text-slate-900 mb-4 flex items-center">
                    <SlidersHorizontal className="w-4 h-4 mr-2 text-blue-500" /> Economic Parameters
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Issuance Fee (ETH)</label>
                      <Input 
                        type="number" 
                        value={issuanceFee}
                        onChange={(e) => setIssuanceFee(e.target.value)}
                        step="0.0001" 
                        className="h-9" 
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Verification Fee (ETH)</label>
                      <Input 
                        type="number" 
                        value={verificationFee}
                        onChange={(e) => setVerificationFee(e.target.value)}
                        step="0.0001" 
                        className="h-9" 
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Platform Royalty (%)</label>
                      <Input 
                        type="number" 
                        value={royalty}
                        onChange={(e) => setRoyalty(e.target.value)}
                        step="0.1" 
                        className="h-9" 
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <Button 
                      size="sm" 
                      className="bg-blue-600 hover:bg-blue-700"
                      onClick={handleUpdateParams}
                      disabled={isUpdatingParams}
                    >
                      {isUpdatingParams ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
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
                      <p className="text-sm font-bold text-red-900">{platformSettings.isPaused ? 'Platform Paused' : 'Global Pause'}</p>
                      <p className="text-xs text-red-700">
                        {platformSettings.isPaused 
                          ? 'The platform is currently frozen. No transactions can be processed.' 
                          : 'Immediately freeze all contract interactions in case of exploit.'}
                      </p>
                    </div>
                    <Button 
                      variant={platformSettings.isPaused ? "secondary" : "destructive"} 
                      size="sm"
                      onClick={toggleGlobalPause}
                    >
                      {platformSettings.isPaused ? 'RESUME PLATFORM' : 'ACTIVATE CIRCUIT BREAKER'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'support':
        return (
          <div className="space-y-6">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center text-xl text-slate-800">
                      <MessageSquare className="w-5 h-5 mr-2 text-blue-600" /> Support Tickets
                    </CardTitle>
                    <CardDescription>Manage and respond to inquiries from universities.</CardDescription>
                  </div>
                  <div className="bg-blue-50 text-blue-700 text-xs px-3 py-2 rounded-lg flex items-start max-w-sm">
                    <ShieldAlert className="w-4 h-4 mr-2 shrink-0 mt-0.5" />
                    <p>Always verify the sender's wallet address status before performing sensitive actions like data migration.</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {supportMessages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <MessageSquare className="w-12 h-12 text-slate-300 mb-3" />
                    <p>No support tickets found.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {supportMessages
                      .sort((a, b) => b.timestamp - a.timestamp)
                      .map((msg) => (
                        <Card key={msg.id} className="border-slate-200 shadow-sm overflow-hidden">
                          <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center">
                                <Building2 className="w-5 h-5 text-slate-400" />
                              </div>
                              <div>
                                <div className="flex items-center space-x-2">
                                  <h3 className="font-bold text-slate-900">{msg.senderName}</h3>
                                  {(() => {
                                    const issuer = registeredIssuers[msg.sender.toLowerCase()];
                                    if (issuer?.status === 'approved') {
                                      return (
                                        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none px-1.5 py-0 text-[10px] flex items-center">
                                          <CheckCircle2 className="w-3 h-3 mr-1" /> Verified Issuer
                                        </Badge>
                                      );
                                    } else if (issuer?.status === 'pending') {
                                      return (
                                        <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none px-1.5 py-0 text-[10px] flex items-center">
                                          <Clock className="w-3 h-3 mr-1" /> Pending Issuer
                                        </Badge>
                                      );
                                    } else if (issuer?.status === 'suspended') {
                                      return (
                                        <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-none px-1.5 py-0 text-[10px] flex items-center">
                                          <ShieldAlert className="w-3 h-3 mr-1" /> Suspended Issuer
                                        </Badge>
                                      );
                                    } else {
                                      return (
                                        <Badge className="bg-slate-100 text-slate-600 hover:bg-slate-100 border-none px-1.5 py-0 text-[10px] flex items-center">
                                          <AlertTriangle className="w-3 h-3 mr-1" /> Unknown Address
                                        </Badge>
                                      );
                                    }
                                  })()}
                                </div>
                                <p className="text-xs text-slate-500 font-mono flex items-center mt-0.5">
                                  {shortenAddress(msg.sender)}
                                  <button 
                                    onClick={() => {
                                      navigator.clipboard.writeText(msg.sender);
                                    }}
                                    className="ml-2 text-blue-600 hover:text-blue-800 flex items-center transition-colors"
                                    title="Copy full address"
                                  >
                                    <Copy className="w-3 h-3 mr-1" /> Copy
                                  </button>
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-3">
                              <span className="text-xs text-slate-400">{new Date(msg.timestamp).toLocaleString()}</span>
                              <Badge className={
                                msg.status === 'open' ? "bg-amber-100 text-amber-700" :
                                msg.status === 'replied' ? "bg-blue-100 text-blue-700" :
                                "bg-slate-100 text-slate-700"
                              }>
                                {msg.status.toUpperCase()}
                              </Badge>
                            </div>
                          </div>
                          <CardContent className="p-6 space-y-6">
                            <div>
                              <h4 className="text-sm font-bold text-slate-900 mb-2">Subject: {msg.subject}</h4>
                              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl text-sm text-slate-700 leading-relaxed">
                                {msg.message}
                              </div>
                            </div>

                            {msg.reply ? (
                              <div className="mt-4 pl-4 border-l-2 border-blue-200 space-y-2">
                                <div className="flex items-center space-x-2">
                                  <Badge className="bg-blue-600 text-white text-[9px] px-1.5 py-0">YOUR REPLY</Badge>
                                  <span className="text-[10px] text-slate-400">{msg.replyTimestamp ? new Date(msg.replyTimestamp).toLocaleString() : ''}</span>
                                </div>
                                <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-xl text-sm text-slate-800 italic">
                                  {msg.reply}
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                <div className="space-y-2">
                                  <label className="text-xs font-bold text-slate-500 uppercase">Your Reply</label>
                                  <textarea 
                                    className="flex min-h-[100px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 focus:bg-white transition-all"
                                    placeholder="Type your response here..." 
                                    value={replyText[msg.id] || ''}
                                    onChange={(e) => setReplyText(prev => ({ ...prev, [msg.id]: e.target.value }))}
                                  />
                                </div>
                                <div className="flex justify-end">
                                  <Button 
                                    size="sm" 
                                    className="bg-blue-600 hover:bg-blue-700 text-white"
                                    onClick={() => handleReplySupport(msg.id)}
                                    disabled={isReplying === msg.id || !replyText[msg.id]}
                                  >
                                    {isReplying === msg.id ? (
                                      <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Sending...
                                      </>
                                    ) : (
                                      <>
                                        <Send className="w-4 h-4 mr-2" />
                                        Send Reply
                                      </>
                                    )}
                                  </Button>
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-50 overflow-hidden">
      {/* Sidebar (Desktop) - Fixed, non-scrolling */}
      <div className="hidden md:flex flex-col w-72 shrink-0 border-r border-slate-200 bg-white overflow-y-auto">
        <div className="p-5 border-b border-slate-200 bg-white">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-50 rounded-md flex items-center justify-center border border-blue-100">
              <ShieldAlert className="w-5 h-5 text-blue-700" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Admin Console</h2>
              <p className="text-xs text-slate-500">Credential governance</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors duration-150 ${
                activeTab === item.id
                  ? 'bg-blue-50 text-blue-700 border border-blue-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <item.icon className={`w-4 h-4 shrink-0 ${activeTab === item.id ? 'text-blue-700' : 'text-slate-400'}`} />
              <span className="truncate">{item.label}</span>
              {item.id === 'approvals' && pendingIssuers.length > 0 && (
                <span className="ml-auto text-[10px] py-0.5 px-1.5 rounded-full shrink-0 bg-blue-100 text-blue-700">
                  {pendingIssuers.length}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content - Scrollable */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 flex-1">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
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
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700 mb-2">Blockchain credential administration</p>
              <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">Admin Console</h1>
              <p className="text-slate-500 mt-1 max-w-2xl">
                Manage institution approvals, credential records, verification activity, and platform controls.
              </p>
            </div>
          </div>
          <Badge variant="outline" className="px-3 py-1.5 text-sm bg-white text-blue-700 border-blue-200 shadow-sm hidden sm:flex items-center">
            <ShieldAlert className="w-4 h-4 mr-2" /> Administrator
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Institutions', value: approvedIssuers.length, helper: `${pendingIssuers.length} pending review`, icon: Building2 },
            { label: 'Issued Credentials', value: Object.keys(credentials).length, helper: 'Anchored records', icon: FileText },
            { label: 'Students', value: Object.keys(registeredStudents).length, helper: 'Registered profiles', icon: UserCheck },
            { label: 'Audit Events', value: auditLogs.length, helper: 'System activity', icon: Activity },
          ].map((stat) => (
            <Card key={stat.label} className="border-slate-200 bg-white">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{stat.label}</p>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">{stat.value}</p>
                    <p className="mt-1 text-sm text-slate-500">{stat.helper}</p>
                  </div>
                  <div className="w-10 h-10 rounded-md bg-blue-50 border border-blue-100 flex items-center justify-center">
                    <stat.icon className="w-5 h-5 text-blue-700" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

          {/* Mobile Sidebar Overlay */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-slate-900  z-40 md:hidden"
                  onClick={() => setIsMobileMenuOpen(false)}
                />
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                  className="fixed inset-y-0 left-0 w-3/4 max-w-sm bg-white shadow-sm z-50 md:hidden flex flex-col"
                >
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center space-x-2">
                      <ShieldAlert className="w-6 h-6 text-blue-600" />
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
                              ? 'bg-blue-50 text-blue-700'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-blue-600' : 'text-slate-400'}`} />
                          <span>{item.label}</span>
                          {item.id === 'approvals' && pendingIssuers.length > 0 && (
                            <span className="ml-auto bg-blue-100 text-blue-700 text-xs py-0.5 px-2 rounded-full">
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
            {platformSettings.isPaused && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-center justify-between animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <ShieldAlert className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-red-900">PLATFORM PAUSED</p>
                    <p className="text-xs text-red-700">All contract interactions are currently frozen by administrative order.</p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="border-red-200 text-red-600 hover:bg-red-100"
                  onClick={() => setActiveTab('settings')}
                >
                  Manage Controls
                </Button>
              </div>
            )}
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
