import { ClipboardList, CalendarDays, Plus } from 'lucide-react'

function Tasks() {
  const columns = [
    {
      title: 'To Do',
      color: 'border-gray-400',
      tasks: [
        {
          id: 1,
          name: 'Design Login Page',
          project: 'Website Redesign',
          priority: 'High',
          deadline: '18 Dec 2026',
        },
        {
          id: 2,
          name: 'Prepare Project Documentation',
          project: 'Mobile Application',
          priority: 'Medium',
          deadline: '20 Dec 2026',
        },
      ],
    },
    {
      title: 'In Progress',
      color: 'border-blue-500',
      tasks: [
        {
          id: 3,
          name: 'Develop Dashboard',
          project: 'Website Redesign',
          priority: 'High',
          deadline: '22 Dec 2026',
        },
        {
          id: 4,
          name: 'Create API Design',
          project: 'Mobile Application',
          priority: 'Medium',
          deadline: '24 Dec 2026',
        },
      ],
    },
    {
      title: 'Completed',
      color: 'border-green-500',
      tasks: [
        {
          id: 5,
          name: 'Project Planning',
          project: 'Marketing Dashboard',
          priority: 'Low',
          deadline: '10 Dec 2026',
        },
      ],
    },
  ]

  return (
    <div>
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Tasks
          </h1>
          <p className="text-gray-500 mt-2">
            Organize and track your team's tasks.
          </p>
        </div>

        <button
          type="button"
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-medium"
        >
          <Plus size={20} />
          New Task
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {columns.map((column) => (
          <div
            key={column.title}
            className={`bg-gray-50 rounded-xl p-4 border-t-4 ${column.color}`}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-800 text-lg">
                {column.title}
              </h2>

              <span className="bg-gray-200 text-gray-700 text-sm px-3 py-1 rounded-full">
                {column.tasks.length}
              </span>
            </div>

            <div className="space-y-4">
              {column.tasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-white p-4 rounded-lg shadow-sm border border-gray-100"
                >
                  <div className="flex items-start gap-2 mb-3">
                    <ClipboardList
                      size={19}
                      className="text-blue-600 mt-1"
                    />

                    <h3 className="font-semibold text-gray-800">
                      {task.name}
                    </h3>
                  </div>

                  <p className="text-sm text-gray-500 mb-4">
                    {task.project}
                  </p>

                  <div className="flex justify-between items-center gap-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded ${
                      task.priority === 'High'
                        ? 'bg-red-100 text-red-600'
                        : task.priority === 'Medium'
                        ? 'bg-orange-100 text-orange-600'
                        : 'bg-green-100 text-green-600'
                    }`}>
                      {task.priority}
                    </span>

                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <CalendarDays size={14} />
                      {task.deadline}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Tasks