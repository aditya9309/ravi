import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { Booking } from '../models/Booking.js';

export async function createPayment(request, response) {
  const { bookingReference } = request.body;
  const booking = await Booking.findOne({ bookingReference });
  if (!booking) {
    response.status(404).json({ success: false, message: 'Booking not found' });
    return;
  }
  if (booking.paymentStatus === 'paid') {
    response.status(409).json({ success: false, message: 'Payment already completed' });
    return;
  }

  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    response.status(202).json({
      success: true,
      mode: 'test',
      message: 'Razorpay credentials are not configured. Use the manual/test payment workflow.',
      data: { bookingReference, amount: booking.finalAmount },
    });
    return;
  }

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
  const order = await razorpay.orders.create({
    amount: Math.round(booking.finalAmount * 100),
    currency: 'INR',
    receipt: booking.bookingReference,
  });

  response.status(201).json({
    success: true,
    mode: 'razorpay',
    data: { keyId: process.env.RAZORPAY_KEY_ID, order },
  });
}

export async function verifyPayment(request, response) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingReference } = request.body;
  if (!process.env.RAZORPAY_KEY_SECRET) {
    response.status(503).json({ success: false, message: 'Razorpay is not configured' });
    return;
  }

  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected !== razorpay_signature) {
    response.status(400).json({ success: false, message: 'Payment signature verification failed' });
    return;
  }

  const booking = await Booking.findOneAndUpdate(
    { bookingReference, paymentStatus: { $ne: 'paid' } },
    { paymentStatus: 'paid', status: 'Confirmed' },
    { new: true },
  );
  if (!booking) {
    response.status(409).json({ success: false, message: 'Booking is unavailable or already paid' });
    return;
  }

  response.json({ success: true, data: { bookingReference, paymentStatus: booking.paymentStatus, status: booking.status } });
}
