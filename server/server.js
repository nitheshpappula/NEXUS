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

app.use(cors())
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
    console.error(error)

    res.status(500).json({
      message: 'Database connection failed',
    })
  }
})

// Authentication routes
app.use('/api/auth', authRoutes)
app.use('/api/workspaces', workspaceRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/tasks', taskRoutes)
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
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`NEXUS server running on port ${PORT}`)
})