import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { User, Mail, Bell, Shield, Key, Wallet, Save, CheckCircle2 } from 'lucide-react';
import { shortenAddress } from '../lib/utils';

export function Settings() {
  const { account, registeredIssuers, isAdmin } = useWeb3();
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const issuerData = account ? registeredIssuers[account] : null;

  let role = 'Student / User';
  if (isAdmin) role = 'System Administrator';
  else if (issuerData?.status === 'approved') role = 'Verified Issuer';
  else if (issuerData?.status === 'pending') role = 'Pending Issuer';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    // Mock save
    setTimeout(() => {
      setIsSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 1000);
  };

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <User className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Profile Settings</h2>
        <p className="text-slate-500 mb-6">Connect your wallet to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Account Settings</h1>
          <p className="text-slate-500 mt-1">Manage your profile, notifications, and security preferences.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Sidebar Navigation for Settings (Mocked visually) */}
          <div className="space-y-2">
            <Button variant="ghost" className="w-full justify-start bg-indigo-50 text-indigo-700 hover:bg-indigo-100">
              <User className="w-4 h-4 mr-2" /> Profile
            </Button>
            <Button variant="ghost" className="w-full justify-start text-slate-600 hover:bg-slate-100">
              <Bell className="w-4 h-4 mr-2" /> Notifications
            </Button>
            <Button variant="ghost" className="w-full justify-start text-slate-600 hover:bg-slate-100">
              <Shield className="w-4 h-4 mr-2" /> Security
            </Button>
            <Button variant="ghost" className="w-full justify-start text-slate-600 hover:bg-slate-100">
              <Key className="w-4 h-4 mr-2" /> API Keys
            </Button>
          </div>

          {/* Main Settings Content */}
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Your identity on the BlockCreds network.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSave} className="space-y-6">
                  <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                      <Wallet className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Connected Wallet</p>
                      <p className="font-mono text-slate-900 font-semibold">{shortenAddress(account)}</p>
                      <Badge variant="outline" className="mt-1 bg-white">
                        {role}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-900">Display Name</label>
                      <Input 
                        placeholder="e.g. John Doe" 
                        defaultValue={issuerData?.name || ''}
                        disabled={!!issuerData} // Issuers can't easily change name without re-verifying
                      />
                      {issuerData && (
                        <p className="text-xs text-slate-500">As a registered issuer, your name is locked to your verified identity.</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-900">Email Address (Optional)</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input placeholder="john@example.com" type="email" className="pl-9" />
                      </div>
                      <p className="text-xs text-slate-500">Used for notifications about credential issuance and verification requests.</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={isSaving}>
                      {isSaving ? (
                        'Saving...'
                      ) : saved ? (
                        <><CheckCircle2 className="w-4 h-4 mr-2" /> Saved</>
                      ) : (
                        <><Save className="w-4 h-4 mr-2" /> Save Changes</>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-red-600 flex items-center">
                  <Shield className="w-5 h-5 mr-2" /> Danger Zone
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 mb-4">
                  Disconnecting your wallet will clear your current session. You will need to reconnect to access your credentials or issue new ones.
                </p>
                <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                  Disconnect Wallet
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
