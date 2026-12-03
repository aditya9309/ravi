import { Enquiry } from '../models/Enquiry.js';

export async function createEnquiry(request, response, next) {
  try {
    const { serviceType, name, email, phone, message, details } = request.body;
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanMessage = typeof message === 'string' ? message.trim() : '';

    if (!cleanName || cleanName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      response.status(400).json({ success: false, message: 'Enter a valid name and email address' });
      return;
    }
    if (!/^[0-9+() -]{8,20}$/.test(cleanPhone)) {
      response.status(400).json({ success: false, message: 'Enter a valid phone number' });
      return;
    }
    const validServiceTypes = ['flight', 'train', 'bus', 'hotel', 'car', 'cruise', 'visa', 'passport', 'insurance', 'corporate', 'custom'];
    if (!validServiceTypes.includes(serviceType)) {
      response.status(400).json({ success: false, message: 'Select a valid service type' });
      return;
    }

    const enquiry = await Enquiry.create({
      serviceType,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      message: cleanMessage,
      details: details && typeof details === 'object' ? details : {},
    });
    response.status(201).json({
      success: true,
      data: { id: enquiry.id, serviceType: enquiry.serviceType, status: enquiry.status },
    });
  } catch (error) {
    next(error);
  }
}
