'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Send,
  Instagram,
  Phone,
  Mail,
  Clock,
  ChevronDown,
  MapPin,
  Check,
  Ruler,
} from 'lucide-react';
import { BUSINESS } from '@/lib/business';
import { getSizeChartForProduct } from '@/lib/sizeCharts';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { FadeIn, VORTX_EASE } from '@/components/ui/Motion';
import { AmbientVideo } from '@/components/ui/AmbientVideo';

const SIZE_GUIDE_TABS = [
  { id: 'oversized-tee', label: 'Oversized Tee', query: 'oversized tee' },
  { id: 'joggers', label: 'Relaxed Joggers', query: 'jogger' },
  { id: 'cut-sleeve', label: 'Cut-Sleeve Tank', query: 'cut-sleeve tank' },
  { id: 'shorts', label: '2-in-1 Shorts', query: '2-in-1 shorts' },
];

export default function AboutPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [contactError, setContactError] = useState('');

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeSizeChart, setActiveSizeChart] = useState(SIZE_GUIDE_TABS[0].id);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message || sending) return;
    setSending(true);
    setContactError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'contact', name, email, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not send your message.');
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
      setTimeout(() => setSubmitted(false), 6000);
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Could not send your message.');
    } finally {
      setSending(false);
    }
  };

  const faqs = [
    {
      q: 'How does the pre-order system work?',
      a: 'For limited-drop activewear, VORTX lets you reserve pieces ahead of general stock arrival. Each pre-order displays its estimated dispatch date on the product page, and your order is prioritized in the release queue.',
    },
    {
      q: 'Which payment methods are supported?',
      a: 'Online payments are processed securely through Razorpay — supporting Credit & Debit Cards, UPI (GPay, PhonePe, Paytm, BHIM), and Net Banking. Cash on Delivery (COD) is also available.',
    },
    {
      q: 'What is your shipping & delivery timeline?',
      a: `Orders are dispatched within ${BUSINESS.dispatchDays} and typically delivered within ${BUSINESS.deliveryDays} across India. Shipping is ₹${BUSINESS.shippingFee}, and free on orders above ₹${BUSINESS.freeShippingAbove.toLocaleString('en-IN')}.`,
    },
    {
      q: 'What is your return & exchange policy?',
      a: `We offer a ${BUSINESS.returnWindowDays}-day return window on standard in-stock items. Garments must be unused, unwashed, with tags and original packaging intact. Damaged or incorrect items are replaced at zero cost.`,
    },
    {
      q: 'How do I track my order status?',
      a: 'Once dispatched, you receive courier and tracking credentials by email. You can also view live order milestones anytime inside your VORTX Profile under Order History.',
    },
  ];

  const currentChartQuery =
    SIZE_GUIDE_TABS.find((t) => t.id === activeSizeChart)?.query || 'oversized tee';
  const currentChart = getSizeChartForProduct(currentChartQuery);

  return (
    <div className="bg-vortx-black min-h-screen text-vortx-white">
      {/* 1. SPLIT EDITORIAL BRAND HERO */}
      <section className="border-b border-vortx-white/10 bg-vortx-black">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[540px]">
          <div className="lg:col-span-6 flex flex-col justify-center px-5 sm:px-10 lg:px-14 py-14 sm:py-20 space-y-5">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-2 h-2 bg-vortx-red" />
              <span className="font-mono text-2xs uppercase tracking-[0.24em] text-vortx-gray">
                About VORTX
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-black tracking-tight uppercase leading-[0.94] text-vortx-white">
              For Warriors,
              <br />
              Not Watchers.
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-vortx-gray leading-relaxed max-w-xl">
              VORTX was built with a single directive: design disciplined, performance-driven activewear for hybrid athletes who train across strength, running, and functional conditioning.
            </p>
          </div>
          <div className="lg:col-span-6 relative aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto bg-vortx-gray-dark overflow-hidden lg:border-l border-vortx-white/10">
            <AmbientVideo
              src="/videos/vortx-compression-detail.mp4"
              poster="/videos/vortx-compression-detail.jpg"
              ariaLabel="VORTX performance apparel in motion"
              priority
              clickToToggle
              className="object-center"
            />
          </div>
        </div>
      </section>

      {/* 2. BRAND POSITIONING PILLARS */}
      <section className="py-14 sm:py-24 border-b border-vortx-white/10 bg-vortx-dark/30">
        <div className="vortx-container grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              index: '01',
              title: 'Hybrid Utility',
              body: 'Apparel engineered for athletes who refuse to choose between heavy barbell work and high-output miles.',
            },
            {
              index: '02',
              title: 'Structural Minimalism',
              body: 'Clean architectural silhouettes, deliberate proportion, and restrained branding built to command both the floor and the street.',
            },
            {
              index: '03',
              title: 'Zero Concessions',
              body: 'Every garment measurement, seam, and cut is evaluated around real range of motion rather than disposable gym trends.',
            },
          ].map((item, idx) => (
            <FadeIn
              key={item.index}
              delay={idx * 0.08}
              className="border-t border-vortx-white/15 pt-6 space-y-3"
            >
              <span className="font-mono text-2xs text-vortx-red font-semibold">{item.index}</span>
              <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-vortx-white">
                {item.title}
              </h2>
              <p className="text-sm text-vortx-gray leading-relaxed">{item.body}</p>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* 3. GARMENT SIZE GUIDE */}
      <section id="size-guide" className="py-14 sm:py-24 border-b border-vortx-white/10 scroll-mt-24">
        <div className="vortx-container max-w-4xl space-y-8">
          <SectionHeader
            eyebrow="Garment Measurements"
            title="Size Guide"
            subtitle="All measurements are in inches, taken directly from VORTX garment spec sheets."
          />

          <div className="flex flex-wrap gap-2">
            {SIZE_GUIDE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSizeChart(tab.id)}
                className={`px-3.5 sm:px-4 py-2.5 border font-mono text-2xs font-semibold uppercase tracking-widest transition ${
                  activeSizeChart === tab.id
                    ? 'border-vortx-white bg-vortx-white text-vortx-black'
                    : 'border-vortx-white/15 text-vortx-gray hover:text-vortx-white hover:border-vortx-white/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="border border-vortx-white/12 bg-vortx-dark/45 p-5 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-vortx-white/10 pb-4">
              <div>
                <h3 className="font-display text-lg font-extrabold uppercase text-vortx-white">
                  {currentChart.title}
                </h3>
                <p className="font-mono text-xs text-vortx-gray mt-0.5">{currentChart.subtitle}</p>
              </div>
              <Ruler className="w-5 h-5 text-vortx-gray flex-shrink-0" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs sm:text-sm font-mono">
                <thead>
                  <tr className="border-b border-vortx-white/15 text-vortx-gray uppercase">
                    {currentChart.columns.map((col, idx) => (
                      <th
                        key={col}
                        className={`py-3 px-2.5 sm:px-3 font-semibold ${
                          idx === 0 ? 'text-left' : ''
                        }`}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-vortx-white/8">
                  {currentChart.rows.map((row, rIdx) => (
                    <tr
                      key={String(row[0])}
                      className={rIdx % 2 === 1 ? 'bg-vortx-white/[0.03]' : ''}
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`py-3 px-2.5 sm:px-3 ${
                            cIdx === 0
                              ? 'text-left font-bold text-vortx-white'
                              : 'text-vortx-white/85'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-vortx-gray leading-relaxed border-t border-vortx-white/10 pt-4">
              {currentChart.note}
            </p>
          </div>
        </div>
      </section>

      {/* 4. FAQ ACCORDION */}
      <section id="faq" className="py-14 sm:py-24 border-b border-vortx-white/10 scroll-mt-24">
        <div className="vortx-container max-w-4xl space-y-10">
          <SectionHeader eyebrow="Support" title="Frequently Asked Questions" />

          <div className="divide-y divide-vortx-white/10 border-y border-vortx-white/10">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left font-sans text-sm sm:text-base font-semibold text-vortx-white hover:text-vortx-white/85 transition"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-vortx-gray flex-shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-vortx-white' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: VORTX_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 text-sm text-vortx-gray leading-relaxed max-w-3xl">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. CONTACT & BUSINESS SUPPORT */}
      <section id="contact" className="py-14 sm:py-24 bg-vortx-dark/35 scroll-mt-24">
        <div className="vortx-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5 space-y-8">
              <SectionHeader
                eyebrow="Connect"
                title="Get In Touch"
                subtitle="Questions about sizing, orders, returns, or wholesale partnerships? Reach our support desk directly."
              />

              <div className="space-y-5">
                {[
                  {
                    icon: Mail,
                    label: 'Email Support',
                    value: BUSINESS.supportEmail,
                    href: `mailto:${BUSINESS.supportEmail}`,
                  },
                  {
                    icon: Phone,
                    label: 'Phone / WhatsApp',
                    value: BUSINESS.supportPhone,
                    href: 'tel:+917498911906',
                  },
                  {
                    icon: MapPin,
                    label: 'Registered Address',
                    value: BUSINESS.address,
                  },
                  {
                    icon: Clock,
                    label: 'Support Hours',
                    value: BUSINESS.supportHours,
                  },
                  {
                    icon: Instagram,
                    label: 'Instagram',
                    value: '@vortx.fit',
                    href: 'https://instagram.com',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-4">
                      <div className="w-10 h-10 border border-vortx-white/15 bg-vortx-black flex items-center justify-center text-vortx-white flex-shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <span className="font-mono text-3xs uppercase tracking-widest text-vortx-gray block">
                          {item.label}
                        </span>
                        {item.href ? (
                          <a
                            href={item.href}
                            className="font-mono text-xs sm:text-sm text-vortx-white hover:underline underline-offset-4 break-all"
                          >
                            {item.value}
                          </a>
                        ) : (
                          <p className="font-mono text-xs sm:text-sm text-vortx-white leading-relaxed">
                            {item.value}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 lg:p-10 border border-vortx-white/12 bg-vortx-black">
                {submitted ? (
                  <div className="min-h-[320px] flex flex-col items-center justify-center text-center space-y-3">
                    <div className="w-12 h-12 border border-vortx-success text-vortx-success flex items-center justify-center">
                      <Check className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-xl font-extrabold uppercase text-vortx-white">
                      Message Received
                    </h3>
                    <p className="text-sm text-vortx-gray max-w-sm">
                      Thank you for reaching out. Our team will respond via email within 24 business hours.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block font-mono text-2xs font-semibold uppercase tracking-widest text-vortx-gray mb-2"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          className="w-full h-12 bg-vortx-dark border border-vortx-white/20 px-4 text-sm text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/50"
                          required
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block font-mono text-2xs font-semibold uppercase tracking-widest text-vortx-gray mb-2"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full h-12 bg-vortx-dark border border-vortx-white/20 px-4 text-sm font-mono text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/50"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block font-mono text-2xs font-semibold uppercase tracking-widest text-vortx-gray mb-2"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Order number, sizing question, or business enquiry..."
                        className="w-full bg-vortx-dark border border-vortx-white/20 p-4 text-sm text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/50"
                        required
                      />
                    </div>

                    {contactError && (
                      <p className="text-xs font-medium text-vortx-red">{contactError}</p>
                    )}

                    <Button type="submit" variant="primary" size="lg" fullWidth loading={sending}>
                      <span>{sending ? 'Sending…' : 'Send Message'}</span>
                      <Send className="w-3.5 h-3.5" />
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
