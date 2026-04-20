import React from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, Eye, FileText } from 'lucide-react';

export function Privacy() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto py-12 px-4 sm:px-6"
    >
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-600 mb-6">
          <Shield className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Privacy Policy</h1>
        <p className="text-lg text-slate-600">Last updated: March 20, 2026</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 md:p-12 shadow-sm space-y-8">
        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center">
            <Eye className="w-6 h-6 mr-2 text-indigo-600" />
            1. Information We Collect
          </h2>
          <p className="text-slate-600 leading-relaxed mb-4">
            BlockCreds is a decentralized platform. We minimize the collection of personal data. However, to provide our services, we may collect:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-slate-600">
            <li><strong>Wallet Addresses:</strong> Public blockchain addresses used to identify issuers and students.</li>
            <li><strong>Credential Data:</strong> Information provided by institutions for the purpose of issuing verifiable credentials (e.g., name, degree title, graduation date).</li>
            <li><strong>Usage Data:</strong> Anonymous technical information about how you interact with our application.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center">
            <Lock className="w-6 h-6 mr-2 text-indigo-600" />
            2. How We Use Your Information
          </h2>
          <p className="text-slate-600 leading-relaxed">
            We use the collected information solely to facilitate the issuance, storage, and verification of academic credentials on the blockchain. We do not sell your personal information to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center">
            <FileText className="w-6 h-6 mr-2 text-indigo-600" />
            3. Blockchain Transparency
          </h2>
          <p className="text-slate-600 leading-relaxed">
            Please be aware that data recorded on the blockchain is immutable and publicly accessible. While we use IPFS for data storage and only record hashes on-chain, the underlying data shared via verification links is public by design.
          </p>
        </section>

        <section className="pt-8 border-t border-slate-100">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Contact Us</h2>
          <p className="text-slate-600">
            If you have any questions about this Privacy Policy, please contact us at privacy@blockcreds.io.
          </p>
        </section>
      </div>
    </motion.div>
  );
}
