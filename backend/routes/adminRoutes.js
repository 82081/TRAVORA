import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getAdminDashboard,
  getAdminBookings,
  updateAdminBookingStatus,
  getAdminCustomers
} from "../controllers/adminController.js";

const router = express.Router();

router.use(protect, authorize("agency_admin", "super_admin"));

router.get("/dashboard", getAdminDashboard);
router.get("/bookings", getAdminBookings);
router.patch("/bookings/:id/status", updateAdminBookingStatus);
router.get("/customers", getAdminCustomers);

export default router;