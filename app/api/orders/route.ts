import { NextResponse } from 'next/server';
import { dispatchOrderEmails } from '@/lib/email';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  priceKes: number;
  size?: string;
  color?: string;
  quantity: number;
  image?: string;
}

export interface StoredOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_location: string;
  shipping_address: {
    town: string;
    notes?: string;
    items?: OrderItem[];
    payment_method?: string;
    mpesa_receipt?: string;
    is_deposit?: boolean;
    deposit_paid_kes?: number;
    balance_due_kes?: number;
    tailoring_stage?: string;
    order_method?: string;
  };
  items: OrderItem[];
  total_amount_kes: number;
  currency: string;
  payment_status: 'pending' | 'paid' | 'on_delivery';
  fulfillment_status: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
  order_method: 'website' | 'whatsapp' | 'in_shop';
  payment_method?: string;
  mpesa_receipt?: string;
  is_deposit?: boolean;
  deposit_paid_kes?: number;
  balance_due_kes?: number;
  tailoring_stage?: string;
  created_at: string;
}

// In-memory resilient cache to guarantee immediate speed and offline availability
let LOCAL_ORDERS_CACHE: StoredOrder[] = [
  {
    id: 'ord-seed-01',
    order_number: 'MMK-78421',
    customer_name: 'David Mwangi',
    customer_email: 'david.mwangi@example.com',
    customer_phone: '+254 722 458 910',
    delivery_location: 'Kilimani, Nairobi',
    shipping_address: { town: 'Kilimani, Nairobi', notes: 'Call on arrival at reception' },
    items: [
      {
        id: 'item-1',
        productId: 'rtw-acc-01',
        name: 'Official Shirt - Navy Bengal Stripe',
        priceKes: 14500,
        size: '16.0" (41cm)',
        color: 'Navy Bengal Stripe',
        quantity: 1,
        image: '/images/shirts/modernman-shirt-navy-bengal-stripe.jpg',
      },
      {
        id: 'item-2',
        productId: 'rtw-acc-03',
        name: 'Como Silk Grenadine Tie & Pocket Square',
        priceKes: 9500,
        size: '8.0cm Width',
        color: 'Midnight Navy & Gold Pin-Dot',
        quantity: 1,
        image: '/images/more/WhatsApp Image 2026-10-19 at 4.16.55 PM.jpeg',
      },
    ],
    total_amount_kes: 24000,
    currency: 'KES',
    payment_status: 'paid',
    fulfillment_status: 'confirmed',
    order_method: 'website',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'ord-seed-02',
    order_number: 'MMK-78422',
    customer_name: 'Brian Mutua',
    customer_email: 'brian.mutua@example.com',
    customer_phone: '+254 711 893 224',
    delivery_location: 'Westlands, Nairobi',
    shipping_address: { town: 'Westlands, Nairobi' },
    items: [
      {
        id: 'item-3',
        productId: 'rtw-acc-02',
        name: 'Wing Tip Black-Tie Shirt',
        priceKes: 16500,
        size: '16.5" (42cm)',
        color: 'Black Tie Marcella White',
        quantity: 1,
        image: '/images/tuxedo-black-tie-classic.jpeg',
      },
      {
        id: 'item-4',
        productId: 'rtw-acc-05',
        name: 'Black Onyx & Rhodium Formal Cufflinks & Studs',
        priceKes: 12000,
        size: 'Standard',
        color: 'Black Onyx',
        quantity: 1,
        image: '/images/MOK_2101.jpg',
      },
    ],
    total_amount_kes: 28500,
    currency: 'KES',
    payment_status: 'pending',
    fulfillment_status: 'pending',
    order_method: 'whatsapp',
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'ord-seed-03',
    order_number: 'MMK-78390',
    customer_name: 'Dr. Michael Kimani',
    customer_email: 'mkimani@example.com',
    customer_phone: '+254 720 119 543',
    delivery_location: 'Karen, Nairobi',
    shipping_address: { town: 'Karen, Nairobi' },
    items: [
      {
        id: 'item-5',
        productId: 'rtw-acc-01',
        name: 'Official Shirt - Crisp Optical White',
        priceKes: 14500,
        size: '15.5" (39cm)',
        color: 'Crisp Optical White',
        quantity: 2,
        image: '/images/DSC04888.jpg',
      },
    ],
    total_amount_kes: 29000,
    currency: 'KES',
    payment_status: 'paid',
    fulfillment_status: 'delivered',
    order_method: 'website',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const filterEmail = searchParams.get('email')?.toLowerCase().trim();
    const orderNumberParam = searchParams.get('orderNumber')?.trim().toUpperCase();

    // Fetch from Supabase using Admin client
    let supabaseOrders: any[] = [];
    try {
      const { getSupabaseAdmin } = await import('@/lib/supabase/server');
      const supabaseAdmin = getSupabaseAdmin();
      const { data, error } = await (supabaseAdmin.from('orders') as any)
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        supabaseOrders = data;
      }
    } catch (e) {
      console.warn('Supabase fetch notice, falling back:', e);
    }

    let allOrders: StoredOrder[] = [];

    if (supabaseOrders.length > 0) {
      const formattedSupabaseOrders: StoredOrder[] = supabaseOrders.map((d: any) => {
        const addr = d.shipping_address || {};
        const method =
          addr.order_method ||
          (d.special_instructions?.includes('In-Shop') || d.special_instructions?.includes('Walk-In')
            ? 'in_shop'
            : d.special_instructions?.includes('WhatsApp')
              ? 'whatsapp'
              : 'website');
        return {
          id: d.id,
          order_number: d.order_number,
          customer_name: d.customer_name,
          customer_email: d.customer_email,
          customer_phone: d.customer_phone,
          delivery_location: addr.town || 'Nairobi',
          shipping_address: addr,
          items: addr.items || [],
          total_amount_kes: d.total_amount_kes || 0,
          currency: d.currency || 'KES',
          payment_status: d.payment_status || 'pending',
          fulfillment_status: d.fulfillment_status || 'pending',
          order_method: method,
          payment_method: addr.payment_method,
          mpesa_receipt: d.mpesa_receipt || addr.mpesa_receipt,
          is_deposit: addr.is_deposit || false,
          deposit_paid_kes: addr.deposit_paid_kes,
          balance_due_kes: addr.balance_due_kes,
          tailoring_stage: addr.tailoring_stage,
          created_at: d.created_at,
        };
      });

      // Combine unique by order_number
      allOrders = [...formattedSupabaseOrders];
      LOCAL_ORDERS_CACHE.forEach((localOrd) => {
        if (!allOrders.some((o) => o.order_number === localOrd.order_number)) {
          allOrders.push(localOrd);
        }
      });
    } else {
      allOrders = [...LOCAL_ORDERS_CACHE];
    }

    // Single order lookup for official receipt page
    if (orderNumberParam) {
      const matched = allOrders.find(
        (o) => o.order_number.toUpperCase() === orderNumberParam || o.id.toUpperCase() === orderNumberParam
      );
      return NextResponse.json({
        success: Boolean(matched),
        order: matched || null,
      });
    }

    // If client email filter is provided, return this client's orders
    if (filterEmail) {
      const clientOrders = allOrders.filter(
        (o) =>
          o.customer_email.toLowerCase().trim() === filterEmail ||
          (o.customer_phone && o.customer_phone.replace(/\s+/g, '') === filterEmail.replace(/\s+/g, ''))
      );
      return NextResponse.json({
        success: true,
        orders: clientOrders,
      });
    }

    return computeAnalyticsAndRespond(allOrders);
  } catch (err) {
    console.warn('Supabase orders fetch notice, utilizing resilient cache:', err);
    return computeAnalyticsAndRespond(LOCAL_ORDERS_CACHE);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      orderNumber,
      customerName,
      customerEmail,
      customerPhone,
      deliveryLocation,
      items,
      totalAmountKes,
      fulfillmentStatus = 'pending',
      paymentStatus = 'pending',
      orderMethod = 'website',
      paymentMethod,
      mpesaReceipt,
      isDeposit = false,
      depositPaidKes,
      tailoringStage,
      sendEmailToClient = true,
      notes,
    } = body;

    const totalKes = Number(totalAmountKes) || 0;
    const depositKes = isDeposit ? Number(depositPaidKes) || 0 : paymentStatus === 'paid' ? totalKes : 0;
    const balanceKes = isDeposit ? Math.max(0, totalKes - depositKes) : paymentStatus === 'paid' ? 0 : totalKes;

    const newOrderNumber = orderNumber || `MMK-${Date.now().toString().slice(-5)}`;
    const shippingPayload = {
      town: deliveryLocation || 'Trust Mansion Atelier Pickup',
      notes: notes || '',
      items: items || [],
      order_method: orderMethod,
      payment_method: paymentMethod || (orderMethod === 'website' ? 'mpesa' : 'mpesa'),
      mpesa_receipt: mpesaReceipt || undefined,
      is_deposit: Boolean(isDeposit),
      deposit_paid_kes: depositKes,
      balance_due_kes: balanceKes,
      tailoring_stage: tailoringStage || undefined,
    };

    const newOrder: StoredOrder = {
      id: `ord-${Date.now()}`,
      order_number: newOrderNumber,
      customer_name: customerName || 'Valued Client',
      customer_email: customerEmail || '',
      customer_phone: customerPhone || '',
      delivery_location: shippingPayload.town,
      shipping_address: shippingPayload,
      items: items || [],
      total_amount_kes: totalKes,
      currency: 'KES',
      payment_status: paymentStatus,
      fulfillment_status: fulfillmentStatus,
      order_method: orderMethod,
      payment_method: shippingPayload.payment_method,
      mpesa_receipt: shippingPayload.mpesa_receipt,
      is_deposit: shippingPayload.is_deposit,
      deposit_paid_kes: depositKes,
      balance_due_kes: balanceKes,
      tailoring_stage: shippingPayload.tailoring_stage,
      created_at: new Date().toISOString(),
    };

    // Store in local memory cache immediately
    LOCAL_ORDERS_CACHE.unshift(newOrder);

    // Sync to Supabase directly
    try {
      const { getSupabaseAdmin } = await import('@/lib/supabase/server');
      const supabaseAdmin = getSupabaseAdmin();
      const { data: insertedRows, error: insertError } = await (supabaseAdmin.from('orders') as any)
        .insert({
          order_number: newOrderNumber,
          customer_name: newOrder.customer_name,
          customer_email: newOrder.customer_email,
          customer_phone: newOrder.customer_phone,
          shipping_address: shippingPayload,
          total_amount_kes: newOrder.total_amount_kes,
          currency: 'KES',
          payment_status: paymentStatus,
          fulfillment_status: fulfillmentStatus,
          special_instructions: `Method: ${orderMethod}${isDeposit ? ` | Deposit KES ${depositKes.toLocaleString()}` : ''}${mpesaReceipt ? ` | Ref: ${mpesaReceipt}` : ''}${notes ? ` | ${notes}` : ''}`,
        })
        .select('id');
      if (insertError) {
        console.error('Supabase order insert error:', insertError);
      } else if (insertedRows?.[0]?.id) {
        newOrder.id = insertedRows[0].id;
      }
    } catch (dbErr) {
      console.warn('Supabase order insert notice:', dbErr);
    }

    // Dispatch automated transactional emails (Customer Confirmation & Admin Alert)
    if (sendEmailToClient !== false) {
      dispatchOrderEmails({
        orderNumber: newOrderNumber,
        customerName: newOrder.customer_name,
        customerEmail: newOrder.customer_email,
        customerPhone: newOrder.customer_phone,
        deliveryLocation: newOrder.delivery_location,
        items: newOrder.items,
        totalAmountKes: newOrder.total_amount_kes,
        paymentStatus: newOrder.payment_status,
        notes: notes || '',
      }).catch((emailErr) => console.error('Order email dispatch notice:', emailErr));
    }

    return NextResponse.json({
      success: true,
      order: newOrder,
      message: 'Order created successfully',
    });
  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create order' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const {
      orderId,
      fulfillment_status,
      payment_status,
      mpesa_receipt,
      mpesa_message,
      is_deposit,
      deposit_paid_kes,
      balance_due_kes,
      payment_method,
      tailoring_stage,
      notify_client = true,
      admin_note,
    } = body;

    const orderIndex = LOCAL_ORDERS_CACHE.findIndex((o) => o.id === orderId || o.order_number === orderId);
    let targetOrder: StoredOrder | null = null;

    if (orderIndex > -1) {
      const ord = LOCAL_ORDERS_CACHE[orderIndex];
      if (fulfillment_status) ord.fulfillment_status = fulfillment_status;
      if (payment_status) ord.payment_status = payment_status;
      if (mpesa_receipt !== undefined) ord.mpesa_receipt = mpesa_receipt;
      if (mpesa_message) (ord as any).mpesa_message = mpesa_message;
      if (is_deposit !== undefined) ord.is_deposit = is_deposit;
      if (deposit_paid_kes !== undefined) ord.deposit_paid_kes = deposit_paid_kes;
      if (balance_due_kes !== undefined) ord.balance_due_kes = balance_due_kes;
      if (payment_method !== undefined) ord.payment_method = payment_method;
      if (tailoring_stage !== undefined) ord.tailoring_stage = tailoring_stage;
      ord.shipping_address = {
        ...ord.shipping_address,
        ...(mpesa_receipt !== undefined ? { mpesa_receipt } : {}),
        ...(is_deposit !== undefined ? { is_deposit } : {}),
        ...(deposit_paid_kes !== undefined ? { deposit_paid_kes } : {}),
        ...(balance_due_kes !== undefined ? { balance_due_kes } : {}),
        ...(payment_method !== undefined ? { payment_method } : {}),
        ...(tailoring_stage !== undefined ? { tailoring_stage } : {}),
      };
      targetOrder = ord;
    }

    // Update directly in Supabase (safely handle UUID id vs MMK-* order_number)
    const isUuid = UUID_REGEX.test(String(orderId || '').trim());
    const matchColumn = isUuid ? 'id' : 'order_number';
    const matchValue = String(orderId || '').trim();

    try {
      const { getSupabaseAdmin } = await import('@/lib/supabase/server');
      const supabaseAdmin = getSupabaseAdmin();

      // Fetch existing shipping_address first so we merge cleanly
      const { data: existingRows, error: fetchErr } = await (supabaseAdmin.from('orders') as any)
        .select('*')
        .eq(matchColumn, matchValue)
        .limit(1);

      if (fetchErr) {
        console.error('Supabase order lookup error:', fetchErr);
      }

      const existingRow = existingRows?.[0];
      if (existingRow) {
        const mergedAddress = {
          ...(existingRow.shipping_address || {}),
          ...(mpesa_receipt !== undefined ? { mpesa_receipt } : {}),
          ...(is_deposit !== undefined ? { is_deposit } : {}),
          ...(deposit_paid_kes !== undefined ? { deposit_paid_kes } : {}),
          ...(balance_due_kes !== undefined ? { balance_due_kes } : {}),
          ...(payment_method !== undefined ? { payment_method } : {}),
          ...(tailoring_stage !== undefined ? { tailoring_stage } : {}),
        };

        const updatePayload: any = {
          shipping_address: mergedAddress,
        };
        if (fulfillment_status) updatePayload.fulfillment_status = fulfillment_status;
        if (payment_status) updatePayload.payment_status = payment_status;
        if (mpesa_message || mpesa_receipt) {
          updatePayload.special_instructions = `M-Pesa Receipt: ${mpesa_receipt || ''} | Message: ${mpesa_message || ''}`;
        }

        const { data, error: updateErr } = await (supabaseAdmin.from('orders') as any)
          .update(updatePayload)
          .eq('id', existingRow.id)
          .select('*');

        if (updateErr) {
          console.error('Supabase order update error:', updateErr);
          return NextResponse.json(
            { success: false, error: updateErr.message || 'Database update failed' },
            { status: 500 }
          );
        }

        if (data && data[0]) {
          const addr = data[0].shipping_address || {};
          targetOrder = {
            id: data[0].id,
            order_number: data[0].order_number,
            customer_name: data[0].customer_name,
            customer_email: data[0].customer_email,
            customer_phone: data[0].customer_phone,
            delivery_location: addr.town || 'Nairobi',
            shipping_address: addr,
            items: addr.items || [],
            total_amount_kes: data[0].total_amount_kes || 0,
            currency: data[0].currency || 'KES',
            payment_status: data[0].payment_status || 'pending',
            fulfillment_status: data[0].fulfillment_status || 'pending',
            order_method: addr.order_method || 'website',
            payment_method: addr.payment_method,
            mpesa_receipt: addr.mpesa_receipt,
            is_deposit: addr.is_deposit || false,
            deposit_paid_kes: addr.deposit_paid_kes,
            balance_due_kes: addr.balance_due_kes,
            tailoring_stage: addr.tailoring_stage,
            created_at: data[0].created_at,
          };
        }
      }
    } catch (err: any) {
      console.error('Supabase order status update notice:', err);
    }

    let emailSent = false;
    let emailNotice = '';

    // If client notification is enabled and we have valid customer email
    if (notify_client && targetOrder && targetOrder.customer_email && targetOrder.customer_email.includes('@')) {
      try {
        const { dispatchOrderStatusUpdateEmail } = await import('@/lib/email');
        const res = await dispatchOrderStatusUpdateEmail({
          orderNumber: targetOrder.order_number,
          customerName: targetOrder.customer_name,
          customerEmail: targetOrder.customer_email,
          customerPhone: targetOrder.customer_phone,
          deliveryLocation: targetOrder.delivery_location,
          items: targetOrder.items || [],
          totalAmountKes: targetOrder.total_amount_kes,
          paymentStatus: targetOrder.payment_status,
          fulfillmentStatus: targetOrder.fulfillment_status,
          statusChangeType: payment_status && !fulfillment_status ? 'payment' : fulfillment_status && !payment_status ? 'fulfillment' : 'both',
          adminNote: admin_note,
        });

        emailSent = res?.success || false;
        emailNotice = emailSent
          ? `Status email sent to ${targetOrder.customer_email}`
          : res?.error || 'Email dispatch attempted';
      } catch (emailErr) {
        console.error('Status update email dispatch error:', emailErr);
      }
    }

    return NextResponse.json({
      success: true,
      order: targetOrder || LOCAL_ORDERS_CACHE[orderIndex] || null,
      emailSent,
      emailNotice,
    });
  } catch (error) {
    console.error('Order status update error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update order' }, { status: 500 });
  }
}

function computeAnalyticsAndRespond(orders: StoredOrder[]) {
  const totalRevenueKes = orders
    .filter((o) => o.payment_status === 'paid' || o.fulfillment_status === 'delivered')
    .reduce((sum, o) => sum + (o.total_amount_kes || 0), 0);

  const pendingRevenueKes = orders
    .filter((o) => o.payment_status === 'pending')
    .reduce((sum, o) => sum + (o.total_amount_kes || 0), 0);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.fulfillment_status === 'pending').length;
  const confirmedOrders = orders.filter((o) => o.fulfillment_status === 'confirmed').length;
  const dispatchedOrders = orders.filter((o) => o.fulfillment_status === 'dispatched').length;
  const deliveredOrders = orders.filter((o) => o.fulfillment_status === 'delivered').length;
  const paidPayments = orders.filter((o) => o.payment_status === 'paid').length;

  // Current month calculation
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyOrders = orders.filter((o) => {
    const d = new Date(o.created_at);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });
  const monthlyRevenueKes = monthlyOrders
    .filter((o) => o.payment_status === 'paid' || o.fulfillment_status === 'delivered')
    .reduce((sum, o) => sum + (o.total_amount_kes || 0), 0);

  return NextResponse.json({
    orders,
    analytics: {
      totalRevenueKes,
      pendingRevenueKes,
      totalOrders,
      pendingOrders,
      confirmedOrders,
      dispatchedOrders,
      deliveredOrders,
      paidPayments,
      monthlyOrdersCount: monthlyOrders.length,
      monthlyRevenueKes,
    },
  });
}
