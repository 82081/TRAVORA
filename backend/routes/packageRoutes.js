import express from "express";

import {
  getPackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage
} from "../controllers/packageController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getPackages);
router.get("/:id", getPackageById);

router.post("/", protect, authorize("agency_admin", "super_admin"), createPackage);
router.put("/:id", protect, authorize("agency_admin", "super_admin"), updatePackage);
router.delete("/:id", protect, authorize("agency_admin", "super_admin"), deletePackage);

export default router;