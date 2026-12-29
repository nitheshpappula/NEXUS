import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useContext } from 'react'
import {
  LayoutDashboard,
  FolderKanban,
  ClipboardList,
  Users,
  Bell,
  Settings,
  LogOut,
} from 'lucide-react'
import { AuthContext } from '../context/AuthContext'

function MainLayout() {
  const { user, logout } = useContext(AuthContext)
  const navigate = useNavigate()

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', path: '/projects', icon: FolderKanban },
    { name: 'Tasks', path: '/tasks', icon: ClipboardList },
    { name: 'Team', path: '/team', icon: Users },
  ]

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-gray-100">

      <aside className="w-full md:w-64 bg-slate-900 text-white md:min-h-screen md:fixed md:left-0 md:top-0 p-6">

        <h1 className="text-3xl font-bold text-blue-400 mb-8">
          NEXUS
        </h1>

        <p className="text-xs uppercase tracking-wider text-gray-400 mb-4">
          Workspace
        </p>

        <nav className="grid grid-cols-2 md:grid-cols-1 gap-2">
          {navItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 p-3 rounded-lg transition ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-slate-700 mt-6 pt-6">

          <div className="flex items-center gap-3 text-gray-400 p-3">
            <Settings size={20} />
            <span>Settings</span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 text-gray-300 hover:bg-red-600 hover:text-white p-3 mt-2 rounded-lg transition"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>

        </div>
      </aside>

      <div className="md:ml-64">

        <header className="bg-white shadow-sm px-6 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Workspace
            </h2>
            <p className="text-sm text-gray-500">
              Manage your work efficiently
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Notifications"
              className="text-gray-500 hover:text-blue-600"
            >
              <Bell size={22} />
            </button>

            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>

              <span className="hidden sm:block text-sm font-medium text-gray-700">
                {user?.name || 'User'}
              </span>
            </div>
          </div>
        </header>

        <main className="p-5 md:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default MainLayout