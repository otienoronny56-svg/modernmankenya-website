'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Gift, Check, ShieldCheck, Loader2, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatCurrencyPrice } from '@/lib/currency';

const VOUCHER_TIERS = [
  {
    amount: 20000,
    label: 'The Signature Shirt Duo (2 Shirts)',
    description:
      'Two tailored official shirts in crisp breathable cotton—ideal for the boardroom, church, or smart casual styling.',
    badge: '2 Shirts',
  },
  {
    amount: 35000,
    label: 'The Tailored Cashmere Blazer',
    description:
      'A custom cashmere-blend blazer cut to the recipient’s exact measurements, finished with hand-sewn lapels and silk lining.',
    badge: 'Bespoke Blazer',
  },
  {
    amount: 50000,
    label: 'Complete 2-Piece Made-to-Measure Package',
    description:
      'Full head-to-toe dressing: custom 2-piece suit, tailored official shirt, pure silk tie, and matching leather dress shoes.',
    badge: 'Full 2-Pc Kit',
  },
  {
    amount: 75000,
    label: 'Grand 3-Piece Made-to-Measure Package',
    description:
      'The complete executive package: custom 3-piece suit with waistcoat, tailored official shirt, silk tie, pocket square, and leather dress shoes.',
    badge: 'Full 3-Pc Kit',
  },
];

export default function GiftVouchersPage() {
  const { currency } = useCartStore();
  const [selectedAmount, setSelectedAmount] = useState<number>(50000);
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [personalNote, setPersonalNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [purchasedOrderNumber, setPurchasedOrderNumber] = useState<string | null>(null);

  const selectedTier =
    VOUCHER_TIERS.find((t) => t.amount === selectedAmount) || VOUCHER_TIERS[2];

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: recipientName.trim(),
          customerEmail: recipientEmail.trim(),
          customerPhone: recipientPhone.trim() || 'N/A',
          deliveryLocation: 'Trust Mansion Atelier / Digital Gift Certificate',
          items: [
            {
              id: `gift-${selectedTier.amount}`,
              productId: `gift-${selectedTier.amount}`,
              name: `Gift Certificate: ${selectedTier.label}`,
              priceKes: selectedTier.amount,
              quantity: 1,
              size: '24-Month Validity',
            },
          ],
          totalAmountKes: selectedTier.amount,
          orderMethod: 'website',
          sendEmailToClient: false,
          notes: personalNote.trim()
            ? `Gift Certificate Inscription: "${personalNote.trim()}"`
            : 'Official Modern Man Kenya Gift Certificate',
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success || !orderData.order) {
        throw new Error(orderData.error || 'Could not register gift certificate.');
      }

      const orderNumber = orderData.order.order_number;

      const psRes = await fetch('/api/payments/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber,
          email: recipientEmail.trim(),
          amountKes: selectedTier.amount,
          customerName: recipientName.trim(),
          customerPhone: recipientPhone.trim(),
          deliveryLocation: 'Gift Certificate',
        }),
      });

      const psData = await psRes.json();
      if (psRes.ok && psData.success && psData.authorization_url) {
        window.location.href = psData.authorization_url;
        return;
      }

      setPurchasedOrderNumber(orderNumber);
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to process gift certificate right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-canvas-alt dark:bg-[#0B101D] py-14 sm:py-16 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2">
          <span className="text-xs uppercase tracking-luxury text-brand-gold font-bold block">
            The Gift of Sartorial Excellence
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-brand-navy dark:text-white font-bold">
            Sartorial Gift Certificates
          </h1>
          <p className="text-xs sm:text-sm text-brand-slate-muted dark:text-slate-400">
            Give an unforgettable tailoring experience—from crisp official shirts to full head-to-toe made-to-measure packages including suit, shirt, tie, and dress shoes.
          </p>
        </div>

        <div className="bg-white dark:bg-[#131A2C] rounded-xl shadow-luxury border border-slate-200 dark:border-slate-800 p-6 sm:p-10">
          {purchasedOrderNumber ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-14 h-14 rounded-full bg-brand-gold/10 text-brand-gold mx-auto flex items-center justify-center border border-brand-gold">
                <Check className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-brand-navy dark:text-white">
                Gift Certificate Registered (#{purchasedOrderNumber})
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                Prepared for <strong>{recipientName}</strong> ({selectedTier.label}). View or print your official certificate below.
              </p>
              <div className="pt-4 flex flex-wrap justify-center gap-3">
                <Link
                  href={`/receipt/${encodeURIComponent(purchasedOrderNumber)}`}
                  className="px-6 py-3 bg-brand-gold text-brand-navy text-xs font-bold uppercase tracking-luxury rounded"
                >
                  View Official Certificate
                </Link>
                <Link
                  href="/"
                  className="px-6 py-3 bg-brand-navy text-white text-xs font-bold uppercase tracking-luxury rounded"
                >
                  Return to Homepage
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handlePurchase} className="space-y-8">
              <div>
                <label className="block font-serif text-sm font-bold text-brand-navy dark:text-brand-gold uppercase tracking-luxury mb-3">
                  1. Select Gift Certificate Package
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {VOUCHER_TIERS.map((tier) => {
                    const isSelected = selectedAmount === tier.amount;
                    return (
                      <div
                        key={tier.amount}
                        onClick={() => setSelectedAmount(tier.amount)}
                        className={`p-4 sm:p-5 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-brand-gold bg-brand-gold/10 dark:bg-brand-gold/10 shadow-md'
                            : 'border-slate-200 dark:border-slate-700 hover:border-brand-gold/50 bg-slate-50/50 dark:bg-[#0F1525]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="font-serif text-lg font-bold text-brand-navy dark:text-white">
                              {formatCurrencyPrice(tier.amount, currency)}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-navy text-brand-gold border border-brand-gold/30">
                              {tier.badge}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-brand-navy dark:text-brand-gold block">
                            {tier.label}
                          </span>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                            {tier.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-serif text-sm font-bold text-brand-navy dark:text-brand-gold uppercase tracking-luxury mb-3">
                  2. Recipient &amp; Personal Inscription
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-bold text-brand-navy dark:text-slate-300 uppercase mb-1">
                      Recipient Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Victor Mutua"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1525] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-navy dark:focus:border-brand-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-brand-navy dark:text-slate-300 uppercase mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+254 712 345 678"
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1525] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-navy dark:focus:border-brand-gold font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-brand-navy dark:text-slate-300 uppercase mb-1">
                      Email (For Digital Copy) *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="recipient@email.com"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1525] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-navy dark:focus:border-brand-gold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-navy dark:text-slate-300 uppercase mb-1">
                    Calligraphy Inscription (Wax-Sealed Card)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Merry Christmas & Happy New Year—enjoy a bespoke fitting at Modern Man Kenya..."
                    value={personalNote}
                    onChange={(e) => setPersonalNote(e.target.value)}
                    className="w-full px-3.5 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1525] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-navy dark:focus:border-brand-gold"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 rounded bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
                  {errorMsg}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-brand-gold flex-shrink-0" />
                  <span>Valid for 24 months across all bespoke &amp; ready-to-wear commissions</span>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3.5 bg-brand-gold hover:bg-brand-gold-light text-brand-navy font-bold uppercase tracking-luxury text-xs rounded-lg transition-all shadow-gold flex items-center space-x-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Gift className="w-4 h-4" />
                      <span>Pay &amp; Issue Gift Certificate</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
