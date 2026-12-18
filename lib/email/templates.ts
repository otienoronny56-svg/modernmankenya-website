/**
 * Modern Man Kenya — Luxury Responsive Email Templates
 * Styled with Sartorial Navy (#0A1128), Artisan Gold (#C5A059), and Crisp Ivory.
 */

interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  deliveryLocation: string;
  items: Array<{
    name: string;
    priceKes: number;
    quantity: number;
    size?: string;
    color?: string;
  }>;
  totalAmountKes: number;
  paymentStatus: 'paid' | 'pending' | 'on_delivery';
  notes?: string;
}

interface AppointmentEmailData {
  referenceId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  fittingType: string;
  locationType: string;
  appointmentDate: string;
  timeSlot: string;
  notes?: string;
}

const baseStyles = `
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: #1a202c;
  line-height: 1.6;
  background-color: #f7fafc;
  margin: 0;
  padding: 0;
`;

const headerHtml = `
  <div style="background-color: #0A1128; padding: 28px 24px; text-align: center; border-top: 4px solid #C5A059;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 0 auto 14px auto;">
      <tr>
        <td align="center" style="background-color: #ffffff; border-radius: 12px; padding: 10px 18px;">
          <img src="https://www.modernmanke.com/images/logo-full.png" alt="Modern Man Kenya" width="130" style="display: block; width: 130px; max-width: 100%; height: auto; border: 0;" />
        </td>
      </tr>
    </table>
    <div style="color: #C5A059; font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; font-weight: 700; margin-bottom: 4px;">
      Trust Mansion, Tubman Road, Nairobi
    </div>
    <h1 style="color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: 0.08em; margin: 0; font-family: 'Times New Roman', serif;">
      MODERN MAN KENYA
    </h1>
    <div style="color: #C5A059; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; margin-top: 4px; font-family: 'Georgia', serif; font-style: italic;">
      Opulence • Simplicity • Class
    </div>
  </div>
`;

const footerHtml = `
  <div style="background-color: #0d1527; padding: 24px 20px; text-align: center; color: #94a3b8; font-size: 12px; border-top: 1px solid #1e293b;">
    <p style="margin: 0 0 6px 0; color: #cbd5e1; font-weight: 600;">Modern Man Kenya Atelier</p>
    <p style="margin: 0 0 10px 0; font-size: 11.5px; color: #94a3b8;">
      Trust Mansion, 1st Floor, Tubman Road, Nairobi • WhatsApp: <a href="https://wa.me/254114122510" style="color: #C5A059; text-decoration: none; font-weight: 600;">+254 114 122 510</a> • Tel: <a href="tel:+254114122510" style="color: #C5A059; text-decoration: none; font-weight: 600;">+254 114 122 510</a>
    </p>
    <div style="margin: 10px 0;">
      <a href="https://www.modernmanke.com" style="color: #C5A059; text-decoration: none; margin: 0 10px; font-weight: 600;">Official Atelier</a> •
      <a href="https://www.modernmanke.com/ready-to-wear" style="color: #C5A059; text-decoration: none; margin: 0 10px; font-weight: 600;">Ready-to-Wear</a> •
      <a href="https://www.modernmanke.com/book-appointment" style="color: #C5A059; text-decoration: none; margin: 0 10px; font-weight: 600;">Book a Fitting</a>
    </div>
    <p style="margin: 12px 0 0 0; font-size: 11px; color: #64748b;">
      © ${new Date().getFullYear()} Modern Man Kenya. All rights reserved.
    </p>
  </div>
`;

/**
 * 1. Customer Order Confirmation Email
 */
export function renderCustomerOrderConfirmation(data: OrderEmailData): string {
  const itemsRows = data.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 14px 8px; border-bottom: 1px solid #edf2f7; font-size: 14px;">
          <strong style="color: #0A1128;">${item.name}</strong>
          ${item.size ? `<br><span style="color: #64748b; font-size: 12px;">Size: ${item.size}</span>` : ''}
          ${item.color ? `<span style="color: #64748b; font-size: 12px;"> • ${item.color}</span>` : ''}
        </td>
        <td style="padding: 14px 8px; border-bottom: 1px solid #edf2f7; font-size: 14px; text-align: center; color: #475569;">
          × ${item.quantity}
        </td>
        <td style="padding: 14px 8px; border-bottom: 1px solid #edf2f7; font-size: 14px; text-align: right; font-weight: 700; color: #0A1128;">
          KES ${(item.priceKes * item.quantity).toLocaleString()}
        </td>
      </tr>
    `
    )
    .join('');

  const paymentInstructionHtml =
    data.paymentStatus === 'paid'
      ? `
      <div style="background-color: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 16px; margin: 24px 0;">
        <div style="display: flex; align-items: center;">
          <strong style="color: #166534; font-size: 14px;">✓ Payment Confirmed via Safaricom M-Pesa</strong>
        </div>
        <p style="margin: 6px 0 0 0; color: #15803d; font-size: 13px;">
          Your sartorial commission is now queued for immediate atelier preparation and dispatch.
        </p>
      </div>
    `
      : `
      <div style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 18px; margin: 24px 0;">
        <strong style="color: #92400e; font-size: 14px; display: block; margin-bottom: 8px;">
          Settlement Instructions via Lipa Na M-Pesa:
        </strong>
        <p style="margin: 0 0 8px 0; color: #78350f; font-size: 13px;">
          To complete your order, send <strong>KES ${data.totalAmountKes.toLocaleString()}</strong> to our official Paybill:
        </p>
        <div style="background-color: #ffffff; border: 1px dashed #d97706; padding: 12px; border-radius: 6px; font-size: 13px; color: #0A1128;">
          <div>• <strong>Paybill Business Number:</strong> <span style="color: #b45309; font-weight: 800; font-size: 15px;">542542</span></div>
          <div>• <strong>Account Number:</strong> <span style="color: #b45309; font-weight: 800; font-size: 15px;">923082</span></div>
          <div>• <strong>Amount:</strong> KES ${data.totalAmountKes.toLocaleString()}</div>
        </div>
        <p style="margin: 8px 0 0 0; color: #92400e; font-size: 12px;">
          Once sent, your payment will be verified and your order will be prepared for delivery.
        </p>
      </div>
    `;

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Order Confirmation - Modern Man Kenya</title>
      </head>
      <body style="${baseStyles}">
        <div style="max-width: 620px; margin: 24px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          ${headerHtml}
          
          <div style="padding: 32px 28px;">
            <div style="border-bottom: 2px solid #C5A059; padding-bottom: 16px; margin-bottom: 24px;">
              <span style="color: #C5A059; font-size: 12px; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase;">
                ORDER CONFIRMATION
              </span>
              <h2 style="margin: 4px 0 0 0; color: #0A1128; font-size: 22px; font-family: 'Times New Roman', serif;">
                Thank you for your order, ${data.customerName}
              </h2>
              <p style="margin: 4px 0 0 0; color: #64748b; font-size: 13px;">
                Reference: <strong style="color: #0A1128;">${data.orderNumber}</strong> • Placed on ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>

            <p style="font-size: 14px; color: #334155; line-height: 1.6;">
              We have received your order. Each piece is crafted with care to your selected fit. Below is the summary of your items:
            </p>

            <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
              <thead>
                <tr style="border-bottom: 2px solid #cbd5e1; text-align: left; font-size: 11px; text-transform: uppercase; color: #64748b; letter-spacing: 0.05em;">
                  <th style="padding: 8px;">Item</th>
                  <th style="padding: 8px; text-align: center;">Qty</th>
                  <th style="padding: 8px; text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsRows}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="2" style="padding: 16px 8px 6px 8px; font-size: 15px; font-weight: 700; color: #0A1128; text-align: right;">
                    Total:
                  </td>
                  <td style="padding: 16px 8px 6px 8px; font-size: 18px; font-weight: 800; color: #C5A059; text-align: right;">
                    KES ${data.totalAmountKes.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>

            ${paymentInstructionHtml}

            <div style="background-color: #f8fafc; border-radius: 8px; padding: 18px; margin: 24px 0; border: 1px solid #e2e8f0;">
              <h3 style="margin: 0 0 8px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; color: #0A1128;">
                Delivery Destination
              </h3>
              <p style="margin: 0; font-size: 14px; color: #475569;">
                📍 <strong>${data.deliveryLocation}</strong>
                ${data.notes ? `<br><span style="font-size: 12px; color: #64748b; margin-top: 4px; display: inline-block;">Notes: "${data.notes}"</span>` : ''}
              </p>
            </div>

            <div style="text-align: center; margin-top: 28px;">
              <a href="https://www.modernmanke.com/receipt/${encodeURIComponent(data.orderNumber)}" 
                 style="display: inline-block; background-color: #C5A059; color: #0A1128; font-weight: 800; font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; padding: 14px 26px; border-radius: 6px; text-decoration: none; margin: 4px;">
                View Official Receipt
              </a>
              <a href="https://wa.me/254114122510?text=Hello%20Modern%20Man%20Kenya,%20I%20am%20inquiring%20about%20my%20order%20${encodeURIComponent(data.orderNumber)}" 
                 style="display: inline-block; background-color: #0A1128; color: #C5A059; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; padding: 14px 26px; border-radius: 6px; text-decoration: none; border: 1px solid #C5A059; margin: 4px;">
                Contact Us on WhatsApp
              </a>
            </div>
          </div>

          ${footerHtml}
        </div>
      </body>
    </html>
  `;
}

/**
 * 2. Admin Alert: New Order Placed
 */
export function renderAdminOrderAlert(data: OrderEmailData): string {
  const itemsSummary = data.items
    .map((i) => `• ${i.name} (Qty: ${i.quantity}, Size: ${i.size || 'N/A'}) - KES ${(i.priceKes * i.quantity).toLocaleString()}`)
    .join('<br>');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>New Order Alert - Modern Man Kenya</title>
      </head>
      <body style="${baseStyles}">
        <div style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 8px; border: 1px solid #cbd5e1; overflow: hidden;">
          <div style="background-color: #0A1128; padding: 20px; color: #ffffff;">
            <div style="color: #C5A059; font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase;">
              ATELIER ADMIN DISPATCH ALERT
            </div>
            <h2 style="margin: 4px 0 0 0; font-size: 20px;">New Order Placed: ${data.orderNumber}</h2>
          </div>
          <div style="padding: 24px;">
            <table style="width: 100%; font-size: 14px; line-height: 1.8;">
              <tr>
                <td style="width: 140px; color: #64748b;"><strong>Customer:</strong></td>
                <td>${data.customerName}</td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Phone:</strong></td>
                <td><a href="tel:${data.customerPhone}" style="color: #0A1128; font-weight: 700;">${data.customerPhone || 'Not provided'}</a></td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Email:</strong></td>
                <td><a href="mailto:${data.customerEmail}">${data.customerEmail || 'Not provided'}</a></td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Location:</strong></td>
                <td>${data.deliveryLocation}</td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Total Amount:</strong></td>
                <td style="color: #b45309; font-weight: 800; font-size: 16px;">KES ${data.totalAmountKes.toLocaleString()}</td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Payment Status:</strong></td>
                <td><span style="background-color: #f1f5f9; padding: 2px 8px; border-radius: 4px; font-weight: 700; text-transform: uppercase; font-size: 12px;">${data.paymentStatus}</span></td>
              </tr>
            </table>

            <div style="margin: 20px 0; padding: 16px; background-color: #f8fafc; border-left: 3px solid #C5A059; border-radius: 4px;">
              <strong style="display: block; font-size: 12px; color: #64748b; text-transform: uppercase; margin-bottom: 6px;">Commissioned Items:</strong>
              <div style="font-size: 13px; color: #1e293b;">
                ${itemsSummary}
              </div>
            </div>

            ${data.notes ? `<p style="font-size: 13px; color: #64748b;"><strong>Customer Notes:</strong> "${data.notes}"</p>` : ''}

            <div style="margin-top: 24px; text-align: center;">
              <a href="https://www.modernmanke.com/atelier-portal" style="background-color: #0A1128; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-size: 13px; font-weight: 700;">
                Open Atelier Admin Portal →
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
}

/**
 * 3. Customer Private Fitting / Appointment Confirmation Email
 */
export function renderCustomerAppointmentConfirmation(data: AppointmentEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Sartorial Fitting Confirmation - Modern Man Kenya</title>
      </head>
      <body style="${baseStyles}">
        <div style="max-width: 620px; margin: 24px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          ${headerHtml}

          <div style="padding: 32px 28px;">
            <div style="border-bottom: 2px solid #C5A059; padding-bottom: 16px; margin-bottom: 24px;">
              <span style="color: #C5A059; font-size: 12px; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase;">
                FITTING APPOINTMENT CONFIRMATION
              </span>
              <h2 style="margin: 4px 0 0 0; color: #0A1128; font-size: 24px; font-family: 'Times New Roman', serif;">
                Your Fitting is Confirmed, ${data.clientName}
              </h2>
              <p style="margin: 4px 0 0 0; color: #64748b; font-size: 13px;">
                Booking Reference: <strong style="color: #0A1128;">${data.referenceId}</strong>
              </p>
            </div>

            <p style="font-size: 14px; color: #334155; line-height: 1.6;">
              Our tailors have reserved your private fitting appointment. We look forward to welcoming you and helping you choose quality fabrics and custom styling made to your exact measurements.
            </p>

            <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 20px; margin: 24px 0;">
              <table style="width: 100%; font-size: 14px; line-height: 1.8;">
                <tr>
                  <td style="width: 140px; color: #64748b;"><strong>Fitting Type:</strong></td>
                  <td style="color: #0A1128; font-weight: 700;">${data.fittingType}</td>
                </tr>
                <tr>
                  <td style="color: #64748b;"><strong>Date & Time:</strong></td>
                  <td style="color: #C5A059; font-weight: 800; font-size: 15px;">
                    📅 ${data.appointmentDate} at 🕒 ${data.timeSlot}
                  </td>
                </tr>
                <tr>
                  <td style="color: #64748b;"><strong>Venue / Format:</strong></td>
                  <td style="color: #0A1128; font-weight: 600;">${data.locationType}</td>
                </tr>
                ${data.notes ? `
                <tr>
                  <td style="color: #64748b;"><strong>Client Notes:</strong></td>
                  <td style="color: #475569; font-style: italic;">"${data.notes}"</td>
                </tr>` : ''}
              </table>
            </div>

            <div style="border-left: 4px solid #C5A059; padding-left: 16px; margin: 24px 0;">
              <h4 style="margin: 0 0 6px 0; color: #0A1128; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em;">
                Appointment Preparation Note:
              </h4>
              <p style="margin: 0; font-size: 13px; color: #475569;">
                For accurate drape and shoulder contours, we recommend wearing a well-fitting collared dress shirt and the dress shoes you intend to wear with your outfit.
              </p>
            </div>

            <div style="text-align: center; margin-top: 28px;">
              <a href="https://wa.me/254114122510?text=Hello%20Modern%20Man%20Kenya,%20I%20have%20an%20appointment%20${encodeURIComponent(data.referenceId)}%20on%20${encodeURIComponent(data.appointmentDate)}"
                 style="display: inline-block; background-color: #0A1128; color: #C5A059; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; padding: 14px 28px; border-radius: 6px; text-decoration: none; border: 1px solid #C5A059;">
                Reschedule or WhatsApp Us
              </a>
            </div>
          </div>

          ${footerHtml}
        </div>
      </body>
    </html>
  `;
}

/**
 * 4. Admin Alert: New Appointment Booked
 */
export function renderAdminAppointmentAlert(data: AppointmentEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>New Fitting Booking Alert - Modern Man Kenya</title>
      </head>
      <body style="${baseStyles}">
        <div style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 8px; border: 1px solid #cbd5e1; overflow: hidden;">
          <div style="background-color: #0A1128; padding: 20px; color: #ffffff;">
            <div style="color: #C5A059; font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase;">
              ATELIER CALENDAR RESERVATION
            </div>
            <h2 style="margin: 4px 0 0 0; font-size: 20px;">New Fitting: ${data.clientName}</h2>
          </div>
          <div style="padding: 24px;">
            <table style="width: 100%; font-size: 14px; line-height: 1.8;">
              <tr>
                <td style="width: 140px; color: #64748b;"><strong>Reference ID:</strong></td>
                <td><strong>${data.referenceId}</strong></td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Client Name:</strong></td>
                <td>${data.clientName}</td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Phone:</strong></td>
                <td><a href="tel:${data.clientPhone}" style="color: #0A1128; font-weight: 700;">${data.clientPhone}</a></td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Email:</strong></td>
                <td><a href="mailto:${data.clientEmail}">${data.clientEmail}</a></td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Discipline:</strong></td>
                <td><strong>${data.fittingType}</strong></td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Date & Time:</strong></td>
                <td style="color: #b45309; font-weight: 800;">${data.appointmentDate} at ${data.timeSlot}</td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Location:</strong></td>
                <td>${data.locationType}</td>
              </tr>
            </table>

            ${data.notes ? `
              <div style="margin: 16px 0; padding: 12px; background-color: #f8fafc; border-left: 3px solid #C5A059; font-size: 13px;">
                <strong>Client Request:</strong> "${data.notes}"
              </div>
            ` : ''}

            <div style="margin-top: 24px; text-align: center;">
              <a href="https://www.modernmanke.com/atelier-portal" style="background-color: #0A1128; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-size: 13px; font-weight: 700;">
                View In Atelier Portal →
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
}


/**
 * 5. Two-Factor Authentication (2FA) Security Verification Email
 */
export function renderTwoFactorEmail({ code, email }: { code: string; email: string }): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Your Security Verification Code • Modern Man Kenya</title>
      </head>
      <body style="${baseStyles}">
        <div style="max-width: 580px; margin: 24px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          ${headerHtml}
          <div style="padding: 32px 28px; text-align: center;">
            <span style="color: #C5A059; font-size: 11px; font-weight: 800; letter-spacing: 0.2em; text-transform: uppercase;">
              ATELIER SECURITY ACCESS
            </span>
            <h2 style="margin: 8px 0 12px 0; color: #0A1128; font-size: 22px; font-family: 'Times New Roman', serif;">
              Two-Step Authentication Code
            </h2>
            <p style="font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 24px;">
              You requested access to your Modern Man Kenya account (${email}). Please enter the 6-digit verification pass below to complete your login:
            </p>
            
            <div style="background-color: #0A1128; border: 2px solid #C5A059; border-radius: 8px; padding: 20px; display: inline-block; min-width: 220px; margin: 12px 0 24px 0;">
              <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 800; letter-spacing: 0.25em; color: #C5A059;">
                ${code}
              </span>
            </div>

            <p style="font-size: 12px; color: #94a3b8; line-height: 1.5; margin: 0 0 16px 0;">
              ⏱️ This security code expires in <strong>10 minutes</strong>. Never share this code with anyone. Our atelier staff will never ask for your authentication code.
            </p>
          </div>
          ${footerHtml}
        </div>
      </body>
    </html>
  `;
}

/**
 * 6. Password Reset Email
 */
export function renderPasswordResetEmail({ resetUrl, email }: { resetUrl: string; email: string }): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Reset Your Password • Modern Man Kenya</title>
      </head>
      <body style="${baseStyles}">
        <div style="max-width: 580px; margin: 24px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          ${headerHtml}
          <div style="padding: 32px 28px;">
            <div style="border-bottom: 2px solid #C5A059; padding-bottom: 14px; margin-bottom: 20px;">
              <span style="color: #C5A059; font-size: 11px; font-weight: 800; letter-spacing: 0.2em; text-transform: uppercase;">
                ACCOUNT SECURITY
              </span>
              <h2 style="margin: 4px 0 0 0; color: #0A1128; font-size: 22px; font-family: 'Times New Roman', serif;">
                Password Reset Request
              </h2>
            </div>
            
            <p style="font-size: 14px; color: #334155; line-height: 1.6;">
              We received a request to reset the password for your Modern Man Kenya account (<strong>${email}</strong>).
            </p>
            <p style="font-size: 14px; color: #334155; line-height: 1.6;">
              Click the button below to choose a new password. This link is secure and valid for 1 hour.
            </p>

            <div style="text-align: center; margin: 28px 0;">
              <a href="${resetUrl}" style="display: inline-block; background-color: #0A1128; color: #C5A059; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.12em; padding: 14px 28px; border-radius: 6px; text-decoration: none; border: 1px solid #C5A059;">
                Reset My Password →
              </a>
            </div>

            <p style="font-size: 12px; color: #64748b; line-height: 1.5;">
              If you did not request a password reset, you can safely disregard this email. Your existing password will remain unchanged.
            </p>
          </div>
          ${footerHtml}
        </div>
      </body>
    </html>
  `;
}

/**
 * 7. Welcome Member Email
 */
export function renderWelcomeMemberEmail({ fullName, email }: { fullName: string; email: string }): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Welcome to Modern Man Kenya</title>
      </head>
      <body style="${baseStyles}">
        <div style="max-width: 620px; margin: 24px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          ${headerHtml}
          <div style="padding: 32px 28px;">
            <div style="border-bottom: 2px solid #C5A059; padding-bottom: 14px; margin-bottom: 20px;">
              <span style="color: #C5A059; font-size: 11px; font-weight: 800; letter-spacing: 0.2em; text-transform: uppercase;">
                VIP CLIENT PRIVILEGE
              </span>
              <h2 style="margin: 4px 0 0 0; color: #0A1128; font-size: 24px; font-family: 'Times New Roman', serif;">
                Welcome to the Modern Man Atelier, ${fullName}
              </h2>
            </div>

            <p style="font-size: 14px; color: #334155; line-height: 1.7;">
              It is a pleasure to welcome you to Modern Man Kenya. We specialize in made-to-measure tailoring, premium fabrics, artisanal fragrances, and custom styling crafted to your exact measurements.
            </p>

            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 24px 0;">
              <h3 style="margin: 0 0 10px 0; color: #0A1128; font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em;">
                Your Atelier Privileges Include:
              </h3>
              <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #475569; line-height: 1.8;">
                <li><strong>Saved Measurements:</strong> Once measured, your anatomical profile is archived for effortless future commissions.</li>
                <li><strong>Exclusive Ready-to-Wear:</strong> Access to limited-edition Egyptian cotton shirts and artisanal perfumes.</li>
                <li><strong>Priority Atelier Fittings:</strong> 1-click private consultation booking with our Master Tailors.</li>
              </ul>
            </div>

            <div style="text-align: center; margin-top: 32px;">
              <a href="https://www.modernmanke.com/account" style="display: inline-block; background-color: #0A1128; color: #C5A059; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; padding: 14px 28px; border-radius: 6px; text-decoration: none; border: 1px solid #C5A059; margin-right: 8px;">
                View My Profile
              </a>
              <a href="https://www.modernmanke.com/book-appointment" style="display: inline-block; background-color: #f8fafc; color: #0A1128; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; padding: 14px 28px; border-radius: 6px; text-decoration: none; border: 1px solid #cbd5e1;">
                Book Private Fitting
              </a>
            </div>
          </div>
          ${footerHtml}
        </div>
      </body>
    </html>
  `;
}

/**
 * 8. Admin Alert: New Member Signed Up
 */
export function renderAdminNewMemberAlert({
  fullName,
  email,
  phone,
}: {
  fullName: string;
  email: string;
  phone?: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>New Member Registration • Modern Man Kenya</title>
      </head>
      <body style="${baseStyles}">
        <div style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 8px; border: 1px solid #cbd5e1; overflow: hidden;">
          <div style="background-color: #0A1128; padding: 20px; color: #ffffff;">
            <div style="color: #C5A059; font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase;">
              ATELIER CLIENT REGISTRY
            </div>
            <h2 style="margin: 4px 0 0 0; font-size: 20px;">New VIP Member Registered</h2>
          </div>
          <div style="padding: 24px;">
            <table style="width: 100%; font-size: 14px; line-height: 1.8;">
              <tr>
                <td style="width: 130px; color: #64748b;"><strong>Member Name:</strong></td>
                <td><strong>${fullName}</strong></td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Email:</strong></td>
                <td><a href="mailto:${email}" style="color: #0A1128; font-weight: 600;">${email}</a></td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Phone:</strong></td>
                <td><a href="tel:${phone}" style="color: #0A1128;">${phone || 'Not provided'}</a></td>
              </tr>
              <tr>
                <td style="color: #64748b;"><strong>Registered On:</strong></td>
                <td>${new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</td>
              </tr>
            </table>

            <div style="margin-top: 24px; text-align: center;">
              <a href="https://www.modernmanke.com/admin/clients" style="background-color: #0A1128; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-size: 13px; font-weight: 700;">
                Open Client Registry →
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
}

/**
 * 9. Custom Newsletter & Broadcast Email Template
 */
export function renderNewsletterEmail({
  heading,
  message,
  ctaText,
  ctaUrl,
}: {
  heading: string;
  message: string;
  ctaText?: string;
  ctaUrl?: string;
}): string {
  // Convert newlines to formatted paragraphs
  const formattedBody = message
    .split('\n\n')
    .map((p) => `<p style="font-size: 15px; color: #334155; line-height: 1.8; margin: 0 0 16px 0;">${p.replace(/\n/g, '<br>')}</p>`)
    .join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${heading}</title>
      </head>
      <body style="${baseStyles}">
        <div style="max-width: 620px; margin: 24px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          ${headerHtml}
          <div style="padding: 36px 30px;">
            <div style="border-bottom: 2px solid #C5A059; padding-bottom: 14px; margin-bottom: 24px;">
              <span style="color: #C5A059; font-size: 11px; font-weight: 800; letter-spacing: 0.2em; text-transform: uppercase;">
                ATELIER DISPATCH
              </span>
              <h2 style="margin: 6px 0 0 0; color: #0A1128; font-size: 24px; font-family: 'Times New Roman', serif;">
                ${heading}
              </h2>
            </div>

            <div style="margin: 20px 0;">
              ${formattedBody}
            </div>

            ${
              ctaText && ctaUrl
                ? `
              <div style="text-align: center; margin-top: 36px; padding-top: 24px; border-top: 1px solid #f1f5f9;">
                <a href="${ctaUrl}" style="display: inline-block; background-color: #0A1128; color: #C5A059; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.12em; padding: 14px 28px; border-radius: 6px; text-decoration: none; border: 1px solid #C5A059;">
                  ${ctaText} →
                </a>
              </div>
            `
                : ''
            }
          </div>
          ${footerHtml}
        </div>
      </body>
    </html>
  `;
}

/**
 * 8. Customer Order Status Update Email (Fulfillment or Payment change)
 */
export interface OrderStatusEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  deliveryLocation: string;
  items: Array<{
    name: string;
    priceKes: number;
    quantity: number;
    size?: string;
    color?: string;
  }>;
  totalAmountKes: number;
  paymentStatus: 'paid' | 'pending' | 'on_delivery';
  fulfillmentStatus: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
  statusChangeType?: 'fulfillment' | 'payment' | 'both';
  adminNote?: string;
}

export function renderCustomerOrderStatusUpdate(data: OrderStatusEmailData): { subject: string; html: string } {
  let statusBadge = 'ORDER STATUS UPDATE';
  let badgeColor = '#0A1128';
  let badgeBg = '#f1f5f9';
  let statusHeading = 'Your Order Has Been Updated';
  let statusMessage = `Your order #${data.orderNumber} status has been updated.`;
  let subject = `Order #${data.orderNumber} Status Update • Modern Man Kenya`;

  if (data.statusChangeType === 'payment' || (data.paymentStatus === 'paid' && data.fulfillmentStatus === 'pending')) {
    statusBadge = 'PAYMENT RECEIVED & VERIFIED';
    badgeColor = '#065f46';
    badgeBg = '#ecfdf5';
    statusHeading = 'Payment Verified Successfully';
    statusMessage = `We have received and verified your payment of <strong>KES ${data.totalAmountKes.toLocaleString()}</strong>. Your commission is now queued in our master atelier schedule.`;
    subject = `Payment Verified: Order #${data.orderNumber} • Modern Man Kenya`;
  } else if (data.fulfillmentStatus === 'confirmed') {
    statusBadge = 'ORDER APPROVED & IN CUTTING';
    badgeColor = '#047857';
    badgeBg = '#ecfdf5';
    statusHeading = 'Your Commission Has Been Confirmed';
    statusMessage = 'Our master tailors have approved your order. Precision cutting, floating horsehair canvas crafting, and atelier finishing are now actively underway.';
    subject = `Order Confirmed: #${data.orderNumber} • Modern Man Kenya`;
  } else if (data.fulfillmentStatus === 'dispatched') {
    statusBadge = 'DISPATCHED • OUT FOR DELIVERY';
    badgeColor = '#1d4ed8';
    badgeBg = '#eff6ff';
    statusHeading = 'Your Order Is on the Way';
    statusMessage = `Your garments have completed final sartorial inspection and have been dispatched for delivery to <strong>${data.deliveryLocation}</strong>. Our courier will contact you at <strong>${data.customerPhone || 'your registered phone'}</strong> upon arrival.`;
    subject = `Dispatched for Delivery: Order #${data.orderNumber} • Modern Man Kenya`;
  } else if (data.fulfillmentStatus === 'delivered') {
    statusBadge = 'HANDOVER COMPLETE • DELIVERED';
    badgeColor = '#065f46';
    badgeBg = '#ecfdf5';
    statusHeading = 'Your Order Has Been Delivered';
    statusMessage = 'Your commission has been delivered. We hope you appreciate the millimetric precision and bespoke elegance. Should any fine-tuning or adjustments be required, our Nairobi atelier remains entirely at your service.';
    subject = `Delivered: Order #${data.orderNumber} • Modern Man Kenya`;
  } else if (data.fulfillmentStatus === 'cancelled') {
    statusBadge = 'ORDER CANCELLED';
    badgeColor = '#b91c1c';
    badgeBg = '#fef2f2';
    statusHeading = 'Order Cancellation Notice';
    statusMessage = `Order #${data.orderNumber} has been marked as cancelled. If this is unexpected or if you need assistance, please reach out to our client care team.`;
    subject = `Order #${data.orderNumber} Notice • Modern Man Kenya`;
  }

  const itemsRows = (data.items || [])
    .map(
      (item) => `
      <tr>
        <td style="padding: 12px 8px; border-bottom: 1px solid #edf2f7; font-size: 13.5px;">
          <strong style="color: #0A1128;">${item.name}</strong>
          ${item.size ? `<br><span style="color: #64748b; font-size: 12px;">Size: ${item.size}</span>` : ''}
          ${item.color ? `<span style="color: #64748b; font-size: 12px;"> • ${item.color}</span>` : ''}
        </td>
        <td style="padding: 12px 8px; border-bottom: 1px solid #edf2f7; font-size: 13.5px; text-align: center; color: #475569;">
          × ${item.quantity}
        </td>
        <td style="padding: 12px 8px; border-bottom: 1px solid #edf2f7; font-size: 13.5px; text-align: right; font-weight: 700; color: #0A1128;">
          KES ${(item.priceKes * item.quantity).toLocaleString()}
        </td>
      </tr>
    `
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${statusHeading} - Modern Man Kenya</title>
      </head>
      <body style="${baseStyles}">
        <div style="max-width: 620px; margin: 24px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          ${headerHtml}

          <div style="padding: 32px 28px;">
            <div style="text-align: center; margin-bottom: 20px;">
              <span style="display: inline-block; background-color: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeColor}33; padding: 6px 14px; border-radius: 20px; font-size: 11px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase;">
                ${statusBadge}
              </span>
            </div>

            <h2 style="margin: 0 0 10px 0; color: #0A1128; font-size: 22px; font-family: 'Times New Roman', serif; text-align: center;">
              ${statusHeading}
            </h2>

            <p style="margin: 0 0 24px 0; font-size: 14px; color: #475569; text-align: center; line-height: 1.6;">
              Dear <strong>${data.customerName}</strong>,<br>
              ${statusMessage}
            </p>

            ${
              data.adminNote
                ? `
              <div style="background-color: #f8fafc; border-left: 3px solid #C5A059; padding: 12px 16px; margin: 0 0 24px 0; font-size: 13px; color: #334155;">
                <strong style="color: #0A1128; font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.08em; display: block; margin-bottom: 4px;">Atelier Note:</strong>
                ${data.adminNote}
              </div>
            `
                : ''
            }

            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 18px; margin-bottom: 24px;">
              <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 12px; font-size: 13px;">
                <span style="color: #64748b;">Order Reference:</span>
                <strong style="color: #0A1128; font-family: monospace; font-size: 14px;">#${data.orderNumber}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 12px; font-size: 13px;">
                <span style="color: #64748b;">Payment Status:</span>
                <strong style="color: ${data.paymentStatus === 'paid' ? '#059669' : '#d97706'}; text-transform: uppercase; font-size: 12px;">
                  ${data.paymentStatus === 'paid' ? '✓ Paid & Verified' : '• Payment Pending'}
                </strong>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 13px;">
                <span style="color: #64748b;">Delivery Destination:</span>
                <strong style="color: #0A1128;">${data.deliveryLocation}</strong>
              </div>
            </div>

            <div style="margin-bottom: 24px;">
              <h3 style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; color: #64748b; margin: 0 0 10px 0; font-weight: 700;">
                Commission Ensembles & Items
              </h3>
              <table style="width: 100%; border-collapse: collapse;">
                <thead>
                  <tr style="border-bottom: 2px solid #e2e8f0; text-align: left;">
                    <th style="padding: 8px; font-size: 11px; text-transform: uppercase; color: #94a3b8; font-weight: 700;">Item</th>
                    <th style="padding: 8px; font-size: 11px; text-transform: uppercase; color: #94a3b8; font-weight: 700; text-align: center;">Qty</th>
                    <th style="padding: 8px; font-size: 11px; text-transform: uppercase; color: #94a3b8; font-weight: 700; text-align: right;">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsRows}
                </tbody>
                <tfoot>
                  <tr>
                    <td colspan="2" style="padding: 14px 8px; font-size: 14px; font-weight: 700; color: #0A1128;">
                      Total Commission Value
                    </td>
                    <td style="padding: 14px 8px; font-size: 16px; font-weight: 800; color: #0A1128; text-align: right; font-family: monospace;">
                      KES ${data.totalAmountKes.toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div style="text-align: center; margin-top: 28px; padding-top: 20px; border-top: 1px solid #edf2f7;">
              <a href="https://www.modernmanke.com/receipt/${encodeURIComponent(data.orderNumber)}" style="display: inline-block; background-color: #C5A059; color: #0A1128; font-weight: 800; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; padding: 12px 22px; border-radius: 6px; text-decoration: none; margin: 4px;">
                View / Download Receipt
              </a>
              <a href="https://wa.me/254114122510?text=Hello%20Modern%20Man%20Kenya%2C%20regarding%20my%20order%20%23${data.orderNumber}" style="display: inline-block; background-color: #059669; color: #ffffff; font-weight: 700; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; padding: 12px 22px; border-radius: 6px; text-decoration: none; margin: 4px;">
                Chat on WhatsApp
              </a>
              <a href="tel:+254114122510" style="display: inline-block; background-color: #0A1128; color: #C5A059; font-weight: 700; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; padding: 12px 22px; border-radius: 6px; text-decoration: none; margin: 4px; border: 1px solid #C5A059;">
                Call Atelier
              </a>
            </div>
          </div>

          ${footerHtml}
        </div>
      </body>
    </html>
  `;

  return { subject, html };
}
