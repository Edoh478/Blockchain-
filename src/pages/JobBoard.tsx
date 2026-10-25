import React, { useState, useMemo } from 'react';
import { 
  Briefcase, 
  Search, 
  MapPin, 
  Building2, 
  Clock, 
  Filter, 
  CheckCircle2, 
  ArrowRight, 
  Star,
  ShieldCheck,
  BadgeCheck,
  ChevronRight,
  X,
  Loader2,
  Trophy,
  Calendar
} from 'lucide-react';
import { useWeb3, EmployerJob } from '../context/Web3Context';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';

const JobBoard: React.FC = () => {
  const { account, employerJobs, registeredEmployers, registeredStudents, getStudentCredentials, ipfsStorage } = useWeb3();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJob, setSelectedJob] = useState<EmployerJob | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [isApplying, setIsApplying] = useState(false);
  const [applicationSuccess, setApplicationSuccess] = useState(false);

  const studentProfile = useMemo(() => {
    if (!account) return null;
    return registeredStudents[account.toLowerCase()];
  }, [account, registeredStudents]);

  const [studentSkills, setStudentSkills] = useState<string[]>([]);

  React.useEffect(() => {
    const fetchSkills = async () => {
      if (!account) return;
      const creds = await getStudentCredentials(account);
      const skills = new Set<string>();
      creds.forEach(c => {
        const data = ipfsStorage[c.ipfsHash];
        if (data && data.metadata && (data.metadata as any).skills) {
          (data.metadata as any).skills.forEach((s: string) => skills.add(s));
        }
        // Also check achievement for keywords
        if (data && data.achievement) {
          if (data.achievement.toLowerCase().includes('react')) skills.add('React');
          if (data.achievement.toLowerCase().includes('blockchain')) skills.add('Blockchain');
          if (data.achievement.toLowerCase().includes('smart contract')) skills.add('Smart Contracts');
          if (data.achievement.toLowerCase().includes('solidity')) skills.add('Solidity');
        }
      });
      // Add profile skills
      if (studentProfile && (studentProfile as any).skills) {
        (studentProfile as any).skills.forEach((s: string) => skills.add(s));
      }
      setStudentSkills(Array.from(skills));
    };
    fetchSkills();
  }, [account, getStudentCredentials, ipfsStorage, studentProfile]);

  const filteredJobs = useMemo(() => {
    return employerJobs.filter(job => {
      const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           job.department.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'all' || job.type === filterType;
      return matchesSearch && matchesType && job.status === 'open';
    });
  }, [employerJobs, searchQuery, filterType]);

  const getMatchScore = (jobSkills: string[]) => {
    if (studentSkills.length === 0) return 0;
    const matches = jobSkills.filter(skill => 
      studentSkills.some(s => s.toLowerCase() === skill.toLowerCase())
    );
    return Math.round((matches.length / jobSkills.length) * 100);
  };

  const handleApply = async () => {
    setIsApplying(true);
    // Simulate application process
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsApplying(false);
    setApplicationSuccess(true);
    setTimeout(() => {
      setApplicationSuccess(false);
      setSelectedJob(null);
    }, 3000);
  };

  if (!account) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex flex-col items-center justify-center p-6 sm:p-10">
        <Briefcase className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Connect Wallet</h2>
        <p className="text-slate-500 text-center max-w-md">
          Please connect your student wallet to browse job opportunities and see how your verified credentials match with employer requirements.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col items-center text-center gap-4 mb-8">
        <div>
          <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-md flex items-center justify-center mb-5 border border-blue-100 mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700 mb-2">Verified employment marketplace</p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Verified Job Board
          </h1>
          <p className="text-slate-500 mt-3 max-w-2xl mx-auto">
            Browse opportunities from verified employers. Your credentials speak for themselves.
          </p>
        </div>
        
        <div className="flex items-center justify-center gap-3">
          <div className="bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-lg border border-blue-100 dark:border-blue-800 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-bold text-blue-700 dark:text-blue-400">
              {studentSkills.length} Verified Skills Detected
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 w-full">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Filter className="w-5 h-5 text-blue-600" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input 
                    placeholder="Title, company, skill..." 
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Job Type</label>
                <div className="space-y-2">
                  {['all', 'Full-time', 'Part-time', 'Contract', 'Internship'].map(type => (
                    <button
                      key={type}
                      onClick={() => setFilterType(type)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        filterType === type 
                          ? 'bg-blue-50 text-blue-700 font-bold dark:bg-blue-900/30 dark:text-blue-400' 
                          : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
                      }`}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  <h4 className="text-sm font-bold mb-2 flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    Smart Match
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    We automatically compare your verified credentials with job requirements to show you the best matches.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Job Listings */}
        <div className="lg:col-span-3 space-y-4">
          {filteredJobs.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-700 p-12 text-center">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">No jobs found</h3>
              <p className="text-slate-500 max-w-xs mx-auto mt-2">
                Try adjusting your search or filters to find more opportunities.
              </p>
            </div>
          ) : (
            filteredJobs.map(job => {
              const employer = registeredEmployers[job.employerAddress];
              const matchScore = getMatchScore(job.requiredSkills);
              
              return (
                <motion.div
                  layout
                  key={job.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-slate-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-500/50 transition-all overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex gap-4">
                        <div className="w-14 h-14 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-8 h-8 text-slate-400" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                              {job.title}
                            </h3>
                            {matchScore >= 70 && (
                              <Badge className="bg-green-100 text-green-700 border-green-200 flex items-center gap-1">
                                <Star className="w-3 h-3 fill-current" />
                                Top Match
                              </Badge>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                            <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                              {employer?.company || 'Verified Employer'}
                              {employer?.verified && <BadgeCheck className="w-4 h-4 text-blue-500" />}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {job.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {job.type}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Skill Match</p>
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-1000 ${
                                  matchScore >= 70 ? 'bg-green-500' : matchScore >= 40 ? 'bg-yellow-500' : 'bg-slate-400'
                                }`}
                                style={{ width: `${matchScore}%` }}
                              />
                            </div>
                            <span className={`text-sm font-bold ${
                              matchScore >= 70 ? 'text-green-600' : matchScore >= 40 ? 'text-yellow-600' : 'text-slate-500'
                            }`}>
                              {matchScore}%
                            </span>
                          </div>
                        </div>
                        <Button 
                          onClick={() => setSelectedJob(job)}
                          variant="outline" 
                          className="rounded-xl border-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all"
                        >
                          View Details
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {job.requiredSkills.map(skill => {
                        const isMatch = studentSkills.some(s => s.toLowerCase() === skill.toLowerCase());
                        return (
                          <span 
                            key={skill} 
                            className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                              isMatch 
                                ? 'bg-green-50 text-green-700 border border-green-100 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800' 
                                : 'bg-slate-50 text-slate-600 border border-slate-100 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-700'
                            }`}
                          >
                            {isMatch && <CheckCircle2 className="w-3 h-3" />}
                            {skill}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* Job Details Modal */}
      <AnimatePresence>
        {selectedJob && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 ">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-sm max-w-3xl w-full overflow-hidden relative"
            >
              <button 
                onClick={() => setSelectedJob(null)}
                className="absolute top-6 right-6 p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors z-10"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>

              <div className="h-32 bg-linear-to-r from-blue-600 to-indigo-700 p-8 flex items-end">
                <div className="flex items-center gap-4 translate-y-12">
                  <div className="w-20 h-20 rounded-lg bg-white dark:bg-gray-900 shadow-sm border-4 border-white dark:border-gray-800 flex items-center justify-center">
                    <Building2 className="w-10 h-10 text-slate-400" />
                  </div>
                  <div className="mb-2">
                    <h2 className="text-2xl font-bold text-white drop-shadow-sm">{selectedJob.title}</h2>
                    <p className="text-blue-100 font-medium">{registeredEmployers[selectedJob.employerAddress]?.company || 'Verified Employer'}</p>
                  </div>
                </div>
              </div>

              <div className="p-8 pt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3">About the Role</h3>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {selectedJob.description}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3">Required Verified Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.requiredSkills.map(skill => {
                        const isMatch = studentSkills.some(s => s.toLowerCase() === skill.toLowerCase());
                        return (
                          <div 
                            key={skill} 
                            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 ${
                              isMatch 
                                ? 'bg-green-50 text-green-700 border border-green-100 dark:bg-green-900/20 dark:text-green-400' 
                                : 'bg-slate-50 text-slate-500 border border-slate-100 dark:bg-slate-900 dark:text-slate-500'
                            }`}
                          >
                            {isMatch ? <ShieldCheck className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                            {skill}
                            {isMatch && <span className="text-[10px] bg-green-200 dark:bg-green-800 px-1.5 py-0.5 rounded uppercase">Verified</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-lg border border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-bold mb-4">Job Overview</h3>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-sm">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600 dark:text-slate-400">{selectedJob.location}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Briefcase className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600 dark:text-slate-400">{selectedJob.type}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600 dark:text-slate-400">{selectedJob.department}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600 dark:text-slate-400">Posted {new Date(selectedJob.postedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {applicationSuccess ? (
                    <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg border border-green-100 dark:border-green-800 text-center">
                      <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-2" />
                      <h4 className="font-bold text-green-800 dark:text-green-400">Application Sent!</h4>
                      <p className="text-xs text-green-600 dark:text-green-500 mt-1">Your verified profile has been shared with the employer.</p>
                    </div>
                  ) : (
                    <Button 
                      onClick={handleApply}
                      disabled={isApplying}
                      className="w-full py-6 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-sm shadow-blue-500/20 flex items-center justify-center gap-2"
                    >
                      {isApplying ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Applying...
                        </>
                      ) : (
                        <>
                          Apply with Verified Profile
                          <ArrowRight className="w-5 h-5" />
                        </>
                      )}
                    </Button>
                  )}
                  <p className="text-[10px] text-center text-slate-400 px-4">
                    By applying, your verified academic credentials and skills will be securely shared with the employer.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default JobBoard;
