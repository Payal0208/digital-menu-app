import express from "express";

import {
  createMenuItem,
  getMenu,
  getMenuItem,
  updateMenuItem,
  deleteMenuItem,
  applyDiscount,
  toggleAvailability,
} from "../controllers/menu.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";
import { allowRoles } from "../middleware/role.middleware.js";
import { upload } from "../middleware/upload.middleware.js";

const router = express.Router();

// ======================================================
// ADMIN TEST
// ======================================================

router.get("/admin-only", verifyToken, allowRoles(1, 2), (req, res) => {
  res.send("Only owner/manager can access this 🔐");
});

// ======================================================
// CREATE MENU ITEM
// ======================================================

router.post(
  "/",
  verifyToken,
  allowRoles(1, 2),
  upload.single("image"),
  createMenuItem
);

// ======================================================
// GET ALL MENU  (public)
// ======================================================

router.get("/", getMenu);

// ======================================================
// TOGGLE AVAILABILITY
// MUST stay above "/:id" so Express doesn't treat
// "availability" as an :id param.
// ======================================================

router.patch(
  "/:id/availability",
  verifyToken,
  allowRoles(1, 2),
  toggleAvailability
);

// ======================================================
// APPLY DISCOUNT
// PUT /discount/:id  — keep before generic /:id routes
// ======================================================

router.put("/discount/:id", verifyToken, allowRoles(1, 2), applyDiscount);

// ======================================================
// GET SINGLE ITEM  (public)
// ======================================================

router.get("/:id", getMenuItem);

// ======================================================
// UPDATE ITEM
// upload.single("image") added so the edit form can
// optionally upload a new dish image. If no file is
// sent the controller leaves the existing image_url
// untouched.
// ======================================================

router.put(
  "/:id",
  verifyToken,
  allowRoles(1, 2),
  upload.single("image"),
  updateMenuItem
);

// ======================================================
// DELETE ITEM
// FIX: was allowRoles(1) — role 2 (manager) was getting
// 403 Forbidden when trying to delete dishes from
// ManageMenu.jsx.  Managers should be able to delete,
// so we now allow both roles 1 and 2.
// ======================================================

router.delete("/:id", verifyToken, allowRoles(1, 2), deleteMenuItem);

export default router;