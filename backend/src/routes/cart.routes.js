import express from "express";
import {
  addToCart,
  getCart,
  removeFromCart,
  updateCart
} from "../controllers/cart.controller.js";

const router = express.Router();

router.post("/add", addToCart);
router.get("/", getCart);
router.delete("/:cart_item_id", removeFromCart);
router.put("/:cart_item_id", updateCart);

export default router;