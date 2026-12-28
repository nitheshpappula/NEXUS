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

// Add a member to a workspace
const addMember = async (req, res) => {
  try {
    const { workspaceId } = req.params
    const { email, role } = req.body

    const allowedRoles = [
      'PROJECT_MANAGER',
      'MEMBER',
    ]

    if (!email || !email.trim()) {
      return res.status(400).json({
        message: 'Email is required',
      })
    }

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        message: 'Invalid role',
      })
    }

    const user = await prisma.user.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },
    })

    if (!user) {
      return res.status(404).json({
        message: 'User not found. Ask them to register first.',
      })
    }

    const existingMember = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: user.id,
        },
      },
    })

    if (existingMember) {
      return res.status(409).json({
        message: 'User is already a workspace member',
      })
    }

    const membership = await prisma.workspaceMember.create({
      data: {
        workspaceId,
        userId: user.id,
        role: role || 'MEMBER',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    res.status(201).json({
      message: 'Member added successfully',
      membership,
    })
  } catch (error) {
    console.error('Add member error:', error)

    res.status(500).json({
      message: 'Could not add member',
    })
  }
}

// Change a member's role
const updateMemberRole = async (req, res) => {
  try {
    const { workspaceId, userId } = req.params
    const { role } = req.body

    const allowedRoles = [
      'ADMIN',
      'PROJECT_MANAGER',
      'MEMBER',
    ]

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: 'Invalid workspace role',
      })
    }

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId,
        },
      },
    })

    if (!membership) {
      return res.status(404).json({
        message: 'Workspace member not found',
      })
    }

    // Prevent removing the final ADMIN
    if (membership.role === 'ADMIN' && role !== 'ADMIN') {
      const adminCount = await prisma.workspaceMember.count({
        where: {
          workspaceId,
          role: 'ADMIN',
        },
      })

      if (adminCount <= 1) {
        return res.status(400).json({
          message: 'A workspace must have at least one ADMIN',
        })
      }
    }

    const updatedMembership = await prisma.workspaceMember.update({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId,
        },
      },
      data: {
        role,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    res.status(200).json({
      message: 'Member role updated successfully',
      membership: updatedMembership,
    })
  } catch (error) {
    console.error('Update member role error:', error)

    res.status(500).json({
      message: 'Could not update member role',
    })
  }
}

// Remove a member from a workspace
const removeMember = async (req, res) => {
  try {
    const { workspaceId, userId } = req.params

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId,
        },
      },
    })

    if (!membership) {
      return res.status(404).json({
        message: 'Workspace member not found',
      })
    }

    // Prevent removing the final ADMIN
    if (membership.role === 'ADMIN') {
      const adminCount = await prisma.workspaceMember.count({
        where: {
          workspaceId,
          role: 'ADMIN',
        },
      })

      if (adminCount <= 1) {
        return res.status(400).json({
          message: 'The last ADMIN cannot be removed',
        })
      }
    }

    // Unassign the member's tasks and remove membership together
    await prisma.$transaction(async (tx) => {
      await tx.task.updateMany({
        where: {
          assignedToId: userId,
          project: {
            workspaceId,
          },
        },
        data: {
          assignedToId: null,
        },
      })

      await tx.workspaceMember.delete({
        where: {
          workspaceId_userId: {
            workspaceId,
            userId,
          },
        },
      })
    })

    res.status(200).json({
      message: 'Member removed successfully. Their assigned tasks are now unassigned.',
    })
  } catch (error) {
    console.error('Remove member error:', error)

    res.status(500).json({
      message: 'Could not remove member',
    })
  }
}

module.exports = {
  createWorkspace,
  getWorkspaces,
  addMember,
  updateMemberRole,
  removeMember,
}
