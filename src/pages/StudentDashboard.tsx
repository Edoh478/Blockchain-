import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import { useWeb3, IssuedCredential, StudentProfile } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Wallet, Share2, CheckCircle2, XCircle, Copy, ExternalLink, ShieldAlert, GraduationCap, Award, Calendar, FileText, Building2, ShieldCheck, Eye, X, User, Mail, IdCard, Loader2, Search, Clock } from 'lucide-react';
import { shortenAddress } from '../lib/utils';
import { CertificateUI } from '../components/CertificateUI';

export function StudentDashboard() {
  const { account, getStudentCredentials, ipfsStorage, registeredIssuers, registeredStudents, registerStudent, platformSettings } = useWeb3();
  const [selectedCred, setSelectedCred] = useState<string | null>(null);
  const [previewCred, setPreviewCred] = useState<IssuedCredential | null>(null);
  const [copied, setCopied] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const { updateStudent } = useWeb3();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'timeline'>('grid');
  const [myCredentials, setMyCredentials] = useState<IssuedCredential[]>([]);
  const [isLoadingCreds, setIsLoadingCreds] = useState(false);
  const [studentData, setStudentData] = useState<StudentProfile>({
    name: '',
    email: '',
    studentId: '',
    slug: '',
    bio: '',
    avatarUrl: '',
    registeredUniversities: []
  });

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Wallet className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Student Wallet</h2>
        <p className="text-slate-500 mb-6">Connect your wallet to view your academic credentials.</p>
      </div>
    );
  }

  const profile = registeredStudents[account.toLowerCase()];

  React.useEffect(() => {
    const fetchMyCredentials = async () => {
      if (!account) return;
      setIsLoadingCreds(true);
      try {
        const creds = await getStudentCredentials(account);
        setMyCredentials(creds);
      } catch (err) {
        console.error("Failed to fetch credentials:", err);
      } finally {
        setIsLoadingCreds(false);
      }
    };
    fetchMyCredentials();
  }, [account, getStudentCredentials]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegistering(true);
    try {
      await registerStudent(studentData);
      toast.success("Successfully registered!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to register student");
    } finally {
      setIsRegistering(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;
    setIsRegistering(true);
    try {
      await updateStudent(account, studentData);
      toast.success("Profile updated!");
      setIsEditingProfile(false);
    } catch (err: any) {
      console.error(err);
      // Error toast is handled in Web3Context
    } finally {
      setIsRegistering(false);
    }
  };

  const openEditModal = () => {
    if (profile) {
      setStudentData({
        name: profile.name,
        email: profile.email,
        studentId: profile.studentId || '',
        slug: profile.slug || '',
        bio: profile.bio || '',
        avatarUrl: profile.avatarUrl || '',
        registeredUniversities: profile.registeredUniversities || []
      });
      setIsEditingProfile(true);
    }
  };

  if (!profile) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-12">
        {platformSettings.isPaused && (
          <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center space-x-3 animate-pulse">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-red-900">PLATFORM PAUSED</p>
              <p className="text-xs text-red-700">The platform is currently undergoing security maintenance. Registration is temporarily disabled.</p>
            </div>
          </div>
        )}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
          <Card className="shadow-xl border-slate-200">
            <CardHeader className="text-center pb-2">
              <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-100">
                <User className="w-8 h-8 text-indigo-600" />
              </div>
              <CardTitle className="text-3xl font-bold text-slate-900">Student Registration</CardTitle>
              <CardDescription className="text-lg">Set up your digital academic profile to receive credentials.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleRegister} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 flex items-center">
                      <User className="w-4 h-4 mr-2 text-slate-400" /> Full Name
                    </label>
                    <Input 
                      required
                      placeholder="John Doe" 
                      value={studentData.name}
                      onChange={e => setStudentData({...studentData, name: e.target.value})}
                      className="bg-slate-50 border-slate-200 focus:bg-white transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 flex items-center">
                      <Mail className="w-4 h-4 mr-2 text-slate-400" /> Email Address
                    </label>
                    <Input 
                      required
                      type="email"
                      placeholder="john@example.com" 
                      value={studentData.email}
                      onChange={e => setStudentData({...studentData, email: e.target.value})}
                      className="bg-slate-50 border-slate-200 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 flex items-center">
                      <IdCard className="w-4 h-4 mr-2 text-slate-400" /> Student ID (Optional)
                    </label>
                    <Input 
                      placeholder="STU-12345" 
                      value={studentData.studentId}
                      onChange={e => setStudentData({...studentData, studentId: e.target.value})}
                      className="bg-slate-50 border-slate-200 focus:bg-white transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 flex items-center">
                      <Share2 className="w-4 h-4 mr-2 text-slate-400" /> Custom Username (Slug)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-mono">@</span>
                      <Input 
                        placeholder="john-doe" 
                        value={studentData.slug}
                        onChange={e => setStudentData({...studentData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')})}
                        className="bg-slate-50 border-slate-200 focus:bg-white transition-all pl-7 font-mono text-sm"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400">This will be used for your private portfolio link: /portfolio/your-username</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center">
                    <FileText className="w-4 h-4 mr-2 text-slate-400" /> Profile Picture URL (Optional)
                  </label>
                  <Input 
                    placeholder="https://example.com/avatar.jpg" 
                    value={studentData.avatarUrl}
                    onChange={e => setStudentData({...studentData, avatarUrl: e.target.value})}
                    className="bg-slate-50 border-slate-200 focus:bg-white transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center">
                    <FileText className="w-4 h-4 mr-2 text-slate-400" /> Short Bio
                  </label>
                  <Textarea 
                    placeholder="Tell institutions a bit about yourself..." 
                    value={studentData.bio}
                    onChange={e => setStudentData({...studentData, bio: e.target.value})}
                    className="bg-slate-50 border-slate-200 focus:bg-white transition-all min-h-[100px]"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 flex items-center">
                    <Building2 className="w-4 h-4 mr-2 text-slate-400" /> Select Your Universities
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[200px] overflow-y-auto p-1">
                    {Object.entries(registeredIssuers as Record<string, any>)
                      .filter(([_, issuer]) => issuer.status === 'approved')
                      .map(([address, issuer]) => (
                        <div 
                          key={address}
                          onClick={() => {
                            const current = studentData.registeredUniversities || [];
                            if (current.includes(address)) {
                              setStudentData({
                                ...studentData,
                                registeredUniversities: current.filter(a => a !== address)
                              });
                            } else {
                              setStudentData({
                                ...studentData,
                                registeredUniversities: [...current, address]
                              });
                            }
                          }}
                          className={`flex items-center p-3 rounded-xl border transition-all cursor-pointer ${
                            (studentData.registeredUniversities || []).includes(address)
                              ? 'bg-indigo-50 border-indigo-200 ring-1 ring-indigo-200'
                              : 'bg-white border-slate-200 hover:border-indigo-200'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded border mr-3 flex items-center justify-center transition-colors ${
                            (studentData.registeredUniversities || []).includes(address)
                              ? 'bg-indigo-600 border-indigo-600'
                              : 'bg-white border-slate-300'
                          }`}>
                            {(studentData.registeredUniversities || []).includes(address) && (
                              <CheckCircle2 className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{issuer.name}</p>
                            <p className="text-[10px] text-slate-500 truncate">{issuer.location}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                  <p className="text-[10px] text-slate-400">Select the institutions you are currently or were previously enrolled in.</p>
                </div>

                <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 flex items-start space-x-3">
                  <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-indigo-800 leading-relaxed">
                    By registering, your public address <strong>{shortenAddress(account)}</strong> will be associated with your profile. Institutions will use this information to issue verifiable credentials to you.
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-12 text-lg font-bold shadow-lg shadow-indigo-600/20"
                  disabled={isRegistering}
                >
                  {isRegistering ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Creating Profile...
                    </>
                  ) : (
                    'Complete Registration'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  const filteredCredentials = myCredentials.filter(cred => {
    const data = ipfsStorage[cred.ipfsHash];
    const issuer = registeredIssuers[cred.issuerAddress];
    const matchesSearch = 
      data?.degree?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      data?.major?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issuer?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = filterType === 'all' || data?.type === filterType;
    
    return matchesSearch && matchesType;
  }).sort((a, b) => b.timestamp - a.timestamp);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-10">
        
        {platformSettings.isPaused && (
          <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center space-x-3 animate-pulse">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-red-900">PLATFORM PAUSED</p>
              <p className="text-xs text-red-700">The platform is currently undergoing security maintenance. All transactions are temporarily disabled.</p>
            </div>
          </div>
        )}

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="flex items-center space-x-6">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.name} className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-xl" />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-indigo-600 flex items-center justify-center border-4 border-white shadow-xl">
                <User className="w-12 h-12 text-white" />
              </div>
            )}
            <div className="space-y-1">
              <div className="inline-flex items-center space-x-2 bg-white rounded-full px-3 py-1 border border-slate-200 shadow-sm mb-2">
                <Wallet className="w-4 h-4 text-emerald-600" />
                <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">{shortenAddress(account)}</span>
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">{profile.name}</h1>
              {profile.slug && (
                <p className="text-indigo-600 font-mono text-sm font-bold">@{profile.slug}</p>
              )}
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="success" className="bg-emerald-50 text-emerald-700 border-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Verified Identity
                </Badge>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Profile Authorized
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-slate-500 pt-2">
                <span className="flex items-center text-sm font-medium">
                  <Mail className="w-4 h-4 mr-1.5" /> {profile.email}
                </span>
                {profile.studentId && (
                  <>
                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                    <span className="flex items-center text-sm font-medium">
                      <IdCard className="w-4 h-4 mr-1.5" /> {profile.studentId}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex space-x-2">
              <Button variant="outline" className="rounded-xl border-slate-200 shadow-sm bg-white" onClick={() => handleCopy(`${window.location.origin}/portfolio/${profile.slug || account}`)}>
                {copied ? <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600" /> : <Copy className="w-4 h-4 mr-2 text-slate-600" />}
                {copied ? 'Copied Link' : 'Copy Link'}
              </Button>
              <Button variant="outline" className="rounded-xl border-slate-200 shadow-sm bg-white" onClick={() => window.open(`/portfolio/${profile.slug || account}`, '_blank')}>
                <ExternalLink className="w-4 h-4 mr-2 text-indigo-600" /> View Portfolio
              </Button>
            </div>
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex items-center space-x-4">
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                <Award className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-medium">Total Verified</p>
                <p className="text-2xl font-bold text-slate-900">{myCredentials.filter(c => !c.isRevoked).length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Public Portfolio Section */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-indigo-100 bg-indigo-50/30 shadow-sm overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center text-indigo-900">
                  <Share2 className="w-5 h-5 mr-2 text-indigo-600" /> Public Portfolio
                </CardTitle>
                <Badge variant="outline" className="bg-white text-indigo-700 border-indigo-100">
                  Live
                </Badge>
              </div>
              <CardDescription className="text-indigo-700/70">
                Your academic records are private by default. Only you can choose who to share them with by providing your unique verification link.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-3 rounded-xl border border-indigo-100 shadow-sm">
                <div className="flex-1 min-w-0 w-full">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Your Unique Link</p>
                  <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 flex items-center">
                    <code className="text-xs text-indigo-600 truncate flex-1 font-mono">
                      {`${window.location.origin}/portfolio/${profile.slug || account}`}
                    </code>
                  </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 sm:flex-none rounded-xl border-slate-200 shadow-sm bg-white hover:bg-indigo-50 hover:text-indigo-600" 
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/portfolio/${profile.slug || account}`);
                      alert('Portfolio link copied!');
                    }}
                  >
                    <Copy className="w-4 h-4 mr-2" /> Copy
                  </Button>
                  <Button 
                    size="sm" 
                    className="flex-1 sm:flex-none rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100" 
                    onClick={() => window.open(`/portfolio/${profile.slug || account}`, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" /> View
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-slate-200 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                <CardTitle className="text-lg flex items-center">
                  <User className="w-5 h-5 mr-2 text-indigo-600" /> About Me
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-slate-600 text-sm leading-relaxed italic">
                  "{profile.bio || 'No bio provided.'}"
                </p>
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Account Status</span>
                    <span className="font-bold text-emerald-600 flex items-center">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Active
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Member Since</span>
                    <span className="font-bold text-slate-900">March 2026</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Verification Level</span>
                    <span className="font-bold text-indigo-600">Level 2 (Academic)</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                <CardTitle className="text-lg flex items-center">
                  <Building2 className="w-5 h-5 mr-2 text-indigo-600" /> My Institutions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {profile.registeredUniversities?.map(uniAddr => {
                    const uni = registeredIssuers[uniAddr];
                    const isVerified = profile.verifiedByUniversities?.[uniAddr];
                    return (
                      <div key={uniAddr} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/30">
                        <div className="flex items-center space-x-3">
                          {uni?.logoUrl ? (
                            <img src={uni.logoUrl} alt={uni.name} className="w-8 h-8 rounded-lg object-cover border border-slate-200" />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200">
                              <Building2 className="w-4 h-4 text-slate-400" />
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-bold text-slate-900">{uni?.name || shortenAddress(uniAddr)}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{shortenAddress(uniAddr)}</p>
                          </div>
                        </div>
                        {isVerified ? (
                          <Badge variant="success" className="bg-emerald-50 text-emerald-700 border-emerald-100 h-6 px-2 text-[9px] font-bold uppercase tracking-wider">
                            <CheckCircle2 className="w-2.5 h-2.5 mr-1" /> Verified
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-100 h-6 px-2 text-[9px] font-bold uppercase tracking-wider">
                            <Clock className="w-2.5 h-2.5 mr-1" /> Pending
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                  {(!profile.registeredUniversities || profile.registeredUniversities.length === 0) && (
                    <p className="text-xs text-slate-400 italic text-center py-4">No institutions registered yet.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm bg-indigo-600 text-white border-none">
              <CardContent className="p-6 space-y-4">
                <div className="bg-white/20 w-12 h-12 rounded-xl flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Privacy Control</h3>
                  <p className="text-indigo-100 text-sm mt-1">
                    Your academic records are private by default. Only you can choose who to share them with by providing your unique verification link.
                  </p>
                </div>
                <Button 
                  className="w-full bg-white text-indigo-600 hover:bg-indigo-50 font-bold border-none"
                  onClick={openEditModal}
                >
                  Edit Profile Settings
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center">
                <GraduationCap className="w-6 h-6 mr-2 text-indigo-600" /> Academic Journey
              </h2>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input 
                    placeholder="Search credentials..." 
                    className="pl-9 h-9 w-48 rounded-lg border-slate-200 text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select 
                  className="h-9 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <option value="all">All Types</option>
                  <option value="Degree">Degree</option>
                  <option value="Master's Degree">Master's</option>
                  <option value="Diploma">Diploma</option>
                  <option value="Transcript">Transcript</option>
                  <option value="Certificate">Certificate</option>
                </select>
                <div className="flex bg-slate-100 p-1 rounded-lg">
                  <Button 
                    variant={viewMode === 'grid' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className="h-7 px-2 rounded-md"
                    onClick={() => setViewMode('grid')}
                  >
                    Grid
                  </Button>
                  <Button 
                    variant={viewMode === 'timeline' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className="h-7 px-2 rounded-md"
                    onClick={() => setViewMode('timeline')}
                  >
                    Timeline
                  </Button>
                </div>
              </div>
            </div>

        {filteredCredentials.length === 0 ? (
          <Card className="border-dashed border-2 border-slate-200 bg-white shadow-sm">
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-6 border border-slate-100">
                <ShieldAlert className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-900 mb-2">No Credentials Found</h3>
              <p className="text-slate-500 max-w-md text-lg">
                We couldn't find any credentials matching your current search or filters.
              </p>
            </CardContent>
          </Card>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredCredentials.map((cred) => {
              const data = ipfsStorage[cred.ipfsHash];
              const issuer = registeredIssuers[cred.issuerAddress];
              
              return (
                <motion.div 
                  key={cred.hash}
                  whileHover={{ y: -4 }}
                  className={`relative group rounded-sm overflow-hidden transition-all duration-300 bg-white border-4 border-double border-slate-200 shadow-xl hover:shadow-2xl ${cred.isRevoked ? 'opacity-75 grayscale' : ''}`}
                >
                  {/* Card Background & Glow */}
                  <div className="absolute inset-0 bg-[#fdfdfb] z-0"></div>
                  
                  {cred.isRevoked && (
                    <div className="absolute inset-0 bg-red-50/90 backdrop-blur-sm z-30 flex flex-col items-center justify-center border border-red-200">
                      <XCircle className="w-12 h-12 text-red-500 mb-3" />
                      <Badge variant="destructive" className="text-lg px-6 py-2 shadow-xl bg-red-600">REVOKED</Badge>
                      <p className="text-red-800 mt-4 text-sm font-medium">This credential is no longer valid.</p>
                    </div>
                  )}
                  
                  <div className="relative z-10 p-6 h-full flex flex-col border border-slate-100 m-1">
                    {/* Header */}
                    <div className="text-center mb-6">
                      <div className="flex justify-center mb-3">
                        {issuer?.logoUrl ? (
                          <img src={issuer.logoUrl} alt={issuer.name} className="w-10 h-10 object-contain rounded-lg border border-slate-100 p-1" />
                        ) : (
                          <Building2 className="w-8 h-8 text-indigo-600/40" />
                        )}
                      </div>
                      <p className="text-[10px] font-serif font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">
                        {issuer?.name || 'Unknown Institution'}
                      </p>
                      <div className="h-px w-12 bg-indigo-200 mx-auto"></div>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 text-center space-y-4">
                      <div className="space-y-1">
                        <p className="text-[10px] font-serif italic text-slate-500">
                          {data?.type === 'Certificate' ? 'Certificate of' : data?.type === 'Transcript' ? 'Academic Record for' : data?.type === "Master's Degree" ? "Master's Degree of" : 'Degree of'}
                        </p>
                        <h2 className="text-xl font-serif font-bold text-slate-900 leading-tight">
                          {data?.type === 'Certificate' ? (data?.achievement || 'Achievement') : (data?.degree || 'Unknown Degree')}
                        </h2>
                        <p className="text-xs font-medium text-slate-600">
                          {data?.type === 'Certificate' ? (data?.degree || 'Professional Development') : `in ${data?.major || 'N/A'}`}
                        </p>
                      </div>
                      
                      <div className="flex items-center justify-center space-x-4 pt-2">
                        <div className="text-center">
                          <p className="text-[8px] text-slate-400 uppercase font-bold tracking-wider">
                            {data?.type === 'Transcript' ? 'GPA' : 'Grade'}
                          </p>
                          <p className="text-sm font-serif text-slate-900">{data?.gpa || 'N/A'}</p>
                        </div>
                        <div className="w-px h-8 bg-slate-100"></div>
                        <div className="text-center">
                          <p className="text-[8px] text-slate-400 uppercase font-bold tracking-wider">Date</p>
                          <p className="text-sm font-serif text-slate-900">
                            {data?.graduationDate || data?.issueDate || new Date(cred.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Verification Seal */}
                    <div className="absolute bottom-20 right-6 opacity-20 group-hover:opacity-40 transition-opacity">
                      <ShieldCheck className="w-16 h-16 text-emerald-600" />
                    </div>
                    
                    {/* Footer Actions */}
                    <div className="mt-6 pt-4 border-t border-slate-100 flex gap-3 relative z-20">
                      <Button 
                        variant="ghost"
                        className="flex-1 text-indigo-600 hover:bg-indigo-50 text-xs font-bold uppercase tracking-widest"
                        onClick={() => setPreviewCred(cred)}
                        disabled={cred.isRevoked}
                      >
                        <Eye className="w-3 h-3 mr-2" />
                        Preview
                      </Button>
                      <Button 
                        variant="ghost"
                        className="flex-1 text-slate-500 hover:bg-slate-50 text-xs font-bold uppercase tracking-widest"
                        onClick={() => setSelectedCred(selectedCred === cred.hash ? null : cred.hash)}
                        disabled={cred.isRevoked}
                      >
                        <Share2 className="w-3 h-3 mr-2" />
                        {selectedCred === cred.hash ? 'Hide' : 'Share'}
                      </Button>
                    </div>

                    {/* Share Panel (Animated) */}
                    <AnimatePresence>
                      {selectedCred === cred.hash && !cred.isRevoked && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0, marginTop: 0 }}
                          animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
                          exit={{ height: 0, opacity: 0, marginTop: 0 }}
                          className="overflow-hidden relative z-20"
                        >
                          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col items-center shadow-inner">
                            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 mb-4 w-full">
                              <div className="flex items-center space-x-2 mb-1">
                                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                <span className="text-[10px] font-bold text-slate-700 uppercase">Secure Sharing</span>
                              </div>
                              <p className="text-[9px] text-slate-500 leading-tight">
                                This shares a public preview and verification hash. Your private keys remain secure.
                              </p>
                            </div>
                            <div className="bg-white p-2 rounded-lg mb-3 shadow-sm border border-slate-100">
                              <QRCodeSVG value={`${window.location.origin}/credential/${cred.hash}`} size={100} level="H" />
                            </div>
                            <div className="flex items-center w-full bg-slate-50 rounded-lg p-1 border border-slate-200">
                              <code className="text-[10px] text-slate-500 px-2 truncate flex-1 font-mono">
                                {cred.hash}
                              </code>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-7 w-7 text-slate-400 hover:text-indigo-600 shrink-0"
                                onClick={() => handleCopy(cred.hash)}
                              >
                                {copied ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
            {filteredCredentials.map((cred, index) => {
              const data = ipfsStorage[cred.ipfsHash];
              const issuer = registeredIssuers[cred.issuerAddress];
              
              return (
                <motion.div 
                  key={cred.hash}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
                >
                  {/* Dot */}
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-indigo-600 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  {/* Card */}
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-2">
                      <time className="font-mono text-xs font-bold text-indigo-600 uppercase tracking-widest">
                        {data?.graduationDate || data?.issueDate}
                      </time>
                      <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-wider">
                        {data?.type}
                      </Badge>
                    </div>
                    <div className="flex items-start space-x-4">
                      {issuer?.logoUrl && (
                        <img src={issuer.logoUrl} alt={issuer.name} className="w-10 h-10 object-contain rounded-lg border border-slate-100 p-1 mt-1" />
                      )}
                      <div>
                        <h3 className="font-bold text-slate-900 text-lg leading-tight">{data?.degree || data?.achievement}</h3>
                        <p className="text-sm text-slate-500 font-medium">{issuer?.name}</p>
                        <div className="mt-4 flex items-center space-x-4">
                          <Button 
                            variant="link" 
                            className="p-0 h-auto text-indigo-600 text-xs font-bold uppercase tracking-widest"
                            onClick={() => setPreviewCred(cred)}
                          >
                            View Details
                          </Button>
                          <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                          <span className="text-xs font-mono text-slate-400">{shortenAddress(cred.hash)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  </motion.div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditingProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsEditingProfile(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">Edit Profile</h3>
                <Button variant="ghost" size="icon" onClick={() => setIsEditingProfile(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <form onSubmit={handleUpdateProfile} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Full Name</label>
                    <Input 
                      required
                      value={studentData.name}
                      onChange={e => setStudentData({...studentData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Email Address</label>
                    <Input 
                      required
                      type="email"
                      value={studentData.email}
                      onChange={e => setStudentData({...studentData, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Custom Username (Slug)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-mono">@</span>
                      <Input 
                        placeholder="john-doe" 
                        value={studentData.slug}
                        onChange={e => setStudentData({...studentData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')})}
                        className="pl-7 font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Avatar URL</label>
                    <Input 
                      value={studentData.avatarUrl}
                      onChange={e => setStudentData({...studentData, avatarUrl: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Bio</label>
                  <Textarea 
                    value={studentData.bio}
                    onChange={e => setStudentData({...studentData, bio: e.target.value})}
                    className="min-h-[100px]"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => setIsEditingProfile(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700" disabled={isRegistering}>
                    {isRegistering ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewCred && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setPreviewCred(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
            >
              <div className="sticky top-0 right-0 p-4 flex justify-end z-30 pointer-events-none">
                <Button
                  variant="secondary"
                  size="icon"
                  className="rounded-full shadow-lg pointer-events-auto bg-white hover:bg-slate-100"
                  onClick={() => setPreviewCred(null)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <div className="p-4 sm:p-8 pt-0">
                <CertificateUI 
                  data={ipfsStorage[previewCred.ipfsHash]} 
                  details={{
                    issuerName: registeredIssuers[previewCred.issuerAddress]?.name || 'Unknown Institution',
                    issuerAddress: previewCred.issuerAddress,
                    studentAddress: previewCred.studentAddress,
                    timestamp: previewCred.timestamp,
                    ipfsHash: previewCred.ipfsHash,
                    theme: registeredIssuers[previewCred.issuerAddress]?.theme
                  }} 
                  hash={previewCred.hash} 
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
