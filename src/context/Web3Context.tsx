import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ethers } from 'ethers';
import { generateHash } from '../lib/utils';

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
  type?: 'Degree' | 'Diploma' | 'Transcript' | 'Certificate';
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
  issueCredential: (studentAddress: string, data: CredentialData) => Promise<{ hash: string, ipfsHash: string }>;
  uploadToIPFS: (data: CredentialData) => Promise<string>;
  revokeCredential: (hash: string) => Promise<void>;
  verifyCredential: (hash: string) => Promise<{ isValid: boolean, data?: CredentialData, error?: string, details?: any }>;
  getStudentCredentials: (studentAddress: string) => IssuedCredential[];
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export function Web3Provider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
  }>>({});
  const [registeredStudents, setRegisteredStudents] = useState<Record<string, StudentProfile>>({
    '0x70997970c51812dc3a010c7d01b50e0d17dc79c8': {
      name: 'Alice Johnson',
      email: 'alice@example.edu',
      studentId: 'STU-001',
      bio: 'Computer Science student at Tech University.',
      avatarUrl: 'https://i.pravatar.cc/150?u=alice'
    },
    '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc': {
      name: 'Bob Smith',
      email: 'bob@example.edu',
      studentId: 'STU-002',
      bio: 'Economics major interested in blockchain technology.',
      avatarUrl: 'https://i.pravatar.cc/150?u=bob'
    }
  });
  const [credentials, setCredentials] = useState<Record<string, IssuedCredential>>({});
  const [ipfsStorage, setIpfsStorage] = useState<Record<string, CredentialData>>({});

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
  };

  const registerStudent = async (data: StudentProfile) => {
    if (!account) throw new Error("Wallet not connected");
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate tx time
    setRegisteredStudents(prev => ({
      ...prev,
      [account.toLowerCase()]: data
    }));
  };

  const approveIssuer = async (address: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], status: 'approved' }
    }));
  };

  const rejectIssuer = async (address: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], status: 'rejected' }
    }));
  };

  const suspendIssuer = async (address: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], status: 'suspended' }
    }));
  };

  const updateIssuer = async (address: string, data: any) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    setRegisteredIssuers(prev => ({
      ...prev,
      [address.toLowerCase()]: { ...prev[address.toLowerCase()], ...data }
    }));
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
      getStudentCredentials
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
