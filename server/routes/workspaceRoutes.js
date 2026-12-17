const express = require('express')
const router = express.Router()

const protect = require('../middleware/authMiddleware')
const authorizeRoles = require('../middleware/roleMiddleware')

const {
createWorkspace,
getWorkspaces,
addMember,
updateMemberRole,
removeMember,
} = require('../controllers/workspaceController')

router.post('/', protect, createWorkspace)
router.get('/', protect, getWorkspaces)

// Only ADMIN can manage workspace members
router.post(
'/:workspaceId/members',
protect,
authorizeRoles('ADMIN'),
addMember
)

router.patch(
'/:workspaceId/members/:userId/role',
protect,
authorizeRoles('ADMIN'),
updateMemberRole
)

router.delete(
'/:workspaceId/members/:userId',
protect,
authorizeRoles('ADMIN'),
removeMember
)

module.exports = router