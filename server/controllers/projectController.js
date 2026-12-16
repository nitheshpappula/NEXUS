const prisma = require('../config/db')

// Create a new project
const createProject = async (req, res) => {
  try {
    const { name, description, workspaceId } = req.body

    if (!name || !name.trim() || !workspaceId) {
      return res.status(400).json({
        message: 'Project name and workspace ID are required',
      })
    }

    // Check whether the user belongs to this workspace
    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: req.userId,
        },
      },
    })

    if (!membership) {
      return res.status(403).json({
        message: 'You are not a member of this workspace',
      })
    }

    const project = await prisma.project.create({
      data: {
        name: name.trim(),
        description,
        workspaceId,
        createdById: req.userId,
      },
    })

    res.status(201).json({
      message: 'Project created successfully',
      project,
    })
  } catch (error) {
    console.error('Create project error:', error)

    res.status(500).json({
      message: 'Project creation failed',
    })
  }
}

// Get projects in a workspace
const getProjects = async (req, res) => {
  try {
    const { workspaceId } = req.params

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: req.userId,
        },
      },
    })

    if (!membership) {
      return res.status(403).json({
        message: 'You are not a member of this workspace',
      })
    }

    const projects = await prisma.project.findMany({
      where: { workspaceId },
      include: {
        _count: {
          select: { tasks: true },
        },
      },
    })

    res.json({ projects })
  } catch (error) {
    console.error('Get projects error:', error)

    res.status(500).json({
      message: 'Could not fetch projects',
    })
  }
}

module.exports = {
  createProject,
  getProjects,
}