import React from 'react';
import { motion } from 'motion/react';
import { FileText, CheckCircle2, AlertCircle, Info } from 'lucide-react';

export function Terms() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto py-12 px-4 sm:px-6"
    >
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-600 mb-6">
          <FileText className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Terms of Service</h1>
        <p className="text-lg text-slate-600">Last updated: March 20, 2026</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 md:p-12 shadow-sm space-y-8">
        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center">
            <Info className="w-6 h-6 mr-2 text-indigo-600" />
            1. Acceptance of Terms
          </h2>
          <p className="text-slate-600 leading-relaxed">
            By accessing or using the BlockCreds platform, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center">
            <CheckCircle2 className="w-6 h-6 mr-2 text-indigo-600" />
            2. User Responsibilities
          </h2>
          <ul className="list-disc pl-6 space-y-2 text-slate-600">
            <li><strong>Issuers:</strong> You must be an authorized representative of a legitimate educational institution. You are responsible for the accuracy of the credentials you issue.</li>
            <li><strong>Students:</strong> You are responsible for maintaining the security of your wallet and private keys.</li>
            <li><strong>Verifiers:</strong> You understand that verification results are based on data recorded on the blockchain and IPFS.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center">
            <AlertCircle className="w-6 h-6 mr-2 text-indigo-600" />
            3. Disclaimer of Warranties
          </h2>
          <p className="text-slate-600 leading-relaxed">
            BlockCreds is provided "as is" and "as available" without any warranties of any kind, either express or implied. We do not guarantee the continuous availability of the blockchain or IPFS networks.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center">
            <FileText className="w-6 h-6 mr-2 text-indigo-600" />
            4. Limitation of Liability
          </h2>
          <p className="text-slate-600 leading-relaxed">
            In no event shall BlockCreds be liable for any indirect, incidental, special, or consequential damages arising out of or in connection with your use of the platform.
          </p>
        </section>

        <section className="pt-8 border-t border-slate-100">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Contact Us</h2>
          <p className="text-slate-600">
            If you have any questions about these Terms of Service, please contact us at legal@blockcreds.io.
          </p>
        </section>
      </div>
    </motion.div>
  );
}
