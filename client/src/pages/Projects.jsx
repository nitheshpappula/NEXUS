import { useState } from 'react'
import { Plus, FolderKanban, CalendarDays } from 'lucide-react'
import Button from '../components/Button'

function Projects() {
  const [projects] = useState([
    {
      id: 1,
      name: 'Website Redesign',
      description: 'Redesign the company website with a modern interface.',
      status: 'In Progress',
      progress: 75,
      deadline: '20 Dec 2026',
    },
    {
      id: 2,
      name: 'Mobile Application',
      description: 'Develop a mobile application for our customers.',
      status: 'In Progress',
      progress: 45,
      deadline: '25 Dec 2026',
    },
    {
      id: 3,
      name: 'Marketing Dashboard',
      description: 'Build a dashboard to monitor marketing performance.',
      status: 'Completed',
      progress: 100,
      deadline: '10 Dec 2026',
    },
  ])

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Projects
          </h1>
          <p className="text-gray-500 mt-2">
            Manage and track all your projects.
          </p>
        </div>

        <Button onClick={() => alert('New Project clicked!')}>
          <span className="flex items-center gap-2">
            <Plus size={20} />
            New Project
          </span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {projects.map((project) => (
          <div
            key={project.id}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                  <FolderKanban size={24} />
                </div>

                <div>
                  <h2 className="font-bold text-lg text-gray-800">
                    {project.name}
                  </h2>

                  <span
                    className={`text-sm ${
                      project.status === 'Completed'
                        ? 'text-green-600'
                        : 'text-blue-600'
                    }`}
                  >
                    {project.status}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-gray-500 text-sm mb-5">
              {project.description}
            </p>

            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Progress</span>
              <span className="font-semibold text-gray-800">
                {project.progress}%
              </span>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-2 mb-5">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${project.progress}%` }}
              />
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-500">
              <CalendarDays size={17} />
              Deadline: {project.deadline}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Projects