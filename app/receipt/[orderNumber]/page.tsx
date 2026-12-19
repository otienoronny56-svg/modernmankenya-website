'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Printer,
  CheckCircle2,
  Clock,
  ArrowLeft,
  MessageSquare,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type { StoredOrder } from '@/app/api/orders/route';
import { trackPurchase } from '@/lib/analytics/gtag';

export default function OfficialReceiptPage() {
  const params = useParams();
  const orderNumber = typeof params?.orderNumber === 'string' ? decodeURIComponent(params.orderNumber) : '';

  const [order, setOrder] = useState<StoredOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paystackVerifiedBanner, setPaystackVerifiedBanner] = useState(false);

  useEffect(() => {
    if (!orderNumber) return;
    let active = true;

    async function loadReceipt() {
      setLoading(true);
      setError(null);
      try {
        // If returning from Paystack checkout, verify transaction first
        if (typeof window !== 'undefined') {
          const qs = new URLSearchParams(window.location.search);
          const ref = qs.get('reference') || qs.get('trxref');
          if (ref) {
            try {
              const vRes = await fetch(
                `/api/payments/paystack/verify?reference=${encodeURIComponent(ref)}&orderNumber=${encodeURIComponent(orderNumber)}`,
                { cache: 'no-store' }
              );
              const vData = await vRes.json();
              if (active && vData.verified) {
                setPaystackVerifiedBanner(true);
              }
            } catch (vErr) {
              console.warn('Paystack verify notice:', vErr);
            }
          }
        }

        const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(orderNumber)}`, {
          cache: 'no-store',
        });
        const data = await res.json();
        if (!active) return;
        if (data.success && data.order) {
          setOrder(data.order);
          if (data.order.payment_status === 'paid') {
            trackPurchase({
              transactionId: data.order.order_number,
              valueKes: Number(data.order.total_amount_kes || 0),
              items: (data.order.items || []).map((it: any) => ({
                id: it.productId || it.id,
                name: it.name,
                price: Number(it.priceKes || 0),
                quantity: Number(it.quantity || 1),
              })),
            });
          }
        } else {
          setError(`Receipt "${orderNumber}" could not be located.`);
        }
      } catch (err) {
        if (active) setError('Unable to load receipt right now. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadReceipt();
    return () => {
      active = false;
    };
  }, [orderNumber]);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-6 text-brand-navy">
        <Loader2 className="w-8 h-8 animate-spin text-brand-gold mb-3" />
        <p className="text-sm font-medium text-slate-600">Loading Official Receipt...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-xl font-bold text-brand-navy">Receipt Not Found</h1>
          <p className="text-xs text-slate-500">{error || 'We could not find this receipt reference.'}</p>
          <div className="pt-2 flex items-center justify-center space-x-3">
            <Link
              href="/account"
              className="px-4 py-2 bg-brand-navy text-white text-xs font-bold rounded-lg hover:bg-brand-gold hover:text-brand-navy transition-colors"
            >
              Go to My Account
            </Link>
            <Link
              href="/"
              className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isPaid = order.payment_status === 'paid';
  const isDeposit = Boolean(order.is_deposit && (order.deposit_paid_kes || 0) > 0 && (order.balance_due_kes || 0) > 0);
  const depositPaid = order.deposit_paid_kes ?? (isPaid ? order.total_amount_kes : 0);
  const balanceDue = order.balance_due_kes ?? (isPaid ? 0 : order.total_amount_kes);

  const formattedDate = new Date(order.created_at).toLocaleDateString('en-KE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const formattedTime = new Date(order.created_at).toLocaleTimeString('en-KE', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#0B101D] print:bg-white py-8 sm:py-12 px-4 print:p-0 transition-colors">
      {/* Top Action Bar (Hidden when printing/saving as PDF) */}
      <div className="max-w-3xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        {paystackVerifiedBanner && (
          <div className="w-full p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center space-x-2 shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
            <span>
              Payment verified! Your official receipt has been issued and emailed to you.
            </span>
          </div>
        )}
        <Link
          href="/account"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-brand-navy dark:hover:text-brand-gold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Account</span>
        </Link>

        <div className="flex items-center space-x-2.5">
          <a
            href={`https://wa.me/254114122510?text=${encodeURIComponent(
              `Hello Modern Man Kenya, I am reaching out regarding Official Receipt #${order.order_number}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center space-x-1.5 shadow-sm transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Atelier WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 bg-brand-navy hover:bg-brand-gold text-white hover:text-brand-navy text-xs font-bold uppercase tracking-wider rounded-lg flex items-center space-x-2 shadow-md transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Download PDF / Print</span>
          </button>
        </div>
      </div>

      {/* Printable Official Receipt Sheet */}
      <div className="max-w-3xl mx-auto bg-white rounded-2xl print:rounded-none shadow-xl print:shadow-none border border-slate-200 print:border-none overflow-hidden">
        {/* Top Luxury Header */}
        <div className="bg-brand-navy text-white px-6 sm:px-10 py-8 border-b-4 border-brand-gold flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-xl bg-white p-1.5 flex items-center justify-center flex-shrink-0 shadow-sm">
              <Image
                src="/images/logo-emblem.png"
                alt="Modern Man Kenya"
                width={48}
                height={48}
                className="object-contain w-full h-full"
              />
            </div>
            <div>
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-wider uppercase text-white">
                Modern Man Kenya
              </h1>
              <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gold font-semibold">
                Opulence • Simplicity • Class
              </p>
              <p className="text-[11px] text-slate-300 mt-1 flex items-center space-x-1">
                <MapPin className="w-3 h-3 text-brand-gold flex-shrink-0" />
                <span>Trust Mansion, 1st Floor, Tubman Rd, Nairobi</span>
              </p>
            </div>
          </div>

          <div className="sm:text-right space-y-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-brand-gold font-bold block">
              Official Atelier Receipt
            </span>
            <p className="font-mono text-xl sm:text-2xl font-bold text-white">
              #{order.order_number}
            </p>
            <p className="text-xs text-slate-300">
              {formattedDate} • {formattedTime}
            </p>
          </div>
        </div>

        {/* Receipt Body */}
        <div className="p-6 sm:p-10 space-y-8">
          {/* Status & Client Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-slate-200">
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                Issued To
              </span>
              <p className="font-serif text-lg font-bold text-brand-navy">{order.customer_name}</p>
              {order.customer_phone && (
                <p className="text-xs text-slate-600 font-mono flex items-center space-x-1.5">
                  <Phone className="w-3 h-3 text-brand-gold" />
                  <span>{order.customer_phone}</span>
                </p>
              )}
              {order.customer_email && (
                <p className="text-xs text-slate-600 flex items-center space-x-1.5">
                  <Mail className="w-3 h-3 text-brand-gold" />
                  <span>{order.customer_email}</span>
                </p>
              )}
              <p className="text-xs text-slate-600 flex items-center space-x-1.5">
                <MapPin className="w-3 h-3 text-brand-gold" />
                <span>{order.delivery_location}</span>
              </p>
            </div>

            <div className="sm:text-right space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                Payment Verification
              </span>

              <div className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border text-xs font-extrabold uppercase tracking-wider ${
                isDeposit
                  ? 'bg-blue-50 border-blue-200 text-blue-800'
                  : isPaid
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}>
                {isPaid && !isDeposit ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-800">Paid in Full</span>
                  </>
                ) : isDeposit ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    <span className="text-blue-800">Deposit Paid</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span className="text-amber-800">Payment Pending</span>
                  </>
                )}
              </div>

              <div className="text-xs text-slate-600 space-y-0.5 pt-1">
                {order.payment_method && (
                  <p>
                    Method: <strong className="uppercase text-brand-navy">{order.payment_method}</strong>
                  </p>
                )}
                {order.mpesa_receipt && (
                  <p className="font-mono">
                    M-Pesa Ref: <strong className="text-emerald-700">{order.mpesa_receipt}</strong>
                  </p>
                )}
                {order.tailoring_stage && (
                  <p>
                    Stage: <strong className="text-brand-navy">{order.tailoring_stage}</strong>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-brand-navy text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Commission / Garment</th>
                  <th className="py-3 px-2 text-center">Qty</th>
                  <th className="py-3 px-2 text-right">Unit Price</th>
                  <th className="py-3 pl-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {(order.items || []).length > 0 ? (
                  order.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-brand-navy">{item.name}</div>
                        {(item.size || item.color) && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {item.size ? `Size: ${item.size}` : ''}
                            {item.size && item.color ? ' • ' : ''}
                            {item.color || ''}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-2 text-center font-mono text-slate-600">
                        {item.quantity || 1}
                      </td>
                      <td className="py-3.5 px-2 text-right font-mono text-slate-600">
                        KES {(item.priceKes || 0).toLocaleString()}
                      </td>
                      <td className="py-3.5 pl-4 text-right font-mono font-bold text-brand-navy">
                        KES {((item.priceKes || 0) * (item.quantity || 1)).toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-4 pr-4 font-semibold text-brand-navy">
                      Modern Man Kenya Sartorial Commission
                    </td>
                    <td className="py-4 px-2 text-center font-mono">1</td>
                    <td className="py-4 px-2 text-right font-mono">
                      KES {order.total_amount_kes.toLocaleString()}
                    </td>
                    <td className="py-4 pl-4 text-right font-mono font-bold text-brand-navy">
                      KES {order.total_amount_kes.toLocaleString()}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Totals Breakdown */}
          <div className="flex justify-end pt-4 border-t border-slate-200">
            <div className="w-full sm:w-72 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Total Commission Value</span>
                <span className="font-mono font-semibold">
                  KES {order.total_amount_kes.toLocaleString()}
                </span>
              </div>

              {isDeposit && (
                <>
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Deposit Paid</span>
                    <span className="font-mono">- KES {depositPaid.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-amber-700 font-bold pt-2 border-t border-slate-200">
                    <span>Balance Due on Fitting/Pickup</span>
                    <span className="font-mono">KES {balanceDue.toLocaleString()}</span>
                  </div>
                </>
              )}

              {!isDeposit && (
                <div className="flex justify-between items-center pt-3 border-t-2 border-brand-navy text-base font-bold text-brand-navy">
                  <span>{isPaid ? 'Total Paid' : 'Amount Due'}</span>
                  <span className="font-mono text-lg text-brand-gold">
                    KES {order.total_amount_kes.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Notes if present */}
          {order.shipping_address?.notes && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <span className="font-bold text-brand-navy uppercase tracking-wider text-[10px] block mb-1">
                Atelier Notes
              </span>
              {order.shipping_address.notes}
            </div>
          )}

          {/* Footer Verification */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-brand-gold flex-shrink-0" />
              <span>Verified Official Receipt • Modern Man Kenya Atelier</span>
            </div>
            <div>
              sales@modernmanke.com • +254 114 122 510 • modernmanke.com
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
