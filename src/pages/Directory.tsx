import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Building2, Search, CheckCircle2, ShieldCheck, MapPin, Globe } from 'lucide-react';

export function Directory() {
  const { registeredIssuers } = useWeb3();
  const [searchTerm, setSearchTerm] = useState('');

  const approvedIssuers = Object.entries(registeredIssuers)
    .filter(([_, data]: [string, any]) => data.status === 'approved')
    .map(([address, data]: [string, any]) => ({
      address,
      name: data.name,
      progress: data.progress || 100,
      location: 'Global', // Mock data
      website: `https://${data.name.toLowerCase().replace(/\s+/g, '')}.edu` // Mock website
    }));

  const filteredIssuers = approvedIssuers.filter(issuer => 
    issuer.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    issuer.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-white via-white to-slate-50/50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-12 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/4 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-[100px]"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000003_1px,transparent_1px),linear-gradient(to_bottom,#00000003_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#fff_70%,transparent_100%)]"></div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto">
        
        {/* Main Glass Container */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)] rounded-[2.5rem] overflow-hidden"
        >
          {/* Header Section */}
          <div className="p-8 md:p-12 text-center space-y-4 border-b border-white/40">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-20 h-20 bg-emerald-600/10 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-emerald-200/50 shadow-inner backdrop-blur-md"
            >
              <Building2 className="w-10 h-10" />
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
              Institution Directory
            </h1>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              Browse the official list of accredited institutions authorized to issue credentials on the BlockCreds network.
            </p>
          </div>

          {/* Search Bar Area */}
          <div className="p-8 md:p-12 bg-white/20">
            <div className="relative max-w-2xl mx-auto group">
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-500"></div>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                <Input 
                  placeholder="Search by institution name or address..." 
                  className="pl-12 h-16 text-lg bg-white/60 border-white/80 shadow-sm rounded-xl focus-visible:ring-emerald-500 backdrop-blur-md"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Directory Grid */}
          <div className="p-8 md:p-12 border-t border-white/40">
            {filteredIssuers.length === 0 ? (
              <div className="text-center py-20 bg-white/40 backdrop-blur-md rounded-[2rem] border border-white/60">
                <Search className="w-16 h-16 text-slate-300 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-slate-900 mb-2">No institutions found</h3>
                <p className="text-slate-500">Try adjusting your search terms or browsing the full list.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredIssuers.map((issuer, idx) => (
                  <motion.div 
                    key={issuer.address}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="group"
                  >
                    <div className="h-full bg-white/60 backdrop-blur-md border border-white/80 rounded-[2rem] overflow-hidden shadow-lg hover:shadow-2xl hover:bg-white/80 transition-all duration-500 flex flex-col">
                      <div className="h-2 bg-gradient-to-r from-emerald-500 to-teal-500 w-full"></div>
                      <div className="p-8 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-6">
                          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shadow-sm group-hover:scale-110 transition-transform">
                            <Building2 className="w-6 h-6" />
                          </div>
                          <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-200/50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                            <ShieldCheck className="w-3 h-3 mr-1.5" /> Verified
                          </Badge>
                        </div>
                        
                        <h3 className="text-xl font-bold text-slate-900 leading-tight mb-4 group-hover:text-emerald-700 transition-colors">
                          {issuer.name}
                        </h3>

                        <div className="space-y-3 text-sm text-slate-500 mb-8">
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-3 text-slate-400" />
                            {issuer.location}
                          </div>
                          <div className="flex items-center">
                            <Globe className="w-4 h-4 mr-3 text-slate-400" />
                            <a href={issuer.website} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 hover:underline truncate transition-colors">
                              {issuer.website.replace('https://', '')}
                            </a>
                          </div>
                        </div>
                        
                        <div className="mt-auto pt-6 border-t border-slate-100/50">
                          <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest mb-2">
                            <span className="text-slate-400">Validation Score</span>
                            <span className="text-emerald-600">{issuer.progress}%</span>
                          </div>
                          <div className="w-full bg-slate-100/50 rounded-full h-2 overflow-hidden border border-slate-200/30">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${issuer.progress}%` }}
                              transition={{ duration: 1, delay: 0.5 }}
                              className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full" 
                            ></motion.div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
