import React from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { HelpCircle, BookOpen, ShieldCheck, Wallet, Building2 } from 'lucide-react';

export function Help() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8">
        
        <div className="text-center space-y-4 mb-12">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-indigo-200">
            <HelpCircle className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Help & FAQ</h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Everything you need to know about using the BlockCreds platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Wallet className="w-5 h-5 mr-2 text-indigo-600" /> For Students
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-slate-600">
              <div>
                <h4 className="font-semibold text-slate-900">How do I receive a credential?</h4>
                <p className="text-sm mt-1">Provide your wallet address (e.g., MetaMask) to your institution. Once they issue the credential, it will automatically appear in your Student Wallet.</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">How do I share my credential?</h4>
                <p className="text-sm mt-1">Go to your Student Wallet, click "Share Proof" on the credential you want to share. You can then copy the public link or show the QR code to an employer.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Building2 className="w-5 h-5 mr-2 text-blue-600" /> For Institutions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-slate-600">
              <div>
                <h4 className="font-semibold text-slate-900">How do I become an issuer?</h4>
                <p className="text-sm mt-1">Connect your wallet, go to the Issuer Portal, and submit a registration request. An administrator will review and approve your institution.</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">Can I revoke a credential?</h4>
                <p className="text-sm mt-1">Yes. In the Issuer Portal, go to "Manage Records". Find the credential and click "Revoke". This will permanently mark the credential as invalid on the blockchain.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <ShieldCheck className="w-5 h-5 mr-2 text-emerald-600" /> For Verifiers (Employers)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-slate-600">
              <div>
                <h4 className="font-semibold text-slate-900">How do I verify a credential?</h4>
                <p className="text-sm mt-1">Ask the student for their public credential link or the cryptographic hash. Enter the hash in the Verifier Portal to instantly check its authenticity and origin.</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">What does "Revoked" mean?</h4>
                <p className="text-sm mt-1">If a credential shows as revoked, it means the issuing institution has explicitly invalidated it (e.g., due to an error or academic misconduct). It should not be accepted as valid proof.</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 p-8 bg-indigo-50 rounded-3xl border border-indigo-100 text-center">
          <BookOpen className="w-8 h-8 text-indigo-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900 mb-2">Still need help?</h3>
          <p className="text-slate-600 mb-6">Our support team is available 24/7 to assist you with any technical issues.</p>
          <a href="mailto:support@blockcreds.edu" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 transition-colors">
            Contact Support
          </a>
        </div>

      </motion.div>
    </div>
  );
}
