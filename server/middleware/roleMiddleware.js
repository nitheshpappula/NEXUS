const prisma = require('../config/db')

// Check whether the logged-in user has an allowed workspace role
const authorizeRoles = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      let workspaceId = req.body?.workspaceId || req.params.workspaceId

      // Resolve workspace through a project ID
      if (!workspaceId && (req.body?.projectId || req.params.projectId)) {
        const projectId = req.body?.projectId || req.params.projectId

        const project = await prisma.project.findUnique({
          where: { id: projectId },
          select: { workspaceId: true },
        })

        if (project) {
          workspaceId = project.workspaceId
        }
      }

      // Resolve workspace through a task ID
      if (!workspaceId && req.params.taskId) {
        const task = await prisma.task.findUnique({
          where: { id: req.params.taskId },
          select: {
            project: {
              select: {
                workspaceId: true,
              },
            },
          },
        })

        if (task) {
          workspaceId = task.project.workspaceId
        }
      }

      if (!workspaceId) {
        return res.status(404).json({
          message: 'Workspace not found',
        })
      }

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

      if (!allowedRoles.includes(membership.role)) {
        return res.status(403).json({
          message: 'You do not have permission to perform this action',
        })
      }

      req.workspaceId = workspaceId
      req.userRole = membership.role

      next()
    } catch (error) {
      console.error('Role authorization error:', error)

      return res.status(500).json({
        message: 'Permission verification failed',
      })
    }
  }
}

module.exports = authorizeRoles