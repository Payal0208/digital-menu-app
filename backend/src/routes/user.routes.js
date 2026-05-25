import express from "express";

import {
  createUser,
  loginUser,
  getUsers,
  deleteUser
} from "../controllers/user.controller.js";

import {
  verifyToken
} from "../middleware/auth.middleware.js";

import {
  allowRoles
} from "../middleware/role.middleware.js";

const router = express.Router();

// ======================================================
// PUBLIC ROUTES
// ======================================================

// LOGIN
router.post(
  "/login",
  loginUser
);

// REGISTER
router.post(
  "/register",
  createUser
);

// ======================================================
// PROTECTED ROUTES
// ======================================================

// GET USERS
router.get(
  "/",
  verifyToken,
  allowRoles(1, 2),
  getUsers
);

// CREATE USER
router.post(
  "/",
  verifyToken,
  allowRoles(1),
  createUser
);

// DELETE USER
router.delete(
  "/:id",
  verifyToken,
  allowRoles(1),
  deleteUser
);

export default router;