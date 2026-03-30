import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 465,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

function baseTemplate(storeName: string, brandColor: string, content: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${storeName}</title>
</head>
<body style="margin:0;padding:0;background:#0f0f17;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f17;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#1a1a2e;border-radius:16px;overflow:hidden;max-width:600px;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,${brandColor},#db2777);padding:32px;text-align:center;">
              <h1 style="margin:0;color:#fff;font-size:24px;font-weight:700;">${storeName}</h1>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:32px;color:#e2e8f0;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:24px 32px;border-top:1px solid #2d2d4a;text-align:center;">
              <p style="margin:0;color:#64748b;font-size:13px;">
                This email was sent by ${storeName}. Questions? Reply to this email.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

export interface OrderReceiptData {
  buyerName: string
  buyerEmail: string
  storeName: string
  brandColor: string
  orderId: string
  products: Array<{ title: string; price: number }>
  totalAmount: number
  appUrl: string
}

export async function sendOrderReceipt(data: OrderReceiptData) {
  const productRows = data.products
    .map(
      (p) => `
    <tr>
      <td style="padding:12px 0;border-bottom:1px solid #2d2d4a;color:#e2e8f0;">${p.title}</td>
      <td style="padding:12px 0;border-bottom:1px solid #2d2d4a;color:#e2e8f0;text-align:right;">₹${(p.price / 100).toLocaleString('en-IN')}</td>
    </tr>`
    )
    .join('')

  const content = `
    <h2 style="color:#fff;margin-top:0;">🎉 Payment Successful!</h2>
    <p style="color:#94a3b8;line-height:1.6;">Hi ${data.buyerName}, thank you for your purchase! Here's your receipt.</p>
    
    <div style="background:#0f0f17;border-radius:12px;padding:20px;margin:20px 0;">
      <p style="margin:0 0 4px;color:#64748b;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Order ID</p>
      <p style="margin:0;color:#a78bfa;font-size:14px;font-family:monospace;">${data.orderId}</p>
    </div>

    <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;">
      <tr>
        <td style="padding-bottom:8px;color:#64748b;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Product</td>
        <td style="padding-bottom:8px;color:#64748b;font-size:12px;text-transform:uppercase;letter-spacing:1px;text-align:right;">Amount</td>
      </tr>
      ${productRows}
      <tr>
        <td style="padding:16px 0 0;color:#fff;font-weight:700;font-size:16px;">Total Paid</td>
        <td style="padding:16px 0 0;color:#10b981;font-weight:700;font-size:16px;text-align:right;">₹${(data.totalAmount / 100).toLocaleString('en-IN')}</td>
      </tr>
    </table>

    <div style="text-align:center;margin:28px 0;">
      <a href="${data.appUrl}/my-library" 
         style="background:linear-gradient(135deg,${data.brandColor},#db2777);color:#fff;text-decoration:none;padding:14px 32px;border-radius:50px;font-weight:600;display:inline-block;">
        Access My Library →
      </a>
    </div>

    <p style="color:#64748b;font-size:13px;text-align:center;">
      Log in to your account anytime to re-download your purchases.
    </p>
  `

  try {
    if (!process.env.SMTP_HOST) {
      console.log('Skipping email (No SMTP_HOST):', data.buyerEmail)
      return
    }
    await transporter.sendMail({
      from: `"${data.storeName}" <${process.env.SMTP_USER}>`,
      to: data.buyerEmail,
      subject: `Your receipt from ${data.storeName} 🎉`,
      html: baseTemplate(data.storeName, data.brandColor, content),
    })
  } catch (error) {
    console.error('Email sending failed:', error)
  }
}

export interface WelcomeEmailData {
  buyerName: string
  buyerEmail: string
  storeName: string
  brandColor: string
  appUrl: string
}

export async function sendWelcomeEmail(data: WelcomeEmailData) {
  const content = `
    <h2 style="color:#fff;margin-top:0;">Welcome to ${data.storeName}! 👋</h2>
    <p style="color:#94a3b8;line-height:1.6;">Hi ${data.buyerName}, your account has been created. You can now log in and access all your purchased products anytime!</p>
    
    <div style="text-align:center;margin:28px 0;">
      <a href="${data.appUrl}/login" 
         style="background:linear-gradient(135deg,${data.brandColor},#db2777);color:#fff;text-decoration:none;padding:14px 32px;border-radius:50px;font-weight:600;display:inline-block;">
        Access My Library →
      </a>
    </div>
  `

  try {
    if (!process.env.SMTP_HOST) {
      console.log('Skipping welcome email (No SMTP_HOST):', data.buyerEmail)
      return
    }
    await transporter.sendMail({
      from: `"${data.storeName}" <${process.env.SMTP_USER}>`,
      to: data.buyerEmail,
      subject: `Welcome to ${data.storeName}! 🎉`,
      html: baseTemplate(data.storeName, data.brandColor, content),
    })
  } catch (error) {
    console.error('Welcome email failed:', error)
  }
}

export interface NewSaleEmailData {
  adminEmail: string
  storeName: string
  brandColor: string
  buyerName: string
  buyerEmail: string
  products: Array<{ title: string; price: number }>
  totalAmount: number
}

export async function sendNewSaleNotification(data: NewSaleEmailData) {
  const content = `
    <h2 style="color:#10b981;margin-top:0;">💰 New Sale!</h2>
    <p style="color:#94a3b8;">You have a new order:</p>
    
    <div style="background:#0f0f17;border-radius:12px;padding:20px;margin:20px 0;">
      <p style="margin:0 0 8px;color:#e2e8f0;"><strong>Buyer:</strong> ${data.buyerName} (${data.buyerEmail})</p>
      <p style="margin:0 0 8px;color:#e2e8f0;"><strong>Products:</strong> ${data.products.map((p) => p.title).join(', ')}</p>
      <p style="margin:0;color:#10b981;font-size:20px;font-weight:700;">₹${(data.totalAmount / 100).toLocaleString('en-IN')}</p>
    </div>
  `

  try {
    if (!process.env.SMTP_HOST) {
      console.log('Skipping sale notification (No SMTP_HOST):', data.adminEmail)
      return
    }
    await transporter.sendMail({
      from: `"${data.storeName} Notifications" <${process.env.SMTP_USER}>`,
      to: data.adminEmail,
      subject: `💰 New sale! ₹${(data.totalAmount / 100).toLocaleString('en-IN')} from ${data.buyerName}`,
      html: baseTemplate(data.storeName, data.brandColor, content),
    })
  } catch (error) {
    console.error('Sale notification failed:', error)
  }
}

export interface MagicLinkEmailData {
  buyerName: string
  buyerEmail: string
  token: string
  storeName: string
  brandColor: string
  appUrl: string
}

export async function sendMagicLinkEmail(data: MagicLinkEmailData) {
  const loginUrl = `${data.appUrl}/login/verify?email=${encodeURIComponent(data.buyerEmail)}&token=${data.token}`
  
  const content = `
    <h2 style="color:#fff;margin-top:0;">Login to ${data.storeName} 🔑</h2>
    <p style="color:#94a3b8;line-height:1.6;">Hi ${data.buyerName}, click the button below to log in to your library. No password required!</p>
    
    <div style="text-align:center;margin:28px 0;">
      <a href="${loginUrl}" 
         style="background:linear-gradient(135deg,${data.brandColor},#db2777);color:#fff;text-decoration:none;padding:14px 32px;border-radius:50px;font-weight:600;display:inline-block;">
        Log In to My Library →
      </a>
    </div>
    <p style="color:#64748b;font-size:12px;text-align:center;">
      This link will expire in 1 hour. If you didn't request this, you can safely ignore this email.
    </p>
  `

  try {
    if (!process.env.SMTP_HOST) {
      console.log('--- MAGIC LINK (DEV MODE) ---')
      console.log(`To: ${data.buyerEmail}`)
      console.log(`URL: ${loginUrl}`)
      console.log('---------------------------')
      return
    }
    await transporter.sendMail({
      from: `"${data.storeName}" <${process.env.SMTP_USER}>`,
      to: data.buyerEmail,
      subject: `Login to ${data.storeName} 🔑`,
      html: baseTemplate(data.storeName, data.brandColor, content),
    })
  } catch (error) {
    console.error('Magic link email failed:', error)
  }
}
