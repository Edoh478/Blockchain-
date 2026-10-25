import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Award, GraduationCap, Calendar, Building2, ShieldCheck, ExternalLink, ArrowLeft, User, Share2 } from 'lucide-react';
import { shortenAddress } from '../lib/utils';
import { CertificateUI } from '../components/CertificateUI';

export function PublicPortfolio() {
  const { identifier } = useParams<{ identifier: string }>();
  const { getStudentCredentials, verifyCredential, isInitialDataLoaded, registeredStudents } = useWeb3();
  const [credentials, setCredentials] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [resolvedAddress, setResolvedAddress] = useState<string | null>(null);
  const lastFetchedAddressRef = useRef<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchPortfolio = async () => {
      if (!identifier || !isInitialDataLoaded) return;
      
      setIsLoading(true);
      setError('');
      try {
        let studentAddress = identifier;
        let profile = null;

        // Check if identifier is a wallet address (starts with 0x and is 42 chars)
        const isAddress = identifier.startsWith('0x') && identifier.length === 42;

        if (!isAddress) {
          // It's likely a slug, try to fetch profile by slug
          try {
            const slugRes = await fetch(`/api/student-profiles/by-slug/${identifier}`);
            if (slugRes.ok) {
              profile = await slugRes.json();
              studentAddress = profile.address;
            } else {
              throw new Error("Portfolio not found");
            }
          } catch (e: any) {
            console.error("Failed to fetch profile by slug:", e);
            if (isMounted) setError(e.message || "Portfolio not found");
            setIsLoading(false);
            return;
          }
        }

        // Strictly prevent redundant fetches for the same address
        if (lastFetchedAddressRef.current === studentAddress.toLowerCase()) {
          setIsLoading(false);
          return;
        }

        lastFetchedAddressRef.current = studentAddress.toLowerCase();
        setResolvedAddress(studentAddress);
        console.log("Fetching portfolio for address:", studentAddress);
        
        // Try to get student profile from context if not already fetched by slug
        if (!profile) {
          profile = registeredStudents[studentAddress.toLowerCase()];
        }

        if (profile && isMounted) {
          setStudentProfile(profile);
          setStudentName(profile.name);
        } else if (isMounted) {
          // Try fetching profile from API if not in context
          try {
            const profileRes = await fetch(`/api/students/profile/${studentAddress}`);
            if (profileRes.ok && isMounted) {
              const data = await profileRes.json();
              setStudentProfile(data);
              setStudentName(data.name);
            }
          } catch (e) {
            console.error("Failed to fetch student profile:", e);
          }
        }

        const creds = await getStudentCredentials(studentAddress);
        if (!isMounted) return;
        
        console.log("Found credentials:", creds.length);
        
        const verifiedCreds = await Promise.all(
          creds.map(async (cred) => {
            try {
              const res = await verifyCredential(cred.hash);
              return { hash: cred.hash, ...res };
            } catch (e) {
              console.error("Verification error for:", cred.hash, e);
              return null;
            }
          })
        );
        
        if (!isMounted) return;

        const validCreds = verifiedCreds.filter(c => c && c.isValid);
        setCredentials(validCreds);
        
        if (validCreds.length > 0 && !studentName) {
          setStudentName(validCreds[0].data.studentName);
        }
      } catch (err: any) {
        if (isMounted) setError(err.message || 'Failed to load portfolio');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchPortfolio();
    
    return () => {
      isMounted = false;
    };
  }, [identifier, getStudentCredentials, verifyCredential, isInitialDataLoaded]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Portfolio link copied to clipboard!');
  };

  if (isLoading || !isInitialDataLoaded) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex items-center justify-center p-6 sm:p-10">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">
            {!isInitialDataLoaded ? "Initializing Platform..." : "Loading Portfolio..."}
          </p>
        </div>
      </div>
    );
  }

  if (error || (credentials.length === 0 && !studentProfile)) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex items-center justify-center p-6 sm:p-10 p-4">
        <Card className="max-w-md w-full text-center p-8">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <User className="w-10 h-10 text-slate-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Portfolio Not Found</h2>
          <p className="text-slate-500 mb-6">
            {error || "This student doesn't have any public credentials yet."}
          </p>
          <Link to="/">
            <Button className="w-full">Return Home</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 pt-12 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="w-full">
          <Link to="/" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Home
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 bg-linear-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center text-white shadow-sm shadow-blue-200">
                <span className="text-4xl font-bold">{studentName.charAt(0)}</span>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-slate-900 mb-2">{studentName || 'Student Portfolio'}</h1>
                <div className="flex items-center text-slate-500 font-mono text-sm">
                  <User className="w-4 h-4 mr-2" />
                  {shortenAddress(resolvedAddress || '')}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Badge variant="secondary" className="px-4 py-2 text-sm bg-blue-50 text-blue-700 border-blue-200">
                <ShieldCheck className="w-4 h-4 mr-2" />
                {credentials.length} Verified {credentials.length === 1 ? 'Credential' : 'Credentials'}
              </Badge>
              <Button onClick={handleShare} variant="outline" className="bg-white">
                <Share2 className="w-4 h-4 mr-2" /> Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Credentials Grid */}
      <div className="w-full px-4 sm:px-6 lg:px-8 -mt-8">
        {credentials.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
            {credentials.map((cred, index) => (
              <motion.div
                key={cred.hash}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full flex flex-col hover:shadow-sm transition-shadow duration-300 border-slate-200/60 overflow-hidden group">
                  <div className="h-2 bg-linear-to-r from-indigo-500 to-violet-500"></div>
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <Award className="w-6 h-6" />
                      </div>
                      <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200">
                        {cred.data.type}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl leading-tight group-hover:text-blue-600 transition-colors">
                      {cred.data.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 mt-2">
                      {cred.data.description}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="flex-grow space-y-4">
                    <div className="flex items-center text-sm text-slate-600">
                      <Building2 className="w-4 h-4 mr-2 text-slate-400 shrink-0" />
                      <span className="truncate">{cred.details.issuerName}</span>
                    </div>
                    <div className="flex items-center text-sm text-slate-600">
                      <Calendar className="w-4 h-4 mr-2 text-slate-400 shrink-0" />
                      {new Date(cred.details.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                    
                    {cred.data.major && (
                      <div className="flex items-center text-sm text-slate-600">
                        <GraduationCap className="w-4 h-4 mr-2 text-slate-400 shrink-0" />
                        <span className="truncate">{cred.data.major}</span>
                      </div>
                    )}
                  </CardContent>
                  
                  <CardFooter className="pt-4 border-t border-slate-100 bg-slate-50/50">
                    <Link to={`/credential/${cred.hash}`} className="w-full">
                      <Button variant="outline" className="w-full bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors">
                        View Credential <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center border-dashed border-2 border-slate-200 bg-white">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-1">No Verified Credentials</h3>
            <p className="text-slate-500 max-w-sm mx-auto">
              This student has registered but hasn't received any verified academic credentials yet.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
