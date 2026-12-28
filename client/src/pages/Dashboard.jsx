import { useEffect, useState, useContext } from 'react'
import { FolderKanban, CheckCircle, Clock, Users } from 'lucide-react'

import API from '../services/api'
import { AuthContext } from '../context/AuthContext'

function Dashboard() {
const { user } = useContext(AuthContext)

const [loading, setLoading] = useState(true)
const [error, setError] = useState('')
const [stats, setStats] = useState({
totalProjects: 0,
completedTasks: 0,
pendingTasks: 0,
teamMembers: 0,
})
const [projects, setProjects] = useState([])

useEffect(() => {
const fetchDashboardData = async () => {
try {
setLoading(true)
setError('')

    const workspaceResponse = await API.get('/workspaces')
    const workspaces = workspaceResponse.data.workspaces || []

    const projectResponses = await Promise.all(
      workspaces.map((workspace) =>
        API.get(`/projects/${workspace.id}`)
      )
    )

    const allProjects = projectResponses.flatMap(
      (response) => response.data.projects || []
    )

    const taskResponses = await Promise.all(
      allProjects.map((project) =>
        API.get(`/tasks/project/${project.id}`)
      )
    )

    const allTasks = taskResponses.flatMap(
      (response) => response.data.tasks || []
    )

    const completedTasks = allTasks.filter(
      (task) => task.status === 'COMPLETED'
    ).length

    const pendingTasks = allTasks.filter(
      (task) => task.status !== 'COMPLETED'
    ).length

    // Count all workspace members, including the logged-in user.
    // Use a Set to avoid counting the same user more than once.
    const teamMemberIds = new Set(
      workspaces.flatMap((workspace) =>
        workspace.members.map((member) => member.userId)
      )
    )

    const recentProjects = allProjects
      .sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      )
      .slice(0, 5)
      .map((project) => {
        const projectTasks = allTasks.filter(
          (task) => task.projectId === project.id
        )

        const completed = projectTasks.filter(
          (task) => task.status === 'COMPLETED'
        ).length

        const progress = projectTasks.length
          ? Math.round(
              (completed / projectTasks.length) * 100
            )
          : 0

        return {
          id: project.id,
          name: project.name,
          progress,
          status:
            projectTasks.length > 0 &&
            completed === projectTasks.length
              ? 'Completed'
              : progress > 0
                ? 'In Progress'
                : 'To Do',
        }
      })

    setStats({
      totalProjects: allProjects.length,
      completedTasks,
      pendingTasks,
      teamMembers: teamMemberIds.size,
    })

    setProjects(recentProjects)
  } catch (error) {
    console.error('Dashboard error:', error)

    setError(
      error.response?.data?.message ||
      'Unable to load dashboard data. Please try again.'
    )
  } finally {
    setLoading(false)
  }
}

fetchDashboardData()

}, [user?.id])

const statCards = [
{
title: 'Total Projects',
value: stats.totalProjects,
icon: FolderKanban,
color: 'bg-blue-100 text-blue-600',
},
{
title: 'Completed Tasks',
value: stats.completedTasks,
icon: CheckCircle,
color: 'bg-green-100 text-green-600',
},
{
title: 'Pending Tasks',
value: stats.pendingTasks,
icon: Clock,
color: 'bg-orange-100 text-orange-600',
},
{
title: 'Team Members',
value: stats.teamMembers,
icon: Users,
color: 'bg-purple-100 text-purple-600',
},
]

return (
<div>
<div className="mb-8">
<h1 className="text-3xl font-bold text-gray-800">
Dashboard
</h1>

    <p className="text-gray-500 mt-2">
      Welcome back{user?.name ? `, ${user.name}` : ''}!
      Here's an overview of your workspace.
    </p>
  </div>

  {loading ? (
    <div className="bg-white rounded-xl p-8 text-center text-gray-500">
      Loading dashboard data...
    </div>
  ) : error ? (
    <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-600">
      {error}
    </div>
  ) : (
    <>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">
                    {stat.title}
                  </p>

                  <h2 className="text-3xl font-bold text-gray-800 mt-2">
                    {stat.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon size={25} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Projects */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">
            Recent Projects
          </h2>

          <span className="text-sm text-blue-600 font-medium">
            Overview
          </span>
        </div>

        {projects.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No projects found. Create your first project to get started.
          </p>
        ) : (
          <div className="space-y-6">
            {projects.map((project) => (
              <div key={project.id}>
                <div className="flex justify-between items-center mb-2 gap-3">
                  <h3 className="font-semibold text-gray-700">
                    {project.name}
                  </h3>

                  <span
                    className={`text-sm ${
                      project.status === 'Completed'
                        ? 'text-green-600'
                        : project.status === 'In Progress'
                          ? 'text-blue-600'
                          : 'text-orange-600'
                    }`}
                  >
                    {project.status}
                  </span>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{
                      width: `${project.progress}%`,
                    }}
                  />
                </div>

                <p className="text-right text-sm text-gray-500 mt-1">
                  {project.progress}%
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )}
</div>

)
}

export default Dashboard