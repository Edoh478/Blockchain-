import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  Search, 
  CheckCircle, 
  XCircle, 
  ExternalLink, 
  User, 
  Briefcase, 
  Globe, 
  Mail, 
  ShieldCheck,
  Star,
  Clock,
  Filter,
  ArrowRight,
  BadgeCheck,
  Award,
  Plus,
  LayoutDashboard,
  History,
  BarChart3,
  MapPin,
  Tag
} from 'lucide-react';
import { useWeb3 } from '../context/Web3Context';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { shortenAddress } from '../lib/utils';

const EmployerDashboard: React.FC = () => {
  const { 
    account, 
    registeredEmployers, 
    registerEmployer, 
    registeredStudents, 
    credentials, 
    ipfsStorage,
    verifyCredential,
    verificationHistory,
    employerJobs,
    postJob,
    closeJob
  } = useWeb3();

  const [activeTab, setActiveTab] = useState<'search' | 'jobs' | 'history' | 'analytics'>('search');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isPostingJob, setIsPostingJob] = useState(false);
  const [showJobForm, setShowJobForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [verificationResult, setVerificationResult] = useState<{isValid: boolean; data?: any; error?: string} | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const employer = useMemo(() => {
    if (!account) return null;
    return registeredEmployers[account.toLowerCase()];
  }, [account, registeredEmployers]);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return Object.entries(registeredStudents).filter(([addr, profile]) => {
      const p = profile as any;
      return p.name.toLowerCase().includes(query) || 
        addr.toLowerCase().includes(query) ||
        p.skills?.some((s: string) => s.toLowerCase().includes(query));
    });
  }, [searchQuery, registeredStudents]);

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      company: formData.get('company') as string,
      industry: formData.get('industry') as string,
      website: formData.get('website') as string,
    };
    setIsRegistering(true);
    try {
      await registerEmployer(data);
      toast.success("Successfully registered!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to register employer");
    } finally {
      setIsRegistering(false);
    }
  };

  const handleVerify = async (hash: string) => {
    setIsVerifying(true);
    setVerificationResult(null);
    try {
      const result = await verifyCredential(hash);
      setVerificationResult(result);
    } catch (err) {
      setVerificationResult({ isValid: false, error: "Verification failed" });
    } finally {
      setIsVerifying(false);
    }
  };

  const toggleWatchlist = (addr: string) => {
    setWatchlist(prev => 
      prev.includes(addr) ? prev.filter(a => a !== addr) : [...prev, addr]
    );
  };

  const handlePostJob = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get('title') as string,
      department: formData.get('department') as string,
      location: formData.get('location') as string,
      type: formData.get('type') as any,
      description: formData.get('description') as string,
      requiredSkills: (formData.get('skills') as string).split(',').map(s => s.trim()).filter(s => s),
    };

    setIsPostingJob(true);
    try {
      await postJob(data);
      setShowJobForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsPostingJob(false);
    }
  };

  if (!account) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
        <div className="text-center max-w-md">
          <Building2 className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-2xl font-bold mb-2">Employer Portal</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Please connect your wallet to access the employer dashboard and verify candidate credentials.
          </p>
        </div>
      </div>
    );
  }

  if (!employer) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <Building2 className="w-12 h-12 mx-auto text-blue-600 mb-4" />
            <h1 className="text-3xl font-bold">Employer Registration</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Join our network to verify academic credentials and discover top talent.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-1">Contact Name</label>
                <input 
                  name="name" 
                  required 
                  className="w-full px-4 py-2 rounded-lg border dark:border-gray-700 dark:bg-gray-900" 
                  placeholder="John Smith"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Company Name</label>
                <input 
                  name="company" 
                  required 
                  className="w-full px-4 py-2 rounded-lg border dark:border-gray-700 dark:bg-gray-900" 
                  placeholder="Tech Solutions Inc."
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Industry</label>
                <select 
                  name="industry" 
                  required 
                  className="w-full px-4 py-2 rounded-lg border dark:border-gray-700 dark:bg-gray-900"
                >
                  <option value="Technology">Technology</option>
                  <option value="Finance">Finance</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Website</label>
                <input 
                  name="website" 
                  type="url" 
                  required 
                  className="w-full px-4 py-2 rounded-lg border dark:border-gray-700 dark:bg-gray-900" 
                  placeholder="https://company.com"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isRegistering}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {isRegistering ? 'Registering...' : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Complete Registration
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!employer.verified) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-12 text-center">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-8">
            <Clock className="w-10 h-10 text-yellow-600 animate-pulse" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Verification Pending</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
            Thank you for registering, {employer.name}! Your application for {employer.company} is currently being reviewed by our administrators.
          </p>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-6 text-left mb-8">
            <h3 className="font-bold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              What happens next?
            </h3>
            <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-2 list-disc list-inside">
              <li>Our team will verify your company details and website.</li>
              <li>Once approved, you'll receive full access to the talent portal.</li>
              <li>You'll be able to verify student credentials and view verified skills.</li>
            </ul>
          </div>
          <p className="text-sm text-gray-500">
            This process typically takes 24-48 hours. Please check back soon.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Building2 className="text-blue-600" />
              Employer Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Welcome back, {employer.name} from {employer.company}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${employer.verified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
              <ShieldCheck className="w-3 h-3" />
              {employer.verified ? 'Verified Employer' : 'Verification Pending'}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 mb-8 bg-white dark:bg-gray-800 p-1 rounded-2xl shadow-sm w-fit border dark:border-gray-700">
          {[
            { id: 'search', label: 'Talent Search', icon: Search },
            { id: 'jobs', label: 'Job Board', icon: Briefcase },
            { id: 'history', label: 'Verification History', icon: History },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
                  : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'search' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Search & Filters */}
            <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Search className="w-5 h-5 text-blue-600" />
                Find Talent
              </h2>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                  type="text"
                  placeholder="Search by name, address, or skill..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border dark:border-gray-700 dark:bg-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Quick Filters</p>
                <div className="flex flex-wrap gap-2">
                  {['Blockchain', 'React', 'AI', 'Finance'].map(skill => (
                    <button 
                      key={skill}
                      onClick={() => setSearchQuery(skill)}
                      className="px-3 py-1 text-xs rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors"
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                Watchlist ({watchlist.length})
              </h2>
              {watchlist.length === 0 ? (
                <p className="text-sm text-gray-500 italic">No candidates saved yet.</p>
              ) : (
                <div className="space-y-3">
                  {watchlist.map(addr => {
                    const student = registeredStudents[addr];
                    return (
                      <div key={addr} className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors cursor-pointer" onClick={() => setSelectedStudent(addr)}>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold">{student?.name || 'Unknown'}</p>
                            <p className="text-xs text-gray-500">{shortenAddress(addr)}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400" />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Results & Profile */}
          <div className="lg:col-span-2 space-y-6">
            {selectedStudent ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden"
              >
                {/* Student Profile Detail */}
                <div className="p-8 border-b dark:border-gray-700">
                  <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                      {registeredStudents[selectedStudent]?.avatarUrl ? (
                        <img src={registeredStudents[selectedStudent].avatarUrl} alt="" className="w-full h-full object-cover rounded-2xl" />
                      ) : (
                        registeredStudents[selectedStudent]?.name.charAt(0)
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h2 className="text-3xl font-bold">{registeredStudents[selectedStudent]?.name}</h2>
                        <button 
                          onClick={() => toggleWatchlist(selectedStudent)}
                          className={`p-2 rounded-full transition-colors ${watchlist.includes(selectedStudent) ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-100 text-gray-400 hover:bg-yellow-50'}`}
                        >
                          <Star className={`w-6 h-6 ${watchlist.includes(selectedStudent) ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">{registeredStudents[selectedStudent]?.bio || 'No bio provided.'}</p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-1 text-gray-500">
                          <Mail className="w-4 h-4" />
                          {registeredStudents[selectedStudent]?.email}
                        </div>
                        <div className="flex items-center gap-1 text-gray-500">
                          <Globe className="w-4 h-4" />
                          {shortenAddress(selectedStudent)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Verified Skills */}
                  <div>
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <BadgeCheck className="w-5 h-5 text-green-500" />
                      Verified Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {registeredStudents[selectedStudent]?.skills?.map(skill => (
                        <span key={skill} className="px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-bold border border-green-100">
                          {skill}
                        </span>
                      )) || <p className="text-sm text-gray-500 italic">No verified skills yet.</p>}
                    </div>
                  </div>

                  {/* Credentials */}
                  <div>
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <Award className="w-5 h-5 text-purple-500" />
                      Credentials
                    </h3>
                    <div className="space-y-3">
                      {Object.values(credentials)
                        .filter(c => (c as any).studentAddress === selectedStudent.toLowerCase())
                        .map(credObj => {
                          const cred = credObj as any;
                          const data = ipfsStorage[cred.ipfsHash];
                          return (
                            <div key={cred.hash} className="p-3 rounded-xl border dark:border-gray-700 hover:border-blue-500 transition-colors">
                              <div className="flex items-center justify-between mb-2">
                                <p className="font-bold text-sm">{data?.type || 'Credential'}</p>
                                {cred.isSBT && (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-700">SBT</span>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 mb-3">{data?.achievement || 'Certificate'}</p>
                              <button 
                                onClick={() => handleVerify(cred.hash)}
                                disabled={isVerifying}
                                className="w-full py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                              >
                                {isVerifying ? 'Verifying...' : 'Verify on Chain'}
                              </button>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-900 flex justify-end">
                  <button 
                    onClick={() => setSelectedStudent(null)}
                    className="text-sm font-bold text-gray-500 hover:text-gray-700"
                  >
                    Back to Search
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredStudents.length === 0 ? (
                  <div className="col-span-full py-20 text-center">
                    <User className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500">No students found matching your search.</p>
                  </div>
                ) : (
                  filteredStudents.map(([addr, profile]) => (
                    <motion.div 
                      key={addr}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer border border-transparent hover:border-blue-500"
                      onClick={() => setSelectedStudent(addr)}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                            {profile.avatarUrl ? (
                              <img src={profile.avatarUrl} alt="" className="w-full h-full object-cover rounded-xl" />
                            ) : (
                              profile.name.charAt(0)
                            )}
                          </div>
                          <div>
                            <h3 className="font-bold">{profile.name}</h3>
                            <p className="text-xs text-gray-500">{shortenAddress(addr)}</p>
                          </div>
                        </div>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchlist(addr);
                          }}
                          className={`p-2 rounded-full transition-colors ${watchlist.includes(addr) ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-500'}`}
                        >
                          <Star className={`w-5 h-5 ${watchlist.includes(addr) ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      
                      <div className="mb-4">
                        <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                          {profile.bio || 'No bio available.'}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {profile.skills?.slice(0, 3).map(skill => (
                          <span key={skill} className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-[10px] text-gray-600 dark:text-gray-300">
                            {skill}
                          </span>
                        ))}
                        {(profile.skills?.length || 0) > 3 && (
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-[10px] text-gray-600 dark:text-gray-300">
                            +{(profile.skills?.length || 0) - 3}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
        )}

        {/* Job Board View */}
        {activeTab === 'jobs' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Job Board</h2>
                <p className="text-gray-500">Manage your job postings and find matching candidates.</p>
              </div>
              <button 
                onClick={() => setShowJobForm(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
              >
                <Plus className="w-5 h-5" />
                Post New Job
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {employerJobs.filter(j => j.employerAddress === account.toLowerCase()).map(job => (
                <div key={job.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 border dark:border-gray-700">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl text-blue-600">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${job.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {job.status}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-1">{job.title}</h3>
                  <p className="text-sm text-gray-500 mb-4 flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    {job.department} • <MapPin className="w-3 h-3" /> {job.location}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 line-clamp-3">{job.description}</p>
                  
                  <div className="flex flex-wrap gap-1 mb-6">
                    {job.requiredSkills.map(skill => (
                      <span key={skill} className="px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-[10px] text-gray-600 dark:text-gray-300">
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t dark:border-gray-700">
                    <span className="text-xs text-gray-400">Posted {new Date(job.postedAt).toLocaleDateString()}</span>
                    {job.status === 'open' && (
                      <button 
                        onClick={() => closeJob(job.id)}
                        className="text-xs font-bold text-red-500 hover:text-red-700"
                      >
                        Close Posting
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Verification History View */}
        {activeTab === 'history' && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden border dark:border-gray-700">
            <div className="p-6 border-b dark:border-gray-700 flex items-center justify-between">
              <h2 className="text-xl font-bold">Verification History</h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Total Verifications:</span>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold">
                  {verificationHistory.filter(v => v.employerAddress === account.toLowerCase()).length}
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-gray-900/50 text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Candidate</th>
                    <th className="px-6 py-4">Credential</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Hash</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-gray-700">
                  {verificationHistory.filter(v => v.employerAddress === account.toLowerCase()).map(record => (
                    <tr key={record.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold">{registeredStudents[record.studentAddress]?.name || 'Unknown'}</p>
                            <p className="text-[10px] text-gray-400 font-mono">{shortenAddress(record.studentAddress)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold">{record.credentialType}</p>
                        <p className="text-xs text-gray-500">{record.achievement}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-1 text-green-600 text-xs font-bold">
                          <CheckCircle className="w-3 h-3" />
                          Verified
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500">
                        {new Date(record.timestamp).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-[10px] text-gray-400 font-mono truncate max-w-[100px]">{record.hash}</p>
                      </td>
                    </tr>
                  ))}
                  {verificationHistory.filter(v => v.employerAddress === account.toLowerCase()).length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-500 italic">
                        No verification history found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Analytics View */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Verifications', value: verificationHistory.filter(v => v.employerAddress === account.toLowerCase()).length, icon: ShieldCheck, color: 'text-green-600', bg: 'bg-green-100' },
                { label: 'Active Job Postings', value: employerJobs.filter(j => j.employerAddress === account.toLowerCase() && j.status === 'open').length, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-100' },
                { label: 'Candidates in Watchlist', value: watchlist.length, icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-100' },
                { label: 'Profile Views', value: '1,284', icon: User, color: 'text-purple-600', bg: 'bg-purple-100' },
              ].map((stat, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-bold">{stat.value}</h3>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border dark:border-gray-700">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <Tag className="w-5 h-5 text-blue-600" />
                  Top Skills in Your Industry
                </h3>
                <div className="space-y-4">
                  {[
                    { skill: 'Blockchain Architecture', count: 85, color: 'bg-blue-600' },
                    { skill: 'Smart Contract Auditing', count: 72, color: 'bg-indigo-600' },
                    { skill: 'React Development', count: 64, color: 'bg-purple-600' },
                    { skill: 'Solidity', count: 58, color: 'bg-pink-600' },
                    { skill: 'DeFi Protocols', count: 42, color: 'bg-orange-600' },
                  ].map((skill, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">{skill.skill}</span>
                        <span className="text-gray-500">{skill.count}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className={`h-full ${skill.color}`} style={{ width: `${skill.count}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border dark:border-gray-700">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-orange-500" />
                  Recent Activity
                </h3>
                <div className="space-y-6">
                  {verificationHistory.filter(v => v.employerAddress === account.toLowerCase()).slice(0, 5).map((record, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 z-10 relative">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        {i < 4 && <div className="absolute top-10 left-1/2 -translate-x-1/2 w-0.5 h-full bg-gray-100 dark:bg-gray-700"></div>}
                      </div>
                      <div>
                        <p className="text-sm font-bold">Verified {record.credentialType}</p>
                        <p className="text-xs text-gray-500">For {registeredStudents[record.studentAddress]?.name}</p>
                        <p className="text-[10px] text-gray-400 mt-1">{new Date(record.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  ))}
                  {verificationHistory.filter(v => v.employerAddress === account.toLowerCase()).length === 0 && (
                    <p className="text-sm text-gray-500 italic">No recent activity.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Job Posting Modal */}
      <AnimatePresence>
        {showJobForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden"
            >
              <div className="p-8 border-b dark:border-gray-700 flex items-center justify-between">
                <h3 className="text-2xl font-bold">Post a New Job</h3>
                <button onClick={() => setShowJobForm(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
                  <XCircle className="w-6 h-6 text-gray-400" />
                </button>
              </div>
              <form onSubmit={handlePostJob} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-1">Job Title</label>
                    <input name="title" required className="w-full px-4 py-2 rounded-lg border dark:border-gray-700 dark:bg-gray-900" placeholder="e.g. Senior Frontend Engineer" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Department</label>
                    <input name="department" required className="w-full px-4 py-2 rounded-lg border dark:border-gray-700 dark:bg-gray-900" placeholder="e.g. Engineering" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Location</label>
                    <input name="location" required className="w-full px-4 py-2 rounded-lg border dark:border-gray-700 dark:bg-gray-900" placeholder="e.g. Remote or City, Country" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Job Type</label>
                    <select name="type" required className="w-full px-4 py-2 rounded-lg border dark:border-gray-700 dark:bg-gray-900">
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Required Skills (comma separated)</label>
                  <input name="skills" required className="w-full px-4 py-2 rounded-lg border dark:border-gray-700 dark:bg-gray-900" placeholder="e.g. React, TypeScript, Blockchain" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea name="description" required rows={4} className="w-full px-4 py-2 rounded-lg border dark:border-gray-700 dark:bg-gray-900" placeholder="Describe the role and responsibilities..."></textarea>
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowJobForm(false)}
                    className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-gray-700 font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={isPostingJob}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                  >
                    {isPostingJob ? 'Posting...' : 'Post Job'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Verification Modal */}
      <AnimatePresence>
        {verificationResult && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-md w-full p-8 text-center"
            >
              {verificationResult.isValid ? (
                <>
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-12 h-12 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Verification Successful</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    This credential is authentic and verified on the blockchain.
                  </p>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 text-left mb-6">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-2">Credential Details</p>
                    <p className="text-sm font-bold">{verificationResult.data?.type}</p>
                    <p className="text-xs text-gray-500">{verificationResult.data?.achievement}</p>
                    <p className="text-[10px] text-gray-400 mt-2 font-mono break-all">
                      Hash: {verificationResult.data?.hash || 'Verified'}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <XCircle className="w-12 h-12 text-red-600" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Verification Failed</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    {verificationResult.error || 'The credential could not be verified.'}
                  </p>
                </>
              )}
              <button 
                onClick={() => setVerificationResult(null)}
                className="w-full py-3 rounded-xl bg-gray-900 dark:bg-white dark:text-gray-900 text-white font-bold hover:opacity-90 transition-opacity"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EmployerDashboard;
