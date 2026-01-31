import { NavLink } from 'react-router-dom'

const menuItems = [
  { path: '/', label: '대시보드', icon: '📊' },
  { path: '/words', label: '단어 목록', icon: '📚' },
  { path: '/add-word', label: '단어 추가', icon: '➕' },
  { path: '/study', label: '학습하기', icon: '✏️' },
  { path: '/wrong-words', label: '오답 노트', icon: '❌' },
]

function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
      <div className="p-6 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-primary-600">VocaApp</h1>
        <p className="text-sm text-slate-500 mt-1">영어 단어 학습</p>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-200">
        <p className="text-xs text-slate-400 text-center">
          v1.0.0
        </p>
      </div>
    </aside>
  )
}

export default Sidebar
