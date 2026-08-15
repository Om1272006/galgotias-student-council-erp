import React from 'react';
import Link from 'next/link';
import { Shield, Sparkles, Building2, MapPin, Mail, Phone } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#071324] text-slate-400 text-sm border-t border-slate-800 no-print mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Institutional info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center font-black text-[#0E2442] text-lg">
                GSC
              </div>
              <div>
                <h3 className="text-white font-bold text-base">Galgotias Student Council</h3>
                <p className="text-xs text-amber-300">Galgotias University • Greater Noida</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              The official representative and governance body managing student activities, clubs, flagship cultural fests, literary conferences, and technical symposiums across Galgotias University campus.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, UP, India</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Quick Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-amber-300 transition-colors">Council Home</Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-amber-300 transition-colors">Student Registration</Link>
              </li>
              <li>
                <Link href="/status" className="hover:text-amber-300 transition-colors">Registration Status Lookup</Link>
              </li>
              <li>
                <Link href="/clubs" className="hover:text-amber-300 transition-colors">Official Clubs Directory</Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-amber-300 transition-colors">Core Admin & Club Head ERP</Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Official Clubs */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">GSC Official Clubs</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• Stage Management Team</li>
              <li>• Noteveda – Music Society</li>
              <li>• G-Post – E-Magazine</li>
              <li>• CamCircle – Photography</li>
              <li>• Lingo Freaks – Literature</li>
              <li>• Graphex – Design & Media</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 Galgotias Student Council. Galgotias University. All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <span className="text-slate-500">Official Institutional Portal</span>
            <span>•</span>
            <Link href="/login" className="hover:text-amber-300 flex items-center gap-1">
              <Shield className="w-3 h-3" />
              <span>Admin Access</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
