const bcrypt = require('bcryptjs')
const prisma = require('../config/db')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const nodemailer = require('nodemailer')

// Email configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

// Register a new user
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Please provide name, email, and password',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long',
      })
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'User already exists',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    })

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    })
  } catch (error) {
    console.error('Registration error:', error.stack || error)

    res.status(500).json({
      message: 'Registration failed',
    })
  }
}

// Log in an existing user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password',
      })
    }

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    )

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    })
  } catch (error) {
    console.error('Login error:', error.stack || error)

    res.status(500).json({
      message: 'Login failed',
    })
  }
}

// Get logged-in user's profile
const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        name: true,
        email: true,
      },
    })

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      })
    }

    res.json({ user })
  } catch (error) {
    console.error('Profile error:', error.stack || error)

    res.status(500).json({
      message: 'Failed to retrieve profile',
    })
  }
}

// Forgot Password
const forgotPassword = async (req, res) => {
  try {
    console.log('Forgot password request received')

    const { email } = req.body

    if (!email) {
      return res.status(400).json({
        message: 'Please provide your email address',
      })
    }

    const user = await prisma.user.findUnique({
      where: { email },
    })

    const responseMessage =
      'If an account exists with this email, a password reset link will be sent.'

    if (!user) {
      console.log('Password reset requested for an unknown account')
      return res.json({
        message: responseMessage,
      })
    }

    console.log('Password reset account found')

    const resetToken = crypto.randomBytes(32).toString('hex')

    const resetTokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex')

    const resetTokenExpiresAt = new Date(
      Date.now() + 15 * 60 * 1000
    )

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetTokenHash,
        resetTokenExpiresAt,
      },
    })

    console.log('Password reset token saved')

    const resetLink =
      `${process.env.FRONTEND_URL}/reset-password` +
      `?token=${resetToken}&email=${encodeURIComponent(email)}`

    await transporter.sendMail({
      from: `"NEXUS" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'NEXUS Password Reset',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
          <h2>NEXUS Password Reset</h2>
          <p>Hello ${user.name},</p>
          <p>We received a request to reset your NEXUS account password.</p>
          <p>Click the button below to create a new password.</p>
          <a href="${resetLink}"
             style="display:inline-block;padding:12px 24px;background-color:#2563eb;color:white;text-decoration:none;border-radius:6px;">
            Reset Password
          </a>
          <p>This link expires in 15 minutes.</p>
          <p>If you did not request a password reset, ignore this email.</p>
          <p>— NEXUS Team</p>
        </div>
      `,
    })

    console.log('Password reset email sent successfully')

    res.json({
      message: responseMessage,
    })
  } catch (error) {
    console.error('Forgot password error:', error.stack || error)

    res.status(500).json({
      message: 'Unable to process password reset request',
    })
  }
}

// Reset Password
const resetPassword = async (req, res) => {
  try {
    const { email, token, password } = req.body

    if (!email || !token || !password) {
      return res.status(400).json({
        message: 'Please provide email, reset token, and new password',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long',
      })
    }

    const resetTokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex')

    const user = await prisma.user.findFirst({
      where: {
        email,
        resetTokenHash,
        resetTokenExpiresAt: {
          gt: new Date(),
        },
      },
    })

    if (!user) {
      return res.status(400).json({
        message: 'Invalid or expired password reset link',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const result = await prisma.user.updateMany({
      where: {
        id: user.id,
        resetTokenHash,
        resetTokenExpiresAt: {
          gt: new Date(),
        },
      },
      data: {
        password: hashedPassword,
        resetTokenHash: null,
        resetTokenExpiresAt: null,
      },
    })

    if (result.count === 0) {
      return res.status(400).json({
        message: 'Invalid or expired password reset link',
      })
    }

    res.json({
      message: 'Password reset successfully. Please log in with your new password.',
    })
  } catch (error) {
    console.error('Reset password error:', error.stack || error)

    res.status(500).json({
      message: 'Unable to reset password',
    })
  }
}

module.exports = {
  registerUser,
  loginUser,
  getProfile,
  forgotPassword,
  resetPassword,
}