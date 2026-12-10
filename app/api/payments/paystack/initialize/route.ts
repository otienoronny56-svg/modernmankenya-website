import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { success: false, error: 'Paystack is not configured on the server.' },
        { status: 500 }
      );
    }

    const body = await req.json();
    const {
      orderNumber,
      email,
      amountKes,
      customerName,
      customerPhone,
      deliveryLocation,
    } = body;

    if (!orderNumber || !amountKes || Number(amountKes) <= 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid order number or amount.' },
        { status: 400 }
      );
    }

    const origin =
      req.headers.get('origin') ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      'https://www.modernmanke.com';

    const customerEmail =
      email && String(email).includes('@')
        ? String(email).trim()
        : `client+${orderNumber.toLowerCase()}@modernmanke.com`;

    const uniqueRef = `${orderNumber}-${Date.now().toString().slice(-6)}`;
    const amountInSubunits = Math.round(Number(amountKes) * 100);
    const callbackUrl = `${origin}/receipt/${encodeURIComponent(orderNumber)}`;

    const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: customerEmail,
        amount: amountInSubunits,
        currency: 'KES',
        reference: uniqueRef,
        callback_url: callbackUrl,
        channels: ['mobile_money', 'card', 'apple_pay'],
        metadata: {
          order_number: orderNumber,
          customer_name: customerName || 'Valued Client',
          customer_phone: customerPhone || '',
          delivery_location: deliveryLocation || 'Nairobi',
        },
      }),
    });

    const data = await paystackRes.json();

    if (!paystackRes.ok || !data.status || !data.data?.authorization_url) {
      console.error('Paystack initialize error:', data);
      return NextResponse.json(
        {
          success: false,
          error: data.message || 'Could not initialize Paystack payment.',
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      authorization_url: data.data.authorization_url,
      access_code: data.data.access_code,
      reference: data.data.reference,
    });
  } catch (error: any) {
    console.error('Paystack initialize exception:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Payment initialization failed.' },
      { status: 500 }
    );
  }
}
