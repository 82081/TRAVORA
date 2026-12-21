import Booking from "../models/Booking.js";
import TravelPackage from "../models/TravelPackage.js";

function userIdFromRequest(req) {
  return req.user?.id || req.user?._id || req.user?.userId;
}

export const createBooking = async (req, res, next) => {
  let reservedPackage = null;

  try {
    const userId = userIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in to create a booking."
      });
    }

    const { packageId, travelDate, travellers } = req.body;

    if (!packageId || !travelDate || !Array.isArray(travellers)) {
      return res.status(400).json({
        success: false,
        message: "Package, travel date and traveller details are required."
      });
    }

    if (travellers.length < 1 || travellers.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Traveller count must be between 1 and 20."
      });
    }

    const selectedDate = new Date(travelDate);
    if (Number.isNaN(selectedDate.getTime()) ||
        selectedDate.getTime() < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future travel date."
      });
    }

    for (let index = 0; index < travellers.length; index++) {
      const traveller = travellers[index];
      if (!traveller.fullName?.trim() ||
          !Number.isInteger(Number(traveller.age)) ||
          Number(traveller.age) < 1 ||
          Number(traveller.age) > 120 ||
          !["Male", "Female", "Other", "Prefer not to say"].includes(traveller.gender)) {
        return res.status(400).json({
          success: false,
          message: `Please provide valid details for traveller ${index + 1}.`
        });
      }
    }

    const selectedPackage = await TravelPackage.findOne({
      _id: packageId,
      isActive: true
    });

    if (!selectedPackage) {
      return res.status(404).json({
        success: false,
        message: "This travel package is not available."
      });
    }

    // Reserve seats atomically to prevent overbooking.
    reservedPackage = await TravelPackage.findOneAndUpdate(
      {
        _id: packageId,
        isActive: true,
        availableSeats: { $gte: travellers.length }
      },
      { $inc: { availableSeats: -travellers.length } },
      { returnDocument: "after" }
    );

    if (!reservedPackage) {
      return res.status(409).json({
        success: false,
        message: "Not enough seats are available for this package."
      });
    }

    const bookingReference =
      "TRV-" + Date.now().toString(36).toUpperCase() +
      "-" + Math.random().toString(36).slice(2, 7).toUpperCase();

    const totalPrice = Number(selectedPackage.price) * travellers.length;

    const booking = await Booking.create({
      bookingReference,
      user: userId,
      travelPackage: packageId,
      travelDate: selectedDate,
      travellers: travellers.map(item => ({
        fullName: item.fullName.trim(),
        age: Number(item.age),
        gender: item.gender,
        email: item.email?.trim() || "",
        phone: item.phone?.trim() || ""
      })),
      travellerCount: travellers.length,
      totalPrice,
      status: "pending"
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate("travelPackage", "title image price durationDays destination");

    return res.status(201).json({
      success: true,
      message: "Booking created successfully.",
      booking: populatedBooking
    });
  } catch (error) {
    // Restore seats if booking creation failed after reserving them.
    if (reservedPackage) {
      await TravelPackage.findByIdAndUpdate(
        req.body.packageId,
        { $inc: { availableSeats: req.body.travellers?.length || 0 } }
      ).catch(() => {});
    }
    next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const userId = userIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }

    const bookings = await Booking.find({ user: userId })
      .populate("travelPackage", "title image price durationDays destination")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      total: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const userId = userIdFromRequest(req);
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: userId
    }).populate("travelPackage");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found."
      });
    }

    res.json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};