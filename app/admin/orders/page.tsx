'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  ShoppingBag, 
  Phone, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  Truck, 
  XCircle, 
  RefreshCw,
  Search,
  Filter,
  DollarSign,
  Calendar,
  ExternalLink,
  ChevronDown,
  Mail,
  Check,
  ArrowUpDown,
  X,
  CreditCard,
  Plus,
  Printer,
  Scissors,
  Trash2,
  Receipt,
  LayoutGrid,
  List
} from 'lucide-react';
import { formatCurrencyPrice } from '@/lib/currency';
import type { StoredOrder } from '@/app/api/orders/route';

const TAILORING_STAGES = [
  'Order Received',
  'Measurements Taken',
  'Cutting & Canvas',
  'First Fitting',
  'Final Pressing',
  'Ready for Pickup',
  'Delivered',
];

const QUICK_ITEM_PRESETS = [
  { name: 'Bespoke 2-Piece Suit', priceKes: 145000 },
  { name: 'Bespoke 3-Piece Suit', priceKes: 175000 },
  { name: 'Kaunda / Senator Suit', priceKes: 65000 },
  { name: 'Black Tie Tuxedo', priceKes: 165000 },
  { name: 'Tailored Ready-to-Wear Shirt', priceKes: 14500 },
];

interface AnalyticsData {
  totalRevenueKes: number;
  pendingRevenueKes: number;
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  dispatchedOrders: number;
  deliveredOrders: number;
  paidPayments: number;
  monthlyOrdersCount: number;
  monthlyRevenueKes: number;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [fulfillmentFilter, setFulfillmentFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'amount_desc' | 'amount_asc'>('newest');

  // Action status & notification toast
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Walk-In / WhatsApp Manual Order Modal State
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerEmail, setNewCustomerEmail] = useState('');
  const [newDeliveryLocation, setNewDeliveryLocation] = useState('Trust Mansion Atelier Pickup (Nairobi)');
  const [newOrderMethod, setNewOrderMethod] = useState<'in_shop' | 'whatsapp'>('in_shop');
  const [newPaymentMode, setNewPaymentMode] = useState<'paid' | 'deposit' | 'pending'>('paid');
  const [newPaymentMethod, setNewPaymentMethod] = useState<'mpesa' | 'cash' | 'card' | 'bank'>('mpesa');
  const [newMpesaReceipt, setNewMpesaReceipt] = useState('');
  const [newDepositAmount, setNewDepositAmount] = useState('');
  const [newTailoringStage, setNewTailoringStage] = useState('Measurements Taken');
  const [newNotes, setNewNotes] = useState('');
  const [newSendEmail, setNewSendEmail] = useState(true);
  const [newItems, setNewItems] = useState<Array<{ name: string; priceKes: number; quantity: number; size: string }>>([
    { name: 'Bespoke 2-Piece Suit', priceKes: 145000, quantity: 1, size: 'Custom Measured' },
  ]);

  const newOrderTotalKes = useMemo(
    () => newItems.reduce((sum, it) => sum + (Number(it.priceKes) || 0) * (Number(it.quantity) || 1), 0),
    [newItems]
  );

  // Check URL query params for pre-filling from Bookings (/admin/appointments)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('newOrder') === '1') {
      setNewCustomerName(params.get('name') || '');
      setNewCustomerEmail(params.get('email') || '');
      setNewCustomerPhone(params.get('phone') || '');
      const svc = params.get('service');
      if (svc) {
        setNewItems([{ name: svc, priceKes: 145000, quantity: 1, size: 'Custom Measured' }]);
      }
      setIsNewOrderModalOpen(true);
    }
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      const data = await res.json();
      if (data.orders) {
        setOrders(data.orders);
        setAnalytics(data.analytics);
      }
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Dismiss notification toast after 5 seconds
  useEffect(() => {
    if (actionNotice) {
      const timer = setTimeout(() => setActionNotice(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [actionNotice]);

  const handleUpdateStatus = async (
    orderId: string, 
    fulfillment_status?: StoredOrder['fulfillment_status'], 
    payment_status?: StoredOrder['payment_status'],
    admin_note?: string
  ) => {
    setUpdatingId(orderId);
    try {
      const ordToUpdate = orders.find((o) => o.id === orderId || o.order_number === orderId);

      // Optimistic update
      setOrders((prev) =>
        prev.map((ord) => {
          if (ord.id === orderId || ord.order_number === orderId) {
            return {
              ...ord,
              ...(fulfillment_status && { fulfillment_status }),
              ...(payment_status && { payment_status }),
            };
          }
          return ord;
        })
      );

      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          orderId, 
          fulfillment_status, 
          payment_status,
          notify_client: true,
          admin_note,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.success === false) {
        throw new Error(data.error || 'Failed to update order status');
      }

      if (data.emailSent) {
        setActionNotice({
          message: `✓ Status updated! Client notification email sent to ${ordToUpdate?.customer_email || 'client'}.`,
          type: 'success',
        });
      } else if (ordToUpdate?.customer_email && ordToUpdate.customer_email.includes('@')) {
        setActionNotice({
          message: `Status updated for #${ordToUpdate.order_number}.`,
          type: 'info',
        });
      } else {
        setActionNotice({
          message: `Status updated for #${ordToUpdate?.order_number || orderId}. (No email address for client)`,
          type: 'info',
        });
      }

      // Re-fetch to recalculate metrics
      fetchOrders();
    } catch (err) {
      console.error('Error updating order status:', err);
      setActionNotice({
        message: 'Failed to update order status. Please check your connection.',
        type: 'error',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleResendStatusEmail = async (order: StoredOrder) => {
    if (!order.customer_email || !order.customer_email.includes('@')) {
      setActionNotice({
        message: 'Cannot send email: This client did not provide an email address.',
        type: 'error',
      });
      return;
    }

    setUpdatingId(order.id);
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          fulfillment_status: order.fulfillment_status,
          payment_status: order.payment_status,
          notify_client: true,
        }),
      });

      const data = await res.json();
      if (data.emailSent) {
        setActionNotice({
          message: `✓ Email successfully dispatched to ${order.customer_email}!`,
          type: 'success',
        });
      } else {
        setActionNotice({
          message: data.emailNotice || 'Email dispatch attempted.',
          type: 'info',
        });
      }
    } catch (err) {
      setActionNotice({
        message: 'Could not send status email. Please retry.',
        type: 'error',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdateTailoringStage = async (orderId: string, tailoring_stage: string) => {
    setUpdatingId(orderId);
    try {
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, tailoring_stage } : ord))
      );
      await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          tailoring_stage,
          notify_client: false,
        }),
      });
      setActionNotice({
        message: `✓ Tailoring stage updated to "${tailoring_stage}".`,
        type: 'success',
      });
    } catch {
      setActionNotice({ message: 'Could not update tailoring stage.', type: 'error' });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMarkBalancePaid = async (order: StoredOrder) => {
    setUpdatingId(order.id);
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          payment_status: 'paid',
          is_deposit: false,
          deposit_paid_kes: order.total_amount_kes,
          balance_due_kes: 0,
          notify_client: true,
        }),
      });
      const data = await res.json();
      setActionNotice({
        message: data.emailSent
          ? `✓ Full balance marked paid & updated receipt emailed to ${order.customer_email}!`
          : `✓ Full balance marked paid for #${order.order_number}.`,
        type: 'success',
      });
      fetchOrders();
    } catch {
      setActionNotice({ message: 'Failed to mark balance paid.', type: 'error' });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateManualOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName.trim() || !newCustomerPhone.trim()) {
      setActionNotice({ message: 'Please enter client name and phone number.', type: 'error' });
      return;
    }
    const validItems = newItems.filter((it) => it.name.trim() && Number(it.priceKes) > 0);
    if (validItems.length === 0) {
      setActionNotice({ message: 'Please add at least one garment or item with a price.', type: 'error' });
      return;
    }

    setCreatingOrder(true);
    try {
      const isDeposit = newPaymentMode === 'deposit';
      const paymentStatus = newPaymentMode === 'pending' ? 'pending' : 'paid';
      const depositVal = isDeposit ? Math.min(newOrderTotalKes, Number(newDepositAmount) || 0) : undefined;

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: newCustomerName.trim(),
          customerEmail: newCustomerEmail.trim(),
          customerPhone: newCustomerPhone.trim(),
          deliveryLocation: newDeliveryLocation.trim() || 'Trust Mansion Atelier Pickup',
          items: validItems.map((it, idx) => ({
            id: `manual-${Date.now()}-${idx}`,
            productId: `custom-${idx}`,
            name: it.name.trim(),
            priceKes: Number(it.priceKes),
            quantity: Number(it.quantity) || 1,
            size: it.size || 'Custom',
          })),
          totalAmountKes: newOrderTotalKes,
          paymentStatus,
          fulfillmentStatus: paymentStatus === 'paid' ? 'confirmed' : 'pending',
          orderMethod: newOrderMethod,
          paymentMethod: newPaymentMethod,
          mpesaReceipt: newMpesaReceipt.trim() || undefined,
          isDeposit,
          depositPaidKes: depositVal,
          tailoringStage: newTailoringStage,
          sendEmailToClient: newSendEmail,
          notes: newNotes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create order');
      }

      setIsNewOrderModalOpen(false);
      setNewCustomerName('');
      setNewCustomerPhone('');
      setNewCustomerEmail('');
      setNewMpesaReceipt('');
      setNewDepositAmount('');
      setNewNotes('');
      setActionNotice({
        message: `✓ Order #${data.order?.order_number} created! Official receipt is ready to print or send.`,
        type: 'success',
      });
      fetchOrders();
    } catch (err: any) {
      setActionNotice({ message: err.message || 'Error creating walk-in order', type: 'error' });
    } finally {
      setCreatingOrder(false);
    }
  };

  // Tab counts for quick metrics
  const counts = useMemo(() => {
    return {
      all: orders.length,
      pending: orders.filter((o) => o.fulfillment_status === 'pending').length,
      confirmed: orders.filter((o) => o.fulfillment_status === 'confirmed').length,
      dispatched: orders.filter((o) => o.fulfillment_status === 'dispatched').length,
      delivered: orders.filter((o) => o.fulfillment_status === 'delivered').length,
      cancelled: orders.filter((o) => o.fulfillment_status === 'cancelled').length,
      paid: orders.filter((o) => o.payment_status === 'paid').length,
      unpaid: orders.filter((o) => o.payment_status === 'pending').length,
      website: orders.filter((o) => o.order_method === 'website').length,
      whatsapp: orders.filter((o) => o.order_method === 'whatsapp').length,
    };
  }, [orders]);

  // Filtered and Sorted orders list
  const filteredOrders = useMemo(() => {
    return orders
      .filter((ord) => {
        const matchesFulfillment =
          fulfillmentFilter === 'all' || ord.fulfillment_status === fulfillmentFilter;

        const matchesPayment =
          paymentFilter === 'all' || ord.payment_status === paymentFilter;

        const matchesChannel =
          channelFilter === 'all' || ord.order_method === channelFilter;

        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          ord.order_number.toLowerCase().includes(q) ||
          ord.customer_name.toLowerCase().includes(q) ||
          (ord.customer_email && ord.customer_email.toLowerCase().includes(q)) ||
          ord.customer_phone.includes(q) ||
          ord.delivery_location.toLowerCase().includes(q) ||
          ord.items.some((item) => item.name.toLowerCase().includes(q));

        return matchesFulfillment && matchesPayment && matchesChannel && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        if (sortBy === 'oldest') {
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }
        if (sortBy === 'amount_desc') {
          return (b.total_amount_kes || 0) - (a.total_amount_kes || 0);
        }
        if (sortBy === 'amount_asc') {
          return (a.total_amount_kes || 0) - (b.total_amount_kes || 0);
        }
        return 0;
      });
  }, [orders, fulfillmentFilter, paymentFilter, channelFilter, searchQuery, sortBy]);

  const hasActiveFilters =
    searchQuery !== '' ||
    fulfillmentFilter !== 'all' ||
    paymentFilter !== 'all' ||
    channelFilter !== 'all' ||
    sortBy !== 'newest';

  const clearAllFilters = () => {
    setSearchQuery('');
    setFulfillmentFilter('all');
    setPaymentFilter('all');
    setChannelFilter('all');
    setSortBy('newest');
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6">
      {/* Action Notification Toast Banner */}
      {actionNotice && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between shadow-md transition-all animate-in slide-in-from-top-2 duration-200 ${
            actionNotice.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : actionNotice.type === 'error'
              ? 'bg-rose-50 border-rose-300 text-rose-900'
              : 'bg-blue-50 border-blue-300 text-blue-900'
          }`}
        >
          <div className="flex items-center space-x-2 text-xs font-semibold">
            {actionNotice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : actionNotice.type === 'error' ? (
              <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            ) : (
              <Mail className="w-4 h-4 text-blue-600 flex-shrink-0" />
            )}
            <span>{actionNotice.message}</span>
          </div>
          <button
            onClick={() => setActionNotice(null)}
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-luxury text-brand-gold bg-brand-navy px-2.5 py-1 rounded inline-block mb-2 border border-brand-gold/30">
            Client Orders & Dispatch Control
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brand-navy dark:text-white">
            Orders & Revenue Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Issue official receipts, record walk-in or WhatsApp sales, and track bespoke commissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Table / Cards View Switcher */}
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A2C] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-brand-navy text-brand-gold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-brand-navy dark:hover:text-white'
              }`}
              title="Compact Table View"
            >
              <List className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-brand-navy text-brand-gold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-brand-navy dark:hover:text-white'
              }`}
              title="Detailed Cards View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="p-2.5 bg-white dark:bg-[#131A2C] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5 shadow-xs cursor-pointer"
            title="Refresh Orders"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setIsNewOrderModalOpen(true)}
            className="px-4 py-2.5 bg-brand-navy hover:bg-brand-gold text-white hover:text-brand-navy rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center space-x-1.5 cursor-pointer border border-brand-gold/30"
          >
            <Plus className="w-4 h-4 text-brand-gold" />
            <span>New Walk-In / WhatsApp Order</span>
          </button>
        </div>
      </div>

      {/* 4 Financial & Order Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Revenue */}
        <div className="bg-white dark:bg-[#131A2C] p-5 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Revenue
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-brand-navy dark:text-white font-mono">
              {formatCurrencyPrice(analytics?.totalRevenueKes || 0, 'KES')}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Across {analytics?.totalOrders || orders.length} recorded orders
            </div>
          </div>
        </div>

        {/* Card 2: Orders Paid */}
        <div className="bg-white dark:bg-[#131A2C] p-5 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Payments Verified
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-brand-navy dark:text-white font-mono">
              {counts.paid} Paid
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5 font-medium">
              {counts.unpaid} pending payment verification
            </div>
          </div>
        </div>

        {/* Card 3: Pending Fulfillment */}
        <div className="bg-white dark:bg-[#131A2C] p-5 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pending Cutting
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 font-mono">
              {counts.pending} In Queue
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Requires tailor approval
            </div>
          </div>
        </div>

        {/* Card 4: Dispatched / Delivered */}
        <div className="bg-white dark:bg-[#131A2C] p-5 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Completed Handover
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-brand-navy dark:text-brand-gold flex items-center justify-center font-bold">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-brand-navy dark:text-white font-mono">
              {counts.dispatched + counts.delivered} Dispatched
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {counts.delivered} delivered to clients
            </div>
          </div>
        </div>
      </div>

      {/* Comprehensive Filter and Search Bar */}
      <div className="bg-white dark:bg-[#131A2C] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5">
        
        {/* Row 1: Search & Sort */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Order #, Client Name, Email, Phone, Town, or Item Name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2 bg-slate-50 dark:bg-[#0F1525] border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-brand-navy dark:focus:border-brand-gold"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Controls: Payment Filter, Channel Filter, Sort */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Payment Filter */}
            <div className="flex items-center space-x-1 bg-slate-50 dark:bg-[#0F1525] border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1">
              <CreditCard className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="all" className="dark:bg-[#131A2C]">All Payments ({counts.all})</option>
                <option value="paid" className="dark:bg-[#131A2C]">Paid Only ({counts.paid})</option>
                <option value="pending" className="dark:bg-[#131A2C]">Pending Payment ({counts.unpaid})</option>
                <option value="on_delivery" className="dark:bg-[#131A2C]">On Delivery</option>
              </select>
            </div>

            {/* Channel Filter */}
            <div className="flex items-center space-x-1 bg-slate-50 dark:bg-[#0F1525] border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Channel:</span>
              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="all" className="dark:bg-[#131A2C]">All Channels</option>
                <option value="website" className="dark:bg-[#131A2C]">Website ({counts.website})</option>
                <option value="whatsapp" className="dark:bg-[#131A2C]">WhatsApp ({counts.whatsapp})</option>
              </select>
            </div>

            {/* Sort Selector */}
            <div className="flex items-center space-x-1 bg-slate-50 dark:bg-[#0F1525] border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="newest" className="dark:bg-[#131A2C]">Newest First</option>
                <option value="oldest" className="dark:bg-[#131A2C]">Oldest First</option>
                <option value="amount_desc" className="dark:bg-[#131A2C]">Highest Value</option>
                <option value="amount_asc" className="dark:bg-[#131A2C]">Lowest Value</option>
              </select>
            </div>

            {/* Clear All Filters */}
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="px-2.5 py-1 text-xs text-rose-600 dark:text-rose-400 hover:text-rose-800 font-semibold underline cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Fulfillment Status Tabs with Live Badges */}
        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pt-1 border-t border-slate-100 dark:border-slate-800">
          {[
            { id: 'all', label: 'All Orders', count: counts.all },
            { id: 'pending', label: 'Pending Approval', count: counts.pending },
            { id: 'confirmed', label: 'Confirmed & In Cutting', count: counts.confirmed },
            { id: 'dispatched', label: 'Dispatched', count: counts.dispatched },
            { id: 'delivered', label: 'Delivered', count: counts.delivered },
            { id: 'cancelled', label: 'Cancelled', count: counts.cancelled },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFulfillmentFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 cursor-pointer ${
                fulfillmentFilter === tab.id
                  ? 'bg-brand-navy dark:bg-brand-gold text-white dark:text-brand-navy shadow-xs font-bold'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                  fulfillmentFilter === tab.id
                    ? 'bg-white/20 dark:bg-brand-navy/20 text-white dark:text-brand-navy'
                    : 'bg-white dark:bg-[#0F1525] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Orders List Table / Cards */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-2 bg-white dark:bg-[#131A2C] rounded-2xl border border-slate-200 dark:border-slate-800">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-brand-gold" />
            <p className="text-xs">Loading atelier order records...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-20 bg-white dark:bg-[#131A2C] rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-slate-500 dark:text-slate-400 space-y-3">
            <ShoppingBag className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
            <h3 className="font-serif text-lg font-bold text-slate-700 dark:text-white">No Orders Match Current Filters</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery || fulfillmentFilter !== 'all' || paymentFilter !== 'all' || channelFilter !== 'all'
                ? 'Try broadening your search term or resetting the filters.'
                : 'Incoming orders from shirts, accessories, and bespoke commissions will appear here.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-brand-navy text-brand-gold rounded-lg text-xs font-bold shadow-xs hover:bg-brand-navy-light"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : viewMode === 'table' ? (
          <div className="bg-white dark:bg-[#131A2C] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-[#0F1525] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Order</th>
                    <th className="py-3.5 px-4">Client</th>
                    <th className="py-3.5 px-4 hidden lg:table-cell">Items</th>
                    <th className="py-3.5 px-4 text-right">Amount</th>
                    <th className="py-3.5 px-4">Payment</th>
                    <th className="py-3.5 px-4">Order Status</th>
                    <th className="py-3.5 px-4 hidden xl:table-cell">Tailoring</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredOrders.map((order) => {
                    const cleanPhone = (order.customer_phone || '').replace(/[^0-9]/g, '');
                    const isUpdating = updatingId === order.id;
                    const isExpanded = expandedOrderId === order.id;

                    return (
                      <React.Fragment key={order.id}>
                        <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                          {/* Order # & Date */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                              className="font-mono font-black text-brand-navy dark:text-brand-gold hover:underline flex items-center space-x-1 cursor-pointer"
                              title="Click to view full items & delivery details"
                            >
                              <span>#{order.order_number}</span>
                              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            </button>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {new Date(order.created_at).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </td>

                          {/* Client */}
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900 dark:text-white">{order.customer_name}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                              {order.customer_phone || order.customer_email || '—'}
                            </div>
                          </td>

                          {/* Items summary */}
                          <td className="py-3.5 px-4 hidden lg:table-cell max-w-[220px]">
                            <div className="truncate font-medium text-slate-700 dark:text-slate-300">
                              {order.items.map((i) => `${i.quantity || 1}× ${i.name}`).join(', ')}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {order.delivery_location}
                            </div>
                          </td>

                          {/* Amount */}
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="font-mono font-bold text-brand-navy dark:text-white">
                              {formatCurrencyPrice(order.total_amount_kes, 'KES')}
                            </div>
                            {order.is_deposit && (order.balance_due_kes || 0) > 0 && (
                              <div className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">
                                Bal: KES {(order.balance_due_kes || 0).toLocaleString()}
                              </div>
                            )}
                          </td>

                          {/* Payment Selector */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <select
                              value={order.payment_status}
                              disabled={isUpdating}
                              onChange={(e) =>
                                handleUpdateStatus(
                                  order.id,
                                  undefined,
                                  e.target.value as StoredOrder['payment_status']
                                )
                              }
                              className={`text-[11px] px-2 py-1 rounded-md font-bold border cursor-pointer focus:outline-none ${
                                order.payment_status === 'paid'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                              }`}
                            >
                              <option value="pending" className="dark:bg-[#131A2C]">• Pending</option>
                              <option value="paid" className="dark:bg-[#131A2C]">✓ Paid</option>
                              <option value="on_delivery" className="dark:bg-[#131A2C]">On Delivery</option>
                            </select>
                          </td>

                          {/* Order Status + 1-Click Next Step */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="flex items-center space-x-1.5">
                              <select
                                value={order.fulfillment_status}
                                disabled={isUpdating}
                                onChange={(e) =>
                                  handleUpdateStatus(
                                    order.id,
                                    e.target.value as StoredOrder['fulfillment_status']
                                  )
                                }
                                className="text-[11px] bg-slate-50 dark:bg-[#0F1525] border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 font-bold text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
                              >
                                <option value="pending" className="dark:bg-[#131A2C]">Pending</option>
                                <option value="confirmed" className="dark:bg-[#131A2C]">Confirmed</option>
                                <option value="dispatched" className="dark:bg-[#131A2C]">Dispatched</option>
                                <option value="delivered" className="dark:bg-[#131A2C]">Delivered</option>
                                <option value="cancelled" className="dark:bg-[#131A2C]">Cancelled</option>
                              </select>

                              {order.fulfillment_status === 'pending' && (
                                <button
                                  type="button"
                                  disabled={isUpdating}
                                  onClick={() => handleUpdateStatus(order.id, 'confirmed')}
                                  className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold cursor-pointer disabled:opacity-50"
                                  title="Approve & Email Client"
                                >
                                  Approve →
                                </button>
                              )}
                              {order.fulfillment_status === 'confirmed' && (
                                <button
                                  type="button"
                                  disabled={isUpdating}
                                  onClick={() => handleUpdateStatus(order.id, 'dispatched')}
                                  className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold cursor-pointer disabled:opacity-50"
                                  title="Dispatch & Email Client"
                                >
                                  Dispatch →
                                </button>
                              )}
                              {order.fulfillment_status === 'dispatched' && (
                                <button
                                  type="button"
                                  disabled={isUpdating}
                                  onClick={() => handleUpdateStatus(order.id, 'delivered')}
                                  className="px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-[10px] font-bold cursor-pointer disabled:opacity-50"
                                  title="Mark Delivered & Email Client"
                                >
                                  Deliver ✓
                                </button>
                              )}
                            </div>
                          </td>

                          {/* Tailoring Stage */}
                          <td className="py-3.5 px-4 hidden xl:table-cell whitespace-nowrap">
                            <select
                              value={order.tailoring_stage || 'Order Received'}
                              disabled={isUpdating}
                              onChange={(e) => handleUpdateTailoringStage(order.id, e.target.value)}
                              className="text-[11px] bg-slate-50 dark:bg-[#0F1525] border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 font-semibold text-brand-navy dark:text-slate-200 focus:outline-none cursor-pointer"
                            >
                              {TAILORING_STAGES.map((stage) => (
                                <option key={stage} value={stage} className="dark:bg-[#131A2C]">
                                  {stage}
                                </option>
                              ))}
                            </select>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center space-x-1.5">
                              <Link
                                href={`/receipt/${encodeURIComponent(order.order_number)}`}
                                target="_blank"
                                className="p-1.5 rounded bg-brand-navy hover:bg-brand-gold text-white hover:text-brand-navy transition-colors"
                                title="Open Printable PDF Receipt"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </Link>
                              {cleanPhone && (
                                <a
                                  href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                                    `Hello ${order.customer_name}, thank you for choosing Modern Man Kenya! Here is your official receipt for Order #${order.order_number} (KES ${order.total_amount_kes.toLocaleString()}): https://www.modernmanke.com/receipt/${encodeURIComponent(order.order_number)}`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                                  title="Send Receipt on WhatsApp"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleResendStatusEmail(order)}
                                disabled={isUpdating || !order.customer_email}
                                className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-brand-navy dark:hover:text-brand-gold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 cursor-pointer"
                                title={order.customer_email ? `Email status to ${order.customer_email}` : 'No email provided'}
                              >
                                <Mail className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expandable Details Row */}
                        {isExpanded && (
                          <tr className="bg-slate-50/90 dark:bg-[#0F1525]">
                            <td colSpan={8} className="px-6 py-4 border-t border-slate-200/70 dark:border-slate-800">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                <div>
                                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                                    Client & Delivery
                                  </span>
                                  <p className="font-bold text-slate-900 dark:text-white">{order.customer_name}</p>
                                  <p className="text-slate-600 dark:text-slate-300 font-mono text-[11px]">{order.customer_email || 'No email'}</p>
                                  <p className="text-slate-600 dark:text-slate-300 font-mono text-[11px]">{order.customer_phone}</p>
                                  <p className="text-slate-600 dark:text-slate-400 mt-1">📍 {order.delivery_location}</p>
                                  {order.mpesa_receipt && (
                                    <span className="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono text-[10px] font-bold">
                                      Ref: {order.mpesa_receipt}
                                    </span>
                                  )}
                                  {order.shipping_address?.notes && (
                                    <p className="mt-1 italic text-slate-500 dark:text-slate-400">
                                      Note: {order.shipping_address.notes}
                                    </p>
                                  )}
                                </div>

                                <div className="md:col-span-2 space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] uppercase font-bold text-slate-400">
                                      Itemized Breakdown
                                    </span>
                                    {order.is_deposit && (order.balance_due_kes || 0) > 0 && (
                                      <button
                                        type="button"
                                        onClick={() => handleMarkBalancePaid(order)}
                                        disabled={isUpdating}
                                        className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                                      >
                                        ✓ Mark Balance Paid (KES {(order.balance_due_kes || 0).toLocaleString()})
                                      </button>
                                    )}
                                  </div>
                                  <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#131A2C] rounded-lg border border-slate-200 dark:border-slate-800 px-3">
                                    {order.items.map((it, idx) => (
                                      <div key={idx} className="py-2 flex items-center justify-between">
                                        <div>
                                          <span className="font-semibold text-slate-900 dark:text-white">{it.name}</span>
                                          <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-2">
                                            {it.size ? `(${it.size})` : ''} × {it.quantity || 1}
                                          </span>
                                        </div>
                                        <span className="font-mono font-bold text-brand-navy dark:text-brand-gold">
                                          {formatCurrencyPrice((it.priceKes || 0) * (it.quantity || 1), 'KES')}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const cleanPhone = order.customer_phone.replace(/[^0-9]/g, '');
            const whatsappText = encodeURIComponent(
              `Hello ${order.customer_name}, this is Modern Man Kenya Nairobi atelier regarding order #${order.order_number} for delivery to ${order.delivery_location}. Status: ${order.fulfillment_status.toUpperCase()} (${order.payment_status === 'paid' ? 'Paid' : 'Payment Pending'}).`
            );

            const isUpdating = updatingId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:border-brand-gold/60 transition-all p-5 sm:p-6 space-y-4"
              >
                {/* Order Top Bar: Reference, Date, Method, Status & Actions */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <span className="font-mono text-sm font-black text-brand-navy bg-slate-100 px-3 py-1 rounded-md border border-slate-200">
                      #{order.order_number}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(order.created_at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        order.order_method === 'whatsapp'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : order.order_method === 'in_shop'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {order.order_method === 'whatsapp'
                        ? 'Via WhatsApp'
                        : order.order_method === 'in_shop'
                          ? 'In-Shop Atelier'
                          : 'Via Website'}
                    </span>
                  </div>

                  {/* Status Dropdowns & 1-Click Update Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Payment Status Dropdown / Pill */}
                    <div className="flex items-center space-x-1">
                      <select
                        value={order.payment_status}
                        disabled={isUpdating}
                        onChange={(e) =>
                          handleUpdateStatus(
                            order.id,
                            undefined,
                            e.target.value as StoredOrder['payment_status']
                          )
                        }
                        className={`text-xs px-2.5 py-1 rounded-md font-bold border transition-colors cursor-pointer ${
                          order.payment_status === 'paid'
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-amber-50 border-amber-300 text-amber-800'
                        }`}
                        title="Change payment status (Dispatches verified receipt email to client if set to Paid)"
                      >
                        <option value="pending">• Payment Pending</option>
                        <option value="paid">✓ Paid & Verified</option>
                        <option value="on_delivery">Payment on Delivery</option>
                      </select>
                    </div>

                    {/* One-Click Next Step Progression Button */}
                    {order.fulfillment_status === 'pending' ? (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(order.id, 'confirmed')}
                        disabled={isUpdating}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold transition-all flex items-center space-x-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                        title="Approve order & dispatch confirmation email to client"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve & Email Client</span>
                      </button>
                    ) : order.fulfillment_status === 'confirmed' ? (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(order.id, 'dispatched')}
                        disabled={isUpdating}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-bold transition-all flex items-center space-x-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                        title="Mark dispatched & send delivery tracking email"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Dispatch & Email Client</span>
                      </button>
                    ) : order.fulfillment_status === 'dispatched' ? (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(order.id, 'delivered')}
                        disabled={isUpdating}
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-md text-xs font-bold transition-all flex items-center space-x-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                        title="Mark delivered & send delivery completion email"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Mark Delivered & Email</span>
                      </button>
                    ) : null}

                    {/* Fulfillment Status Selector Dropdown */}
                    <select
                      value={order.fulfillment_status}
                      disabled={isUpdating}
                      onChange={(e) =>
                        handleUpdateStatus(
                          order.id,
                          e.target.value as StoredOrder['fulfillment_status']
                        )
                      }
                      className="text-xs bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 font-bold text-slate-800 focus:outline-none focus:border-brand-navy cursor-pointer"
                      title="Set fulfillment status (Client will receive corresponding email update)"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    {/* Resend Status Email Button */}
                    <button
                      type="button"
                      onClick={() => handleResendStatusEmail(order)}
                      disabled={isUpdating || !order.customer_email}
                      className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:text-brand-navy hover:bg-slate-100 transition-colors disabled:opacity-40 cursor-pointer"
                      title={order.customer_email ? `Send/Resend status email to ${order.customer_email}` : 'No email address provided for this order'}
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </button>

                    {/* View / Print Official Receipt */}
                    <Link
                      href={`/receipt/${encodeURIComponent(order.order_number)}`}
                      target="_blank"
                      className="px-2.5 py-1.5 rounded-md bg-brand-navy hover:bg-brand-gold text-white hover:text-brand-navy text-xs font-bold flex items-center space-x-1 transition-colors shadow-xs"
                      title="Open official printable PDF receipt"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Receipt</span>
                    </Link>
                  </div>
                </div>

                {/* Tailoring Stage & Deposit Banner (when applicable) */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50/80 border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs">
                  <div className="flex items-center space-x-2">
                    <Scissors className="w-3.5 h-3.5 text-brand-gold flex-shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Tailoring Stage:
                    </span>
                    <select
                      value={order.tailoring_stage || 'Order Received'}
                      disabled={isUpdating}
                      onChange={(e) => handleUpdateTailoringStage(order.id, e.target.value)}
                      className="bg-white border border-slate-200 rounded-md px-2 py-1 text-xs font-semibold text-brand-navy focus:outline-none focus:border-brand-navy cursor-pointer"
                    >
                      {TAILORING_STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage}
                        </option>
                      ))}
                    </select>
                  </div>

                  {order.is_deposit && (order.balance_due_kes || 0) > 0 && (
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-800 font-semibold text-[11px]">
                        Deposit: KES {(order.deposit_paid_kes || 0).toLocaleString()} • Balance: KES {(order.balance_due_kes || 0).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleMarkBalancePaid(order)}
                        disabled={isUpdating}
                        className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        ✓ Mark Balance Paid
                      </button>
                    </div>
                  )}
                </div>

                {/* Customer Details & Quick Contact */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {/* Customer Identity */}
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Client Contact
                    </span>
                    <div className="font-bold text-slate-900 text-sm">{order.customer_name}</div>
                    <div className="text-slate-600 font-mono text-[11px] flex items-center space-x-1">
                      <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{order.customer_email || 'No email provided'}</span>
                    </div>
                    <div className="font-mono text-slate-800 font-semibold">{order.customer_phone}</div>
                  </div>

                  {/* Delivery Info */}
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Delivery Destination
                    </span>
                    <div className="font-semibold text-slate-900 flex items-center space-x-1.5">
                      <Truck className="w-3.5 h-3.5 text-brand-gold flex-shrink-0" />
                      <span>{order.delivery_location}</span>
                    </div>
                    {order.shipping_address?.notes && (
                      <p className="text-[11px] text-slate-500 italic">
                        Note: {order.shipping_address.notes}
                      </p>
                    )}
                    {(order as any).mpesa_receipt && (
                      <div className="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-mono font-bold text-emerald-800">
                        M-Pesa: {(order as any).mpesa_receipt}
                      </div>
                    )}
                  </div>

                  {/* Quick Client Outreach Buttons */}
                  <div className="flex flex-col justify-center space-y-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Client Outreach & Receipt
                    </span>
                    <div className="flex items-center space-x-2">
                      <a
                        href={`tel:${cleanPhone}`}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-semibold text-xs flex items-center justify-center space-x-1.5 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-brand-gold" />
                        <span>Call</span>
                      </a>
                      <a
                        href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                          `Hello ${order.customer_name}, thank you for choosing Modern Man Kenya! Here is your official receipt for Order #${order.order_number} (KES ${order.total_amount_kes.toLocaleString()}): https://www.modernmanke.com/receipt/${encodeURIComponent(order.order_number)}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs flex items-center justify-center space-x-1.5 transition-colors shadow-xs"
                        title="Send official receipt link directly on WhatsApp"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Send Receipt on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Ordered Items Table / List */}
                <div className="bg-slate-50 rounded-xl p-3 sm:p-4 border border-slate-100">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">
                    Ordered Ensembles & Accessories
                  </div>
                  <div className="divide-y divide-slate-200/60">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="py-2 flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-3">
                          {item.image && (
                            <div className="w-10 h-10 rounded-md overflow-hidden relative flex-shrink-0 bg-white border border-slate-200">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            </div>
                          )}
                          <div>
                            <span className="font-bold text-slate-900 block">{item.name}</span>
                            <div className="text-[11px] text-slate-500 space-x-2">
                              {item.size && <span>Size: {item.size}</span>}
                              {item.color && <span>• {item.color}</span>}
                              <span>• Qty: {item.quantity}</span>
                            </div>
                          </div>
                        </div>

                        <div className="font-mono font-bold text-brand-navy">
                          {formatCurrencyPrice((item.priceKes || 0) * (item.quantity || 1), 'KES')}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Total Line */}
                  <div className="border-t border-slate-200 pt-3 mt-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                      Total Payable
                    </span>
                    <span className="text-base font-bold font-mono text-brand-navy">
                      {formatCurrencyPrice(order.total_amount_kes, 'KES')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New Walk-In / WhatsApp Order Modal */}
      {isNewOrderModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
            <div className="bg-brand-navy text-white px-6 py-4 flex items-center justify-between border-b border-brand-gold/40">
              <div className="flex items-center space-x-2.5">
                <Receipt className="w-5 h-5 text-brand-gold" />
                <div>
                  <h2 className="font-serif text-lg font-bold">New Walk-In / WhatsApp Order</h2>
                  <p className="text-[11px] text-slate-300">
                    Record in-shop or WhatsApp sales and generate an official client receipt.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsNewOrderModalOpen(false)}
                className="p-1 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateManualOrder} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              {/* Client Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Client Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    placeholder="e.g. James Ochieng"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-navy"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCustomerPhone}
                    onChange={(e) => setNewCustomerPhone(e.target.value)}
                    placeholder="+254 712 345 678"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-navy"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Client Email (For Receipt)
                  </label>
                  <input
                    type="email"
                    value={newCustomerEmail}
                    onChange={(e) => setNewCustomerEmail(e.target.value)}
                    placeholder="client@email.com"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-navy"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Order Channel
                  </label>
                  <select
                    value={newOrderMethod}
                    onChange={(e) => setNewOrderMethod(e.target.value as 'in_shop' | 'whatsapp')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-navy font-semibold"
                  >
                    <option value="in_shop">In-Shop (Trust Mansion Atelier)</option>
                    <option value="whatsapp">WhatsApp Order</option>
                  </select>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-2.5 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-brand-navy uppercase tracking-wider">
                    Garments & Items
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_ITEM_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setNewItems((prev) => [
                            ...prev,
                            { name: preset.name, priceKes: preset.priceKes, quantity: 1, size: 'Custom' },
                          ])
                        }
                        className="px-2 py-1 bg-white border border-slate-200 hover:border-brand-gold rounded text-[10px] font-semibold text-brand-navy transition-colors cursor-pointer"
                      >
                        + {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {newItems.map((it, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={it.name}
                      onChange={(e) =>
                        setNewItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, name: e.target.value } : row))
                        )
                      }
                      placeholder="Garment / Item name"
                      className="col-span-5 px-2.5 py-1.5 bg-white border border-slate-300 rounded"
                    />
                    <input
                      type="text"
                      value={it.size}
                      onChange={(e) =>
                        setNewItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, size: e.target.value } : row))
                        )
                      }
                      placeholder="Size/Fit"
                      className="col-span-2 px-2 py-1.5 bg-white border border-slate-300 rounded"
                    />
                    <input
                      type="number"
                      min={1}
                      value={it.quantity}
                      onChange={(e) =>
                        setNewItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, quantity: Number(e.target.value) || 1 } : row))
                        )
                      }
                      className="col-span-2 px-2 py-1.5 bg-white border border-slate-300 rounded text-center"
                    />
                    <input
                      type="number"
                      min={0}
                      value={it.priceKes}
                      onChange={(e) =>
                        setNewItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, priceKes: Number(e.target.value) || 0 } : row))
                        )
                      }
                      placeholder="KES"
                      className="col-span-2 px-2 py-1.5 bg-white border border-slate-300 rounded font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setNewItems((prev) => prev.filter((_, i) => i !== idx))}
                      disabled={newItems.length <= 1}
                      className="col-span-1 p-1.5 text-rose-500 hover:bg-rose-50 rounded disabled:opacity-30 flex justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() =>
                      setNewItems((prev) => [...prev, { name: '', priceKes: 0, quantity: 1, size: 'Custom' }])
                    }
                    className="text-brand-navy font-bold hover:underline"
                  >
                    + Add Custom Line
                  </button>
                  <span className="font-mono font-bold text-sm text-brand-navy">
                    Total: KES {newOrderTotalKes.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Payment & Tailoring Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Payment Status
                  </label>
                  <select
                    value={newPaymentMode}
                    onChange={(e) => setNewPaymentMode(e.target.value as 'paid' | 'deposit' | 'pending')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold"
                  >
                    <option value="paid">✓ Paid in Full</option>
                    <option value="deposit">◑ Deposit Paid (Partial)</option>
                    <option value="pending">• Payment Pending</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Payment Method
                  </label>
                  <select
                    value={newPaymentMethod}
                    onChange={(e) => setNewPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold"
                  >
                    <option value="mpesa">M-Pesa (Paybill / Till)</option>
                    <option value="cash">Cash at Atelier</option>
                    <option value="card">Card / PDQ</option>
                    <option value="bank">Bank Transfer</option>
                  </select>
                </div>

                {newPaymentMode === 'deposit' && (
                  <div>
                    <label className="block font-bold text-blue-800 uppercase tracking-wider mb-1">
                      Deposit Paid (KES)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={newOrderTotalKes}
                      required
                      value={newDepositAmount}
                      onChange={(e) => setNewDepositAmount(e.target.value)}
                      placeholder="e.g. 75000"
                      className="w-full px-3 py-2 border border-blue-300 rounded-lg font-mono"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    M-Pesa / Transaction Ref
                  </label>
                  <input
                    type="text"
                    value={newMpesaReceipt}
                    onChange={(e) => setNewMpesaReceipt(e.target.value)}
                    placeholder="e.g. UCK8X92P1M"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Tailoring Stage
                  </label>
                  <select
                    value={newTailoringStage}
                    onChange={(e) => setNewTailoringStage(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold"
                  >
                    {TAILORING_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Delivery / Pickup
                  </label>
                  <input
                    type="text"
                    value={newDeliveryLocation}
                    onChange={(e) => setNewDeliveryLocation(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Atelier Notes
                </label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Fabric code, fitting date, special instructions..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newSendEmail}
                  onChange={(e) => setNewSendEmail(e.target.checked)}
                  className="rounded border-slate-300 text-brand-navy"
                />
                <span className="font-semibold text-slate-700">
                  Send Official Receipt Email to client automatically (if email provided)
                </span>
              </label>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsNewOrderModalOpen(false)}
                  className="px-4 py-2 text-slate-600 font-semibold hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingOrder}
                  className="px-5 py-2.5 bg-brand-navy hover:bg-brand-gold text-white hover:text-brand-navy font-bold uppercase tracking-wider rounded-lg shadow-md transition-all disabled:opacity-50 cursor-pointer"
                >
                  {creatingOrder ? 'Saving Order...' : 'Save Order & Issue Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
