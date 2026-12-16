const express = require('express')
const router = express.Router()

const protect = require('../middleware/authMiddleware')

const {
  createProject,
  getProjects,
} = require('../controllers/projectController')

router.post('/', protect, createProject)
router.get('/:workspaceId', protect, getProjects)

module.exports = router