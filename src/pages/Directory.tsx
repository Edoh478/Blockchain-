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
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-8">
        
        <div className="text-center space-y-4 mb-12">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-emerald-200">
            <Building2 className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Institution Directory</h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Browse the official list of accredited institutions authorized to issue credentials on the BlockCreds network.
          </p>
        </div>

        <div className="relative max-w-2xl mx-auto mb-12">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input 
            placeholder="Search by institution name or address..." 
            className="pl-12 h-14 text-lg bg-white border-slate-200 shadow-sm rounded-xl focus-visible:ring-emerald-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredIssuers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900">No institutions found</h3>
            <p className="text-slate-500">Try adjusting your search terms.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIssuers.map((issuer, idx) => (
              <motion.div 
                key={issuer.address}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="h-full hover:shadow-md transition-shadow border-slate-200 overflow-hidden group">
                  <div className="h-2 bg-emerald-500 w-full"></div>
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 flex items-center">
                        <ShieldCheck className="w-3 h-3 mr-1" /> Verified
                      </Badge>
                    </div>
                    <CardTitle className="text-lg leading-tight group-hover:text-emerald-700 transition-colors">
                      {issuer.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2 text-sm text-slate-500">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                        {issuer.location}
                      </div>
                      <div className="flex items-center">
                        <Globe className="w-4 h-4 mr-2 text-slate-400" />
                        <a href={issuer.website} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 hover:underline truncate">
                          {issuer.website.replace('https://', '')}
                        </a>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-slate-100">
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className="text-slate-500 font-medium">Validation Score</span>
                        <span className="text-emerald-600 font-bold">{issuer.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-1.5 rounded-full" 
                          style={{ width: `${issuer.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

      </motion.div>
    </div>
  );
}
