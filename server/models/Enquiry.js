import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    serviceType: { type: String, required: true, enum: ['flight', 'train', 'bus', 'hotel', 'car', 'cruise', 'visa', 'passport', 'insurance', 'corporate', 'custom'] },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    message: { type: String, trim: true },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
    status: { type: String, enum: ['new', 'processing', 'closed'], default: 'new', index: true },
  },
  { timestamps: true },
);

export const Enquiry = mongoose.model('Enquiry', enquirySchema);
