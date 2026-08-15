'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ConfirmationSlip } from '@/components/ui/ConfirmationSlip';
import { GALGOTIAS_COURSES } from '@/lib/constants';
import {
  User,
  Sliders,
  Send,
  Users,
  Star,
  Trophy,
  Instagram,
  Linkedin,
  Mail,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

export default function RegisterPage() {
  const [config, setConfig] = useState<any>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);

  // Form Fields State
  const [formData, setFormData] = useState({
    studentName: '',
    course: '',
    admissionNumber: '',
    yearSemester: '1st Year / 1st Sem',
    email: '',
    phone: '',
    clubId: '',
    whyJoin: '',
    agreedToTerms: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedReg, setCompletedReg] = useState<any | null>(null);

  useEffect(() => {
    async function loadPublicConfig() {
      try {
        const res = await fetch('/api/public/config');
        const data = await res.json();
        if (data.success) {
          setConfig(data);
          const defaultClub = data.clubs?.find((c: any) => c.isRegistrationAvailable);
          if (defaultClub) {
            setFormData((prev) => ({ ...prev, clubId: defaultClub.id }));
          }
        }
      } catch (err) {
        console.error('Failed to load config:', err);
      } finally {
        setLoadingConfig(false);
      }
    }
    loadPublicConfig();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!formData.agreedToTerms) {
      setErrorMsg('You must agree to the terms and conditions to proceed.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        studentName: formData.studentName.trim(),
        course: formData.course.trim(),
        admissionNumber: formData.admissionNumber.trim().toUpperCase(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        clubId: formData.clubId,
        customData: {
          yearSemester: formData.yearSemester,
          whyJoin: formData.whyJoin.trim(),
        },
      };

      const res = await fetch('/api/public/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Registration failed. Please check your details.');
      } else if (data.mode === 'PAYMENT_REQUIRED') {
        // Step 1: Create Razorpay Order
        const orderRes = await fetch('/api/payments/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ registrationId: data.registrationId }),
        });

        const orderData = await orderRes.json();
        if (!orderRes.ok || !orderData.success) {
          setErrorMsg(orderData.error || 'Failed to initiate payment gateway.');
          return;
        }

        // Step 2: Dynamically load Razorpay script
        if (typeof window !== 'undefined' && !(window as any).Razorpay) {
          await new Promise<void>((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve();
            document.body.appendChild(script);
          });
        }

        // Step 3: Launch Razorpay Checkout Modal
        const options = {
          key: orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_live_TQ8lDQbXP5xcSQ',
          amount: orderData.amount,
          currency: 'INR',
          name: 'Galgotias Student Council',
          description: `Registration Fee - ${orderData.studentDetails?.clubName}`,
          order_id: orderData.orderId,
          prefill: {
            name: formData.studentName,
            email: formData.email,
            contact: formData.phone,
          },
          theme: {
            color: '#0A192F',
          },
          handler: async function (response: any) {
            try {
              const verifyRes = await fetch('/api/payments/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  orderId: response.razorpay_order_id,
                  paymentId: response.razorpay_payment_id,
                  signature: response.razorpay_signature,
                  registrationId: data.registrationId,
                }),
              });

              const verifyData = await verifyRes.json();
              if (verifyRes.ok && verifyData.success) {
                setCompletedReg(verifyData.registration);
              } else {
                setErrorMsg(verifyData.error || 'Payment verification failed.');
              }
            } catch (err) {
              setErrorMsg('Error verifying payment with server.');
            }
          },
          modal: {
            ondismiss: function () {
              setErrorMsg('Payment was cancelled. Your registration is pending payment.');
            },
          },
        };

        const razorpayInstance = new (window as any).Razorpay(options);
        razorpayInstance.open();
      } else {
        setCompletedReg(data.registration);
      }
    } catch (err) {
      setErrorMsg('A network error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (completedReg) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4 sm:p-8">
        <div className="max-w-3xl w-full space-y-6">
          <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl text-center space-y-2 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-black text-slate-900">Registration Confirmed!</h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Your official student council registration has been verified and stored in the GSC database.
            </p>
          </div>

          <ConfirmationSlip data={completedReg} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center p-3 sm:p-6 lg:p-10 font-sans">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[720px] border border-slate-200/60">
        
        {/* LEFT SIDEBAR PANEL (Dark Navy Branding) */}
        <div className="lg:col-span-4 bg-[#0A192F] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden bg-cover bg-center">
          {/* Subtle Background Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A192F]/95 via-[#0A192F]/90 to-[#0A192F]/98 z-0" />

          {/* Content Wrap */}
          <div className="relative z-10 space-y-8">
            {/* Logo Wreath Shield Emblem */}
            <div className="text-center space-y-3 pt-2">
              <div className="mx-auto w-24 h-24 rounded-full bg-gradient-to-b from-[#112240] to-[#0A192F] border-2 border-[#D4AF37]/40 flex flex-col items-center justify-center shadow-lg relative">
                {/* Wreath Laurel Rings Accent */}
                <div className="absolute inset-1 rounded-full border border-dashed border-[#D4AF37]/30" />
                <span className="font-black text-2xl tracking-wider text-[#D4AF37]">GSC</span>
                <Users className="w-4 h-4 text-slate-300 mt-0.5" />
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-widest font-semibold text-slate-300">
                  Galgotias University
                </p>
                <h2 className="text-lg font-black tracking-wider text-white uppercase mt-0.5">
                  STUDENT COUNCIL
                </h2>
                <div className="w-10 h-0.5 bg-[#D4AF37] mx-auto mt-2 rounded-full" />
              </div>
            </div>

            {/* Hero Copy */}
            <div className="space-y-3 pt-2">
              <h1 className="text-2xl font-black tracking-tight text-white leading-tight">
                Be a Leader.<br />Make an Impact.
              </h1>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                Join the Galgotias University Student Council and be a part of a dynamic community that drives change, organizes events, and represents the voice of students.
              </p>
            </div>

            {/* Value Bullet Points */}
            <div className="space-y-3.5 pt-2 text-xs text-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-[#112240] text-[#D4AF37] flex items-center justify-center shrink-0 border border-[#D4AF37]/20">
                  <Users className="w-3.5 h-3.5" />
                </div>
                <span className="font-medium">Collaborate with passionate students</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-[#112240] text-[#D4AF37] flex items-center justify-center shrink-0 border border-[#D4AF37]/20">
                  <Star className="w-3.5 h-3.5" />
                </div>
                <span className="font-medium">Organize & participate in events</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-[#112240] text-[#D4AF37] flex items-center justify-center shrink-0 border border-[#D4AF37]/20">
                  <Trophy className="w-3.5 h-3.5" />
                </div>
                <span className="font-medium">Enhance leadership & communication skills</span>
              </div>
            </div>
          </div>

          {/* Bottom Social Links */}
          <div className="relative z-10 pt-8 border-t border-slate-800/80 flex items-center justify-center gap-6 text-slate-400">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              <Instagram className="w-4 h-4" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              <Linkedin className="w-4 h-4" />
            </a>
            <a href="mailto:studentcouncil@galgotias.edu.in" className="hover:text-white transition-colors">
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* RIGHT FORM CONTAINER (Clean White) */}
        <div className="lg:col-span-8 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div className="space-y-6">
            {/* Header Title */}
            <div className="text-center space-y-1 pb-2">
              <h2 className="text-2xl font-black text-[#0A192F] tracking-tight">
                Registration Form
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Fill in your details to register
              </p>
            </div>

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-xl text-xs text-rose-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="font-semibold">{errorMsg}</span>
              </div>
            )}

            {loadingConfig ? (
              <div className="py-20 text-center text-xs text-slate-400 animate-pulse space-y-2">
                <Sparkles className="w-6 h-6 text-[#0A192F] mx-auto" />
                <p>Loading portal configuration...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 text-xs">
                {/* SECTION 1: Personal Information */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                    <User className="w-4 h-4 text-[#0A192F]" />
                    <h3 className="font-bold text-slate-900 text-sm">Personal Information</h3>
                  </div>

                  {/* Row 1: Full Name & Course */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        value={formData.studentName}
                        onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                        placeholder="Enter your full name"
                        required
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0A192F] bg-slate-50/30"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Course</label>
                      <div className="relative">
                        <select
                          value={formData.course}
                          onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                          required
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0A192F] bg-white appearance-none pr-8"
                        >
                          <option value="">Select your course</option>
                          {GALGOTIAS_COURSES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Admission Number & Year/Semester */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Admission Number</label>
                      <input
                        type="text"
                        value={formData.admissionNumber}
                        onChange={(e) => setFormData({ ...formData, admissionNumber: e.target.value.toUpperCase() })}
                        placeholder="Enter your admission number"
                        required
                        className="w-full px-3.5 py-2.5 text-xs font-mono uppercase rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0A192F] bg-slate-50/30"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Year / Semester</label>
                      <div className="relative">
                        <select
                          value={formData.yearSemester}
                          onChange={(e) => setFormData({ ...formData, yearSemester: e.target.value })}
                          required
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0A192F] bg-white appearance-none pr-8"
                        >
                          <option value="1st Year / 1st Sem">1st Year / 1st Sem</option>
                          <option value="1st Year / 2nd Sem">1st Year / 2nd Sem</option>
                          <option value="2nd Year / 3rd Sem">2nd Year / 3rd Sem</option>
                          <option value="2nd Year / 4th Sem">2nd Year / 4th Sem</option>
                          <option value="3rd Year / 5th Sem">3rd Year / 5th Sem</option>
                          <option value="3rd Year / 6th Sem">3rd Year / 6th Sem</option>
                          <option value="4th Year / 7th Sem">4th Year / 7th Sem</option>
                          <option value="4th Year / 8th Sem">4th Year / 8th Sem</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Email Address & Phone Number */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="Enter your email address"
                        required
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0A192F] bg-slate-50/30"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                        placeholder="Enter your phone number"
                        maxLength={10}
                        required
                        className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0A192F] bg-slate-50/30"
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 2: Additional Information */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                    <Sliders className="w-4 h-4 text-[#0A192F]" />
                    <h3 className="font-bold text-slate-900 text-sm">Additional Information</h3>
                  </div>

                  {/* Row 4: Department / GSC Club */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Department / GSC Society</label>
                    <div className="relative">
                      <select
                        value={formData.clubId}
                        onChange={(e) => setFormData({ ...formData, clubId: e.target.value })}
                        required
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0A192F] bg-white appearance-none pr-8 font-semibold text-slate-800"
                      >
                        <option value="">Select your department / society</option>
                        {config?.clubs?.map((club: any) => (
                          <option key={club.id} value={club.id} disabled={!club.isRegistrationAvailable}>
                            {club.name} ({club.category}) {!club.isRegistrationAvailable ? ' - [FULL]' : ''}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                    </div>
                  </div>

                  {/* Row 5: Why do you want to join? */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Why do you want to join the Student Council?
                    </label>
                    <textarea
                      rows={3}
                      value={formData.whyJoin}
                      onChange={(e) => setFormData({ ...formData, whyJoin: e.target.value })}
                      placeholder="Write your answer here..."
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0A192F] bg-slate-50/30"
                    />
                  </div>
                </div>

                {/* SECTION 3: Terms & Register Button */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={formData.agreedToTerms}
                      onChange={(e) => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                      className="w-4 h-4 text-[#0A192F] rounded border-slate-300 focus:ring-[#0A192F] cursor-pointer"
                    />
                    <label htmlFor="terms" className="text-xs text-slate-600 font-medium cursor-pointer">
                      I agree to the <span className="text-[#0A192F] font-bold underline">terms and conditions</span>.
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-6 rounded-xl bg-[#0A192F] hover:bg-[#112240] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:bg-slate-300"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Registering...' : 'Register Now'}</span>
                  </button>

                  <div className="text-center text-xs text-slate-500 pt-1">
                    Already registered?{' '}
                    <Link href="/status" className="text-[#0A192F] font-bold hover:underline">
                      Lookup status here
                    </Link>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
