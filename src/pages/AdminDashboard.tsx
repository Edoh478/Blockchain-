import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { ShieldAlert, Check, X, Building2, Menu, XCircle, Search, Settings, Activity, FileText, AlertTriangle, CheckCircle2, SlidersHorizontal, PauseCircle, GraduationCap } from 'lucide-react';
import { shortenAddress } from '../lib/utils';

type TabType = 'approvals' | 'manage' | 'audit' | 'progress' | 'settings';

export function AdminDashboard() {
  const { account, registeredIssuers, credentials, approveIssuer, rejectIssuer, suspendIssuer, updateIssuer } = useWeb3();
  const [activeTab, setActiveTab] = useState<TabType>('approvals');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Progress View State
  const [editingProgress, setEditingProgress] = useState<string | null>(null);
  const [progressValue, setProgressValue] = useState<number>(0);
  const [progressNotes, setProgressNotes] = useState<string>('');

  const issuersList = Object.entries(registeredIssuers).map(([address, data]: [string, any]) => ({
    address,
    ...data
  }));

  const pendingIssuers = issuersList.filter(i => i.status === 'pending');
  const processedIssuers = issuersList.filter(i => i.status !== 'pending');
  const approvedIssuers = issuersList.filter(i => i.status === 'approved' || i.status === 'suspended');

  // Audit Stats
  const auditStats = useMemo(() => {
    const stats: Record<string, number> = {};
    Object.values(credentials).forEach((cred: any) => {
      stats[cred.issuerAddress] = (stats[cred.issuerAddress] || 0) + 1;
    });
    return stats;
  }, [credentials]);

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
    { id: 'audit', label: 'Auditing University', icon: Activity },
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
      case 'audit':
        return (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
              <CardTitle className="flex items-center text-xl text-slate-800">
                <Activity className="w-5 h-5 mr-2 text-indigo-600" /> Auditing University
              </CardTitle>
              <CardDescription>Review credential issuance activity across all approved institutions.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {approvedIssuers.length === 0 ? (
                <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  No approved institutions to audit.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {approvedIssuers.map((issuer) => {
                    const issuedCount = auditStats[issuer.address] || 0;
                    return (
                      <div key={issuer.address} className="p-5 border border-slate-200 rounded-xl bg-white shadow-sm flex flex-col">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-lg text-slate-900">{issuer.name}</h3>
                            <p className="text-xs font-mono text-slate-500 mt-1">{shortenAddress(issuer.address)}</p>
                          </div>
                          <div className="bg-indigo-50 p-2 rounded-lg border border-indigo-100">
                            <GraduationCap className="w-5 h-5 text-indigo-600" />
                          </div>
                        </div>
                        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-sm text-slate-500 font-medium">Total Credentials Issued</span>
                          <span className="text-2xl font-bold text-slate-900">{issuedCount}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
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
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
              <CardTitle className="flex items-center text-xl text-slate-800">
                <Settings className="w-5 h-5 mr-2 text-indigo-600" /> System Settings
              </CardTitle>
              <CardDescription>Configure global platform parameters.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="p-5 border border-slate-200 rounded-xl bg-white shadow-sm">
                <h3 className="font-semibold text-lg text-slate-900 mb-2">Admin Account</h3>
                <p className="text-sm text-slate-500 mb-4">Current administrator wallet address.</p>
                <div className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-lg font-mono text-sm text-slate-700">
                  {account}
                </div>
              </div>
              <div className="p-5 border border-slate-200 rounded-xl bg-white shadow-sm opacity-60">
                <h3 className="font-semibold text-lg text-slate-900 mb-2">Smart Contract Address</h3>
                <p className="text-sm text-slate-500 mb-4">The deployed registry contract (Read-only).</p>
                <div className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-lg font-mono text-sm text-slate-700">
                  0x8f3C...4b2A (Simulated)
                </div>
              </div>
            </CardContent>
          </Card>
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
