import nodemailer from 'nodemailer';

export function createEmailTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

export async function sendBookingTicket({ to, booking, pdfBuffer }) {
  const transport = createEmailTransport();
  if (!transport) {
    return { mode: 'test', sent: false, reason: 'SMTP credentials are not configured' };
  }

  await transport.sendMail({
    from: process.env.EMAIL_FROM || 'Nathkrupa Travels <no-reply@nathkrupa.com>',
    to,
    subject: `Your Nathkrupa Travels booking voucher - ${booking.bookingReference}`,
    text: `Your booking voucher reference is ${booking.bookingReference}. Status: ${booking.status}.`,
    attachments: [{ filename: `${booking.bookingReference}-voucher.pdf`, content: pdfBuffer, contentType: 'application/pdf' }],
  });

  return { mode: 'smtp', sent: true };
}
