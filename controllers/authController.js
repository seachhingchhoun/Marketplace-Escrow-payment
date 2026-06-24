const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const { pool } = require('../config/database');
require('dotenv').config();

const SALT_ROUNDS = 10;

// REGISTER
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email, dan password wajib diisi.',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Format email tidak valid.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password minimal 6 karakter.',
      });
    }

    const emailExists = await UserModel.emailExists(email);

    if (emailExists) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar.',
      });
    }

    const allowedRoles = ['buyer', 'seller', 'admin'];
    const userRole = allowedRoles.includes(role) ? role : 'buyer';

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const userId = await UserModel.create({
      name,
      email,
      password: hashedPassword,
      role: userRole,
    });

    // AUDIT LOG
    await pool.query(
      'INSERT INTO audit_logs(user_id, activity) VALUES (?, ?)',
      [userId, 'User Registered']
    );

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil!',
      data: {
        id: userId,
        name,
        email,
        role: userRole,
      },
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server.',
    });
  }
};

// LOGIN
const login = async (req, res) => {
  try {

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.',
      });
    }

    const user = await UserModel.findByEmail(email);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      }
    );

    // AUDIT LOG
    await pool.query(
      'INSERT INTO audit_logs(user_id, activity) VALUES (?, ?)',
      [user.id, 'User Logged In']
    );

    return res.status(200).json({
      success: true,
      message: 'Login berhasil!',
      data: {
        token,
        user: payload,
      },
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server.',
    });
  }
};

// GET PROFILE
const getProfile = async (req, res) => {
  try {

    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized. Token tidak valid.',
      });
    }

    const user = await UserModel.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User tidak ditemukan.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Data profil berhasil diambil.',
      data: user,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// LOGOUT
const logout = (req, res) => {
  res.json({
    success: true,
    message: 'Logout berhasil',
  });
};

module.exports = {
  register,
  login,
  logout,
  getProfile,
};