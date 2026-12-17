const express = require('express')
const router = express.Router()

const protect = require('../middleware/authMiddleware')
const authorizeRoles = require('../middleware/roleMiddleware')

const {
createTask,
getTasks,
updateTaskStatus,
} = require('../controllers/taskController')

// Only ADMIN and PROJECT_MANAGER can create tasks
router.post(
'/',
protect,
authorizeRoles('ADMIN', 'PROJECT_MANAGER'),
createTask
)

// All workspace members can view project tasks
router.get('/project/:projectId', protect, getTasks)

// Task status permissions will also be checked in the controller
router.patch('/:taskId/status', protect, updateTaskStatus)

module.exports = router