import { TourPackage } from '../models/TourPackage.js';

export async function listPackages(request, response, next) {
  try {
    const page = Math.max(Number(request.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(request.query.limit) || 12, 1), 50);
    const filter = { status: 'published' };

    if (request.query.featured === 'true') {
      filter.featured = true;
    }
    if (request.query.category) {
      filter.category = String(request.query.category).trim();
    }
    if (request.query.destination) {
      filter.destination = new RegExp(String(request.query.destination).trim(), 'i');
    }
    if (request.query.search) {
      filter.$text = { $search: String(request.query.search).trim() };
    }

    const [items, total] = await Promise.all([
      TourPackage.find(filter)
        .sort(request.query.sort === 'price_asc' ? { discountedPrice: 1 } : { createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      TourPackage.countDocuments(filter),
    ]);

    response.json({
      success: true,
      data: items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
}

export async function getPackage(request, response, next) {
  try {
    const item = await TourPackage.findOne({
      slug: request.params.slug,
      status: 'published',
    }).lean();

    if (!item) {
      response.status(404).json({ success: false, message: 'Package not found' });
      return;
    }

    response.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}
