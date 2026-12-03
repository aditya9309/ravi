import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';

export async function generateTicketPdf(booking) {
  const document = new PDFDocument({ size: 'A4', margin: 50 });
  const chunks = [];
  document.on('data', (chunk) => chunks.push(chunk));

  const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/ticket/verify/${encodeURIComponent(booking.bookingReference)}`;
  const qr = await QRCode.toBuffer(verificationUrl, { width: 120 });

  document.rect(0, 0, 595, 95).fill('#081c33');
  document.fillColor('#ffffff').fontSize(24).text('NATHKRUPA TRAVELS', 50, 38);
  document.fontSize(10).fillColor('#ffd68a').text('PREMIUM JOURNEYS', 50, 68);
  document.fillColor('#081c33').fontSize(18).text('Travel Voucher', 50, 125);
  document.fontSize(11).text(`Booking reference: ${booking.bookingReference}`, 50, 155);
  document.text(`Status: ${booking.status}`, 50, 175);
  document.text(`Payment: ${booking.paymentStatus}`, 50, 195);
  document.text(`Passengers: ${booking.passengers?.length || 0}`, 50, 215);
  document.text(`Amount: INR ${booking.finalAmount}`, 50, 235);
  document.image(qr, 420, 125, { width: 120, height: 120 });
  document.moveTo(50, 275).lineTo(545, 275).strokeColor('#dfe6ec').stroke();
  document.fontSize(11).fillColor('#102238');
  document.text('Passenger details', 50, 300, { underline: true });

  let y = 325;
  for (const passenger of booking.passengers || []) {
    document.text(`${passenger.fullName} - ${passenger.phoneNumber}`, 50, y);
    y += 20;
  }

  document.fontSize(9).fillColor('#66758a').text(
    'This is a booking voucher and is not automatically valid as an operator or carrier ticket. Real travel tickets require supplier confirmation.',
    50,
    760,
    { width: 495 },
  );

  document.end();
  await new Promise((resolve) => document.on('end', resolve));
  return Buffer.concat(chunks);
}
