import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useWeb3 } from '../context/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { User, Mail, Bell, Shield, Key, Wallet, Save, CheckCircle2, Settings as SettingsIcon } from 'lucide-react';
import { shortenAddress } from '../lib/utils';

export function Settings() {
  const { account, registeredIssuers, registeredStudents, isAdmin, updateIssuer, updateStudent, disconnectWallet } = useWeb3();
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security' | 'api'>('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [notificationSettings, setNotificationSettings] = useState({
    issuance: true,
    verification: true,
    updates: false,
    security: true
  });

  const [securitySettings, setSecuritySettings] = useState({
    twoFactor: false,
    sessionTimeout: true
  });

  const [apiKeys, setApiKeys] = useState([
    { id: '1', name: 'Production API Key', key: 'bk_live_51M8f7G2eR9p0k4j7h2l5m8n1o4p7q0r3s', created: 'Oct 12, 2025', status: 'Active' }
  ]);

  const issuerData = account ? registeredIssuers[account.toLowerCase()] : null;
  const studentData = account ? registeredStudents[account.toLowerCase()] : null;

  const [formData, setFormData] = useState({
    name: issuerData?.name || studentData?.name || '',
    email: issuerData?.contactEmail || studentData?.email || '',
    bio: studentData?.bio || '',
  });

  let role = 'Student / User';
  if (isAdmin) role = 'System Administrator';
  else if (issuerData?.status === 'approved') role = 'Verified Issuer';
  else if (issuerData?.status === 'pending') role = 'Pending Issuer';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;
    
    setIsSaving(true);
    try {
      if (issuerData) {
        await updateIssuer(account, { contactEmail: formData.email });
      } else if (studentData) {
        await updateStudent(account, { name: formData.name, email: formData.email, bio: formData.bio });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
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
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full space-y-8">
        
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-md flex items-center justify-center mb-5 border border-blue-100 mx-auto">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700 mb-2">Account administration</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Account Settings</h1>
          <p className="text-slate-500 mt-3 max-w-2xl mx-auto">Manage your profile, notifications, and security preferences.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-8 w-full">
          {/* Sidebar Navigation */}
          <div className="space-y-2">
            <Button 
              variant="ghost" 
              className={`w-full justify-start ${activeTab === 'profile' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}
              onClick={() => setActiveTab('profile')}
            >
              <User className="w-4 h-4 mr-2" /> Profile
            </Button>
            <Button 
              variant="ghost" 
              className={`w-full justify-start ${activeTab === 'notifications' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}
              onClick={() => setActiveTab('notifications')}
            >
              <Bell className="w-4 h-4 mr-2" /> Notifications
            </Button>
            <Button 
              variant="ghost" 
              className={`w-full justify-start ${activeTab === 'security' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}
              onClick={() => setActiveTab('security')}
            >
              <Shield className="w-4 h-4 mr-2" /> Security
            </Button>
            <Button 
              variant="ghost" 
              className={`w-full justify-start ${activeTab === 'api' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}
              onClick={() => setActiveTab('api')}
            >
              <Key className="w-4 h-4 mr-2" /> API Keys
            </Button>
          </div>

          {/* Main Settings Content */}
          <div className="space-y-6 min-w-0">
            {activeTab === 'profile' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>Your identity on the BlockCreds network.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSave} className="space-y-6">
                      <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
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
                            placeholder="e.g. Edwin Msilimba" 
                            value={formData.name}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                            disabled={!!issuerData}
                          />
                          {issuerData && (
                            <p className="text-xs text-slate-500">As a registered issuer, your name is locked to your verified identity.</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium text-slate-900">Email Address</label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input 
                              placeholder="john@example.com" 
                              type="email" 
                              className="pl-9" 
                              value={formData.email}
                              onChange={e => setFormData({...formData, email: e.target.value})}
                            />
                          </div>
                          <p className="text-xs text-slate-500">Used for notifications about credential issuance and verification requests.</p>
                        </div>

                        {studentData && (
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-900">Bio</label>
                            <Input 
                              placeholder="Tell us about yourself..." 
                              value={formData.bio}
                              onChange={e => setFormData({...formData, bio: e.target.value})}
                            />
                          </div>
                        )}
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex justify-end">
                        <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isSaving}>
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
                    <Button 
                      variant="outline" 
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => disconnectWallet()}
                    >
                      Disconnect Wallet
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'notifications' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Notification Preferences</CardTitle>
                    <CardDescription>Control how you receive updates from BlockCreds.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { id: 'issuance', title: 'Credential Issuance', desc: 'Get notified when a new credential is issued to you.' },
                      { id: 'verification', title: 'Verification Requests', desc: 'Get notified when someone requests to verify your credentials.' },
                      { id: 'updates', title: 'System Updates', desc: 'Stay informed about new features and maintenance.' },
                      { id: 'security', title: 'Security Alerts', desc: 'Important alerts about your account security.' }
                    ].map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                        <div>
                          <p className="text-sm font-bold text-slate-900">{item.title}</p>
                          <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>
                        <button 
                          onClick={() => setNotificationSettings(prev => ({ ...prev, [item.id]: !prev[item.id as keyof typeof prev] }))}
                          className={`w-10 h-5 rounded-full relative transition-colors duration-200 ${notificationSettings[item.id as keyof typeof notificationSettings] ? 'bg-blue-600' : 'bg-slate-300'}`}
                        >
                          <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all duration-200 ${notificationSettings[item.id as keyof typeof notificationSettings] ? 'right-1' : 'left-1'}`} />
                        </button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'security' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Local Blockchain Setup</CardTitle>
                    <CardDescription>Configure your connection to a local Ganache instance.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-900">Smart Contract Address</label>
                      <Input 
                        placeholder="0x..." 
                        defaultValue={localStorage.getItem('blockcreds_contract_address') || ''}
                        onChange={(e) => {
                          localStorage.setItem('blockcreds_contract_address', e.target.value);
                        }}
                      />
                      <p className="text-xs text-slate-500">
                        Deploy the `BlockCreds.sol` contract to your local Ganache network and paste the deployed address here.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Security Settings</CardTitle>
                    <CardDescription>Enhance the security of your BlockCreds account.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 flex items-start space-x-3">
                      <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-blue-900">Blockchain-Based Security</p>
                        <p className="text-xs text-blue-700 mt-1">
                          Your account is secured by your private key. Never share your seed phrase or private key with anyone.
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                        <div>
                          <p className="text-sm font-bold text-slate-900">Two-Factor Authentication</p>
                          <p className="text-xs text-slate-500">Add an extra layer of security to sensitive actions.</p>
                        </div>
                        <Button 
                          variant={securitySettings.twoFactor ? "outline" : "default"} 
                          size="sm"
                          onClick={() => setSecuritySettings(prev => ({ ...prev, twoFactor: !prev.twoFactor }))}
                          className={securitySettings.twoFactor ? "text-red-600 border-red-200" : "bg-blue-600"}
                        >
                          {securitySettings.twoFactor ? 'Disable' : 'Enable'}
                        </Button>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                        <div>
                          <p className="text-sm font-bold text-slate-900">Session Timeout</p>
                          <p className="text-xs text-slate-500">Automatically disconnect after 30 minutes of inactivity.</p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSecuritySettings(prev => ({ ...prev, sessionTimeout: !prev.sessionTimeout }))}
                        >
                          {securitySettings.sessionTimeout ? 'Enabled' : 'Disabled'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'api' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>API Access</CardTitle>
                    <CardDescription>Manage API keys for programmatic access to BlockCreds.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {apiKeys.map((key) => (
                      <div key={key.id} className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                        <div className="flex items-center justify-between mb-4">
                          <p className="text-sm font-bold text-slate-900">{key.name}</p>
                          <Badge className="bg-blue-50 text-blue-700 border-blue-100">{key.status}</Badge>
                        </div>
                        <div className="flex space-x-2">
                          <Input readOnly value={key.key} className="font-mono text-xs bg-white" />
                          <Button variant="outline" size="sm" onClick={() => {
                            navigator.clipboard.writeText(key.key);
                            alert('API Key copied to clipboard');
                          }}><Key className="w-4 h-4" /></Button>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-2">Created on {key.created}</p>
                      </div>
                    ))}

                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      onClick={() => {
                        const newKey = {
                          id: Math.random().toString(36).substring(7),
                          name: `API Key ${apiKeys.length + 1}`,
                          key: `bk_live_${Math.random().toString(36).substring(2, 32)}`,
                          created: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                          status: 'Active'
                        };
                        setApiKeys([...apiKeys, newKey]);
                      }}
                    >
                      Generate New API Key
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
