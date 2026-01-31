import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useWordStore } from '../stores/wordStore'

function Dashboard() {
  const { stats, fetchStats, fetchVocabularies, vocabularies } = useWordStore()

  useEffect(() => {
    fetchStats()
    fetchVocabularies()
  }, [fetchStats, fetchVocabularies])

  const studyModes = [
    { path: '/study/flashcard', label: '플래시 카드', icon: '🎴', color: 'from-blue-500 to-blue-600' },
    { path: '/study/ox-quiz', label: 'OX 퀴즈', icon: '⭕', color: 'from-green-500 to-green-600' },
    { path: '/study/fill-blank', label: '빈칸 채우기', icon: '📝', color: 'from-purple-500 to-purple-600' },
    { path: '/study/write-meaning', label: '뜻 쓰기', icon: '✍️', color: 'from-orange-500 to-orange-600' },
    { path: '/study/write-word', label: '단어 쓰기', icon: '🔤', color: 'from-pink-500 to-pink-600' },
  ]

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">대시보드</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="card">
          <div className="text-slate-500 text-sm mb-1">총 단어 수</div>
          <div className="text-3xl font-bold text-slate-800">{stats?.wordCount ?? 0}</div>
        </div>
        <div className="card">
          <div className="text-slate-500 text-sm mb-1">오늘 학습</div>
          <div className="text-3xl font-bold text-primary-600">{stats?.todayStudied ?? 0}</div>
        </div>
        <div className="card">
          <div className="text-slate-500 text-sm mb-1">총 학습 횟수</div>
          <div className="text-3xl font-bold text-slate-800">{stats?.totalStudied ?? 0}</div>
        </div>
        <div className="card">
          <div className="text-slate-500 text-sm mb-1">정답률</div>
          <div className="text-3xl font-bold text-green-600">{stats?.accuracy ?? 0}%</div>
        </div>
      </div>

      {/* Study Modes */}
      <h2 className="text-xl font-semibold text-slate-800 mb-4">학습 모드 선택</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        {studyModes.map((mode) => (
          <Link
            key={mode.path}
            to={mode.path}
            className={`bg-gradient-to-r ${mode.color} text-white rounded-xl p-6 hover:shadow-lg transition-shadow`}
          >
            <div className="text-4xl mb-2">{mode.icon}</div>
            <div className="text-lg font-medium">{mode.label}</div>
          </Link>
        ))}
      </div>

      {/* Vocabularies */}
      <h2 className="text-xl font-semibold text-slate-800 mb-4">단어장</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vocabularies.map((vocab) => (
          <Link
            key={vocab.id}
            to={`/words?vocabulary=${vocab.id}`}
            className="card hover:shadow-md transition-shadow"
          >
            <div className="text-lg font-medium text-slate-800">{vocab.name}</div>
            <div className="text-sm text-slate-500 mt-1">
              {new Date(vocab.created_at).toLocaleDateString('ko-KR')}
            </div>
          </Link>
        ))}
        {vocabularies.length === 0 && (
          <div className="col-span-full text-center py-8 text-slate-500">
            단어장이 없습니다. 단어를 추가해주세요.
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
