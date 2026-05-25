import express from "express";
import {
  getStockItems,
  addStockItem,
  updateStockQuantity,
  deleteStockItem
} from "../controllers/stock.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { allowRoles } from "../middleware/role.middleware.js";

const router = express.Router();

// All stock routes require authentication and MANAGER or MASTER role
router.use(verifyToken, allowRoles(1, 2));

router.get("/", getStockItems);
router.post("/", addStockItem);
router.patch("/:id/quantity", updateStockQuantity);
router.delete("/:id", deleteStockItem);

export default router;