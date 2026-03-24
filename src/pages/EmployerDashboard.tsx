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
  Award
} from 'lucide-react';
import { useWeb3 } from '../context/Web3Context';
import { motion, AnimatePresence } from 'motion/react';
import { shortenAddress } from '../lib/utils';

const EmployerDashboard: React.FC = () => {
  const { 
    account, 
    registeredEmployers, 
    registerEmployer, 
    registeredStudents, 
    credentials, 
    ipfsStorage,
    verifyCredential 
  } = useWeb3();

  const [isRegistering, setIsRegistering] = useState(false);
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
    } catch (err) {
      console.error(err);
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
      </div>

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
