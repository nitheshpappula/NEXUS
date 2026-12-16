const prisma = require('../config/db')

// Create a new workspace
const createWorkspace = async (req, res) => {
  try {
    const { name } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Workspace name is required',
      })
    }

    const workspace = await prisma.workspace.create({
      data: {
        name: name.trim(),
        createdById: req.userId,
        members: {
          create: {
            userId: req.userId,
            role: 'ADMIN',
          },
        },
      },
    })

    res.status(201).json({
      message: 'Workspace created successfully',
      workspace,
    })
  } catch (error) {
    console.error('Create workspace error:', error)

    res.status(500).json({
      message: 'Workspace creation failed',
    })
  }
}

// Get all workspaces for the logged-in user
const getWorkspaces = async (req, res) => {
  try {
    const workspaces = await prisma.workspace.findMany({
      where: {
        members: {
          some: {
            userId: req.userId,
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    })

    res.json({ workspaces })
  } catch (error) {
    console.error('Get workspaces error:', error)

    res.status(500).json({
      message: 'Could not fetch workspaces',
    })
  }
}

module.exports = {
  createWorkspace,
  getWorkspaces,
}