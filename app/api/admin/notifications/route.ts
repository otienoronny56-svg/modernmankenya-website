import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const supabaseAdmin = getSupabaseAdmin();

    const [ordersRes, bookingsRes, inquiriesRes] = await Promise.allSettled([
      (supabaseAdmin.from('orders') as any)
        .select('id, order_number, customer_name, total_amount_kes, payment_status, fulfillment_status, created_at')
        .order('created_at', { ascending: false })
        .limit(8),
      (supabaseAdmin.from('appointments') as any)
        .select('id, reference_id, client_name, fitting_type, appointment_date_iso, time_slot, status, created_at')
        .order('created_at', { ascending: false })
        .limit(8),
      (supabaseAdmin.from('bespoke_inquiries') as any)
        .select('id, full_name, email, inquiry_type, message, created_at')
        .order('created_at', { ascending: false })
        .limit(8),
    ]);

    const recentOrders =
      ordersRes.status === 'fulfilled' && Array.isArray(ordersRes.value.data)
        ? ordersRes.value.data
        : [];
    const recentBookings =
      bookingsRes.status === 'fulfilled' && Array.isArray(bookingsRes.value.data)
        ? bookingsRes.value.data
        : [];
    const recentInquiries =
      inquiriesRes.status === 'fulfilled' && Array.isArray(inquiriesRes.value.data)
        ? inquiriesRes.value.data
        : [];

    const ordersPending = recentOrders.filter(
      (o: any) => o.fulfillment_status === 'pending' || o.payment_status === 'pending'
    ).length;
    const bookingsPending = recentBookings.filter(
      (b: any) => b.status === 'pending' || b.status === 'confirmed'
    ).length;
    const inquiriesCount = recentInquiries.length;

    return NextResponse.json({
      success: true,
      counts: {
        ordersPending,
        bookingsPending,
        inquiriesCount,
        total: ordersPending + bookingsPending + inquiriesCount,
      },
      recentOrders: recentOrders.slice(0, 4),
      recentBookings: recentBookings.slice(0, 4),
      recentInquiries: recentInquiries.slice(0, 4),
    });
  } catch (error) {
    console.error('Admin notifications fetch error:', error);
    return NextResponse.json({
      success: false,
      counts: { ordersPending: 0, bookingsPending: 0, inquiriesCount: 0, total: 0 },
      recentOrders: [],
      recentBookings: [],
      recentInquiries: [],
    });
  }
}
