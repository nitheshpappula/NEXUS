import { Users, Mail, ShieldCheck } from 'lucide-react'

function Team() {
  const members = [
    {
      id: 1,
      name: 'Alex Johnson',
      email: 'alex@example.com',
      role: 'Admin',
      initials: 'AJ',
      color: 'bg-blue-100 text-blue-700',
    },
    {
      id: 2,
      name: 'Sarah Williams',
      email: 'sarah@example.com',
      role: 'Project Manager',
      initials: 'SW',
      color: 'bg-purple-100 text-purple-700',
    },
    {
      id: 3,
      name: 'Michael Brown',
      email: 'michael@example.com',
      role: 'Member',
      initials: 'MB',
      color: 'bg-green-100 text-green-700',
    },
    {
      id: 4,
      name: 'Emily Davis',
      email: 'emily@example.com',
      role: 'Member',
      initials: 'ED',
      color: 'bg-orange-100 text-orange-700',
    },
  ]

  return (
    <div>
      {/* Page Heading */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Team Members
        </h1>
        <p className="text-gray-500 mt-2">
          Manage your workspace members and their roles.
        </p>
      </div>

      {/* Team Summary */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <Users size={28} />
          </div>

          <div>
            <p className="text-gray-500 text-sm">
              Total Team Members
            </p>
            <h2 className="text-3xl font-bold text-gray-800">
              {members.length}
            </h2>
          </div>
        </div>
      </div>

      {/* Members List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">
            Workspace Members
          </h2>
        </div>

        <div className="divide-y divide-gray-100">
          {members.map((member) => (
            <div
              key={member.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${member.color}`}>
                  {member.initials}
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800">
                    {member.name}
                  </h3>

                  <p className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                    <Mail size={14} />
                    {member.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <ShieldCheck size={17} className="text-blue-600" />
                {member.role}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Team