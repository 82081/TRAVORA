import Destination from "../models/Destination.js";

export const getDestinations = async (req, res, next) => {
  try {
    const { search, country, region, featured, page = 1, limit = 12 } = req.query;

    const filter = { isActive: true };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { country: { $regex: search, $options: "i" } }
      ];
    }

    if (country) filter.country = { $regex: country, $options: "i" };
    if (region) filter.region = { $regex: region, $options: "i" };
    if (featured === "true") filter.featured = true;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));

    const [destinations, total] = await Promise.all([
      Destination.find(filter)
        .sort({ featured: -1, createdAt: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),
      Destination.countDocuments(filter)
    ]);

    res.json({
      success: true,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageSize),
      destinations
    });
  } catch (error) {
    next(error);
  }
};

export const getDestinationById = async (req, res, next) => {
  try {
    const destination = await Destination.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found."
      });
    }

    res.json({ success: true, destination });
  } catch (error) {
    next(error);
  }
};

export const createDestination = async (req, res, next) => {
  try {
    const { name, country, description } = req.body;

    if (!name?.trim() || !country?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, country and description are required."
      });
    }

    const destination = await Destination.create(req.body);

    res.status(201).json({
      success: true,
      message: "Destination created successfully.",
      destination
    });
  } catch (error) {
    next(error);
  }
};

export const updateDestination = async (req, res, next) => {
  try {
    const allowedFields = [
      "name", "country", "description", "image",
      "region", "bestTimeToVisit", "featured", "isActive"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found."
      });
    }

    res.json({
      success: true,
      message: "Destination updated successfully.",
      destination
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDestination = async (req, res, next) => {
  try {
    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found."
      });
    }

    res.json({
      success: true,
      message: "Destination deactivated successfully."
    });
  } catch (error) {
    next(error);
  }
};