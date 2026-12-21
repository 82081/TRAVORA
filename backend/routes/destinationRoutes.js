import express from "express";

import {
  getDestinations,
  getDestinationById,
  createDestination,
  updateDestination,
  deleteDestination
} from "../controllers/destinationController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getDestinations);
router.get("/:id", getDestinationById);

router.post("/", protect, authorize("agency_admin", "super_admin"), createDestination);
router.put("/:id", protect, authorize("agency_admin", "super_admin"), updateDestination);
router.delete("/:id", protect, authorize("agency_admin", "super_admin"), deleteDestination);

export default router;