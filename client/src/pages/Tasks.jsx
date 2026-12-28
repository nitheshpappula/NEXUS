import { useState, useEffect, useContext } from 'react'
import {
ClipboardList,
CalendarDays,
Plus,
X,
User,
} from 'lucide-react'
import API from '../services/api'
import { AuthContext } from '../context/AuthContext'

const columns = [
{
title: 'To Do',
status: 'TODO',
color: 'border-gray-400',
},
{
title: 'In Progress',
status: 'IN_PROGRESS',
color: 'border-blue-500',
},
{
title: 'Completed',
status: 'COMPLETED',
color: 'border-green-500',
},
]

function Tasks() {
const { user } = useContext(AuthContext)

const [workspaces, setWorkspaces] = useState([])
const [selectedWorkspace, setSelectedWorkspace] = useState('')
const [projects, setProjects] = useState([])
const [members, setMembers] = useState([])
const [tasks, setTasks] = useState([])

const [loading, setLoading] = useState(true)
const [creating, setCreating] = useState(false)
const [showForm, setShowForm] = useState(false)

const [error, setError] = useState('')
const [success, setSuccess] = useState('')

const [title, setTitle] = useState('')
const [description, setDescription] = useState('')
const [projectId, setProjectId] = useState('')
const [assignedToId, setAssignedToId] = useState('')
const [dueDate, setDueDate] = useState('')

useEffect(() => {
fetchWorkspaces()
}, [])

useEffect(() => {
if (selectedWorkspace) {
fetchWorkspaceData(selectedWorkspace)
}
}, [selectedWorkspace, workspaces])

const fetchWorkspaces = async () => {
try {
setError('')

  const response = await API.get('/workspaces')
  const data = response.data.workspaces || []

  setWorkspaces(data)

  if (data.length > 0) {
    setSelectedWorkspace(data[0].id)
  } else {
    setLoading(false)
  }
} catch (err) {
  setError(
    err.response?.data?.message || 'Unable to load workspaces.'
  )
  setLoading(false)
}

}

const fetchWorkspaceData = async (workspaceId) => {
try {
setLoading(true)
setError('')

  const workspace = workspaces.find(
    (item) => item.id === workspaceId
  )

  setMembers(workspace?.members || [])

  const projectResponse = await API.get(
    `/projects/${workspaceId}`
  )

  const projectData = projectResponse.data.projects || []

  setProjects(projectData)

  const taskResponses = await Promise.all(
    projectData.map((project) =>
      API.get(`/tasks/project/${project.id}`)
    )
  )

  const allTasks = taskResponses.flatMap(
    (response) => response.data.tasks || []
  )

  setTasks(allTasks)
} catch (err) {
  setError(
    err.response?.data?.message || 'Unable to load tasks.'
  )
  setTasks([])
} finally {
  setLoading(false)
}

}

const handleCreateTask = async (e) => {
e.preventDefault()

if (!title.trim() || !projectId) {
  setError('Please enter a task title and select a project.')
  return
}

try {
  setCreating(true)
  setError('')
  setSuccess('')

  await API.post('/tasks', {
    title: title.trim(),
    description: description.trim(),
    projectId,
    assignedToId: assignedToId || null,
    dueDate: dueDate || null,
  })

  setTitle('')
  setDescription('')
  setProjectId('')
  setAssignedToId('')
  setDueDate('')
  setShowForm(false)

  setSuccess('Task created successfully.')

  await fetchWorkspaceData(selectedWorkspace)
} catch (err) {
  setError(
    err.response?.data?.message || 'Unable to create task.'
  )
} finally {
  setCreating(false)
}

}

const handleStatusChange = async (taskId, status) => {
try {
setError('')
setSuccess('')

  await API.patch(`/tasks/${taskId}/status`, {
    status,
  })

  setSuccess('Task status updated successfully.')

  await fetchWorkspaceData(selectedWorkspace)
} catch (err) {
  setError(
    err.response?.data?.message || 'Unable to update task status.'
  )
}

}

const formatDate = (date) => {
if (!date) return 'No due date'

return new Date(date).toLocaleDateString('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

}

const getAssigneeName = (task) => {
if (!task.assignedTo) return 'Unassigned'

return task.assignedTo.name

}

const activeWorkspace = workspaces.find(
(workspace) => workspace.id === selectedWorkspace
)

const currentMembership = activeWorkspace?.members?.find(
(member) => member.userId === user?.id
)

const currentRole = currentMembership?.role

const canCreateTask = ['ADMIN', 'PROJECT_MANAGER'].includes(
currentRole
)

const canUpdateTask = (task) => {
if (['ADMIN', 'PROJECT_MANAGER'].includes(currentRole)) {
return true
}

return (
  currentRole === 'MEMBER' &&
  task.assignedToId === user?.id
)

}

if (loading && workspaces.length === 0) {
return <div className="p-6 text-gray-500">Loading tasks...</div>
}

return (
<div>
<div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
<div>
<h1 className="text-3xl font-bold text-gray-800">
Tasks
</h1>

      <p className="mt-2 text-gray-500">
        Organize and track your team's tasks.
      </p>
    </div>

    {canCreateTask && (
      <button
        type="button"
        onClick={() => setShowForm(true)}
        className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
      >
        <Plus size={20} />
        New Task
      </button>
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
        className="w-full rounded-lg border border-gray-300 bg-white p-3 sm:max-w-sm"
      >
        {workspaces.map((workspace) => (
          <option key={workspace.id} value={workspace.id}>
            {workspace.name}
          </option>
        ))}
      </select>
    </div>
  )}

  {showForm && canCreateTask && (
    <div className="mb-8 rounded-xl border border-gray-200 bg-white p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">
          Create New Task
        </h2>

        <button
          type="button"
          onClick={() => setShowForm(false)}
          className="text-gray-500 hover:text-gray-800"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleCreateTask} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Task Title
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            required
            className="w-full rounded-lg border border-gray-300 p-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Description
          </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the task"
            rows="3"
            className="w-full rounded-lg border border-gray-300 p-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Project
          </label>

          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 p-3"
          >
            <option value="">Select Project</option>

            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Assign To
          </label>

          <select
            value={assignedToId}
            onChange={(e) => setAssignedToId(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3"
          >
            <option value="">Unassigned</option>

            {members.map((member) => (
              <option key={member.userId} value={member.userId}>
                {member.user.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Due Date
          </label>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={creating || projects.length === 0}
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {creating ? 'Creating...' : 'Create Task'}
          </button>

          <button
            type="button"
            onClick={() => setShowForm(false)}
            className="rounded-lg border border-gray-300 px-5 py-3 text-gray-700"
          >
            Cancel
          </button>
        </div>

        {projects.length === 0 && (
          <p className="text-sm text-orange-600">
            Create a project before adding tasks.
          </p>
        )}
      </form>
    </div>
  )}

  {workspaces.length === 0 ? (
    <div className="rounded-xl bg-white p-8 text-center text-gray-500">
      No workspaces found.
    </div>
  ) : loading ? (
    <p className="py-8 text-center text-gray-500">
      Loading tasks...
    </p>
  ) : (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {columns.map((column) => {
        const columnTasks = tasks.filter(
          (task) => task.status === column.status
        )

        return (
          <div
            key={column.status}
            className={`rounded-xl border-t-4 bg-gray-50 p-4 ${column.color}`}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">
                {column.title}
              </h2>

              <span className="rounded-full bg-gray-200 px-3 py-1 text-sm text-gray-700">
                {columnTasks.length}
              </span>
            </div>

            <div className="space-y-4">
              {columnTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm"
                >
                  <div className="mb-3 flex items-start gap-2">
                    <ClipboardList
                      size={19}
                      className="mt-1 text-blue-600"
                    />

                    <h3 className="font-semibold text-gray-800">
                      {task.title}
                    </h3>
                  </div>

                  <p className="mb-4 text-sm text-gray-500">
                    {task.project?.name || 'Project'}
                  </p>

                  {task.description && (
                    <p className="mb-4 text-sm text-gray-600">
                      {task.description}
                    </p>
                  )}

                  <div className="mb-4 space-y-2 text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      <User size={14} />
                      {getAssigneeName(task)}
                    </div>

                    <div className="flex items-center gap-2">
                      <CalendarDays size={14} />
                      {formatDate(task.dueDate)}
                    </div>
                  </div>

                  {canUpdateTask(task) && (
                    <>
                      <label className="mb-2 block text-xs font-medium text-gray-600">
                        Update Status
                      </label>

                      <select
                        value={task.status}
                        onChange={(e) =>
                          handleStatusChange(task.id, e.target.value)
                        }
                        className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                      >
                        <option value="TODO">To Do</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                      </select>
                    </>
                  )}
                </div>
              ))}

              {columnTasks.length === 0 && (
                <p className="py-6 text-center text-sm text-gray-400">
                  No tasks in this column.
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )}
</div>

)
}

export default Tasks