import mongoose from 'mongoose';
import crypto from 'node:crypto';

const passengerSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 130 },
    gender: { type: String, enum: ['male', 'female', 'other', 'not_specified'], default: 'not_specified' },
    email: { type: String, trim: true, lowercase: true },
    phoneNumber: { type: String, required: true, trim: true },
    emergencyContact: { type: String, trim: true },
  },
  { _id: true },
);

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: { type: String, required: true, unique: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'TourPackage', required: true, index: true },
    departure: { type: mongoose.Schema.Types.ObjectId, required: true },
    passengers: { type: [passengerSchema], required: true, validate: (value) => value.length > 0 },
    adults: { type: Number, required: true, min: 1 },
    children: { type: Number, required: true, min: 0, default: 0 },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    finalAmount: { type: Number, required: true, min: 0 },
    couponCode: { type: String, trim: true, uppercase: true },
    paymentMethod: { type: String, enum: ['razorpay', 'manual', 'test'], default: 'manual' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending', index: true },
    status: {
      type: String,
      enum: ['Pending', 'Awaiting Payment', 'Payment Pending', 'Confirmed', 'Processing', 'Completed', 'Cancelled', 'Refund Requested', 'Refunded'],
      default: 'Pending',
      index: true,
    },
    termsAccepted: { type: Boolean, required: true },
  },
  { timestamps: true },
);

bookingSchema.pre('validate', function generateReference() {
  if (!this.bookingReference) {
    this.bookingReference = `NT-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
  }
});

export const Booking = mongoose.model('Booking', bookingSchema);
