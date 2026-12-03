import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { TourPackage } from '../models/TourPackage.js';
import { Booking } from '../models/Booking.js';
import { Enquiry } from '../models/Enquiry.js';
import { User } from '../models/User.js';
import { Vehicle } from '../models/Vehicle.js';

const router = Router();
const authorizeAdmin = requireAuth(['Super Admin', 'Admin', 'Staff']);

router.use(authorizeAdmin);

router.get('/dashboard', async (_request, response, next) => {
  try {
    const [packages, destinations, enquiries, bookings, customers, vehicles, pendingBookings, confirmedBookings] = await Promise.all([
      TourPackage.countDocuments(),
      TourPackage.distinct('destination'),
      Enquiry.countDocuments(),
      Booking.countDocuments(),
      User.countDocuments({ role: 'Customer' }),
      Vehicle.countDocuments(),
      Booking.countDocuments({ status: 'Pending' }),
      Booking.countDocuments({ status: 'Confirmed' }),
    ]);
    const [recentBookings, recentEnquiries] = await Promise.all([
      Booking.find().sort({ createdAt: -1 }).limit(8).lean(),
      Enquiry.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);
    response.json({
      success: true,
      data: {
        totals: { packages, destinations: destinations.length, enquiries, bookings, customers, vehicles, pendingBookings, confirmedBookings },
        recentBookings,
        recentEnquiries,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/packages', async (_request, response, next) => {
  try {
    response.json({ success: true, data: await TourPackage.find().sort({ createdAt: -1 }).lean() });
  } catch (error) {
    next(error);
  }
});

router.post('/packages', async (request, response, next) => {
  try {
    const item = await TourPackage.create(request.body);
    response.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

router.delete('/packages/:id', async (request, response, next) => {
  try {
    const item = await TourPackage.findByIdAndDelete(request.params.id);
    if (!item) return response.status(404).json({ success: false, message: 'Package not found' });
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.patch('/packages/:id', async (request, response, next) => {
  try {
    const allowed = ['title', 'slug', 'category', 'featured', 'status', 'startingPrice', 'discountedPrice', 'seoTitle', 'seoDescription'];
    const update = {};
    for (const key of allowed) if (Object.prototype.hasOwnProperty.call(request.body, key)) update[key] = request.body[key];
    const item = await TourPackage.findByIdAndUpdate(request.params.id, update, { new: true, runValidators: true });
    if (!item) return response.status(404).json({ success: false, message: 'Package not found' });
    response.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

router.get('/bookings', async (_request, response, next) => {
  try {
    response.json({ success: true, data: await Booking.find().populate('package', 'title slug').sort({ createdAt: -1 }).lean() });
  } catch (error) {
    next(error);
  }
});

router.patch('/bookings/:id/status', async (request, response, next) => {
  try {
    const allowed = ['Pending', 'Awaiting Payment', 'Payment Pending', 'Confirmed', 'Processing', 'Completed', 'Cancelled', 'Refund Requested', 'Refunded'];
    if (!allowed.includes(request.body.status)) return response.status(400).json({ success: false, message: 'Invalid booking status' });
    const booking = await Booking.findByIdAndUpdate(request.params.id, { status: request.body.status }, { new: true });
    if (!booking) return response.status(404).json({ success: false, message: 'Booking not found' });
    response.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
});

router.get('/enquiries', async (_request, response, next) => {
  try {
    response.json({ success: true, data: await Enquiry.find().sort({ createdAt: -1 }).lean() });
  } catch (error) {
    next(error);
  }
});

router.patch('/enquiries/:id/status', async (request, response, next) => {
  try {
    if (!['new', 'processing', 'closed'].includes(request.body.status)) return response.status(400).json({ success: false, message: 'Invalid enquiry status' });
    const enquiry = await Enquiry.findByIdAndUpdate(request.params.id, { status: request.body.status }, { new: true });
    if (!enquiry) return response.status(404).json({ success: false, message: 'Enquiry not found' });
    response.json({ success: true, data: enquiry });
  } catch (error) {
    next(error);
  }
});

router.get('/vehicles', async (_request, response, next) => {
  try {
    response.json({ success: true, data: await Vehicle.find().sort({ createdAt: -1 }).lean() });
  } catch (error) {
    next(error);
  }
});

router.post('/vehicles', async (request, response, next) => {
  try {
    const vehicle = await Vehicle.create(request.body);
    response.status(201).json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
});

router.patch('/vehicles/:id', async (request, response, next) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(request.params.id, request.body, { new: true, runValidators: true });
    if (!vehicle) return response.status(404).json({ success: false, message: 'Vehicle not found' });
    response.json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
});

router.delete('/vehicles/:id', async (request, response, next) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(request.params.id);
    if (!vehicle) return response.status(404).json({ success: false, message: 'Vehicle not found' });
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
