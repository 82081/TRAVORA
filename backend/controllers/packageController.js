import TravelPackage from "../models/TravelPackage.js";

export const getPackages = async (req, res, next) => {
  try {
    const {
      search,
      destination,
      category,
      minPrice,
      maxPrice,
      featured,
      page = 1,
      limit = 12
    } = req.query;

    const filter = { isActive: true };

    if (destination) filter.destination = destination;
    if (category) filter.category = category;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
    }

    if (featured === "true") filter.featured = true;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));

    const [packages, total] = await Promise.all([
      TravelPackage.find(filter)
        .populate("destination", "name country image")
        .sort({ featured: -1, createdAt: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),
      TravelPackage.countDocuments(filter)
    ]);

    res.json({
      success: true,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageSize),
      packages
    });
  } catch (error) {
    next(error);
  }
};

export const getPackageById = async (req, res, next) => {
  try {
    const travelPackage = await TravelPackage.findOne({
      _id: req.params.id,
      isActive: true
    }).populate("destination", "name country image description");

    if (!travelPackage) {
      return res.status(404).json({
        success: false,
        message: "Travel package not found."
      });
    }

    res.json({ success: true, package: travelPackage });
  } catch (error) {
    next(error);
  }
};

export const createPackage = async (req, res, next) => {
  try {
    const {
      title, destination, description, price, durationDays
    } = req.body;

    if (
      !title?.trim() ||
      !destination ||
      !description?.trim() ||
      price === undefined ||
      durationDays === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Title, destination, description, price and duration are required."
      });
    }

    const travelPackage = await TravelPackage.create(req.body);

    res.status(201).json({
      success: true,
      message: "Travel package created successfully.",
      package: travelPackage
    });
  } catch (error) {
    next(error);
  }
};

export const updatePackage = async (req, res, next) => {
  try {
    const allowedFields = [
      "title", "destination", "description", "price",
      "durationDays", "category", "image", "itinerary",
      "inclusions", "availableSeats", "featured", "isActive"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const travelPackage = await TravelPackage.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!travelPackage) {
      return res.status(404).json({
        success: false,
        message: "Travel package not found."
      });
    }

    res.json({
      success: true,
      message: "Travel package updated successfully.",
      package: travelPackage
    });
  } catch (error) {
    next(error);
  }
};

export const deletePackage = async (req, res, next) => {
  try {
    const travelPackage = await TravelPackage.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!travelPackage) {
      return res.status(404).json({
        success: false,
        message: "Travel package not found."
      });
    }

    res.json({
      success: true,
      message: "Travel package deactivated successfully."
    });
  } catch (error) {
    next(error);
  }
};