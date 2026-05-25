import express from "express";
import {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
} from "../controllers/category.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";
import { allowRoles } from "../middleware/role.middleware.js";

const router = express.Router();

// MASTER + MANAGER
router.post("/", verifyToken, allowRoles(1, 2), createCategory);

// PUBLIC (for PWA)
router.get("/", getCategories);

// MASTER + MANAGER
router.put("/:id", verifyToken, allowRoles(1, 2), updateCategory);

// ONLY MASTER
router.delete("/:id", verifyToken, allowRoles(1), deleteCategory);

export default router;