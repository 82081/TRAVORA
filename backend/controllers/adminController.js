import User from "../models/User.js";
import Booking from "../models/Booking.js";
import TravelPackage from "../models/TravelPackage.js";
import Destination from "../models/Destination.js";

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalBookings,
      totalCustomers,
      activePackages,
      activeDestinations,
      bookingTotals,
      recentBookings
    ] = await Promise.all([
      Booking.countDocuments(),
      User.countDocuments({ role: "customer" }),
      TravelPackage.countDocuments({ isActive: true }),
      Destination.countDocuments({ isActive: true }),
      Booking.aggregate([
        { $match: { status: { $in: ["pending", "confirmed"] } } },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } }
      ]),
      Booking.find()
        .populate("user", "name email")
        .populate("travelPackage", "title")
        .sort({ createdAt: -1 })
        .limit(8)
        .lean()
    ]);

    const confirmedTotals = await Booking.aggregate([
      { $match: { status: "confirmed" } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } }
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalBookings,
          totalCustomers,
          activePackages,
          activeDestinations,
          bookingValue: bookingTotals[0]?.total || 0,
          collectedRevenue: confirmedTotals[0]?.total || 0
        },
        recentBookings
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("travelPackage", "title")
      .sort({ createdAt: -1 })
      .limit(300)
      .lean();

    res.json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
};

export const updateAdminBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["pending", "confirmed", "cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status."
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found."
      });
    }

    if (booking.status !== status) {
      const packageId = booking.travelPackage;
      const seatCount = booking.travellerCount || booking.travellers?.length || 1;

      if (status === "cancelled" && booking.status !== "cancelled") {
        await TravelPackage.findByIdAndUpdate(packageId, {
          $inc: { availableSeats: seatCount }
        });
      }

      if (booking.status === "cancelled" && status !== "cancelled") {
        const reserved = await TravelPackage.findOneAndUpdate(
          { _id: packageId, isActive: true, availableSeats: { $gte: seatCount } },
          { $inc: { availableSeats: -seatCount } },
          { new: true }
        );

        if (!reserved) {
          return res.status(409).json({
            success: false,
            message: "Not enough package seats are available to reactivate this booking."
          });
        }
      }
    }

    booking.status = status;
    await booking.save();

    res.json({
      success: true,
      message: "Booking status updated.",
      booking
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminCustomers = async (req, res, next) => {
  try {
    const customers = await User.find({ role: "customer" })
      .select("name email isActive createdAt")
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    res.json({ success: true, customers });
  } catch (error) {
    next(error);
  }
};