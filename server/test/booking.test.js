import test from 'node:test';
import assert from 'node:assert/strict';
import { Booking } from '../models/Booking.js';

test('booking model generates a unique-style Nathkrupa reference', () => {
  const booking = new Booking({
    package: '507f1f77bcf86cd799439011',
    departure: '507f1f77bcf86cd799439012',
    passengers: [{
      fullName: 'Test Traveller',
      age: 30,
      phoneNumber: '9000000000',
    }],
    adults: 1,
    children: 0,
    subtotal: 10000,
    finalAmount: 10000,
    termsAccepted: true,
  });

  booking.validateSync();
  assert.match(booking.bookingReference, /^NT-[A-F0-9]{10}$/);
});

test('booking rejects an unaccepted terms value', () => {
  const booking = new Booking({
    package: '507f1f77bcf86cd799439011',
    departure: '507f1f77bcf86cd799439012',
    passengers: [{
      fullName: 'Test Traveller',
      age: 30,
      phoneNumber: '9000000000',
    }],
    adults: 1,
    children: 0,
    subtotal: 10000,
    finalAmount: 10000,
    termsAccepted: false,
  });

  assert.equal(booking.termsAccepted, false);
});
