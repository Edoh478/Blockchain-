import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { Button } from './ui/button';
import { shortenAddress } from '../lib/utils';
import { GraduationCap, Wallet, ShieldCheck, Building2, Menu, X, Home, LayoutDashboard, LogOut, Settings as SettingsIcon, Loader2, AlertCircle, Briefcase, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function Layout() {
  const { account, connectWallet, disconnectWallet, isConnecting, error, isDemoMode } = useWeb3();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/directory', label: 'Directory', icon: Building2 },
    { path: '/issuer', label: 'Issuer Portal', icon: Building2 },
    { path: '/student', label: 'Student Wallet', icon: Wallet },
    { path: '/jobs', label: 'Job Board', icon: Briefcase },
    { path: '/verifier', label: 'Verifier Portal', icon: ShieldCheck },
    { path: '/employer', label: 'Employer Portal', icon: Building2 },
    { path: '/admin', label: 'Admin', icon: LayoutDashboard },
    { path: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  const isDashboardRoute = ['/admin', '/issuer', '/student', '/verifier', '/employer'].some(
    route => location.pathname === route || location.pathname.startsWith(route + '/')
  );
  const isLandingPage = location.pathname === '/';

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-300 overflow-hidden">
      
      {/* Universal Header (Mobile & Desktop) */}
      <div
        className={`fixed top-0 left-0 right-0 h-16 z-50 flex items-center justify-between px-6 transition-all duration-300 ${
          isLandingPage
            ? 'bg-white/15 dark:bg-slate-950/15 backdrop-blur-xl backdrop-saturate-125 border-b border-white/25 dark:border-white/5 shadow-[0_6px_24px_rgba(15,23,42,0.04)]'
            : 'bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
        }`}
      >
        <div className="flex items-center space-x-6">
          {/* Hamburger Menu (Only shown on mobile and not on dashboard routes since they have local menu triggers) */}
          {!isDashboardRoute && (
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden mr-1 text-slate-600 dark:text-slate-400" 
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </Button>
          )}
          
          <Link to="/" className="flex items-center space-x-2 shrink-0">
            <GraduationCap className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <span className="font-bold text-lg tracking-tight dark:text-white">BlockCreds</span>
          </Link>

          {/* Desktop Top Navigation Links (Hidden on Dashboard Routes for clean layout) */}
          {!isDashboardRoute && (
            <nav className="hidden md:flex items-center space-x-1">
              <Link 
                to="/" 
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === '/' 
                    ? 'bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-slate-100' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                Home
              </Link>
              <Link 
                to="/directory" 
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname.startsWith('/directory') 
                    ? 'bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-slate-100' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                Directory
              </Link>
              <Link 
                to="/jobs" 
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname.startsWith('/jobs') 
                    ? 'bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-slate-100' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                Job Board
              </Link>
              <Link 
                to="/help" 
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname.startsWith('/help') 
                    ? 'bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-slate-100' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                Help
              </Link>

              {/* Dashboards Dropdown */}
              <div className="relative group ml-1">
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50/70 dark:hover:bg-blue-950/30 transition-colors">
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboards</span>
                  <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-180" />
                </button>
                <div className="absolute left-0 mt-1 w-52 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/60 dark:border-slate-700/60 rounded-xl shadow-xl py-1.5 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-1 group-hover:translate-y-0">
                  <Link to="/issuer" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors">
                    <Building2 className="w-4 h-4 text-blue-500" /> Issuer Portal
                  </Link>
                  <Link to="/student" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors">
                    <Wallet className="w-4 h-4 text-blue-500" /> Student Wallet
                  </Link>
                  <Link to="/employer" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors">
                    <Briefcase className="w-4 h-4 text-blue-500" /> Employer Portal
                  </Link>
                  <Link to="/verifier" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors">
                    <ShieldCheck className="w-4 h-4 text-blue-500" /> Verifier Portal
                  </Link>
                  <Link to="/admin" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors">
                    <LayoutDashboard className="w-4 h-4 text-blue-500" /> Admin Panel
                  </Link>
                  <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
                  <Link to="/settings" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors">
                    <SettingsIcon className="w-4 h-4 text-slate-400" /> Settings
                  </Link>
                </div>
              </div>
            </nav>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {account ? (
            <div className="flex items-center space-x-3">
              <div className="hidden sm:block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                {isDemoMode ? 'Demo' : 'Web3'}
              </div>
              <div className="flex items-center px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-mono text-slate-600 dark:text-slate-300">
                <div className={`w-2 h-2 rounded-full mr-2 ${isDemoMode ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
                {shortenAddress(account)}
              </div>
              {/* Desktop Logout Button */}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={disconnectWallet}
                className="hidden md:flex text-xs text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20"
              >
                <LogOut className="w-3.5 h-3.5 mr-1" />
                Disconnect
              </Button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Button onClick={() => connectWallet('demo')} disabled={isConnecting} variant="outline" size="sm" className="text-xs">
                Demo
              </Button>
              <Button onClick={() => connectWallet('web3')} disabled={isConnecting} size="sm" className="text-xs">
                {isConnecting ? (
                  <>
                    <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                    Connecting
                  </>
                ) : (
                  'Connect'
                )}
              </Button>
              {error && !isMobileMenuOpen && (
                <div className="absolute top-16 right-4 mt-2 p-2 bg-red-50 border border-red-200 rounded-md text-[10px] text-red-600 flex items-center shadow-sm z-50">
                  <AlertCircle className="w-3 h-3 mr-1 shrink-0" />
                  {error}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar Overlay (Mobile & Desktop) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col"
            >
              <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800">
                <Link to="/" className="flex items-center space-x-2" onClick={() => setIsMobileMenuOpen(false)}>
                  <GraduationCap className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  <span className="font-bold text-lg tracking-tight dark:text-white">BlockCreds</span>
                </Link>
                <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)} className="text-slate-500 dark:text-slate-400">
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
                        isActive 
                          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' 
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
              <div className="p-4 border-t border-slate-100 dark:border-slate-800">
                {account ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center text-sm font-mono text-slate-600 dark:text-slate-300">
                        <div className={`w-2 h-2 rounded-full mr-2 ${isDemoMode ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
                        {shortenAddress(account)}
                      </div>
                      <div className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                        {isDemoMode ? 'Demo' : 'Web3'}
                      </div>
                    </div>
                    <Button variant="outline" className="w-full justify-start text-slate-600 dark:text-slate-400 dark:border-slate-700 dark:hover:bg-slate-800" onClick={() => { disconnectWallet(); setIsMobileMenuOpen(false); }}>
                      <LogOut className="w-4 h-4 mr-2" /> Disconnect
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Button 
                      onClick={() => { connectWallet('demo'); }} 
                      disabled={isConnecting} 
                      variant="outline"
                      className="w-full"
                    >
                      Demo Mode
                    </Button>
                    <Button 
                      onClick={() => { connectWallet('web3'); }} 
                      disabled={isConnecting} 
                      className="w-full"
                    >
                      {isConnecting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        'Connect Wallet'
                      )}
                    </Button>
                    {error && (
                      <div className="p-2 bg-red-50 border border-red-100 rounded-lg text-xs text-red-600 flex items-start">
                        <AlertCircle className="w-3.5 h-3.5 mr-2 mt-0.5 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className={`flex-1 flex flex-col min-w-0 overflow-hidden relative ${isLandingPage ? 'pt-0' : 'pt-16'}`}>
        {isDashboardRoute ? (
          <div className="flex-1 flex flex-col overflow-y-auto">
            <Outlet />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto flex flex-col">
            <div className="w-full flex-grow">
              <Outlet />
            </div>
            
            {/* Footer */}
            <footer className="mt-12 py-6 border-t border-slate-200 dark:border-slate-800 text-center text-slate-500 dark:text-slate-400 text-sm">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center px-6">
                <p>© {new Date().getFullYear()} BlockCreds. All rights reserved.</p>
                <div className="flex space-x-4 mt-4 md:mt-0">
                  <Link to="/help" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Help & FAQ</Link>
                  <Link to="/privacy" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Privacy Policy</Link>
                  <Link to="/terms" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Terms of Service</Link>
                </div>
              </div>
            </footer>
          </div>
        )}
      </main>
    </div>
  );
}
