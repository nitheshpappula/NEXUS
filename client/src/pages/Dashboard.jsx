import { FolderKanban, CheckCircle, Clock, Users } from 'lucide-react'

function Dashboard() {
  const stats = [
    {
      title: 'Total Projects',
      value: '12',
      icon: FolderKanban,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Completed Tasks',
      value: '28',
      icon: CheckCircle,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Pending Tasks',
      value: '15',
      icon: Clock,
      color: 'bg-orange-100 text-orange-600',
    },
    {
      title: 'Team Members',
      value: '8',
      icon: Users,
      color: 'bg-purple-100 text-purple-600',
    },
  ]

  const projects = [
    {
      name: 'Website Redesign',
      status: 'In Progress',
      progress: 75,
    },
    {
      name: 'Mobile Application',
      status: 'In Progress',
      progress: 45,
    },
    {
      name: 'Marketing Dashboard',
      status: 'Completed',
      progress: 100,
    },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Dashboard
        </h1>
        <p className="text-gray-500 mt-2">
          Welcome back! Here's an overview of your workspace.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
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

        <div className="space-y-6">
          {projects.map((project) => (
            <div key={project.name}>
              <div className="flex justify-between items-center mb-2 gap-3">
                <h3 className="font-semibold text-gray-700">
                  {project.name}
                </h3>

                <span className={`text-sm ${
                  project.status === 'Completed'
                    ? 'text-green-600'
                    : 'text-blue-600'
                }`}>
                  {project.status}
                </span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${project.progress}%` }}
                />
              </div>

              <p className="text-right text-sm text-gray-500 mt-1">
                {project.progress}%
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard