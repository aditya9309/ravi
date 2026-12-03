import mongoose from 'mongoose';

const itinerarySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
  },
  { _id: false },
);

const departureSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    returnDate: { type: Date },
    availableSeats: { type: Number, required: true, min: 0, default: 0 },
    maximumPassengers: { type: Number, required: true, min: 1 },
  },
  { _id: true },
);

const tourPackageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    destination: { type: mongoose.Schema.Types.Mixed, required: true },
    country: { type: String, trim: true },
    state: { type: String, trim: true },
    category: { type: String, trim: true, index: true },
    shortDescription: { type: String, trim: true },
    fullDescription: { type: String, trim: true },
    coverImage: { type: String, trim: true },
    gallery: [{ type: String, trim: true }],
    videoUrl: { type: String, trim: true },
    durationDays: { type: Number, required: true, min: 1, index: true },
    durationNights: { type: Number, required: true, min: 0 },
    startingPrice: { type: Number, required: true, min: 0 },
    discountedPrice: { type: Number, min: 0 },
    adultPrice: { type: Number, required: true, min: 0 },
    childPrice: { type: Number, required: true, min: 0 },
    departureLocation: { type: String, trim: true },
    departures: [departureSchema],
    hotelInformation: { type: String, trim: true },
    transportInformation: { type: String, trim: true },
    mealsInformation: { type: String, trim: true },
    inclusions: [{ type: String, trim: true }],
    exclusions: [{ type: String, trim: true }],
    itinerary: [itinerarySchema],
    termsAndConditions: { type: String, trim: true },
    cancellationPolicy: { type: String, trim: true },
    featured: { type: Boolean, default: false, index: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
  },
  { timestamps: true },
);

tourPackageSchema.index({ title: 'text', shortDescription: 'text', country: 'text', state: 'text' });

export const TourPackage = mongoose.model('TourPackage', tourPackageSchema);
