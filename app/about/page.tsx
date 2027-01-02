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
  ArrowRight,
} from 'lucide-react';
import { BUSINESS } from '@/lib/business';
import { getSizeChartForProduct } from '@/lib/sizeCharts';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button, ButtonLink } from '@/components/ui/Button';
import { VORTX_EASE } from '@/components/ui/Motion';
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
    <div className="bg-canvas min-h-screen text-ink">
      {/* 1. EDITORIAL BRAND HERO */}
      <section className="py-16 sm:py-22 lg:py-24 border-b border-hairline bg-surface">
        <div className="vortx-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-6 max-w-xl">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-2 h-2 bg-vortx-red" />
                <p className="font-mono text-2xs font-semibold tracking-[0.22em] uppercase text-vortx-gray">
                  About VORTX
                </p>
              </div>
              <h1 className="font-display text-4xl sm:text-6xl font-black uppercase tracking-tight leading-[0.94] text-ink">
                For Warriors,
                <br />
                Not Watchers.
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-ink-secondary leading-relaxed">
                VORTX was built with a single directive: design disciplined, performance-driven
                activewear for hybrid athletes who train across strength, running, and functional
                conditioning.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <ButtonLink href="/shop" variant="primary" size="lg">
                  <span>Shop Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </ButtonLink>
                <ButtonLink href="#size-guide" variant="outline" size="lg">
                  <span>Size Guide</span>
                </ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/5] max-h-[540px] w-full rounded-xl overflow-hidden bg-muted">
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
          </div>
        </div>
      </section>

      {/* 2. BRAND PILLARS */}
      <section className="py-20 sm:py-24 border-b border-hairline">
        <div className="vortx-container grid grid-cols-1 md:grid-cols-3 gap-12 sm:gap-10">
          {[
            {
              num: '01',
              title: 'Hybrid Utility',
              body: 'Apparel engineered for athletes who move between heavy barbell sessions and high-output miles without switching gear.',
            },
            {
              num: '02',
              title: 'Structural Minimalism',
              body: 'Clean architectural silhouettes, deliberate proportion, and restrained branding built to command both the floor and the street.',
            },
            {
              num: '03',
              title: 'Zero Concessions',
              body: 'Every garment measurement, seam, and cut is evaluated around real range of motion rather than passing trends.',
            },
          ].map((item) => (
            <div key={item.num} className="pt-6 border-t border-hairline space-y-3">
              <span className="font-mono text-xs font-bold text-vortx-red block">{item.num}</span>
              <h2 className="font-display text-xl font-black uppercase tracking-tight text-ink">
                {item.title}
              </h2>
              <p className="text-sm text-ink-secondary leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. GARMENT SIZE GUIDE */}
      <section id="size-guide" className="py-20 sm:py-24 border-b border-hairline scroll-mt-24">
        <div className="vortx-container max-w-4xl space-y-10">
          <SectionHeader
            eyebrow="Measurements"
            title="Size Guide"
            subtitle="All measurements are in inches, taken directly from VORTX garment spec sheets."
          />

          <div className="flex flex-wrap gap-2">
            {SIZE_GUIDE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSizeChart(tab.id)}
                className={`px-4 py-2.5 rounded-md border font-mono text-2xs font-bold uppercase tracking-widest transition-colors ${
                  activeSizeChart === tab.id
                    ? 'border-ink bg-ink text-surface'
                    : 'border-hairline bg-surface text-ink-secondary hover:text-ink hover:border-ink/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-hairline bg-surface p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div>
                <h3 className="font-display text-lg font-black uppercase tracking-tight text-ink">
                  {currentChart.title}
                </h3>
                <p className="font-mono text-xs text-ink-secondary mt-0.5">{currentChart.subtitle}</p>
              </div>
              <Ruler className="w-5 h-5 text-ink-secondary flex-shrink-0" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs sm:text-sm font-mono">
                <thead>
                  <tr className="border-b border-hairline text-ink-secondary uppercase">
                    {currentChart.columns.map((col, idx) => (
                      <th
                        key={col}
                        className={`py-3 px-2.5 sm:px-3 font-medium ${
                          idx === 0 ? 'text-left' : ''
                        }`}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline/70">
                  {currentChart.rows.map((row, rIdx) => (
                    <tr
                      key={String(row[0])}
                      className={rIdx % 2 === 1 ? 'bg-canvas/70' : ''}
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`py-3 px-2.5 sm:px-3 ${
                            cIdx === 0 ? 'text-left font-semibold text-ink' : 'text-ink-secondary'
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

            <p className="text-xs text-ink-secondary leading-relaxed border-t border-hairline pt-4">
              {currentChart.note}
            </p>
          </div>
        </div>
      </section>

      {/* 4. FAQ ACCORDION */}
      <section id="faq" className="py-20 sm:py-24 border-b border-hairline scroll-mt-24">
        <div className="vortx-container max-w-4xl space-y-10">
          <SectionHeader eyebrow="Support" title="Frequently Asked Questions" />

          <div className="divide-y divide-hairline border-y border-hairline">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-medium text-ink hover:text-ink/80 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-ink-secondary flex-shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-ink' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: VORTX_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 text-sm text-ink-secondary leading-relaxed max-w-3xl">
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

      {/* 5. CONTACT & SUPPORT */}
      <section id="contact" className="py-20 sm:py-24 bg-surface scroll-mt-24">
        <div className="vortx-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5 space-y-8">
              <SectionHeader
                eyebrow="Contact"
                title="Get in Touch"
                subtitle="Questions about sizing, orders, returns, or partnerships? Reach our support team directly."
              />

              <div className="space-y-4">
                {[
                  {
                    icon: Mail,
                    label: 'Email',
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
                    label: 'Address',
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
                    <div key={item.label} className="flex items-start gap-3.5">
                      <div className="w-9 h-9 rounded-lg border border-hairline bg-canvas flex items-center justify-center text-ink flex-shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-xs text-ink-secondary block">{item.label}</span>
                        {item.href ? (
                          <a
                            href={item.href}
                            className="text-sm text-ink hover:underline underline-offset-4 break-all"
                          >
                            {item.value}
                          </a>
                        ) : (
                          <p className="text-sm text-ink leading-relaxed">{item.value}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 lg:p-10 rounded-xl border border-hairline bg-canvas">
                {submitted ? (
                  <div className="min-h-[300px] flex flex-col items-center justify-center text-center space-y-3">
                    <div className="w-11 h-11 rounded-full bg-vortx-success/12 text-vortx-success flex items-center justify-center">
                      <Check className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-ink">Message Received</h3>
                    <p className="text-sm text-ink-secondary max-w-sm">
                      Thank you for reaching out. Our team will respond via email within 24
                      business hours.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-ink-secondary mb-1.5"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          className="w-full h-11 rounded-lg bg-surface border border-hairline px-3.5 text-sm text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/65"
                          required
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-ink-secondary mb-1.5"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full h-11 rounded-lg bg-surface border border-hairline px-3.5 text-sm text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/65"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-ink-secondary mb-1.5"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Order number, sizing question, or business enquiry…"
                        className="w-full rounded-lg bg-surface border border-hairline p-3.5 text-sm text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/65"
                        required
                      />
                    </div>

                    {contactError && <p className="text-xs text-accent">{contactError}</p>}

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
