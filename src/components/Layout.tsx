import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { Button } from './ui/button';
import { shortenAddress } from '../lib/utils';
import { GraduationCap, Wallet, ShieldCheck, Building2, Menu, X, Home, LayoutDashboard, LogOut, Settings as SettingsIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function Layout() {
  const { account, connectWallet, disconnectWallet, isConnecting } = useWeb3();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/directory', label: 'Directory', icon: Building2 },
    { path: '/issuer', label: 'Issuer Portal', icon: Building2 },
    { path: '/student', label: 'Student Wallet', icon: Wallet },
    { path: '/verifier', label: 'Verifier Portal', icon: ShieldCheck },
    { path: '/admin', label: 'Admin', icon: LayoutDashboard },
    { path: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-50 flex items-center justify-between px-4">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            size="icon" 
            className="mr-2 text-slate-600" 
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </Button>
          <Link to="/" className="flex items-center space-x-2">
            <GraduationCap className="h-6 w-6 text-indigo-600" />
            <span className="font-bold text-lg tracking-tight">BlockCreds</span>
          </Link>
        </div>
        <div>
          {account ? (
            <div className="flex items-center px-3 py-1.5 bg-slate-100 rounded-full text-xs font-mono text-slate-600">
              <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></div>
              {shortenAddress(account)}
            </div>
          ) : (
            <Button onClick={connectWallet} disabled={isConnecting} size="sm" className="text-xs">
              Connect
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-64 bg-white shadow-2xl z-50 lg:hidden flex flex-col"
            >
              <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
                <Link to="/" className="flex items-center space-x-2" onClick={() => setIsMobileMenuOpen(false)}>
                  <GraduationCap className="h-6 w-6 text-indigo-600" />
                  <span className="font-bold text-lg tracking-tight">BlockCreds</span>
                </Link>
                <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)} className="text-slate-500">
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
              <div className="p-4 border-t border-slate-100">
                {account ? (
                  <div className="space-y-3">
                    <div className="flex items-center px-3 py-2 bg-slate-50 rounded-lg text-sm font-mono text-slate-600 border border-slate-200">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></div>
                      {shortenAddress(account)}
                    </div>
                    <Button variant="outline" className="w-full justify-start text-slate-600" onClick={() => { disconnectWallet(); setIsMobileMenuOpen(false); }}>
                      <LogOut className="w-4 h-4 mr-2" /> Disconnect
                    </Button>
                  </div>
                ) : (
                  <Button onClick={() => { connectWallet(); setIsMobileMenuOpen(false); }} disabled={isConnecting} className="w-full">
                    {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                  </Button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200 z-30 shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <Link to="/" className="flex items-center space-x-2">
            <GraduationCap className="h-8 w-8 text-indigo-600" />
            <span className="font-bold text-xl tracking-tight">BlockCreds</span>
          </Link>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 px-2">Navigation</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-100' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          {account ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-3 py-2 bg-white rounded-lg text-sm font-mono text-slate-700 border border-slate-200 shadow-sm">
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                  {shortenAddress(account)}
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full text-slate-600 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors" onClick={disconnectWallet}>
                <LogOut className="w-4 h-4 mr-2" /> Disconnect
              </Button>
            </div>
          ) : (
            <Button onClick={connectWallet} disabled={isConnecting} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20">
              {isConnecting ? 'Connecting...' : 'Connect Wallet'}
            </Button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden pt-16 lg:pt-0 relative">
        <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col">
          <div className="max-w-7xl mx-auto w-full flex-grow">
            <Outlet />
          </div>
          
          {/* Footer */}
          <footer className="mt-12 py-6 border-t border-slate-200 text-center text-slate-500 text-sm">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center px-4">
              <p>© {new Date().getFullYear()} BlockCreds. All rights reserved.</p>
              <div className="flex space-x-4 mt-4 md:mt-0">
                <Link to="/help" className="hover:text-indigo-600 transition-colors">Help & FAQ</Link>
                <Link to="/privacy" className="hover:text-indigo-600 transition-colors">Privacy Policy</Link>
                <Link to="/terms" className="hover:text-indigo-600 transition-colors">Terms of Service</Link>
              </div>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
