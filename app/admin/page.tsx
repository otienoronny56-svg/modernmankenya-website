'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  ShoppingBag, 
  PlusCircle, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  RefreshCw,
  TrendingUp,
  Tag,
  Eye,
  DollarSign,
  Calendar,
  Clock,
  Truck,
  Phone,
  MessageSquare,
  Receipt
} from 'lucide-react';
import type { Product } from '@/types';
import { ProductFormModal } from '@/components/admin/ProductFormModal';
import { formatCurrencyPrice } from '@/lib/currency';
import type { StoredOrder } from '@/app/api/orders/route';

export default function AdminDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [prodRes, ordRes, aptRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/orders'),
        fetch(`/api/appointments?t=${Date.now()}`, { cache: 'no-store' }),
      ]);
      const prodData = await prodRes.json();
      const ordData = await ordRes.json();
      const aptData = await aptRes.json();

      if (prodData.products) setProducts(prodData.products);
      if (ordData.orders) {
        setOrders(ordData.orders);
        setAnalytics(ordData.analytics);
      }
      if (aptData.appointments) {
        setAppointments(aptData.appointments);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalProducts = products.length;
  const inStockCount = products.filter((p) => p.isInStock !== false).length;

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-luxury text-brand-gold bg-brand-navy px-2.5 py-1 rounded inline-block mb-2 border border-brand-gold/30">
            Nairobi Atelier Executive Control
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brand-navy dark:text-white">
            Atelier Management Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time revenue, client order processing, custom shirts & accessories inventory.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="p-2.5 bg-white dark:bg-[#131A2C] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded text-xs font-semibold transition-colors flex items-center space-x-1.5 shadow-sm cursor-pointer"
            title="Refresh dashboard"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <Link
            href="/admin/orders?newOrder=1"
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold uppercase tracking-luxury text-xs transition-all shadow-md hover:shadow-lg flex items-center space-x-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Walk-In Order / Receipt</span>
          </Link>

          <Link
            href="/admin/orders"
            className="px-4 py-2.5 bg-brand-gold hover:bg-brand-gold-light text-brand-navy rounded font-bold uppercase tracking-luxury text-xs transition-all shadow-md hover:shadow-lg flex items-center space-x-2"
          >
            <Receipt className="w-4 h-4" />
            <span>Orders ({analytics?.pendingOrders || 0} Pending)</span>
          </Link>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-brand-navy hover:bg-brand-navy-dark text-white rounded font-bold uppercase tracking-luxury text-xs transition-all shadow-md hover:shadow-lg flex items-center space-x-2"
          >
            <PlusCircle className="w-4 h-4 text-brand-gold" />
            <span>Add Outfit / Item</span>
          </button>
        </div>
      </div>

      {/* Today's Atelier Priorities Action Strip */}
      <div className="bg-gradient-to-r from-brand-navy via-[#141a38] to-brand-navy text-white rounded-xl p-4 sm:p-5 border border-brand-gold/40 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <span className="text-[10px] uppercase tracking-[0.2em] text-brand-gold font-bold">
            Today&apos;s Atelier Priorities
          </span>
          <p className="text-xs sm:text-sm text-slate-200">
            Quickly verify pending M-Pesa payments, issue walk-in receipts, or check upcoming Nairobi fittings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/admin/orders"
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-brand-gold hover:text-brand-navy font-semibold transition-colors border border-white/15"
          >
            {analytics?.pendingOrders || 0} Pending Orders →
          </Link>
          <Link
            href="/admin/appointments"
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-brand-gold hover:text-brand-navy font-semibold transition-colors border border-white/15"
          >
            Manage Fittings →
          </Link>
          <Link
            href="/admin/clients"
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-brand-gold hover:text-brand-navy font-semibold transition-colors border border-white/15"
          >
            Client Blueprints →
          </Link>
        </div>
      </div>

      {/* 4 Core Financial & Store Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Metric 1: Total Revenue */}
        <div className="bg-white dark:bg-[#131A2C] p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
              Total Revenue
            </p>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl sm:text-3xl font-serif font-bold text-brand-navy dark:text-white font-mono">
              {formatCurrencyPrice(analytics?.totalRevenueKes || 0, 'KES')}
            </p>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
              {analytics?.paidPayments || 0} paid & settled orders
            </p>
          </div>
        </div>

        {/* Metric 2: Orders This Month */}
        <div className="bg-white dark:bg-[#131A2C] p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
              This Month
            </p>
            <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-brand-navy dark:text-blue-400 flex items-center justify-center font-bold">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl sm:text-3xl font-serif font-bold text-brand-navy dark:text-white font-mono">
              {analytics?.monthlyOrdersCount || 0} Orders
            </p>
            <p className="text-[11px] text-brand-gold font-semibold mt-1">
              {formatCurrencyPrice(analytics?.monthlyRevenueKes || 0, 'KES')} generated
            </p>
          </div>
        </div>

        {/* Metric 3: Pending Orders (Action Required) */}
        <div className="bg-white dark:bg-[#131A2C] p-5 rounded-xl border border-amber-200 dark:border-amber-800/60 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow bg-gradient-to-br from-white to-amber-50/20 dark:from-[#131A2C] dark:to-amber-950/20">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase font-bold text-amber-700 dark:text-amber-400 tracking-wider">
              Pending Fulfillment
            </p>
            <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl sm:text-3xl font-serif font-bold text-amber-900 dark:text-amber-300 font-mono">
              {analytics?.pendingOrders || 0} Pending
            </p>
            <p className="text-[11px] text-amber-700 dark:text-amber-400/90 font-medium mt-1">
              Awaiting confirmation / dispatch
            </p>
          </div>
        </div>

        {/* Metric 4: Inventory Catalogue */}
        <div className="bg-white dark:bg-[#131A2C] p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
              Live Catalogue
            </p>
            <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-brand-navy dark:text-brand-gold flex items-center justify-center font-bold">
              <ShoppingBag className="w-4 h-4 text-brand-gold" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl sm:text-3xl font-serif font-bold text-brand-navy dark:text-white font-mono">
              {totalProducts} Items
            </p>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
              {inStockCount} available in stock
            </p>
          </div>
        </div>
      </div>

      {/* Upcoming Atelier Fittings & Schedule Card */}
      <div className="bg-white dark:bg-[#131A2C] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-brand-gold animate-pulse" />
              <h2 className="font-serif font-bold text-base text-brand-navy dark:text-white">
                Atelier Fitting Schedule & Consultations
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live schedule of bespoke consultations, basted fittings, and free slot occupancy
            </p>
          </div>

          <Link
            href="/admin/appointments"
            className="text-xs font-bold uppercase tracking-wider text-brand-navy dark:text-brand-gold hover:text-brand-gold transition-colors flex items-center space-x-1"
          >
            <span>Open Master Calendar ({appointments.filter((a) => a.status !== 'cancelled').length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto text-brand-gold mb-1" />
            <span className="text-xs">Loading appointments...</span>
          </div>
        ) : appointments.filter((a) => a.status !== 'cancelled').length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs space-y-2">
            <p>No upcoming fitting appointments currently scheduled.</p>
            <Link
              href="/admin/appointments"
              className="inline-block px-3 py-1.5 rounded-lg bg-brand-navy text-brand-gold font-bold uppercase tracking-wider text-[11px]"
            >
              + Schedule Walk-In
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {appointments
              .filter((a) => a.status !== 'cancelled')
              .slice(0, 3)
              .map((apt) => (
                <div
                  key={apt.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-center bg-brand-navy text-white px-2.5 py-1.5 rounded-lg flex-shrink-0 border border-brand-gold/20">
                      <div className="text-[10px] uppercase font-bold text-brand-gold font-mono leading-none">
                        {apt.time_slot}
                      </div>
                      <div className="text-[9px] text-slate-300 font-medium mt-0.5 leading-none">
                        {apt.appointment_date.split(',')[0] || 'Day'}
                      </div>
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center space-x-2">
                        <span>{apt.client_name}</span>
                        <span className="font-mono text-[10px] text-slate-400">({apt.reference_id})</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        {apt.fitting_type} • <span className="text-brand-navy dark:text-brand-gold">{apt.appointment_date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 text-xs">
                    <span className="text-[11px] text-slate-600 dark:text-slate-400 hidden md:inline">
                      {apt.client_phone}
                    </span>

                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full capitalize ${
                        apt.status === 'completed'
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                          : 'bg-brand-gold/20 text-brand-navy dark:text-brand-gold border border-brand-gold/40'
                      }`}
                    >
                      {apt.status}
                    </span>

                    <Link
                      href="/admin/appointments"
                      className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-brand-navy hover:text-white text-slate-700 dark:text-slate-200 font-semibold text-[11px] transition-colors"
                    >
                      View in Calendar →
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Live Recent Orders Clean Table */}
      <div className="bg-white dark:bg-[#131A2C] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-base text-brand-navy dark:text-white">
              Recent Client Orders
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest incoming purchases, live Paystack settlements, and quick actions
            </p>
          </div>

          <Link
            href="/admin/orders"
            className="text-xs font-bold uppercase tracking-wider text-brand-navy dark:text-brand-gold hover:text-brand-gold transition-colors flex items-center space-x-1"
          >
            <span>Manage All Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto text-brand-gold mb-1" />
            <span className="text-xs">Loading orders...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            No orders placed yet. Orders will appear here instantly.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-[#0F1525] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4 hidden md:table-cell">Items</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Payment</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {orders.slice(0, 6).map((ord) => {
                  const cleanPhone = (ord.customer_phone || '').replace(/[^0-9]/g, '');
                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-brand-navy dark:text-brand-gold whitespace-nowrap">
                        #{ord.order_number}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">{ord.customer_name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{ord.delivery_location}</div>
                      </td>
                      <td className="py-3 px-4 hidden md:table-cell max-w-xs truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {ord.items.map((i) => `${i.quantity || 1}x ${i.name}`).join(', ')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-brand-navy dark:text-white whitespace-nowrap">
                        {formatCurrencyPrice(ord.total_amount_kes, 'KES')}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            ord.payment_status === 'paid'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                              : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {ord.payment_status === 'paid' ? 'Paid' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            ord.fulfillment_status === 'delivered'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                              : ord.fulfillment_status === 'confirmed' || ord.fulfillment_status === 'dispatched'
                                ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
                                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {ord.fulfillment_status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center space-x-1.5">
                          <Link
                            href={`/receipt/${encodeURIComponent(ord.order_number)}`}
                            target="_blank"
                            className="px-2 py-1 rounded bg-brand-navy text-white hover:bg-brand-gold hover:text-brand-navy text-[10px] font-bold transition-colors"
                          >
                            Receipt
                          </Link>
                          {cleanPhone && (
                            <a
                              href={`https://wa.me/${cleanPhone}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="WhatsApp Customer"
                              className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded transition-colors"
                            >
                              <MessageSquare className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Outfits & Inventory Table */}
      <div className="bg-white dark:bg-[#131A2C] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-base text-brand-navy dark:text-white">
              Live Products, Shirts & Accessories
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage inventory pricing, stock status, and photoshoot assets
            </p>
          </div>

          <Link
            href="/admin/products"
            className="text-xs font-bold uppercase tracking-wider text-brand-navy dark:text-brand-gold hover:text-brand-gold transition-colors flex items-center space-x-1"
          >
            <span>Manage All Items</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">
            <div className="w-6 h-6 border-2 border-brand-navy/30 border-t-brand-navy rounded-full animate-spin mx-auto mb-2" />
            <span className="text-xs">Loading items catalogue...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No items in catalogue yet</p>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-brand-navy text-white text-xs font-bold uppercase rounded shadow"
            >
              Add Item Now
            </button>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-[#0F1525] text-slate-700 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-3 sm:px-4">Item</th>
                  <th className="py-3 px-3 sm:px-4">Category</th>
                  <th className="py-3 px-3 sm:px-4 text-right">Price (KES)</th>
                  <th className="py-3 px-3 sm:px-4 text-center">Status</th>
                  <th className="py-3 px-3 sm:px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {products.slice(0, 8).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3 sm:px-4">
                      <div className="flex items-center space-x-3">
                        <div className="relative w-10 h-12 bg-slate-100 dark:bg-slate-800 rounded overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-700">
                          {item.images && item.images[0] ? (
                            <Image
                              src={item.images[0]}
                              alt={item.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300 text-[9px]">
                              No img
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-xs">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate max-w-[200px] sm:max-w-xs">
                            {item.tagline || item.fabricDetails}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 sm:px-4 uppercase text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {item.category}
                    </td>

                    <td className="py-3 px-3 sm:px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                      {formatCurrencyPrice(item.priceKes, 'KES')}
                    </td>

                    <td className="py-3 px-3 sm:px-4 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          item.isInStock !== false
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                        }`}
                      >
                        {item.isInStock !== false ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </td>

                    <td className="py-3 px-3 sm:px-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="px-2.5 py-1 text-xs font-semibold text-brand-navy dark:text-brand-gold hover:text-brand-gold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors cursor-pointer"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <ProductFormModal
          isOpen={isModalOpen}
          productToEdit={editingProduct}
          onClose={() => setIsModalOpen(false)}
          onSaved={() => {
            setIsModalOpen(false);
            fetchDashboardData();
          }}
        />
      )}
    </div>
  );
}
