import { useState, useEffect, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import API from '../services/api'
import Button from '../components/Button'
import Input from '../components/Input'
import {
  Users,
  UserPlus,
  Trash2,
  Shield,
  RefreshCw,
} from 'lucide-react'

function Team() {
  const { user } = useContext(AuthContext)

  const [workspaces, setWorkspaces] = useState([])
  const [selectedWorkspace, setSelectedWorkspace] = useState('')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [addingMember, setAddingMember] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [workspaceName, setWorkspaceName] = useState('')
  const [memberEmail, setMemberEmail] = useState('')

  const fetchWorkspaces = async () => {
    try {
      setError('')
      const response = await API.get('/workspaces')

      const data = response.data.workspaces || []
      setWorkspaces(data)

      if (data.length > 0) {
        setSelectedWorkspace((current) =>
          data.some((workspace) => workspace.id === current)
            ? current
            : data[0].id
        )
      } else {
        setSelectedWorkspace('')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load workspaces.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWorkspaces()
  }, [])

  const activeWorkspace = workspaces.find(
    (workspace) => workspace.id === selectedWorkspace
  )

  const currentMembership = activeWorkspace?.members?.find(
    (member) => member.userId === user?.id
  )

  const isAdmin = currentMembership?.role === 'ADMIN'

  const handleCreateWorkspace = async (e) => {
    e.preventDefault()

    if (!workspaceName.trim()) return

    try {
      setCreating(true)
      setError('')
      setSuccess('')

      await API.post('/workspaces', {
        name: workspaceName.trim(),
      })

      setWorkspaceName('')
      setSuccess('Workspace created successfully.')
      await fetchWorkspaces()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create workspace.')
    } finally {
      setCreating(false)
    }
  }

  const handleAddMember = async (e) => {
    e.preventDefault()

    if (!memberEmail.trim() || !selectedWorkspace) return

    try {
      setAddingMember(true)
      setError('')
      setSuccess('')

      await API.post(
        `/workspaces/${selectedWorkspace}/members`,
        { email: memberEmail.trim() }
      )

      setMemberEmail('')
      setSuccess('Member added successfully.')
      await fetchWorkspaces()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add member.')
    } finally {
      setAddingMember(false)
    }
  }

  const handleRoleChange = async (userId, role) => {
    try {
      setError('')
      setSuccess('')

      await API.patch(
        `/workspaces/${selectedWorkspace}/members/${userId}/role`,
        { role }
      )

      setSuccess('Member role updated successfully.')
      await fetchWorkspaces()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update role.')
    }
  }

  const handleRemoveMember = async (userId, memberName) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${memberName} from this workspace?`
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      await API.delete(
        `/workspaces/${selectedWorkspace}/members/${userId}`
      )

      setSuccess('Member removed successfully.')
      await fetchWorkspaces()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to remove member.')
    }
  }

  const formatRole = (role) =>
    role.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    )

  const roleColors = {
    ADMIN: 'bg-purple-100 text-purple-700',
    PROJECT_MANAGER: 'bg-blue-100 text-blue-700',
    MEMBER: 'bg-gray-100 text-gray-700',
  }

  if (loading) {
    return <div className="p-6 text-gray-500">Loading team...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Team Management</h1>
        <p className="mt-1 text-gray-500">
          Manage workspaces and collaborate with your team.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Create Workspace
        </h2>

        <form
          onSubmit={handleCreateWorkspace}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div className="min-w-0 flex-1">
            <Input
              placeholder="Enter workspace name"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
            />
          </div>

          <div className="h-16 w-full shrink-0 sm:w-36 [&>button]:!h-16 [&>button]:!w-full [&>button]:!justify-center">
            <Button type="submit" disabled={creating}>
              {creating ? 'Creating...' : 'Create Workspace'}
            </Button>
          </div>
        </form>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-gray-800">
            Your Workspaces
          </h2>

          <div className="h-16 w-36 shrink-0 [&>button]:!h-16 [&>button]:!w-full [&>button]:!justify-center">
            <Button type="button" onClick={fetchWorkspaces}>
              <RefreshCw size={16} className="mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {workspaces.length === 0 ? (
          <p className="text-gray-500">No workspaces found.</p>
        ) : (
          <select
            value={selectedWorkspace}
            onChange={(e) => setSelectedWorkspace(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
          >
            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {activeWorkspace && (
        <>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-5 flex items-center gap-3">
              <Users className="text-blue-600" size={24} />
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  {activeWorkspace.name}
                </h2>
                <p className="text-sm text-gray-500">
                  {activeWorkspace.members.length} team member(s)
                </p>
              </div>
            </div>

            {isAdmin && (
              <form
                onSubmit={handleAddMember}
                className="flex flex-col gap-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <Input
                    type="email"
                    placeholder="Enter registered member email"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="h-16 w-full shrink-0 [&>button]:!h-16 [&>button]:!w-full [&>button]:!justify-center sm:w-36">
                  <Button type="submit" disabled={addingMember}>
                    <UserPlus size={16} className="mr-2" />
                    {addingMember ? 'Adding...' : 'Add Member'}
                  </Button>
                </div>
              </form>
            )}

            {!isAdmin && (
              <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                Only workspace Admins can manage team members.
              </p>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="border-b border-gray-200 p-5">
              <h2 className="text-lg font-semibold text-gray-800">
                Team Members
              </h2>
            </div>

            <div className="divide-y divide-gray-100">
              {activeWorkspace.members.map((member) => {
                const isCurrentUser = member.userId === user?.id

                return (
                  <div
                    key={member.userId}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                        {member.user.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <p className="font-medium text-gray-800">
                          {member.user.name}
                          {isCurrentUser && (
                            <span className="ml-2 text-xs text-blue-600">
                              (You)
                            </span>
                          )}
                        </p>

                        <p className="text-sm text-gray-500">
                          {member.user.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {isAdmin && !isCurrentUser ? (
                        <>
                          <select
                            value={member.role}
                            onChange={(e) =>
                              handleRoleChange(member.userId, e.target.value)
                            }
                            className="rounded-lg border border-gray-300 p-2 text-sm"
                          >
                            <option value="ADMIN">Admin</option>
                            <option value="PROJECT_MANAGER">
                              Project Manager
                            </option>
                            <option value="MEMBER">Member</option>
                          </select>

                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveMember(
                                member.userId,
                                member.user.name
                              )
                            }
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                            title="Remove member"
                          >
                            <Trash2 size={18} />
                          </button>
                        </>
                      ) : (
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            roleColors[member.role] || roleColors.MEMBER
                          }`}
                        >
                          <Shield size={12} className="mr-1 inline" />
                          {formatRole(member.role)}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Team