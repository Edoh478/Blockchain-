import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { ethers } from 'ethers';
import { toast } from 'sonner';
import { generateHash, shortenAddress } from '../lib/utils';
import { BlockCredsABI } from '../contracts/BlockCredsABI';

declare global {
  interface Window {
    ethereum?: any;
  }
}

// --- Types ---
export interface CredentialData {
  studentName: string;
  email?: string; // Optional student email for notifications
  degree: string;
  major: string;
  gpa: string;
  graduationDate: string;
  issuerName: string;
  type?: 'Degree' | 'Diploma' | 'Transcript' | 'Certificate' | "Master's Degree" | 'Doctorate' | 'Skill Badge' | 'Micro-Credential';
  achievement?: string;
  issueDate?: string;
  totalCredits?: string;
  courses?: { name: string, credits: string, grade: string }[];
  internalRef?: string; // Internal university record ID for cross-referencing
  isSBT?: boolean; // Soulbound Token flag
}

export interface IssuedCredential {
  hash: string;
  studentAddress: string;
  issuerAddress: string;
  ipfsHash: string;
  isRevoked: boolean;
  timestamp: number;
  isSBT: boolean; // Soulbound Token flag
}

export interface StudentProfile {
  address?: string; // Wallet address
  name: string;
  email: string;
  studentId?: string;
  slug?: string; // Custom username/slug
  bio?: string;
  avatarUrl?: string;
  registeredUniversities?: string[]; // Addresses of universities the student is registered with
  verifiedByUniversities?: {[issuerAddress: string]: boolean}; // Verification status per university
  skills?: string[]; // List of verified skills
  microCredentials?: string[]; // Hashes of micro-credentials
}

export interface VerificationRecord {
  id: string;
  timestamp: number;
  hash: string;
  studentAddress: string;
  employerAddress: string;
  isValid: boolean;
  credentialType: string;
  achievement: string;
}

export interface EmployerJob {
  id: string;
  employerAddress: string;
  title: string;
  department: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
  description: string;
  requiredSkills: string[];
  postedAt: number;
  status: 'open' | 'closed';
}

export interface EmployerProfile {
  name: string;
  company: string;
  industry: string;
  website: string;
  verified: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: number;
  action: string;
  details: string;
  actor: string;
  type: 'info' | 'warning' | 'success' | 'danger';
}

export interface Broadcast {
  id: string;
  timestamp: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'urgent';
  target?: string; // If undefined, it's for everyone. If address, it's for a specific issuer.
}

export interface SupportMessage {
  id: string;
  timestamp: number;
  sender: string;
  senderName: string;
  subject: string;
  message: string;
  status: 'open' | 'closed' | 'replied';
  reply?: string;
  replyTimestamp?: number;
}

export interface PlatformSettings {
  maintenanceMode: boolean;
  publicRegistration: boolean;
  issuanceFee: string;
  verificationFee: string;
  royalty: string;
  isPaused: boolean;
  adminAddress: string;
}

interface Web3ContextType {
  account: string | null;
  isConnecting: boolean;
  error: string | null;
  isDemoMode: boolean;
  connectWallet: (mode?: 'demo' | 'web3') => Promise<void>;
  disconnectWallet: () => void;
  
  // Mock Blockchain State
  registeredIssuers: Record<string, { 
    name: string, 
    status: 'pending' | 'approved' | 'rejected' | 'suspended', 
    progress?: number, 
    notes?: string,
    website?: string,
    location?: string,
    description?: string,
    contactEmail?: string,
    institutionType?: string,
    logoUrl?: string,
    allowedCredentialTypes?: string[],
    pendingCredentialTypes?: string[],
    theme?: {
      primaryColor: string;
      secondaryColor: string;
      fontFamily: string;
    }
  }>;
  registeredStudents: Record<string, StudentProfile>;
  registeredEmployers: Record<string, EmployerProfile>;
  credentials: Record<string, IssuedCredential>;
  ipfsStorage: Record<string, CredentialData>;
  verificationHistory: VerificationRecord[];
  employerJobs: EmployerJob[];
  auditLogs: AuditLog[];
  broadcasts: Broadcast[];
  supportMessages: SupportMessage[];
  platformSettings: PlatformSettings;
  
  // Mock Blockchain Actions
  registerIssuer: (address: string, data: {
    name: string;
    website: string;
    location: string;
    description: string;
    contactEmail: string;
    institutionType: string;
    logoUrl?: string;
  }) => Promise<void>;
  registerStudent: (data: StudentProfile) => Promise<void>;
  registerEmployer: (data: Omit<EmployerProfile, 'verified'>) => Promise<void>;
  postJob: (data: Omit<EmployerJob, 'id' | 'employerAddress' | 'postedAt' | 'status'>) => Promise<void>;
  closeJob: (jobId: string) => Promise<void>;
  approveEmployer: (address: string) => Promise<void>;
  rejectEmployer: (address: string) => Promise<void>;
  approveIssuer: (address: string) => Promise<void>;
  rejectIssuer: (address: string) => Promise<void>;
  suspendIssuer: (address: string) => Promise<void>;
  updateIssuer: (address: string, data: any) => Promise<void>;
  applyForCredentialType: (type: string) => Promise<void>;
  approveCredentialType: (address: string, type: string) => Promise<void>;
  rejectCredentialType: (address: string, type: string) => Promise<void>;
  updateStudent: (address: string, data: Partial<StudentProfile>) => Promise<void>;
  sendBroadcast: (title: string, message: string, type: 'info' | 'warning' | 'urgent', target?: string) => Promise<void>;
  sendSupportMessage: (subject: string, message: string) => Promise<void>;
  replyToSupportMessage: (messageId: string, reply: string) => Promise<void>;
  updatePlatformSettings: (settings: Partial<PlatformSettings>) => Promise<void>;
  transferOwnership: (newAdmin: string) => Promise<void>;
  migrateUniversityData: (sourceAddress: string, destinationAddress: string) => Promise<void>;
  issueCredential: (studentAddress: string, data: CredentialData) => Promise<{ hash: string, ipfsHash: string }>;
  uploadToIPFS: (data: CredentialData) => Promise<string>;
  revokeCredential: (hash: string) => Promise<void>;
  verifyCredential: (hash: string) => Promise<{ isValid: boolean, data?: CredentialData, error?: string, details?: any }>;
  getStudentCredentials: (studentAddress: string) => Promise<IssuedCredential[]>;
  verifyStudentAtUniversity: (studentAddress: string) => Promise<void>;
  addAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => void;
  isAdmin: boolean;
  setDemoAdmin: (val: boolean) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  isInitialDataLoaded: boolean;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export function Web3Provider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isDemoAdmin, setIsDemoAdmin] = useState(false);
  const [isInitialDataLoaded, setIsInitialDataLoaded] = useState(false);
  // Dark mode is opt-in. Most pages are light-only, so following the OS
  // preference made text unreadable; enable it explicitly with
  // localStorage.setItem('theme-mode', 'dark').
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme-mode') === 'dark';
    }
    return false;
  });

  // Refs to break dependency cycles in callbacks
  const credentialsRef = useRef<Record<string, IssuedCredential>>({});
  const ipfsStorageRef = useRef<Record<string, CredentialData>>({});
  const registeredIssuersRef = useRef<Record<string, any>>({});
  const registeredStudentsRef = useRef<Record<string, StudentProfile>>({});
  const registeredEmployersRef = useRef<Record<string, EmployerProfile>>({});
  const accountRef = useRef<string | null>(null);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme-mode', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme-mode', 'light');
    }
  }, [isDarkMode]);

  // --- API Synchronization ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Issuers
        const issuersRes = await fetch('/api/issuers');
        if (issuersRes.ok) {
          const issuers = await issuersRes.json();
          const issuersMap: any = {};
          issuers.forEach((i: any) => {
            issuersMap[i.address] = {
              name: i.name,
              website: i.website,
              email: i.email,
              status: i.status || (i.verified ? 'approved' : 'pending'),
              // Add other fields if needed or use defaults
            };
          });
          if (Object.keys(issuersMap).length > 0) setRegisteredIssuers(prev => ({ ...prev, ...issuersMap }));
        }

        // Fetch Student Profiles
        const studentsRes = await fetch('/api/student-profiles');
        if (studentsRes.ok) {
          const students = await studentsRes.json();
          const studentsMap: any = {};
          students.forEach((s: any) => {
            studentsMap[s.address] = s;
          });
          if (Object.keys(studentsMap).length > 0) setRegisteredStudents(prev => ({ ...prev, ...studentsMap }));
        }

        // Fetch Employers
        const employersRes = await fetch('/api/employers');
        if (employersRes.ok) {
          const employers = await employersRes.json();
          const employersMap: any = {};
          employers.forEach((e: any) => {
            employersMap[e.address] = e;
          });
          if (Object.keys(employersMap).length > 0) setRegisteredEmployers(prev => ({ ...prev, ...employersMap }));
        }

        // Fetch Jobs
        const jobsRes = await fetch('/api/jobs');
        if (jobsRes.ok) {
          const jobs = await jobsRes.json();
          setEmployerJobs(jobs);
        }

        // Fetch Verification History
        const verificationsRes = await fetch('/api/verifications');
        if (verificationsRes.ok) {
          const history = await verificationsRes.json();
          setVerificationHistory(history);
        }

        // Fetch Broadcasts
        const broadcastsRes = await fetch('/api/broadcasts');
        if (broadcastsRes.ok) {
          const broadcasts = await broadcastsRes.json();
          setBroadcasts(broadcasts);
        }

        // Fetch Support Messages
        const supportRes = await fetch('/api/support');
        if (supportRes.ok) {
          const messages = await supportRes.json();
          setSupportMessages(messages);
        }

        // Fetch Config
        const configRes = await fetch('/api/config/platformSettings');
        if (configRes.ok) {
          const config = await configRes.json();
          if (config.value) {
            setPlatformSettings(JSON.parse(config.value));
          }
        }
        setIsInitialDataLoaded(true);
      } catch (err) {
        console.error("Failed to fetch initial data from SQL:", err);
        setIsInitialDataLoaded(true);
      }
    };

    fetchData();
  }, []);

  // --- Mock Blockchain State ---
  const [registeredIssuers, setRegisteredIssuers] = useState<Record<string, { 
    name: string, 
    status: 'pending' | 'approved' | 'rejected' | 'suspended', 
    progress?: number, 
    notes?: string,
    website?: string,
    location?: string,
    description?: string,
    contactEmail?: string,
    institutionType?: string,
    logoUrl?: string,
    allowedCredentialTypes?: string[],
    pendingCredentialTypes?: string[],
    theme?: {
      primaryColor: string;
      secondaryColor: string;
      fontFamily: string;
    }
  }>>({
    '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266': {
      name: 'University of Technology',
      status: 'approved',
      location: 'San Francisco, CA',
      website: 'https://tech-uni.edu',
      description: 'Leading institution in engineering and computer science.',
      contactEmail: 'registrar@tech-uni.edu',
      institutionType: 'Public Research University',
      logoUrl: 'https://picsum.photos/seed/tech/200/200',
      allowedCredentialTypes: ['Degree', 'Diploma', 'Transcript', 'Certificate', "Master's Degree", 'Doctorate'],
      pendingCredentialTypes: []
    },
    '0x70997970c51812dc3a010c7d01b50e0d17dc79c8': {
      name: 'Global Business School',
      status: 'approved',
      location: 'London, UK',
      website: 'https://global-business.edu',
      description: 'Premier business education with a global perspective.',
      contactEmail: 'admin@global-business.edu',
      institutionType: 'Private Business School',
      logoUrl: 'https://picsum.photos/seed/business/200/200',
      allowedCredentialTypes: ['Degree', 'Diploma', 'Transcript', 'Certificate', "Master's Degree"],
      pendingCredentialTypes: ['Doctorate']
    },
    '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc': {
      name: 'Academy of Arts',
      status: 'approved',
      location: 'Paris, France',
      website: 'https://arts-academy.fr',
      description: 'Excellence in fine arts and design.',
      contactEmail: 'contact@arts-academy.fr',
      institutionType: 'Art Institute',
      logoUrl: 'https://picsum.photos/seed/arts/200/200',
      allowedCredentialTypes: ['Degree', 'Diploma', 'Certificate'],
      pendingCredentialTypes: ["Master's Degree"]
    }
  });

  const [registeredStudents, setRegisteredStudents] = useState<Record<string, StudentProfile>>({
    '0x90f79bf6eb2c4f870365e785982e1f101e93b906': {
      name: 'Edwin Msilimba',
      email: 'edwin.msilimba@example.com',
      studentId: 'EM-2026-001',
      bio: 'Lifelong learner pursuing excellence in multiple fields.',
      avatarUrl: 'https://i.pravatar.cc/150?u=john',
      registeredUniversities: [
        '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc',
        '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
        '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266'
      ],
      verifiedByUniversities: {
        '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc': true,
        '0x70997970c51812dc3a010c7d01b50e0d17dc79c8': true,
        '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266': true
      },
      skills: ['Blockchain Architecture', 'React Development', 'Smart Contract Auditing'],
      microCredentials: []
    }
  });

  const [registeredEmployers, setRegisteredEmployers] = useState<Record<string, EmployerProfile>>({
    '0xemployer123': {
      name: 'Sarah Chen',
      company: 'FutureTech Corp',
      industry: 'Technology',
      website: 'https://futuretech.io',
      verified: true
    }
  });

  const [credentials, setCredentials] = useState<Record<string, IssuedCredential>>({
    'hash-1': {
      hash: 'hash-1',
      studentAddress: '0x90f79bf6eb2c4f870365e785982e1f101e93b906',
      issuerAddress: '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc',
      ipfsHash: 'ipfs-1',
      isRevoked: false,
      timestamp: Date.now() - 1000 * 60 * 60 * 24 * 365 * 4 // 4 years ago
    },
    'hash-2': {
      hash: 'hash-2',
      studentAddress: '0x90f79bf6eb2c4f870365e785982e1f101e93b906',
      issuerAddress: '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
      ipfsHash: 'ipfs-2',
      isRevoked: false,
      timestamp: Date.now() - 1000 * 60 * 60 * 24 * 365 * 2 // 2 years ago
    },
    'hash-3': {
      hash: 'hash-3',
      studentAddress: '0x90f79bf6eb2c4f870365e785982e1f101e93b906',
      issuerAddress: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
      ipfsHash: 'ipfs-3',
      isRevoked: false,
      timestamp: Date.now() - 1000 * 60 * 60 * 24 * 30 // 1 month ago
    }
  });

  const [ipfsStorage, setIpfsStorage] = useState<Record<string, CredentialData>>({
    'ipfs-1': {
      studentName: 'Edwin Msilimba',
      degree: 'Diploma in Fine Arts',
      major: 'Visual Communication',
      gpa: '3.8',
      graduationDate: 'May 2022',
      issuerName: 'Academy of Arts',
      type: 'Diploma'
    },
    'ipfs-2': {
      studentName: 'Edwin Msilimba',
      degree: 'Bachelor of Business Administration',
      major: 'International Trade',
      gpa: '3.9',
      graduationDate: 'June 2024',
      issuerName: 'Global Business School',
      type: 'Degree'
    },
    'ipfs-3': {
      studentName: 'Edwin Msilimba',
      degree: 'Master of Science in Blockchain Technology',
      major: 'Decentralized Systems',
      gpa: '4.0',
      graduationDate: 'March 2026',
      issuerName: 'University of Technology',
      type: "Master's Degree"
    }
  });
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    {
      id: '1',
      timestamp: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
      action: 'Institution Verified',
      details: 'University of Technology was verified by the system administrator.',
      actor: 'Admin',
      type: 'success'
    },
    {
      id: '2',
      timestamp: Date.now() - 1000 * 60 * 60 * 2, // 2 hours ago
      action: 'Security Audit',
      details: 'System-wide security audit completed. No vulnerabilities found.',
      actor: 'System',
      type: 'info'
    }
  ]);

  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [supportMessages, setSupportMessages] = useState<SupportMessage[]>([]);

  useEffect(() => { credentialsRef.current = credentials; }, [credentials]);
  useEffect(() => { ipfsStorageRef.current = ipfsStorage; }, [ipfsStorage]);
  useEffect(() => { registeredIssuersRef.current = registeredIssuers; }, [registeredIssuers]);
  useEffect(() => { registeredStudentsRef.current = registeredStudents; }, [registeredStudents]);
  useEffect(() => { registeredEmployersRef.current = registeredEmployers; }, [registeredEmployers]);
  useEffect(() => { accountRef.current = account; }, [account]);

  const [verificationHistory, setVerificationHistory] = useState<VerificationRecord[]>([]);
  const [employerJobs, setEmployerJobs] = useState<EmployerJob[]>([
    {
      id: 'job-1',
      employerAddress: '0xemployer123',
      title: 'Senior Blockchain Engineer',
      department: 'Engineering',
      location: 'Remote',
      type: 'Full-time',
      description: 'We are looking for an experienced blockchain engineer to lead our DeFi initiatives.',
      requiredSkills: ['Blockchain Architecture', 'Smart Contract Auditing', 'Solidity'],
      postedAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
      status: 'open'
    }
  ]);

  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>({
    maintenanceMode: false,
    publicRegistration: true,
    issuanceFee: '0.001',
    verificationFee: '0',
    royalty: '2.5',
    isPaused: false,
    adminAddress: '0x1234567890123456789012345678901234567890'.toLowerCase()
  });

  const fetchBroadcasts = async () => {
    try {
      const response = await fetch('/api/broadcasts');
      if (response.ok) {
        const data = await response.json();
        setBroadcasts(data);
      }
    } catch (err) {
      console.error("Failed to fetch broadcasts:", err);
    }
  };

  const fetchSupportMessages = async () => {
    try {
      const response = await fetch('/api/support');
      if (response.ok) {
        const data = await response.json();
        setSupportMessages(data);
      }
    } catch (err) {
      console.error("Failed to fetch support messages:", err);
    }
  };

  useEffect(() => {
    fetchBroadcasts();
    fetchSupportMessages();
    const interval = setInterval(() => {
      fetchBroadcasts();
      fetchSupportMessages();
    }, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const addAuditLog = (log: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const newLog: AuditLog = {
      ...log,
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now()
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // --- Wallet Connection ---
  const connectWallet = async (mode: 'demo' | 'web3' = 'web3') => {
    if (isConnecting) return;
    
    setIsConnecting(true);
    setError(null);
    try {
      if (mode === 'web3' && typeof window.ethereum !== 'undefined') {
        const provider = new ethers.BrowserProvider(window.ethereum);
        try {
          const accounts = await provider.send("eth_requestAccounts", []);
          if (accounts.length > 0) {
            const addr = accounts[0].toLowerCase();
            setAccount(addr);
            setIsDemoMode(false);
            toast.success(`Connected to Web3: ${shortenAddress(addr)}`);
          }
        } catch (err: any) {
          // Handle MetaMask "Request already pending" error
          if (err.code === -32002) {
            toast.error("Connection request already pending. Please check MetaMask.");
            return;
          }
          throw err;
        }
      } else {
        // Fallback or explicit demo mode
        const mockAccount = "0x" + Array.from({length: 40}, () => Math.floor(Math.random() * 16).toString(16)).join('');
        const addr = mockAccount.toLowerCase();
        setAccount(addr);
        setIsDemoMode(true);
        if (mode === 'web3') {
          console.warn("MetaMask not detected. Using a demo account as fallback.");
          toast.info("MetaMask not detected. Entering Demo Mode.");
        } else {
          toast.success("Entered Demo Mode");
        }
      }
    } catch (err: any) {
      const msg = err.message || "Failed to connect wallet";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setIsDemoMode(false);
  };

  // Listen for account changes if MetaMask is present
  useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          setAccount(accounts[0].toLowerCase());
        } else {
          setAccount(null);
        }
      });
    }
  }, []);

  // --- Auto-recognition from Backend ---
  useEffect(() => {
    const checkBackendProfile = async () => {
      if (!account) return;
      
      try {
        const response = await fetch(`/api/students/profile/${account}`);
        if (response.ok) {
          const dbStudent = await response.json();
          
          // If the student is found in the backend DB, auto-populate their profile in the Web3 state
          // but only if they haven't already registered their full profile on-chain/in-mock-state
          setRegisteredStudents(prev => {
            if (prev[account.toLowerCase()]) return prev;
            
            return {
              ...prev,
              [account.toLowerCase()]: {
                name: dbStudent.name,
                email: dbStudent.email || '',
                studentId: dbStudent.internalRef,
                bio: 'Pre-registered student from institution records.',
                registeredUniversities: [dbStudent.issuerAddress.toLowerCase()],
                verifiedByUniversities: { [dbStudent.issuerAddress.toLowerCase()]: true }
              }
            };
          });
          
          addAuditLog({
            action: 'Student Auto-Recognized',
            details: `Student ${dbStudent.name} was automatically recognized from institution records.`,
            actor: account,
            type: 'info'
          });
        }
      } catch (err) {
        console.error("Failed to check backend profile:", err);
      }
    };

    checkBackendProfile();
  }, [account]);

  // --- Mock Smart Contract Methods ---
  
  const getContract = async () => {
    const address = localStorage.getItem('blockcreds_contract_address');
    if (!address) return null;
    if (!window.ethereum) throw new Error("MetaMask not detected. Please install MetaMask to use Web3 features.");
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(address, BlockCredsABI, signer);
  };

  const registerIssuer = async (address: string, data: {
    name: string;
    website: string;
    location: string;
    description: string;
    contactEmail: string;
    institutionType: string;
    logoUrl?: string;
  }) => {
    if (platformSettings.isPaused) throw new Error("Platform is currently paused for security maintenance.");
    if (platformSettings.maintenanceMode || !platformSettings.publicRegistration) throw new Error("Institution registration is currently disabled.");
    
    if (!isDemoMode) {
      const contract = await getContract();
      if (contract) {
        const tx = await contract.registerIssuer(data.name);
        await tx.wait();
      } else {
        console.warn("Contract address not set, bypassing with simulation.");
        toast.info("Simulating transaction (Contract address not set)");
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } else {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate tx time
    }

    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...data, status: 'pending' }
    }));

    // Sync to SQL
    try {
      await fetch('/api/issuers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: address.toLowerCase(),
          name: data.name,
          email: data.contactEmail,
          website: data.website,
          verified: 0,
          timestamp: Date.now()
        })
      });
    } catch (err) {
      console.error("Failed to sync issuer to SQL:", err);
    }

    addAuditLog({
      action: 'Issuer Registration',
      details: `Institution ${data.name} submitted registration request.`,
      actor: address,
      type: 'info'
    });
  };

  const registerStudent = async (data: StudentProfile) => {
    if (platformSettings.isPaused) throw new Error("Platform is currently paused for security maintenance.");
    if (platformSettings.maintenanceMode) throw new Error("Student registration is currently disabled.");
    
    if (!account) throw new Error("Wallet not connected");

    if (!isDemoMode) {
      const contract = await getContract();
      if (contract) {
        const tx = await contract.registerStudent(data.name, data.email);
        await tx.wait();
      } else {
        console.warn("Contract address not set, bypassing with simulation.");
        toast.info("Simulating transaction (Contract address not set)");
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } else {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate tx time
    }

    setRegisteredStudents(prev => ({
      ...prev,
      [account.toLowerCase()]: {
        ...data,
        verifiedByUniversities: data.verifiedByUniversities || {}
      }
    }));

    // Sync to SQL
    try {
      await fetch('/api/student-profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: account.toLowerCase(),
          ...data,
          timestamp: Date.now()
        })
      });
    } catch (err) {
      console.error("Failed to sync student profile to SQL:", err);
    }

    addAuditLog({
      action: 'Student Registration',
      details: `Student ${data.name} registered their profile.`,
      actor: account,
      type: 'success'
    });
  };

  const registerEmployer = async (data: Omit<EmployerProfile, 'verified'>) => {
    if (platformSettings.isPaused) throw new Error("Platform is currently paused.");
    if (!account) throw new Error("Wallet not connected");
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRegisteredEmployers(prev => ({
      ...prev,
      [account.toLowerCase()]: { ...data, verified: false }
    }));

    // Sync to SQL
    try {
      await fetch('/api/employers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: account.toLowerCase(),
          ...data,
          verified: 0,
          timestamp: Date.now()
        })
      });
    } catch (err) {
      console.error("Failed to sync employer to SQL:", err);
    }
    
    addAuditLog({
      action: 'Employer Registration',
      details: `Employer ${data.name} from ${data.company} registered.`,
      actor: account,
      type: 'info'
    });
  };

  const approveEmployer = async (address: string) => {
    if (platformSettings.isPaused) throw new Error("Platform is currently paused.");
    await new Promise(resolve => setTimeout(resolve, 500));
    const employer = registeredEmployers[address.toLowerCase()];
    setRegisteredEmployers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], verified: true }
    }));

    // Sync to SQL
    try {
      await fetch('/api/employers/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: address.toLowerCase(), verified: true })
      });
    } catch (err) {
      console.error("Failed to sync employer approval to SQL:", err);
    }

    addAuditLog({
      action: 'Employer Approved',
      details: `Employer ${employer?.name || address} from ${employer?.company || 'Unknown'} was approved by admin.`,
      actor: 'Admin',
      type: 'success'
    });
  };

  const rejectEmployer = async (address: string) => {
    if (platformSettings.isPaused) throw new Error("Platform is currently paused.");
    await new Promise(resolve => setTimeout(resolve, 500));
    const employer = registeredEmployers[address.toLowerCase()];
    setRegisteredEmployers(prev => {
      const next = { ...prev };
      delete next[address.toLowerCase()];
      return next;
    });
    addAuditLog({
      action: 'Employer Rejected',
      details: `Employer ${employer?.name || address} registration was rejected.`,
      actor: 'Admin',
      type: 'danger'
    });
  };

  const postJob = async (data: Omit<EmployerJob, 'id' | 'employerAddress' | 'postedAt' | 'status'>) => {
    if (!account) throw new Error("Wallet not connected");
    const employer = registeredEmployers[account.toLowerCase()];
    if (!employer || !employer.verified) throw new Error("Only verified employers can post jobs.");

    const jobId = `job-${Date.now()}`;

    if (!isDemoMode) {
      const contract = await getContract();
      const tx = await contract.postJob(jobId, data.title, data.description);
      await tx.wait();
    } else {
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    const newJob: EmployerJob = {
      ...data,
      id: jobId,
      employerAddress: account.toLowerCase(),
      postedAt: Date.now(),
      status: 'open'
    };

    setEmployerJobs(prev => [newJob, ...prev]);

    // Sync to SQL
    try {
      await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newJob)
      });
    } catch (err) {
      console.error("Failed to sync job to SQL:", err);
    }

    addAuditLog({
      action: 'Job Posted',
      details: `Employer ${employer.company} posted a new job: ${data.title}`,
      actor: account,
      type: 'info'
    });
  };

  const closeJob = async (jobId: string) => {
    if (!account) throw new Error("Wallet not connected");
    await new Promise(resolve => setTimeout(resolve, 500));
    setEmployerJobs(prev => prev.map(job => 
      job.id === jobId ? { ...job, status: 'closed' } : job
    ));

    // Sync to SQL
    try {
      await fetch('/api/jobs/close', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: jobId })
      });
    } catch (err) {
      console.error("Failed to sync job closure to SQL:", err);
    }
  };

  const verifyStudentAtUniversity = async (studentAddress: string) => {
    if (platformSettings.isPaused) throw new Error("Platform is currently paused.");
    if (!account) throw new Error("Wallet not connected");
    if (registeredIssuers[account]?.status !== 'approved') throw new Error("Not an approved issuer");

    const normalizedAddr = studentAddress.toLowerCase();
    const studentProfile = registeredStudents[normalizedAddr];
    if (!studentProfile) {
      throw new Error("Student profile not found. The student must register on the platform first.");
    }

    if (!studentProfile.registeredUniversities?.map(a => a.toLowerCase()).includes(account.toLowerCase())) {
      throw new Error("This student has not selected your institution in their registration. They must add your university to their profile first.");
    }

    await new Promise(resolve => setTimeout(resolve, 500));
    
    const newVerifiedByUniversities = {
      ...(studentProfile.verifiedByUniversities || {}),
      [account.toLowerCase()]: true
    };

    setRegisteredStudents(prev => {
      const student = prev[normalizedAddr];
      if (!student) return prev;
      
      return {
        ...prev,
        [studentAddress.toLowerCase()]: {
          ...student,
          verifiedByUniversities: newVerifiedByUniversities
        }
      };
    });

    // Sync to SQL
    try {
      await fetch('/api/student-profiles/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: normalizedAddr,
          verifiedByUniversities: newVerifiedByUniversities
        })
      });
    } catch (err) {
      console.error("Failed to sync student verification to SQL:", err);
    }

    addAuditLog({
      action: 'Student Verified by University',
      details: `Student ${studentAddress} was verified by ${registeredIssuers[account].name}.`,
      actor: account,
      type: 'success'
    });
  };

  const approveIssuer = async (address: string) => {
    if (platformSettings.isPaused) throw new Error("Platform is currently paused.");
    await new Promise(resolve => setTimeout(resolve, 500));
    const issuer = registeredIssuers[address.toLowerCase()];
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], status: 'approved' }
    }));

    // Sync to SQL
    try {
      await fetch('/api/issuers/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: address.toLowerCase(), verified: true, status: 'approved' })
      });
    } catch (err) {
      console.error("Failed to sync issuer approval to SQL:", err);
    }

    addAuditLog({
      action: 'Issuer Approved',
      details: `Institution ${issuer?.name || address} was approved by admin.`,
      actor: 'Admin',
      type: 'success'
    });
  };

  const rejectIssuer = async (address: string) => {
    if (platformSettings.isPaused) throw new Error("Platform is currently paused.");
    await new Promise(resolve => setTimeout(resolve, 500));
    const issuer = registeredIssuers[address.toLowerCase()];
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], status: 'rejected' }
    }));

    // Sync to SQL
    try {
      await fetch('/api/issuers/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: address.toLowerCase(), verified: false, status: 'rejected' })
      });
    } catch (err) {
      console.error("Failed to sync issuer rejection to SQL:", err);
    }

    addAuditLog({
      action: 'Issuer Rejected',
      details: `Institution ${issuer?.name || address} was rejected by admin.`,
      actor: 'Admin',
      type: 'danger'
    });
  };

  const suspendIssuer = async (address: string) => {
    if (platformSettings.isPaused) throw new Error("Platform is currently paused.");
    await new Promise(resolve => setTimeout(resolve, 500));
    const issuer = registeredIssuers[address.toLowerCase()];
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], status: 'suspended' }
    }));

    // Sync to SQL
    try {
      await fetch('/api/issuers/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: address.toLowerCase(), status: 'suspended' })
      });
    } catch (err) {
      console.error("Failed to sync issuer suspension to SQL:", err);
    }

    addAuditLog({
      action: 'Issuer Suspended',
      details: `Institution ${issuer?.name || address} was suspended.`,
      actor: 'Admin',
      type: 'warning'
    });
  };

  const updateIssuer = async (address: string, data: any) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const issuer = registeredIssuers[address.toLowerCase()];
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], ...data }
    }));
    
    // If progress was updated, send a notification to the issuer
    if (data.progress !== undefined) {
      await sendBroadcast(
        'Audit Score Updated',
        `Your institution's validation score has been updated to ${data.progress}/100. ${data.notes ? `Notes: ${data.notes}` : ''}`,
        'info',
        address
      );
    }

    addAuditLog({
      action: 'Issuer Profile Updated',
      details: `Institution ${issuer?.name || address} profile was updated.`,
      actor: address,
      type: 'info'
    });
  };

  const applyForCredentialType = async (type: string) => {
    if (!account) throw new Error("Wallet not connected");
    const address = account.toLowerCase();
    const issuer = registeredIssuers[address];
    if (!issuer) throw new Error("Issuer not found");
    if (issuer.allowedCredentialTypes?.includes(type)) throw new Error("Already approved for this credential type");
    if (issuer.pendingCredentialTypes?.includes(type)) throw new Error("Already applied for this credential type");

    await new Promise(resolve => setTimeout(resolve, 500));
    setRegisteredIssuers(prev => ({
      ...prev,
      [address]: {
        ...prev[address],
        pendingCredentialTypes: [...(prev[address].pendingCredentialTypes || []), type]
      }
    }));
    
    addAuditLog({
      action: 'Credential Type Application',
      details: `Institution ${issuer.name} applied to issue ${type}s.`,
      actor: account,
      type: 'info'
    });
  };

  const approveCredentialType = async (address: string, type: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const addr = address.toLowerCase();
    setRegisteredIssuers(prev => {
      const issuer = prev[addr];
      return {
        ...prev,
        [addr]: {
          ...issuer,
          allowedCredentialTypes: [...(issuer.allowedCredentialTypes || []), type],
          pendingCredentialTypes: (issuer.pendingCredentialTypes || []).filter(t => t !== type)
        }
      };
    });
    
    addAuditLog({
      action: 'Credential Type Approved',
      details: `Institution ${registeredIssuers[addr]?.name || address} was approved to issue ${type}s.`,
      actor: 'Admin',
      type: 'success'
    });
  };

  const rejectCredentialType = async (address: string, type: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const addr = address.toLowerCase();
    setRegisteredIssuers(prev => {
      const issuer = prev[addr];
      return {
        ...prev,
        [addr]: {
          ...issuer,
          pendingCredentialTypes: (issuer.pendingCredentialTypes || []).filter(t => t !== type)
        }
      };
    });
    
    addAuditLog({
      action: 'Credential Type Rejected',
      details: `Institution ${registeredIssuers[addr]?.name || address} application to issue ${type}s was rejected.`,
      actor: 'Admin',
      type: 'danger'
    });
  };

  const sendBroadcast = async (title: string, message: string, type: 'info' | 'warning' | 'urgent', target?: string) => {
    const timestamp = Date.now();
    try {
      const response = await fetch(`/api/broadcasts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title, 
          message, 
          type, 
          target: target?.toLowerCase(),
          timestamp
        })
      });
      
      if (response.ok) {
        fetchBroadcasts(); // Refresh list
      } else {
        // Fallback to local state if API fails
        const newBroadcast: Broadcast = {
          id: Math.random().toString(36).substring(7),
          timestamp,
          title,
          message,
          type,
          target: target?.toLowerCase()
        };
        setBroadcasts(prev => [newBroadcast, ...prev]);
      }
    } catch (err) {
      console.error("Failed to send broadcast to SQL:", err);
    }
    
    addAuditLog({
      action: 'Broadcast Sent',
      details: `Admin sent a broadcast: ${title}`,
      actor: 'Admin',
      type: 'info'
    });
  };

  const sendSupportMessage = async (subject: string, message: string) => {
    if (!account) throw new Error("Wallet not connected");
    const issuer = registeredIssuers[account.toLowerCase()];
    const newMsg: SupportMessage = {
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now(),
      sender: account.toLowerCase(),
      senderName: issuer?.name || shortenAddress(account),
      subject,
      message,
      status: 'open'
    };

    try {
      await fetch(`/api/support`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMsg)
      });
      fetchSupportMessages();
      addAuditLog({
        action: 'Support Message Sent',
        details: `Subject: ${subject}`,
        actor: account,
        type: 'info'
      });
    } catch (err) {
      console.error("Failed to send support message:", err);
    }
  };

  const replyToSupportMessage = async (messageId: string, reply: string) => {
    const isAdminUser = isDemoAdmin || account?.toLowerCase() === platformSettings.adminAddress;
    if (!isAdminUser) throw new Error("Only admins can reply to support messages");
    
    try {
      await fetch(`/api/support/${messageId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reply })
      });
      fetchSupportMessages();
      addAuditLog({
        action: 'Support Reply Sent',
        details: `Replied to message ${messageId}`,
        actor: account || 'Admin',
        type: 'success'
      });
    } catch (err) {
      console.error("Failed to reply to support message:", err);
    }
  };

  const updatePlatformSettings = async (settings: Partial<PlatformSettings>) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    setPlatformSettings(prev => ({ ...prev, ...settings }));

    // Sync to SQL
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...platformSettings, ...settings })
      });
    } catch (err) {
      console.error("Failed to sync platform settings to SQL:", err);
    }

    addAuditLog({
      action: 'Platform Settings Updated',
      details: `Platform parameters were modified by administrator.`,
      actor: 'Admin',
      type: 'info'
    });
  };

  const transferOwnership = async (newAdmin: string) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    setPlatformSettings(prev => ({ ...prev, adminAddress: newAdmin.toLowerCase() }));
    addAuditLog({
      action: 'Ownership Transferred',
      details: `Platform ownership transferred to ${newAdmin}`,
      actor: 'Admin',
      type: 'danger'
    });
  };

  const migrateUniversityData = async (sourceAddress: string, destinationAddress: string) => {
    const src = sourceAddress.toLowerCase();
    const dest = destinationAddress.toLowerCase();
    
    if (src === dest) throw new Error("Source and destination must be different.");
    
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate migration time
    
    // 1. Migrate Credentials
    setCredentials(prev => {
      const updated = { ...prev };
      Object.keys(updated).forEach(hash => {
        if (updated[hash].issuerAddress === src) {
          updated[hash] = { ...updated[hash], issuerAddress: dest };
        }
      });
      return updated;
    });
    
    // 2. Migrate Student Verifications
    setRegisteredStudents(prev => {
      const updated = { ...prev };
      Object.keys(updated).forEach(studentAddr => {
        const student = updated[studentAddr];
        if (student.verifiedByUniversities?.[src]) {
          const newVerified = { ...student.verifiedByUniversities };
          delete newVerified[src];
          newVerified[dest] = true;
          
          const newRegistered = student.registeredUniversities?.map(addr => 
            addr.toLowerCase() === src ? dest : addr
          ) || [];
          
          updated[studentAddr] = { 
            ...student, 
            verifiedByUniversities: newVerified,
            registeredUniversities: newRegistered
          };
        }
      });
      return updated;
    });
    
    // 3. Mark old issuer as suspended/migrated
    setRegisteredIssuers(prev => {
      const updated = { ...prev };
      if (updated[src]) {
        updated[src] = { ...updated[src], status: 'suspended', notes: `Data migrated to ${dest}` };
      }
      return updated;
    });
    
    addAuditLog({
      action: 'University Data Migration',
      details: `All data from ${sourceAddress} was migrated to ${destinationAddress}.`,
      actor: 'Admin',
      type: 'warning'
    });
  };

  const updateStudent = async (address: string, data: Partial<StudentProfile>) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const student = registeredStudents[address.toLowerCase()];
    setRegisteredStudents(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], ...data }
    }));

    // Sync to SQL
    try {
      const response = await fetch('/api/student-profiles/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: address.toLowerCase(),
          ...data
        })
      });
      
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to update profile");
      }
    } catch (err: any) {
      console.error("Failed to sync student update to SQL:", err);
      toast.error(err.message || "Failed to sync profile update");
      throw err;
    }

    addAuditLog({
      action: 'Student Profile Updated',
      details: `Student ${student?.name || address} profile was updated.`,
      actor: address,
      type: 'info'
    });
  };

  const uploadToIPFS = async (data: CredentialData) => {
    // 1. Pin to IPFS via backend (Pinata)
    try {
      const response = await fetch('/api/ipfs/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ metadata: data })
      });
      if (response.ok) {
        const pinData = await response.json();
        if (pinData.ipfsHash) {
          const ipfsHash = "ipfs://" + pinData.ipfsHash;
          setIpfsStorage(prev => ({ ...prev, [ipfsHash]: data }));
          return ipfsHash;
        }
      }
    } catch (err) {
      console.error("IPFS Pinning failed, using mock hash", err);
    }

    // Fallback to mock hash
    const hash = generateHash(JSON.stringify(data) + Date.now().toString());
    const ipfsHash = "ipfs://" + hash.substring(2, 48);
    
    // Store in mock storage
    setIpfsStorage(prev => ({ ...prev, [ipfsHash]: data }));
    
    return ipfsHash;
  };

  const issueCredential = async (studentAddress: string, data: CredentialData) => {
    if (platformSettings.isPaused) throw new Error("Platform is currently paused for security maintenance.");
    if (platformSettings.maintenanceMode) throw new Error("Credential issuance is currently disabled.");
    
    if (!account) throw new Error("Wallet not connected");
    const issuer = registeredIssuers[account];
    if (issuer?.status !== 'approved') throw new Error("Not an approved issuer");
    if (!issuer.allowedCredentialTypes?.includes(data.type)) {
      throw new Error(`Your institution is not approved to issue ${data.type}s. Please apply for permission in the Settings tab.`);
    }

    const normalizedStudentAddress = studentAddress.toLowerCase();
    const student = registeredStudents[normalizedStudentAddress];
    if (!student?.verifiedByUniversities?.[account]) {
      throw new Error("Student must be verified by your institution before issuing a credential. Please review the candidate in the 'Candidates' tab.");
    }

    // 1. "Upload" to IPFS
    const ipfsHash = await uploadToIPFS(data);
    const credentialHash = generateHash({ studentAddress: normalizedStudentAddress, issuerAddress: account, ipfsHash });

    // 2. "Mint" on Blockchain
    if (!isDemoMode) {
      const contract = await getContract();
      if (contract) {
        const tx = await contract.issueCredential(normalizedStudentAddress, credentialHash, ipfsHash);
        await tx.wait();
      } else {
        console.warn("Contract address not set, bypassing with simulation.");
        toast.info("Simulating transaction (Contract address not set)");
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    } else {
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate tx time
    }
    
    const newCredential: IssuedCredential = {
      hash: credentialHash,
      studentAddress: normalizedStudentAddress,
      issuerAddress: account,
      ipfsHash,
      isRevoked: false,
      timestamp: Date.now(),
      isSBT: data.isSBT !== undefined ? data.isSBT : (data.type === 'Degree' || data.type === 'Doctorate' || data.type === "Master's Degree") // Respect flag or default for degrees
    };

    setCredentials(prev => ({ ...prev, [credentialHash]: newCredential }));
    setIpfsStorage(prev => ({ ...prev, [ipfsHash]: data }));

    // If it's a micro-credential, skill badge or skill-based certificate, update student skills
    if (['Certificate', 'Skill Badge', 'Micro-Credential'].includes(data.type) && data.achievement) {
      setRegisteredStudents(prev => {
        const student = prev[normalizedStudentAddress];
        if (!student) return prev;
        return {
          ...prev,
          [normalizedStudentAddress]: {
            ...student,
            skills: [...new Set([...(student.skills || []), data.achievement])]
          }
        };
      });
    }

    // Save to backend for persistence
    try {
      console.log("Persisting credential to backend:", newCredential.hash);
      const response = await fetch('/api/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newCredential,
          data: data
        })
      });
      if (!response.ok) {
        const errData = await response.json();
        console.error("Backend error saving credential:", errData);
      } else {
        console.log("Successfully persisted credential to backend");
      }
    } catch (err) {
      console.error("Failed to persist credential to backend", err);
    }

    // 3. Automated Email Notification
    try {
      await fetch('/api/notify/mint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentEmail: data.email || student?.email || 'student@example.com',
          studentName: data.studentName,
          credentialHash: credentialHash
        })
      });
    } catch (err) {
      console.error("Email notification failed", err);
    }

    addAuditLog({
      action: 'Credential Issued',
      details: `Issued ${data.type} to ${data.studentName} (${shortenAddress(normalizedStudentAddress)})`,
      actor: account,
      type: 'success'
    });

    return { hash: credentialHash, ipfsHash };
  };

  const revokeCredential = async (hash: string) => {
    if (platformSettings.isPaused) throw new Error("Platform is currently paused.");
    if (!account) throw new Error("Wallet not connected");
    const cred = credentials[hash];
    if (!cred) throw new Error("Credential not found");
    if (cred.issuerAddress !== account) throw new Error("Only the issuer can revoke this credential");

    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate tx time

    setCredentials(prev => ({
      ...prev,
      [hash]: { ...prev[hash], isRevoked: true }
    }));

    // Update backend
    try {
      await fetch('/api/credentials/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hash, issuerAddress: account })
      });
    } catch (err) {
      console.error("Failed to revoke credential on backend", err);
    }

    const data = ipfsStorage[cred.ipfsHash];
    addAuditLog({
      action: 'Credential Revoked',
      details: `Revoked ${data?.type || 'Credential'} for ${data?.studentName || 'Student'}`,
      actor: account,
      type: 'danger'
    });
  };

  const verifyCredential = useCallback(async (hash: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate verification time

    let cred = credentialsRef.current[hash];
    let data = cred ? ipfsStorageRef.current[cred.ipfsHash] : null;

    // If not in local state, try fetching from backend
    if (!cred || !data) {
      try {
        const response = await fetch(`/api/credentials/${hash}`);
        if (response.ok) {
          const backendCred = await response.json();
          cred = {
            hash: backendCred.hash,
            studentAddress: backendCred.studentAddress,
            issuerAddress: backendCred.issuerAddress,
            ipfsHash: backendCred.ipfsHash,
            isRevoked: backendCred.isRevoked,
            timestamp: backendCred.timestamp,
            isSBT: backendCred.isSBT
          };
          data = backendCred.data;
          
          // Update local state to cache it
          setCredentials(prev => ({ ...prev, [hash]: cred }));
          setIpfsStorage(prev => ({ ...prev, [backendCred.ipfsHash]: data }));
        }
      } catch (err) {
        console.error("Failed to fetch credential from backend", err);
      }
    }

    if (!cred) {
      return { isValid: false, error: "Credential not found on the blockchain." };
    }

    if (cred.isRevoked) {
      return { isValid: false, error: "This credential has been revoked by the issuer." };
    }

    const issuer = registeredIssuersRef.current[cred.issuerAddress];
    if (!issuer || issuer.status !== 'approved') {
      return { isValid: false, error: "The issuer of this credential is not recognized or has been deregistered." };
    }

    if (!data) {
      return { isValid: false, error: "Credential data could not be retrieved from IPFS." };
    }

    // Verify hash integrity (simulated)
    const expectedHash = generateHash({ studentAddress: cred.studentAddress, issuerAddress: cred.issuerAddress, ipfsHash: cred.ipfsHash });
    if (expectedHash !== hash) {
      return { isValid: false, error: "Cryptographic hash mismatch. The data may have been tampered with." };
    }

    // Log verification if an employer is logged in
    if (accountRef.current && registeredEmployersRef.current[accountRef.current.toLowerCase()]) {
      const newRecord: VerificationRecord = {
        id: `ver-${Date.now()}`,
        timestamp: Date.now(),
        hash,
        studentAddress: cred.studentAddress,
        employerAddress: accountRef.current.toLowerCase(),
        isValid: true,
        credentialType: data.type,
        achievement: data.achievement
      };
      setVerificationHistory(prev => [newRecord, ...prev]);
    }

    return { 
      isValid: true, 
      data,
      details: {
        issuerAddress: cred.issuerAddress,
        issuerName: issuer.name,
        issuerLogoUrl: issuer.logoUrl,
        issuerLocation: issuer.location,
        studentAddress: cred.studentAddress,
        timestamp: cred.timestamp,
        ipfsHash: cred.ipfsHash,
        theme: issuer.theme
      }
    };
  }, []);

  const getStudentCredentials = useCallback(async (studentAddress: string): Promise<IssuedCredential[]> => {
    // Try fetching from backend first for persistence across sessions
    try {
      const response = await fetch(`/api/credentials/student/${studentAddress}`);
      if (response.ok) {
        const backendCreds = await response.json();
        
        // Update local state with fetched credentials
        const newCreds: Record<string, IssuedCredential> = {};
        const newIpfs: Record<string, CredentialData> = {};
        
        backendCreds.forEach((c: any) => {
          newCreds[c.hash] = {
            hash: c.hash,
            studentAddress: c.studentAddress,
            issuerAddress: c.issuerAddress,
            ipfsHash: c.ipfsHash,
            isRevoked: c.isRevoked,
            timestamp: c.timestamp,
            isSBT: c.isSBT
          };
          newIpfs[c.ipfsHash] = c.data;
        });
        
        setCredentials(prev => ({ ...prev, ...newCreds }));
        setIpfsStorage(prev => ({ ...prev, ...newIpfs }));
        
        return backendCreds;
      }
    } catch (err) {
      console.error("Failed to fetch student credentials from backend", err);
    }

    // Fallback to local state if backend fails
    return Object.values(credentialsRef.current).filter((c: any) => c.studentAddress === studentAddress.toLowerCase()) as IssuedCredential[];
  }, []);

  return (
    <Web3Context.Provider value={{
      account,
      isConnecting,
      error,
      isDemoMode,
      connectWallet,
      disconnectWallet,
      registeredIssuers,
      registeredStudents,
      credentials,
      ipfsStorage,
      auditLogs,
      broadcasts,
      supportMessages,
      registerIssuer,
      registerStudent,
      approveIssuer,
      rejectIssuer,
      suspendIssuer,
      updateIssuer,
      approveEmployer,
      rejectEmployer,
      applyForCredentialType,
      approveCredentialType,
      rejectCredentialType,
      sendBroadcast,
      sendSupportMessage,
      replyToSupportMessage,
      issueCredential,
      uploadToIPFS,
      revokeCredential,
      verifyCredential,
      getStudentCredentials,
      verifyStudentAtUniversity,
      updateStudent,
      updatePlatformSettings,
      transferOwnership,
      migrateUniversityData,
      addAuditLog,
      isAdmin: isDemoAdmin || account?.toLowerCase() === platformSettings.adminAddress,
      platformSettings,
      setDemoAdmin: (val: boolean) => {
        setIsDemoAdmin(val);
        if (val && !account) {
          // If enabling demo admin and no account is connected, set a mock admin account
          setAccount('0x1234567890123456789012345678901234567890'.toLowerCase());
        }
      },
      isDarkMode,
      toggleDarkMode,
      isInitialDataLoaded,
      registeredEmployers,
      registerEmployer,
      verificationHistory,
      employerJobs,
      postJob,
      closeJob
    }}>
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
}
