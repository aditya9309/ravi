import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Sedan', 'SUV', 'Ertiga', 'Innova', 'Innova Crysta', 'Tempo Traveller', 'Urbania', 'Mini Bus', 'Luxury Bus'],
    },
    image: { type: String, trim: true },
    seatingCapacity: { type: Number, required: true, min: 1 },
    airConditioned: { type: Boolean, default: true },
    luggageCapacity: { type: String, trim: true },
    startingFare: { type: Number, min: 0, default: 0 },
    fareUnit: { type: String, enum: ['per km', 'per trip', 'per day'], default: 'per km' },
    services: [{ type: String, trim: true }],
    available: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export const Vehicle = mongoose.model('Vehicle', vehicleSchema);
