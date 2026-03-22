import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ethers } from 'ethers';
import { generateHash, shortenAddress } from '../lib/utils';

declare global {
  interface Window {
    ethereum?: any;
  }
}

// --- Types ---
export interface CredentialData {
  studentName: string;
  degree: string;
  major: string;
  gpa: string;
  graduationDate: string;
  issuerName: string;
  type?: 'Degree' | 'Diploma' | 'Transcript' | 'Certificate' | "Master's Degree" | 'Doctorate';
  achievement?: string;
  issueDate?: string;
  totalCredits?: string;
  courses?: { name: string, credits: string, grade: string }[];
  internalRef?: string; // Internal university record ID for cross-referencing
}

export interface IssuedCredential {
  hash: string;
  studentAddress: string;
  issuerAddress: string;
  ipfsHash: string;
  isRevoked: boolean;
  timestamp: number;
}

export interface StudentProfile {
  name: string;
  email: string;
  studentId?: string;
  bio?: string;
  avatarUrl?: string;
  registeredUniversities?: string[]; // Addresses of universities the student is registered with
  verifiedByUniversities?: {[issuerAddress: string]: boolean}; // Verification status per university
}

export interface AuditLog {
  id: string;
  timestamp: number;
  action: string;
  details: string;
  actor: string;
  type: 'info' | 'warning' | 'success' | 'danger';
}

interface Web3ContextType {
  account: string | null;
  isConnecting: boolean;
  error: string | null;
  connectWallet: () => Promise<void>;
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
    logoUrl?: string
  }>;
  registeredStudents: Record<string, StudentProfile>;
  credentials: Record<string, IssuedCredential>;
  ipfsStorage: Record<string, CredentialData>;
  auditLogs: AuditLog[];
  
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
  approveIssuer: (address: string) => Promise<void>;
  rejectIssuer: (address: string) => Promise<void>;
  suspendIssuer: (address: string) => Promise<void>;
  updateIssuer: (address: string, data: any) => Promise<void>;
  updateStudent: (address: string, data: Partial<StudentProfile>) => Promise<void>;
  issueCredential: (studentAddress: string, data: CredentialData) => Promise<{ hash: string, ipfsHash: string }>;
  uploadToIPFS: (data: CredentialData) => Promise<string>;
  revokeCredential: (hash: string) => Promise<void>;
  verifyCredential: (hash: string) => Promise<{ isValid: boolean, data?: CredentialData, error?: string, details?: any }>;
  getStudentCredentials: (studentAddress: string) => IssuedCredential[];
  verifyStudentAtUniversity: (studentAddress: string) => Promise<void>;
  addAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => void;
  isAdmin: boolean;
  setDemoAdmin: (val: boolean) => void;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export function Web3Provider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDemoAdmin, setIsDemoAdmin] = useState(false);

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
    logoUrl?: string
  }>>({
    '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266': {
      name: 'University of Technology',
      status: 'approved',
      location: 'San Francisco, CA',
      website: 'https://tech-uni.edu',
      description: 'Leading institution in engineering and computer science.',
      contactEmail: 'registrar@tech-uni.edu',
      institutionType: 'Public Research University',
      logoUrl: 'https://picsum.photos/seed/tech/200/200'
    },
    '0x70997970c51812dc3a010c7d01b50e0d17dc79c8': {
      name: 'Global Business School',
      status: 'approved',
      location: 'London, UK',
      website: 'https://global-business.edu',
      description: 'Premier business education with a global perspective.',
      contactEmail: 'admin@global-business.edu',
      institutionType: 'Private Business School',
      logoUrl: 'https://picsum.photos/seed/business/200/200'
    },
    '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc': {
      name: 'Academy of Arts',
      status: 'approved',
      location: 'Paris, France',
      website: 'https://arts-academy.fr',
      description: 'Excellence in fine arts and design.',
      contactEmail: 'contact@arts-academy.fr',
      institutionType: 'Art Institute',
      logoUrl: 'https://picsum.photos/seed/arts/200/200'
    }
  });

  const [registeredStudents, setRegisteredStudents] = useState<Record<string, StudentProfile>>({
    '0x90f79bf6eb2c4f870365e785982e1f101e93b906': {
      name: 'John Doe',
      email: 'john.doe@example.com',
      studentId: 'JD-2026-001',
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
      }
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
      studentName: 'John Doe',
      degree: 'Diploma in Fine Arts',
      major: 'Visual Communication',
      gpa: '3.8',
      graduationDate: 'May 2022',
      issuerName: 'Academy of Arts',
      type: 'Diploma'
    },
    'ipfs-2': {
      studentName: 'John Doe',
      degree: 'Bachelor of Business Administration',
      major: 'International Trade',
      gpa: '3.9',
      graduationDate: 'June 2024',
      issuerName: 'Global Business School',
      type: 'Degree'
    },
    'ipfs-3': {
      studentName: 'John Doe',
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

  const addAuditLog = (log: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const newLog: AuditLog = {
      ...log,
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now()
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // --- Wallet Connection ---
  const connectWallet = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      if (typeof window.ethereum !== 'undefined') {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        if (accounts.length > 0) {
          setAccount(accounts[0].toLowerCase());
        }
      } else {
        // Fallback for environments without MetaMask (like this preview)
        // We simulate a connection
        const mockAccount = "0x" + Array.from({length: 40}, () => Math.floor(Math.random() * 16).toString(16)).join('');
        setAccount(mockAccount.toLowerCase());
        console.warn("MetaMask not detected. Using a mock account for demonstration.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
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
  
  const registerIssuer = async (address: string, data: {
    name: string;
    website: string;
    location: string;
    description: string;
    contactEmail: string;
    institutionType: string;
    logoUrl?: string;
  }) => {
    // In a real app, only an admin could do this
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate tx time
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...data, status: 'pending' }
    }));
    addAuditLog({
      action: 'Issuer Registration',
      details: `Institution ${data.name} submitted registration request.`,
      actor: address,
      type: 'info'
    });
  };

  const registerStudent = async (data: StudentProfile) => {
    if (!account) throw new Error("Wallet not connected");
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate tx time
    setRegisteredStudents(prev => ({
      ...prev,
      [account.toLowerCase()]: {
        ...data,
        verifiedByUniversities: data.verifiedByUniversities || {}
      }
    }));
    addAuditLog({
      action: 'Student Registration',
      details: `Student ${data.name} registered their profile.`,
      actor: account,
      type: 'success'
    });
  };

  const verifyStudentAtUniversity = async (studentAddress: string) => {
    if (!account) throw new Error("Wallet not connected");
    if (registeredIssuers[account]?.status !== 'approved') throw new Error("Not an approved issuer");

    await new Promise(resolve => setTimeout(resolve, 500));
    
    setRegisteredStudents(prev => {
      const student = prev[studentAddress.toLowerCase()];
      if (!student) return prev;
      
      return {
        ...prev,
        [studentAddress.toLowerCase()]: {
          ...student,
          verifiedByUniversities: {
            ...(student.verifiedByUniversities || {}),
            [account.toLowerCase()]: true
          }
        }
      };
    });

    addAuditLog({
      action: 'Student Verified by University',
      details: `Student ${studentAddress} was verified by ${registeredIssuers[account].name}.`,
      actor: account,
      type: 'success'
    });
  };

  const approveIssuer = async (address: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const issuer = registeredIssuers[address.toLowerCase()];
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], status: 'approved' }
    }));
    addAuditLog({
      action: 'Issuer Approved',
      details: `Institution ${issuer?.name || address} was approved by admin.`,
      actor: 'Admin',
      type: 'success'
    });
  };

  const rejectIssuer = async (address: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const issuer = registeredIssuers[address.toLowerCase()];
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], status: 'rejected' }
    }));
    addAuditLog({
      action: 'Issuer Rejected',
      details: `Institution ${issuer?.name || address} was rejected by admin.`,
      actor: 'Admin',
      type: 'danger'
    });
  };

  const suspendIssuer = async (address: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const issuer = registeredIssuers[address.toLowerCase()];
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], status: 'suspended' }
    }));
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
    addAuditLog({
      action: 'Issuer Profile Updated',
      details: `Institution ${issuer?.name || address} profile was updated.`,
      actor: address,
      type: 'info'
    });
  };

  const updateStudent = async (address: string, data: Partial<StudentProfile>) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const student = registeredStudents[address.toLowerCase()];
    setRegisteredStudents(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], ...data }
    }));
    addAuditLog({
      action: 'Student Profile Updated',
      details: `Student ${student?.name || address} profile was updated.`,
      actor: address,
      type: 'info'
    });
  };

  const uploadToIPFS = async (data: CredentialData) => {
    // Simulate network delay for IPFS upload
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate a unique CID-like hash (skipping 0x prefix from generateHash)
    const hash = generateHash(JSON.stringify(data) + Date.now().toString());
    const ipfsHash = "ipfs://" + hash.substring(2, 48);
    
    // Store in mock storage
    setIpfsStorage(prev => ({ ...prev, [ipfsHash]: data }));
    
    return ipfsHash;
  };

  const issueCredential = async (studentAddress: string, data: CredentialData) => {
    if (!account) throw new Error("Wallet not connected");
    if (registeredIssuers[account]?.status !== 'approved') throw new Error("Not an approved issuer");

    const normalizedStudentAddress = studentAddress.toLowerCase();
    const student = registeredStudents[normalizedStudentAddress];
    if (!student?.verifiedByUniversities?.[account]) {
      throw new Error("Student must be verified by your institution before issuing a credential. Please review the candidate in the 'Candidates' tab.");
    }

    // 1. "Upload" to IPFS
    const ipfsHash = await uploadToIPFS(data);

    // 2. "Mint" on Blockchain (Simulate tx time)
    await new Promise(resolve => setTimeout(resolve, 1500)); 

    const credentialHash = generateHash({ studentAddress: normalizedStudentAddress, issuerAddress: account, ipfsHash });
    
    const newCredential: IssuedCredential = {
      hash: credentialHash,
      studentAddress: normalizedStudentAddress,
      issuerAddress: account,
      ipfsHash,
      isRevoked: false,
      timestamp: Date.now()
    };

    setCredentials(prev => ({ ...prev, [credentialHash]: newCredential }));

    addAuditLog({
      action: 'Credential Issued',
      details: `Issued ${data.type} to ${data.studentName} (${shortenAddress(normalizedStudentAddress)})`,
      actor: account,
      type: 'success'
    });

    return { hash: credentialHash, ipfsHash };
  };

  const revokeCredential = async (hash: string) => {
    if (!account) throw new Error("Wallet not connected");
    const cred = credentials[hash];
    if (!cred) throw new Error("Credential not found");
    if (cred.issuerAddress !== account) throw new Error("Only the issuer can revoke this credential");

    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate tx time

    setCredentials(prev => ({
      ...prev,
      [hash]: { ...prev[hash], isRevoked: true }
    }));

    const data = ipfsStorage[cred.ipfsHash];
    addAuditLog({
      action: 'Credential Revoked',
      details: `Revoked ${data?.type || 'Credential'} for ${data?.studentName || 'Student'}`,
      actor: account,
      type: 'danger'
    });
  };

  const verifyCredential = async (hash: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate verification time

    const cred = credentials[hash];
    if (!cred) {
      return { isValid: false, error: "Credential not found on the blockchain." };
    }

    if (cred.isRevoked) {
      return { isValid: false, error: "This credential has been revoked by the issuer." };
    }

    const issuer = registeredIssuers[cred.issuerAddress];
    if (!issuer || issuer.status !== 'approved') {
      return { isValid: false, error: "The issuer of this credential is not recognized or has been deregistered." };
    }

    const data = ipfsStorage[cred.ipfsHash];
    if (!data) {
      return { isValid: false, error: "Credential data could not be retrieved from IPFS." };
    }

    // Verify hash integrity (simulated)
    const expectedHash = generateHash({ studentAddress: cred.studentAddress, issuerAddress: cred.issuerAddress, ipfsHash: cred.ipfsHash });
    if (expectedHash !== hash) {
      return { isValid: false, error: "Cryptographic hash mismatch. The data may have been tampered with." };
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
        ipfsHash: cred.ipfsHash
      }
    };
  };

  const getStudentCredentials = (studentAddress: string): IssuedCredential[] => {
    return Object.values(credentials).filter((c: any) => c.studentAddress === studentAddress.toLowerCase()) as IssuedCredential[];
  };

  return (
    <Web3Context.Provider value={{
      account,
      isConnecting,
      error,
      connectWallet,
      disconnectWallet,
      registeredIssuers,
      registeredStudents,
      credentials,
      ipfsStorage,
      auditLogs,
      registerIssuer,
      registerStudent,
      approveIssuer,
      rejectIssuer,
      suspendIssuer,
      updateIssuer,
      issueCredential,
      uploadToIPFS,
      revokeCredential,
      verifyCredential,
      getStudentCredentials,
      verifyStudentAtUniversity,
      updateStudent,
      addAuditLog,
      isAdmin: isDemoAdmin || account?.toLowerCase() === '0x1234567890123456789012345678901234567890'.toLowerCase(),
      setDemoAdmin: (val: boolean) => {
        setIsDemoAdmin(val);
        if (val && !account) {
          // If enabling demo admin and no account is connected, set a mock admin account
          setAccount('0x1234567890123456789012345678901234567890'.toLowerCase());
        }
      }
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
