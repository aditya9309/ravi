import { Booking } from '../models/Booking.js';
import { TourPackage } from '../models/TourPackage.js';

export async function createBooking(request, response, next) {
  try {
    const { packageId, departureId, adults, children = 0, passengers, couponCode, paymentMethod = 'manual', termsAccepted } = request.body;

    if (!termsAccepted) {
      response.status(400).json({ success: false, message: 'Terms and cancellation policy must be accepted' });
      return;
    }

    const passengerCount = Number(adults) + Number(children);
    if (!packageId || !departureId || passengerCount < 1) {
      response.status(400).json({ success: false, message: 'Package, departure and passenger count are required' });
      return;
    }
    if (!Array.isArray(passengers) || passengers.length !== passengerCount) {
      response.status(400).json({ success: false, message: 'Passenger details must match the selected traveller count' });
      return;
    }

    const reserved = await TourPackage.findOneAndUpdate(
      {
        _id: packageId,
        status: 'published',
        departures: { $elemMatch: { _id: departureId, availableSeats: { $gte: passengerCount } } },
      },
      { $inc: { 'departures.$[departure].availableSeats': -passengerCount } },
      { arrayFilters: [{ 'departure._id': departureId }], new: true },
    );

    if (!reserved) {
      response.status(409).json({ success: false, message: 'The selected departure does not have enough available seats' });
      return;
    }

    const subtotal = (Number(adults) * reserved.adultPrice) + (Number(children) * reserved.childPrice);
    let booking;
    try {
      booking = await Booking.create({
        package: packageId,
        departure: departureId,
        passengers,
        adults: Number(adults),
        children: Number(children),
        subtotal,
        discount: 0,
        finalAmount: subtotal,
        couponCode,
        paymentMethod,
        termsAccepted: true,
      });
    } catch (error) {
      await TourPackage.updateOne(
        { _id: packageId, 'departures._id': departureId },
        { $inc: { 'departures.$.availableSeats': passengerCount } },
      );
      throw error;
    }

    response.status(201).json({
      success: true,
      data: {
        bookingReference: booking.bookingReference,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        finalAmount: booking.finalAmount,
      },
    });
  } catch (error) {
    next(error);
  }
}
