const express = require('express')
const router = express.Router()

const {
  registerUser,
  loginUser,
  getProfile,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController')

const protect = require('../middleware/authMiddleware')

// Registration
router.post('/register', registerUser)

// Login
router.post('/login', loginUser)

// Get logged-in user profile
router.get('/profile', protect, getProfile)

// Forgot password
router.post('/forgot-password', forgotPassword)

// Reset password
router.post('/reset-password', resetPassword)

module.exports = router