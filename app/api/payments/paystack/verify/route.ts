import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { success: false, error: 'Paystack is not configured on the server.' },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(req.url);
    const reference = searchParams.get('reference')?.trim();
    const orderNumberParam = searchParams.get('orderNumber')?.trim();

    if (!reference) {
      return NextResponse.json(
        { success: false, error: 'Missing transaction reference.' },
        { status: 400 }
      );
    }

    // 1. Verify cryptographically with Paystack API
    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
        cache: 'no-store',
      }
    );

    const verifyJson = await verifyRes.json();
    if (!verifyRes.ok || !verifyJson.status || verifyJson.data?.status !== 'success') {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          error: verifyJson.data?.gateway_response || verifyJson.message || 'Payment not verified.',
        },
        { status: 400 }
      );
    }

    const tx = verifyJson.data;
    if (tx.currency !== 'KES') {
      return NextResponse.json(
        { success: false, verified: false, error: 'Currency mismatch.' },
        { status: 400 }
      );
    }

    const paidKes = Math.round((Number(tx.amount) || 0) / 100);
    const resolvedOrderNumber =
      orderNumberParam ||
      tx.metadata?.order_number ||
      reference.split('-').slice(0, 2).join('-');

    const paymentChannel =
      tx.channel === 'mobile_money' ? 'mpesa' : tx.channel || 'card';

    // 2. Update order in Supabase & check anti-tampering amount
    let alreadyPaid = false;
    let updatedOrderRow: any = null;

    try {
      const supabaseAdmin = getSupabaseAdmin();
      const { data: rows } = await (supabaseAdmin.from('orders') as any)
        .select('*')
        .eq('order_number', resolvedOrderNumber)
        .limit(1);

      const existing = rows?.[0];
      if (existing) {
        const expectedKes = Number(existing.total_amount_kes) || 0;
        if (expectedKes > 0 && paidKes < expectedKes) {
          return NextResponse.json(
            { success: false, verified: false, error: 'Paid amount is less than order total.' },
            { status: 400 }
          );
        }

        alreadyPaid = existing.payment_status === 'paid';
        const mergedAddress = {
          ...(existing.shipping_address || {}),
          payment_method: paymentChannel,
          mpesa_receipt: tx.reference,
          is_deposit: false,
          deposit_paid_kes: paidKes,
          balance_due_kes: 0,
        };

        const { data: updated, error: updateErr } = await (supabaseAdmin.from('orders') as any)
          .update({
            payment_status: 'paid',
            fulfillment_status:
              existing.fulfillment_status === 'pending' ? 'confirmed' : existing.fulfillment_status,
            shipping_address: mergedAddress,
            special_instructions: `Paid via Paystack (${paymentChannel.toUpperCase()}) • Ref: ${tx.reference}`,
          })
          .eq('order_number', resolvedOrderNumber)
          .select('*');

        if (updateErr) console.error('Paystack verify update error:', updateErr);
        updatedOrderRow = updated?.[0] || existing;
      } else {
        // Recover and persist verified order if initial insert missed Supabase
        const recoveredAddress = {
          town: tx.metadata?.delivery_location || 'Nairobi',
          items: [
            {
              id: `ps-${tx.reference}`,
              productId: 'paystack-order',
              name: 'Modern Man Kenya Commission / Order',
              priceKes: paidKes,
              quantity: 1,
            },
          ],
          payment_method: paymentChannel,
          mpesa_receipt: tx.reference,
          order_method: 'website',
          is_deposit: false,
          deposit_paid_kes: paidKes,
          balance_due_kes: 0,
        };

        const { data: inserted, error: insertErr } = await (supabaseAdmin.from('orders') as any)
          .insert({
            order_number: resolvedOrderNumber,
            customer_name: tx.metadata?.customer_name || 'Valued Client',
            customer_email: tx.customer?.email || '',
            customer_phone: tx.metadata?.customer_phone || '',
            shipping_address: recoveredAddress,
            total_amount_kes: paidKes,
            currency: 'KES',
            payment_status: 'paid',
            fulfillment_status: 'confirmed',
            special_instructions: `Paid via Paystack (${paymentChannel.toUpperCase()}) • Ref: ${tx.reference}`,
          })
          .select('*');

        if (insertErr) console.error('Paystack verify recover insert error:', insertErr);
        updatedOrderRow = inserted?.[0] || {
          order_number: resolvedOrderNumber,
          customer_name: tx.metadata?.customer_name || 'Valued Client',
          customer_email: tx.customer?.email || '',
          customer_phone: tx.metadata?.customer_phone || '',
          shipping_address: recoveredAddress,
          total_amount_kes: paidKes,
        };
      }
    } catch (dbErr) {
      console.warn('Supabase Paystack verify update notice:', dbErr);
    }

    // 3. Send Verified Receipt Email to client + Paid Order Alert to admins (once)
    if (!alreadyPaid && updatedOrderRow) {
      try {
        const { dispatchOrderStatusUpdateEmail, dispatchAdminOrderAlert } = await import('@/lib/email');
        const orderItems = updatedOrderRow.shipping_address?.items || [];
        const orderTown = updatedOrderRow.shipping_address?.town || 'Nairobi';
        const orderTotal = updatedOrderRow.total_amount_kes || paidKes;

        if (updatedOrderRow.customer_email && updatedOrderRow.customer_email.includes('@')) {
          await dispatchOrderStatusUpdateEmail({
            orderNumber: resolvedOrderNumber,
            customerName: updatedOrderRow.customer_name || 'Valued Client',
            customerEmail: updatedOrderRow.customer_email,
            customerPhone: updatedOrderRow.customer_phone,
            deliveryLocation: orderTown,
            items: orderItems,
            totalAmountKes: orderTotal,
            paymentStatus: 'paid',
            fulfillmentStatus: 'confirmed',
            statusChangeType: 'payment',
          });
        }

        await dispatchAdminOrderAlert({
          orderNumber: resolvedOrderNumber,
          customerName: updatedOrderRow.customer_name || 'Valued Client',
          customerEmail: updatedOrderRow.customer_email || '',
          customerPhone: updatedOrderRow.customer_phone,
          deliveryLocation: orderTown,
          items: orderItems,
          totalAmountKes: orderTotal,
          paymentStatus: 'paid',
        });
      } catch (emailErr) {
        console.warn('Paystack verify receipt email notice:', emailErr);
      }
    }

    return NextResponse.json({
      success: true,
      verified: true,
      orderNumber: resolvedOrderNumber,
      reference: tx.reference,
      channel: paymentChannel,
      amountKes: paidKes,
    });
  } catch (error: any) {
    console.error('Paystack verify exception:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Verification failed.' },
      { status: 500 }
    );
  }
}
