import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ======================================================
// CREATE USER
// ======================================================

export const createUser = async (req, res) => {

  try {

    const {
      name,
      email,
      password,
      role_id
    } = req.body;

    // CHECK EXISTING EMAIL
    const [existing] = await db.execute(
      "SELECT * FROM users WHERE email=?",
      [email]
    );

    if (existing.length > 0) {

      return res.status(400).json({
        message: "Email already exists"
      });

    }

    // HASH PASSWORD
    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    // INSERT USER
    const [result] = await db.execute(
      `
      INSERT INTO users
      (name, email, password, role_id)
      VALUES (?, ?, ?, ?)
      `,
      [
        name,
        email,
        hashedPassword,
        role_id
      ]
    );

    res.json({
      success: true,
      message: "User created successfully",
      id: result.insertId
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      error: err.message
    });

  }

};

// ======================================================
// LOGIN USER
// ======================================================

export const loginUser = async (req, res) => {

  try {

    const {
      email,
      password
    } = req.body;

    // FIND USER
    const [users] = await db.execute(
      "SELECT * FROM users WHERE email=?",
      [email]
    );

    if (users.length === 0) {

      return res.status(404).json({
        message: "User not found"
      });

    }

    const user = users[0];

    // CHECK PASSWORD
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {

      return res.status(401).json({
        message: "Invalid password"
      });

    }

    // TOKEN
    const token = jwt.sign(
      {
        id: user.id,
        role_id: user.role_id
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    res.json({
      success: true,
      message: "Login successful",
      token
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      error: err.message
    });

  }

};

// ======================================================
// GET USERS
// ======================================================

export const getUsers = async (req, res) => {

  try {

    const [users] = await db.execute(
      `
      SELECT
      id,
      name,
      email,
      role_id
      FROM users
      `
    );

    res.json(users);

  } catch (err) {

    console.log(err);

    res.status(500).json({
      error: err.message
    });

  }

};

// ======================================================
// DELETE USER
// ======================================================

export const deleteUser = async (req, res) => {

  try {

    const { id } = req.params;

    // PREVENT SELF DELETE
    if (Number(req.user.id) === Number(id)) {

      return res.status(400).json({
        message: "You cannot delete yourself"
      });

    }

    await db.execute(
      "DELETE FROM users WHERE id=?",
      [id]
    );

    res.json({
      success: true,
      message: "User deleted successfully"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      error: err.message
    });

  }

};