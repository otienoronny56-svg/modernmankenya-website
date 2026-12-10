import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({ error: 'Not configured' }, { status: 500 });
    }

    const signature = req.headers.get('x-paystack-signature');
    const rawBody = await req.text();

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 401 });
    }

    const expectedSig = crypto
      .createHmac('sha512', secretKey)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    if (event.event === 'charge.success' && event.data?.status === 'success') {
      const tx = event.data;
      if (tx.currency !== 'KES') {
        return NextResponse.json({ received: true });
      }

      const paidKes = Math.round((Number(tx.amount) || 0) / 100);
      const orderNumber =
        tx.metadata?.order_number ||
        String(tx.reference || '').split('-').slice(0, 2).join('-');

      if (!orderNumber) {
        return NextResponse.json({ received: true });
      }

      const paymentChannel =
        tx.channel === 'mobile_money' ? 'mpesa' : tx.channel || 'card';

      try {
        const supabaseAdmin = getSupabaseAdmin();
        const { data: rows } = await (supabaseAdmin.from('orders') as any)
          .select('*')
          .eq('order_number', orderNumber)
          .limit(1);

        const existing = rows?.[0];
        if (existing && existing.payment_status !== 'paid') {
          const expectedKes = Number(existing.total_amount_kes) || 0;
          if (expectedKes === 0 || paidKes >= expectedKes) {
            const mergedAddress = {
              ...(existing.shipping_address || {}),
              payment_method: paymentChannel,
              mpesa_receipt: tx.reference,
              is_deposit: false,
              deposit_paid_kes: paidKes,
              balance_due_kes: 0,
            };

            await (supabaseAdmin.from('orders') as any)
              .update({
                payment_status: 'paid',
                fulfillment_status:
                  existing.fulfillment_status === 'pending'
                    ? 'confirmed'
                    : existing.fulfillment_status,
                shipping_address: mergedAddress,
                special_instructions: `Paid via Paystack Webhook (${paymentChannel.toUpperCase()}) • Ref: ${tx.reference}`,
              })
              .eq('order_number', orderNumber);

            const { dispatchOrderStatusUpdateEmail, dispatchAdminOrderAlert } = await import('@/lib/email');
            const orderItems = existing.shipping_address?.items || [];
            const orderTown = existing.shipping_address?.town || 'Nairobi';
            const orderTotal = existing.total_amount_kes || paidKes;

            if (existing.customer_email && existing.customer_email.includes('@')) {
              await dispatchOrderStatusUpdateEmail({
                orderNumber,
                customerName: existing.customer_name || 'Valued Client',
                customerEmail: existing.customer_email,
                customerPhone: existing.customer_phone,
                deliveryLocation: orderTown,
                items: orderItems,
                totalAmountKes: orderTotal,
                paymentStatus: 'paid',
                fulfillmentStatus: 'confirmed',
                statusChangeType: 'payment',
              });
            }

            await dispatchAdminOrderAlert({
              orderNumber,
              customerName: existing.customer_name || 'Valued Client',
              customerEmail: existing.customer_email || '',
              customerPhone: existing.customer_phone,
              deliveryLocation: orderTown,
              items: orderItems,
              totalAmountKes: orderTotal,
              paymentStatus: 'paid',
            });
          }
        }
      } catch (dbErr) {
        console.warn('Paystack webhook DB update notice:', dbErr);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Paystack webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
