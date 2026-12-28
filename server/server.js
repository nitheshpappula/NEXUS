const express = require('express')
const cors = require('cors')
require('dotenv').config()

const prisma = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const workspaceRoutes = require('./routes/workspaceRoutes')
const projectRoutes = require('./routes/projectRoutes')
const taskRoutes = require('./routes/taskRoutes')
const protect = require('./middleware/authMiddleware')

const app = express()

// Allowed frontend origins
const allowedOrigins = (
  process.env.FRONTEND_URL || 'http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim())

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error('Not allowed by CORS'))
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

app.use(express.json())

// Backend status
app.get('/', (req, res) => {
  res.send('NEXUS Backend is running!')
})

// Database connection test
app.get('/api/test-db', async (req, res) => {
  try {
    await prisma.$connect()

    res.json({
      message: 'NEXUS database connected successfully!',
    })
  } catch (error) {
    console.error('Database connection error:', error)

    res.status(500).json({
      message: 'Database connection failed',
    })
  }
})

// Application routes
app.use('/api/auth', authRoutes)
app.use('/api/workspaces', workspaceRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/tasks', taskRoutes)

// Existing profile endpoint
app.get('/api/auth/profile', protect, async (req, res) => {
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
    console.error('Profile error:', error)

    res.status(500).json({
      message: 'Could not fetch profile',
    })
  }
})

// Server startup
const PORT = process.env.PORT || 5000

app.listen(PORT, '0.0.0.0', () => {
  console.log(`NEXUS server running on port ${PORT}`)
})