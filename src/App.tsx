import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Web3Provider } from './context/Web3Context';
import { Layout } from './components/Layout';
import { Toaster } from 'sonner';
import { Home } from './pages/Home';
import { IssuerDashboard } from './pages/IssuerDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import { VerifierDashboard } from './pages/VerifierDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { PublicCredential } from './pages/PublicCredential';
import { PublicPortfolio } from './pages/PublicPortfolio';
import EmployerDashboard from './pages/EmployerDashboard';
import { Settings } from './pages/Settings';
import { Help } from './pages/Help';
import { Directory } from './pages/Directory';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import JobBoard from './pages/JobBoard';

export default function App() {
  return (
    <Web3Provider>
      <Toaster position="top-right" richColors />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="issuer" element={<IssuerDashboard />} />
            <Route path="student" element={<StudentDashboard />} />
            <Route path="verifier" element={<VerifierDashboard />} />
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="employer" element={<EmployerDashboard />} />
            <Route path="settings" element={<Settings />} />
            <Route path="help" element={<Help />} />
            <Route path="directory" element={<Directory />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="jobs" element={<JobBoard />} />
          </Route>
          {/* Public route without layout sidebar */}
          <Route path="/credential/:hash" element={<PublicCredential />} />
          <Route path="/portfolio/:studentAddress" element={<PublicPortfolio />} />
        </Routes>
      </BrowserRouter>
    </Web3Provider>
  );
}
