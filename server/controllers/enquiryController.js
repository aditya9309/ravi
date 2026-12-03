import { Enquiry } from '../models/Enquiry.js';

export async function createEnquiry(request, response, next) {
  try {
    const enquiry = await Enquiry.create(request.body);
    response.status(201).json({
      success: true,
      data: { id: enquiry.id, serviceType: enquiry.serviceType, status: enquiry.status },
    });
  } catch (error) {
    next(error);
  }
}
