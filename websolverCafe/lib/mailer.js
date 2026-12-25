import nodemailer from 'nodemailer';
import fs from 'fs';

/**
 * Send the purchased product ZIP file to the customer's email
 * with an attractive HTML email template when a Permanent plan payment succeeds.
 */
export async function sendPermanentZipEmail({ order, product, siteSettings }) {
  const smtpUser = (siteSettings?.smtpUser || process.env.SMTP_USER || '').trim();
  const smtpPass = (siteSettings?.smtpPass || process.env.SMTP_PASS || '').trim();
  const smtpHost = (siteSettings?.smtpHost || process.env.SMTP_HOST || '').trim();
  const smtpPort = Number(siteSettings?.smtpPort || process.env.SMTP_PORT || 587);
  const fromEmail = (siteSettings?.smtpFrom || process.env.SMTP_FROM || smtpUser).trim();
  const brandName = siteSettings?.companyName || siteSettings?.brandName || 'WebSolverCafe';
  const supportEmail = siteSettings?.contactEmail || fromEmail || 'support@websolvercafe.com';

  if (!smtpUser || !smtpPass) {
    console.warn('[Mailer] SMTP_USER / SMTP_PASS not configured. Skipping email delivery for order:', order.id);
    return { sent: false, reason: 'SMTP credentials not configured' };
  }

  if (!order?.email) {
    return { sent: false, reason: 'Customer email missing' };
  }

  if (!product?.zipFilePath || !fs.existsSync(product.zipFilePath)) {
    console.warn('[Mailer] Product ZIP file not found on disk for:', product?.title || order.scriptTitle);
    return { sent: false, reason: 'Product ZIP file not found' };
  }

  const transporter = smtpHost
    ? nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass }
      })
    : nodemailer.createTransport({
        service: 'gmail',
        auth: { user: smtpUser, pass: smtpPass }
      });

  const safeName = String(order.name || 'Customer').replace(/[<>]/g, '');
  const safeTitle = String(product.title || order.scriptTitle || 'Digital Product').replace(/[<>]/g, '');
  const safePrice = String(order.price || (order.payableAmount ? `₹${order.payableAmount}` : '')).replace(/[<>]/g, '');
  const safeOrderId = String(order.id || '').replace(/[<>]/g, '');
  const safeUtr = String(order.utr || 'Verified').replace(/[<>]/g, '');
  const zipFilename = product.zipFileName || `${safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.zip`;

  const html = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Your Permanent License &amp; Source Code</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 12px 32px rgba(15,23,42,0.08);">
            <!-- Top Gradient Header -->
            <tr>
              <td style="background:linear-gradient(135deg,#1d4ed8 0%,#2563eb 55%,#0284c7 100%);padding:32px 28px;text-align:center;color:#ffffff;">
                <div style="display:inline-block;background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.3);border-radius:999px;padding:6px 14px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:14px;">
                  Payment Confirmed • Permanent License
                </div>
                <h1 style="margin:0;font-size:24px;line-height:1.25;font-weight:800;color:#ffffff;">
                  Thank You for Your Purchase, ${safeName}!
                </h1>
                <p style="margin:10px 0 0;font-size:14px;line-height:1.5;color:#dbeafe;">
                  Your permanent source code package is attached to this email and ready to deploy.
                </p>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:28px;">
                <!-- Product Summary Card -->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:18px;margin-bottom:22px;">
                  <tr>
                    <td>
                      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#2563eb;margin-bottom:4px;">
                        Purchased Product
                      </div>
                      <div style="font-size:17px;font-weight:800;color:#0f172a;margin-bottom:12px;">
                        ${safeTitle}
                      </div>
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;color:#475569;border-top:1px solid #e2e8f0;padding-top:10px;">
                        <tr>
                          <td style="padding:4px 0;"><strong>License Plan:</strong></td>
                          <td align="right" style="padding:4px 0;color:#0f172a;font-weight:700;">Permanent (Lifetime)</td>
                        </tr>
                        <tr>
                          <td style="padding:4px 0;"><strong>Amount Paid:</strong></td>
                          <td align="right" style="padding:4px 0;color:#059669;font-weight:800;">${safePrice}</td>
                        </tr>
                        <tr>
                          <td style="padding:4px 0;"><strong>Order ID:</strong></td>
                          <td align="right" style="padding:4px 0;font-family:monospace;font-size:12px;">${safeOrderId}</td>
                        </tr>
                        <tr>
                          <td style="padding:4px 0;"><strong>Transaction Ref:</strong></td>
                          <td align="right" style="padding:4px 0;font-family:monospace;font-size:12px;">${safeUtr}</td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <!-- Attachment Notice -->
                <div style="background-color:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:16px;margin-bottom:22px;">
                  <div style="font-size:13px;font-weight:700;color:#1e40af;margin-bottom:4px;">
                    📎 Attached File: ${zipFilename}
                  </div>
                  <p style="margin:0;font-size:13px;line-height:1.55;color:#1e3a8a;">
                    Extract the attached <strong>.zip</strong> archive and follow the included README / setup guide to get started in minutes.
                  </p>
                </div>

                <p style="margin:0;font-size:13px;line-height:1.6;color:#475569;">
                  Need help with installation or customization? Simply reply to this email or reach out at
                  <a href="mailto:${supportEmail}" style="color:#2563eb;font-weight:600;text-decoration:none;">${supportEmail}</a>.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 28px;text-align:center;font-size:12px;color:#64748b;">
                Sent with care by <strong>${brandName}</strong> • Automated Digital Delivery
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;

  await transporter.sendMail({
    from: `"${brandName}" <${fromEmail}>`,
    to: order.email,
    subject: `Your Permanent License & Source Code: ${product.title || order.scriptTitle}`,
    html,
    attachments: [
      {
        filename: zipFilename,
        path: product.zipFilePath
      }
    ]
  });

  console.log(`[Mailer] Permanent ZIP delivered to ${order.email} for order ${order.id}`);
  return { sent: true };
}
