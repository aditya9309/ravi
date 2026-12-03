import 'dotenv/config';
import mongoose from 'mongoose';
import { TourPackage } from '../models/TourPackage.js';
import { Vehicle } from '../models/Vehicle.js';

const image = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;

const packages = [
  ['Kerala Backwaters and Hills', 'kerala-backwaters-and-hills', 'Kerala', 'kerala', 'domestic', 'Explore backwaters, hill scenery and cultural landmarks.', 'photo-1602216056096-3b40cc0c9944'],
  ['Kashmir Valley Journey', 'kashmir-valley-journey', 'Kashmir', 'kashmir', 'domestic', 'A scenic valley journey for families and couples.', 'photo-1598091383021-15ddea10925d'],
  ['Goa Leisure Break', 'goa-leisure-break', 'Goa', 'goa', 'domestic', 'A relaxed coastal itinerary with beaches and heritage.', 'photo-1512343879784-a960bf40e7f2'],
  ['Rajasthan Heritage Tour', 'rajasthan-heritage-tour', 'Rajasthan', 'rajasthan', 'domestic', 'Discover forts, palaces and desert culture.', 'photo-1477587458883-47145ed94245'],
  ['Ashtavinayak Darshan', 'ashtavinayak-darshan', 'Maharashtra', 'maharashtra', 'religious', 'Plan a respectful pilgrimage across the Ashtavinayak temples.', 'photo-1564507592333-c60657eea523'],
  ['Konkan Coastal Escape', 'konkan-coastal-escape', 'Konkan', 'konkan', 'domestic', 'A coastal holiday through beaches and village landscapes.', 'photo-1507525428034-b723cf961d3e'],
  ['Dubai City Experience', 'dubai-city-experience', 'Dubai', 'dubai', 'international', 'Explore modern attractions, desert landscapes and city sightseeing.', 'photo-1512453979798-5ea266f8880c'],
  ['Thailand Island Holiday', 'thailand-island-holiday', 'Thailand', 'thailand', 'international', 'Discover beaches, islands and cultural attractions.', 'photo-1507525428034-b723cf961d3e'],
  ['Singapore and Malaysia Explorer', 'singapore-malaysia-explorer', 'Singapore & Malaysia', 'singapore-malaysia', 'international', 'A multi-city journey with family-friendly attractions.', 'photo-1525625293386-3f8f99389edd'],
  ['Honeymoon in Maldives', 'honeymoon-in-maldives', 'Maldives', 'maldives', 'international', 'An island escape for couples seeking privacy and leisure.', 'photo-1514282401047-d79a71a590e8'],
  ['Family Holiday Special', 'family-holiday-special', 'India', 'family', 'family', 'A flexible holiday designed around family travel preferences.', 'photo-1500530855697-b586d89ba3ee'],
  ['Senior Citizen Pilgrimage', 'senior-citizen-pilgrimage', 'India', 'pilgrimage', 'religious', 'A comfort-focused pilgrimage itinerary planned with assistance.', 'photo-1564507592333-c60657eea523'],
];

async function seedData() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) throw new Error('MONGO_URI is required');
  await mongoose.connect(mongoUri);

  let created = 0;
  for (const entry of packages) {
    const [title, slug, destinationName, destinationKey, category, shortDescription, photoId] = entry;
    await TourPackage.updateOne(
      { slug },
      {
        $setOnInsert: {
          title,
          slug,
          destination: { name: destinationName, key: destinationKey },
          country: ['dubai', 'thailand', 'singapore-malaysia', 'maldives'].includes(destinationKey) ? 'International' : 'India',
          category,
          shortDescription,
          coverImage: image(photoId),
          durationDays: 5,
          durationNights: 4,
          startingPrice: 0,
          discountedPrice: 0,
          adultPrice: 0,
          childPrice: 0,
          inclusions: [],
          exclusions: [],
          itinerary: [],
          featured: true,
          status: 'published',
          seoTitle: `${title} | Nathkrupa Travels`,
          seoDescription: shortDescription,
        },
      },
      { upsert: true },
    );
    created += 1;
  }

  await Vehicle.updateOne(
    { name: 'Sedan' },
    { $setOnInsert: { name: 'Sedan', category: 'Sedan', seatingCapacity: 4, airConditioned: true, luggageCapacity: '2 large bags', startingFare: 0, fareUnit: 'per km', services: ['Airport transfers', 'Local sightseeing', 'Outstation trips'], available: true } },
    { upsert: true },
  );
  await Vehicle.updateOne(
    { name: 'Tempo Traveller' },
    { $setOnInsert: { name: 'Tempo Traveller', category: 'Tempo Traveller', seatingCapacity: 12, airConditioned: true, luggageCapacity: 'Moderate luggage', startingFare: 0, fareUnit: 'per km', services: ['Outstation trips', 'Corporate travel', 'Wedding transportation'], available: true } },
    { upsert: true },
  );

  console.log(`Enquiry-only package seed complete: ${created} package records processed.`);
  await mongoose.disconnect();
}

seedData().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
