'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Shield, ArrowRight, Award, Compass, Search } from 'lucide-react';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/clubs', label: 'Clubs & Teams', icon: Compass },
    { href: '/status', label: 'Check Status', icon: Search },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-[#0E2442] border-b border-[#1A3F6E] shadow-lg text-white">
      {/* Top micro-bar with University identity */}
      <div className="bg-[#071324] px-4 py-1 text-center text-[11px] font-medium tracking-wide text-slate-300 border-b border-white/5">
        <span>Official Student Council ERP • <strong>Galgotias University</strong></span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Emblem */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center font-black text-[#0E2442] text-lg shadow-md group-hover:scale-105 transition-transform">
              GSC
            </div>
            <div>
              <div className="font-black text-base sm:text-lg tracking-tight text-white flex items-center gap-1.5">
                <span>Galgotias Student Council</span>
              </div>
              <p className="text-[11px] text-amber-300 font-medium tracking-wider uppercase">
                Student Registration Portal
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  isActive(link.href)
                    ? 'bg-white/15 text-amber-300'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Action CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              <span>Portal Login</span>
            </Link>

            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-[#0E2442] rounded-lg shadow-md hover:shadow-amber-500/20 transition-all active:scale-95"
            >
              <span>Register Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/register"
              className="px-3 py-1.5 text-xs font-bold bg-amber-400 text-[#0E2442] rounded-lg"
            >
              Register
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              aria-label="Toggle Navigation Menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="md:hidden bg-[#071324] border-t border-white/10 px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={`block px-4 py-2.5 rounded-lg text-sm font-semibold ${
                isActive(link.href)
                  ? 'bg-amber-400/20 text-amber-300 font-bold'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-200 bg-white/10 rounded-lg"
            >
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin / Club Head Login</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
