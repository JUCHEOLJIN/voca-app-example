import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useWordStore } from '../../stores/wordStore'

function StudySelect() {
  const { vocabularies, fetchVocabularies, words, fetchWords } = useWordStore()
  const [selectedVocabulary, setSelectedVocabulary] = useState<number | null>(null)

  useEffect(() => {
    fetchVocabularies()
    fetchWords()
  }, [fetchVocabularies, fetchWords])

  const studyModes = [
    {
      path: '/study/flashcard',
      label: '플래시 카드',
      icon: '🎴',
      description: '카드를 뒤집어 단어와 뜻을 암기하세요',
      color: 'from-blue-500 to-blue-600'
    },
    {
      path: '/study/ox-quiz',
      label: 'OX 퀴즈',
      icon: '⭕',
      description: '단어와 뜻이 맞는지 판단하세요',
      color: 'from-green-500 to-green-600'
    },
    {
      path: '/study/fill-blank',
      label: '빈칸 채우기',
      icon: '📝',
      description: '예문의 빈칸을 채워 완성하세요',
      color: 'from-purple-500 to-purple-600'
    },
    {
      path: '/study/write-meaning',
      label: '뜻 쓰기',
      icon: '✍️',
      description: '단어를 보고 뜻을 직접 입력하세요',
      color: 'from-orange-500 to-orange-600'
    },
    {
      path: '/study/write-word',
      label: '단어 쓰기',
      icon: '🔤',
      description: '뜻을 보고 단어를 직접 입력하세요',
      color: 'from-pink-500 to-pink-600'
    },
  ]

  const wordCount = selectedVocabulary
    ? words.filter(w => w.vocabulary_id === selectedVocabulary).length
    : words.length

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">학습 모드 선택</h1>

      {/* Vocabulary Selection */}
      <div className="card mb-8">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">학습할 단어장</h2>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setSelectedVocabulary(null)}
            className={`px-4 py-2 rounded-full text-sm ${
              !selectedVocabulary
                ? 'bg-primary-600 text-white'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
          >
            전체 ({words.length}개)
          </button>
          {vocabularies.map((vocab) => {
            const count = words.filter(w => w.vocabulary_id === vocab.id).length
            return (
              <button
                key={vocab.id}
                onClick={() => setSelectedVocabulary(vocab.id)}
                className={`px-4 py-2 rounded-full text-sm ${
                  selectedVocabulary === vocab.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                {vocab.name} ({count}개)
              </button>
            )
          })}
        </div>
      </div>

      {/* Study Modes */}
      {wordCount === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">📚</div>
          <div className="text-xl text-slate-600 mb-2">학습할 단어가 없습니다</div>
          <div className="text-slate-500">
            <Link to="/add-word" className="text-primary-600 hover:underline">
              단어를 추가
            </Link>
            해주세요.
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {studyModes.map((mode) => (
            <Link
              key={mode.path}
              to={`${mode.path}${selectedVocabulary ? `?vocabulary=${selectedVocabulary}` : ''}`}
              className={`bg-gradient-to-r ${mode.color} text-white rounded-xl p-6 hover:shadow-lg transition-all hover:-translate-y-1`}
            >
              <div className="text-5xl mb-3">{mode.icon}</div>
              <div className="text-xl font-semibold mb-1">{mode.label}</div>
              <div className="text-white/80 text-sm">{mode.description}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default StudySelect
