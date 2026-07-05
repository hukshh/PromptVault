import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Container from './Container';
import Button from './Button';
import { Menu, X, Search, ChevronDown, User, Layout, Settings, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchVal, setSearchVal] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/marketplace?search=${encodeURIComponent(searchVal.trim())}`);
      setSearchVal('');
      setMobileMenuOpen(false);
    }
  };

  const triggerLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-dark-bg/85 backdrop-blur-md border-b border-dark-border">
      <Container size="xl">
        <div className="flex items-center justify-between h-16 md:h-20 gap-4">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="text-2xl">⚡</span>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-brand-400 to-purple-500 bg-clip-text text-transparent">
              PromptHub AI
            </span>
          </Link>

          {/* Search bar - Desktop */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative max-w-md w-full">
            <Search className="absolute left-3 w-4 h-4 text-dark-muted" />
            <input
              type="text"
              placeholder="Search prompts, categories, tags..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-dark-card border border-dark-border text-gray-100 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 placeholder-dark-muted transition duration-200"
            />
          </form>

          {/* Nav links - Desktop */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/marketplace" className="text-sm font-semibold text-gray-300 hover:text-brand-400 transition">
              Marketplace
            </Link>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-dark-border bg-dark-card hover:border-brand-500/50 transition focus:outline-none"
                >
                  <div className="w-6 h-6 rounded-full bg-brand-600 flex items-center justify-center text-xs font-bold text-white uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <span className="text-xs font-medium text-gray-200 max-w-[100px] truncate">{user.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-dark-muted" />
                </button>

                {dropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)}></div>
                    <div className="absolute right-0 mt-2 w-52 bg-dark-card border border-dark-border rounded-2xl p-2 shadow-2xl z-20 animate-in fade-in slide-in-from-top-1 duration-200">
                      <div className="px-3 py-2 border-b border-dark-border mb-1">
                        <p className="text-xs font-semibold text-gray-200 truncate">{user.name}</p>
                        <p className="text-[10px] text-dark-muted truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-gray-300 hover:text-brand-400 hover:bg-dark-border/20 rounded-xl transition"
                      >
                        <User className="w-4 h-4" /> My Profile
                      </Link>
                      <Link
                        to="/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-gray-300 hover:text-brand-400 hover:bg-dark-border/20 rounded-xl transition"
                      >
                        <Layout className="w-4 h-4" /> Dashboard
                      </Link>
                      <Link
                        to="/settings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-gray-300 hover:text-brand-400 hover:bg-dark-border/20 rounded-xl transition"
                      >
                        <Settings className="w-4 h-4" /> Settings
                      </Link>
                      <button
                        onClick={triggerLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 rounded-xl transition text-left"
                      >
                        <LogOut className="w-4 h-4" /> Log Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-xs font-bold text-gray-300 hover:text-white px-4 py-2 transition">
                  Sign In
                </Link>
                <Button size="sm" onClick={() => navigate('/register')}>
                  Register
                </Button>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-300 hover:text-white hover:bg-dark-border/20 rounded-xl focus:outline-none transition"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

        </div>
      </Container>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-dark-bg border-b border-dark-border p-4 space-y-4 animate-in slide-in-from-top duration-300">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <Search className="absolute left-3 w-4 h-4 text-dark-muted top-3" />
            <input
              type="text"
              placeholder="Search prompts, categories, tags..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-dark-card border border-dark-border text-gray-100 rounded-xl focus:outline-none"
            />
          </form>

          <nav className="flex flex-col gap-2">
            <Link
              to="/marketplace"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 text-sm font-semibold text-gray-300 hover:text-brand-400 hover:bg-dark-border/20 rounded-xl transition"
            >
              Marketplace
            </Link>

            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 text-sm font-semibold text-gray-300 hover:text-brand-400 hover:bg-dark-border/20 rounded-xl transition"
                >
                  My Profile
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 text-sm font-semibold text-gray-300 hover:text-brand-400 hover:bg-dark-border/20 rounded-xl transition"
                >
                  Dashboard
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 text-sm font-semibold text-gray-300 hover:text-brand-400 hover:bg-dark-border/20 rounded-xl transition"
                >
                  Settings
                </Link>
                <button
                  onClick={triggerLogout}
                  className="w-full text-left px-3 py-2.5 text-sm font-semibold text-rose-400 hover:bg-rose-500/10 rounded-xl transition"
                >
                  Log Out
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-2 border-t border-dark-border">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center px-4 py-2.5 text-sm font-bold text-gray-300 hover:text-white transition"
                >
                  Sign In
                </Link>
                <Button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/register');
                  }}
                >
                  Register
                </Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
