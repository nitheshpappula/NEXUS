const prisma = require('../config/db')

// Create a new task
const createTask = async (req, res) => {
try {
const {
title,
description,
projectId,
assignedToId,
dueDate,
} = req.body

if (!title || !title.trim() || !projectId) {
  return res.status(400).json({
    message: 'Title and project ID are required',
  })
}

// Check whether the project exists and the user belongs to its workspace
const project = await prisma.project.findFirst({
  where: {
    id: projectId,
    workspace: {
      members: {
        some: {
          userId: req.userId,
        },
      },
    },
  },
})

if (!project) {
  return res.status(404).json({
    message: 'Project not found or access denied',
  })
}

// Ensure the assigned user belongs to the same workspace
if (assignedToId) {
  const assignedMember = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId: project.workspaceId,
        userId: assignedToId,
      },
    },
  })

  if (!assignedMember) {
    return res.status(400).json({
      message: 'Assigned user must belong to the project workspace',
    })
  }
}

// Validate due date if provided
if (dueDate && Number.isNaN(new Date(dueDate).getTime())) {
  return res.status(400).json({
    message: 'Invalid due date',
  })
}

const task = await prisma.task.create({
  data: {
    title: title.trim(),
    description,

    project: {
      connect: {
        id: projectId,
      },
    },

    createdBy: {
      connect: {
        id: req.userId,
      },
    },

    ...(assignedToId && {
      assignedTo: {
        connect: {
          id: assignedToId,
        },
      },
    }),

    dueDate: dueDate ? new Date(dueDate) : null,
  },
})

res.status(201).json({
  message: 'Task created successfully',
  task,
})

} catch (error) {
console.error('Create task error:', error)

res.status(500).json({
  message: 'Server error while creating task',
})

}
}

// Get all tasks in a project
const getTasks = async (req, res) => {
try {
const { projectId } = req.params

const project = await prisma.project.findFirst({
  where: {
    id: projectId,
    workspace: {
      members: {
        some: {
          userId: req.userId,
        },
      },
    },
  },
})

if (!project) {
  return res.status(404).json({
    message: 'Project not found or access denied',
  })
}

const tasks = await prisma.task.findMany({
  where: {
    projectId,
  },
  include: {
    assignedTo: {
      select: {
        id: true,
        name: true,
        email: true,
      },
    },
  },
  orderBy: {
    createdAt: 'desc',
  },
})

res.status(200).json({ tasks })

} catch (error) {
console.error('Get tasks error:', error)

res.status(500).json({
  message: 'Server error while fetching tasks',
})

}
}

// Update task status
const updateTaskStatus = async (req, res) => {
try {
const { taskId } = req.params
const { status } = req.body

const allowedStatuses = [
  'TODO',
  'IN_PROGRESS',
  'COMPLETED',
]

if (!allowedStatuses.includes(status)) {
  return res.status(400).json({
    message: 'Invalid task status',
  })
}

// Find the task and verify workspace membership
const task = await prisma.task.findFirst({
  where: {
    id: taskId,
    project: {
      workspace: {
        members: {
          some: {
            userId: req.userId,
          },
        },
      },
    },
  },
  include: {
    project: {
      select: {
        workspaceId: true,
      },
    },
  },
})

if (!task) {
  return res.status(404).json({
    message: 'Task not found or access denied',
  })
}

// Get the user's workspace role
const membership = await prisma.workspaceMember.findUnique({
  where: {
    workspaceId_userId: {
      workspaceId: task.project.workspaceId,
      userId: req.userId,
    },
  },
})

// Members can update only tasks assigned to themselves
if (
  membership.role === 'MEMBER' &&
  task.assignedToId !== req.userId
) {
  return res.status(403).json({
    message: 'Members can update only their assigned tasks',
  })
}

const updatedTask = await prisma.task.update({
  where: {
    id: taskId,
  },
  data: {
    status,
  },
})

res.status(200).json({
  message: 'Task status updated successfully',
  task: updatedTask,
})

} catch (error) {
console.error('Update task status error:', error)

res.status(500).json({
  message: 'Server error while updating task status',
})

}
}

module.exports = {
createTask,
getTasks,
updateTaskStatus,
}