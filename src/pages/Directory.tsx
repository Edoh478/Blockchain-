import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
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
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full">
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="w-full bg-white border-b border-slate-200 shadow-sm overflow-hidden"
        >
          {/* Header Section */}
          <div className="px-4 sm:px-6 lg:px-8 py-8 md:py-10 border-b border-slate-200 text-center">
            <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-md flex items-center justify-center mb-5 border border-blue-100 mx-auto">
              <Building2 className="w-6 h-6" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700 mb-2">Authorized issuer registry</p>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
              Institution Directory
            </h1>
            <p className="text-slate-600 text-base max-w-2xl mt-3 mx-auto">
              Browse the official list of accredited institutions authorized to issue credentials on the BlockCreds network.
            </p>
          </div>

          {/* Search Bar Area */}
          <div className="px-4 sm:px-6 lg:px-8 py-6 bg-slate-50 border-b border-slate-200">
            <div className="relative w-full max-w-4xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input 
                  placeholder="Search by institution name or address..." 
                  className="pl-11 h-12 bg-white border-slate-200 shadow-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Directory Grid */}
          <div className="px-4 sm:px-6 lg:px-8 py-6 md:py-8 bg-slate-50">
            {filteredIssuers.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-lg border border-dashed border-slate-200">
                <Search className="w-12 h-12 text-slate-300 mx-auto mb-5" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No institutions found</h3>
                <p className="text-slate-500">Try adjusting your search terms or browsing the full list.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
                {filteredIssuers.map((issuer, idx) => (
                  <motion.div 
                    key={issuer.address}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="group"
                  >
                    <div className="h-full bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm hover:border-blue-200 transition-colors flex flex-col">
                      <div className="h-1 bg-blue-700 w-full"></div>
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-6">
                          <div className="w-12 h-12 rounded-md bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">
                            <Building2 className="w-6 h-6" />
                          </div>
                          <Badge className="bg-blue-500/10 text-blue-700 border-blue-200/50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider ">
                            <ShieldCheck className="w-3 h-3 mr-1.5" /> Verified
                          </Badge>
                        </div>
                        
                        <h3 className="text-xl font-bold text-slate-900 leading-tight mb-4 group-hover:text-blue-700 transition-colors">
                          {issuer.name}
                        </h3>

                        <div className="space-y-3 text-sm text-slate-500 mb-8">
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-3 text-slate-400" />
                            {issuer.location}
                          </div>
                          <div className="flex items-center">
                            <Globe className="w-4 h-4 mr-3 text-slate-400" />
                            <a href={issuer.website} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 hover:underline truncate transition-colors">
                              {issuer.website.replace('https://', '')}
                            </a>
                          </div>
                        </div>
                        
                        <div className="mt-auto pt-6 border-t border-slate-100">
                          <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest mb-2">
                            <span className="text-slate-400">Validation Score</span>
                            <span className="text-blue-600">{issuer.progress}%</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${issuer.progress}%` }}
                              transition={{ duration: 1, delay: 0.5 }}
                              className="bg-blue-700 h-full rounded-full" 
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
