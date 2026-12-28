import { useState, useEffect, useContext } from 'react'
import {
  Plus,
  FolderKanban,
  CalendarDays,
  X,
} from 'lucide-react'
import Button from '../components/Button'
import API from '../services/api'
import { AuthContext } from '../context/AuthContext'

function Projects() {
  const { user } = useContext(AuthContext)

  const [workspaces, setWorkspaces] = useState([])
  const [selectedWorkspace, setSelectedWorkspace] = useState('')
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [projectName, setProjectName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    fetchWorkspaces()
  }, [])

  useEffect(() => {
    if (selectedWorkspace) {
      fetchProjects(selectedWorkspace)
    } else {
      setProjects([])
    }
  }, [selectedWorkspace])

  const fetchWorkspaces = async () => {
    try {
      setError('')

      const response = await API.get('/workspaces')
      const data = response.data.workspaces || []

      setWorkspaces(data)

      if (data.length > 0) {
        setSelectedWorkspace(data[0].id)
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load workspaces.'
      )
    } finally {
      setLoading(false)
    }
  }

  const fetchProjects = async (workspaceId) => {
    try {
      setLoading(true)
      setError('')

      const response = await API.get(`/projects/${workspaceId}`)
      const projectData = response.data.projects || []

      const projectsWithProgress = await Promise.all(
        projectData.map(async (project) => {
          try {
            const taskResponse = await API.get(
              `/tasks/project/${project.id}`
            )

            const tasks = taskResponse.data.tasks || []

            const completedTasks = tasks.filter(
              (task) => task.status === 'COMPLETED'
            ).length

            const progress = tasks.length
              ? Math.round((completedTasks / tasks.length) * 100)
              : 0

            return {
              ...project,
              taskCount: tasks.length,
              progress,
            }
          } catch {
            return {
              ...project,
              taskCount: project._count?.tasks || 0,
              progress: 0,
            }
          }
        })
      )

      setProjects(projectsWithProgress)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load projects.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleCreateProject = async (e) => {
    e.preventDefault()

    if (!projectName.trim() || !selectedWorkspace) return

    try {
      setCreating(true)
      setError('')
      setSuccess('')

      await API.post('/projects', {
        name: projectName.trim(),
        description: description.trim(),
        workspaceId: selectedWorkspace,
      })

      setProjectName('')
      setDescription('')
      setShowForm(false)
      setSuccess('Project created successfully.')

      await fetchProjects(selectedWorkspace)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to create project.'
      )
    } finally {
      setCreating(false)
    }
  }

  const activeWorkspace = workspaces.find(
    (workspace) => workspace.id === selectedWorkspace
  )

  const currentMembership = activeWorkspace?.members?.find(
    (member) => member.userId === user?.id
  )

  const currentRole = currentMembership?.role

  const canCreateProject = ['ADMIN', 'PROJECT_MANAGER'].includes(
    currentRole
  )

  if (loading && workspaces.length === 0) {
    return (
      <div className="p-6 text-gray-500">
        Loading projects...
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Projects
          </h1>

          <p className="mt-2 text-gray-500">
            Manage and track all your projects.
          </p>
        </div>

        {canCreateProject && (
          <Button onClick={() => setShowForm(true)}>
            <span className="flex items-center gap-2">
              <Plus size={20} />
              New Project
            </span>
          </Button>
        )}
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {workspaces.length > 0 && (
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Select Workspace
          </label>

          <select
            value={selectedWorkspace}
            onChange={(e) => setSelectedWorkspace(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-blue-500 sm:max-w-sm"
          >
            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {showForm && canCreateProject && (
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">
              Create New Project
            </h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-gray-500 hover:text-gray-800"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleCreateProject} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Project Name
              </label>

              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Enter project name"
                required
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Description
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your project"
                rows="3"
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={creating}>
                {creating ? 'Creating...' : 'Create Project'}
              </Button>

              <Button
                type="button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {workspaces.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">
          No workspaces found. Create a workspace in Team Management first.
        </div>
      ) : loading ? (
        <p className="py-8 text-center text-gray-500">
          Loading projects...
        </p>
      ) : projects.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
          <FolderKanban
            className="mx-auto mb-3 text-gray-400"
            size={40}
          />

          <h2 className="font-semibold text-gray-700">
            No projects found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Create your first project to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {projects.map((project) => (
            <div
              key={project.id}
              className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex items-start gap-3">
                <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                  <FolderKanban size={24} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    {project.name}
                  </h2>

                  <span
                    className={`text-sm ${
                      project.progress === 100 && project.taskCount > 0
                        ? 'text-green-600'
                        : 'text-blue-600'
                    }`}
                  >
                    {project.progress === 100 && project.taskCount > 0
                      ? 'Completed'
                      : 'In Progress'}
                  </span>
                </div>
              </div>

              <p className="mb-5 text-sm text-gray-500">
                {project.description || 'No description provided.'}
              </p>

              <div className="mb-2 flex justify-between text-sm">
                <span className="text-gray-600">
                  Task Completion
                </span>

                <span className="font-semibold text-gray-800">
                  {project.progress}%
                </span>
              </div>

              <div className="mb-5 h-2 w-full rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-blue-600"
                  style={{ width: `${project.progress}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500">
                <span className="flex items-center gap-2">
                  <CalendarDays size={17} />
                  {project.taskCount} task(s)
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Projects