const express = require('express')
const router = express.Router()

const protect = require('../middleware/authMiddleware')
const authorizeRoles = require('../middleware/roleMiddleware')

const {
createProject,
getProjects,
} = require('../controllers/projectController')

// Only ADMIN and PROJECT_MANAGER can create projects
router.post(
'/',
protect,
authorizeRoles('ADMIN', 'PROJECT_MANAGER'),
createProject
)

// All workspace members can view projects
router.get('/:workspaceId', protect, getProjects)

module.exports = router