import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useWordStore } from '../../stores/wordStore'
import type { Word } from '../../types'

function FillBlank() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const vocabularyId = searchParams.get('vocabulary')

  const { words, fetchWords, saveStudyRecord } = useWordStore()

  const [studyWords, setStudyWords] = useState<Word[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [userInput, setUserInput] = useState('')
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [isComplete, setIsComplete] = useState(false)
  const [showFeedback, setShowFeedback] = useState<'correct' | 'wrong' | null>(null)

  useEffect(() => {
    const vocabId = vocabularyId ? parseInt(vocabularyId) : undefined
    fetchWords(vocabId)
  }, [vocabularyId, fetchWords])

  useEffect(() => {
    if (words.length > 0) {
      // Filter words with examples and shuffle
      const wordsWithExamples = words.filter(w => w.example)
      const shuffled = wordsWithExamples.length > 0
        ? [...wordsWithExamples].sort(() => Math.random() - 0.5)
        : [...words].sort(() => Math.random() - 0.5)
      setStudyWords(shuffled)
    }
  }, [words])

  const currentWord = studyWords[currentIndex]

  const createBlankSentence = (example: string | undefined, word: string) => {
    if (!example) {
      return `The word is _____.`
    }
    const regex = new RegExp(`\\b${word}\\b`, 'gi')
    return example.replace(regex, '_____')
  }

  const handleSubmit = useCallback(async () => {
    if (!currentWord || showFeedback) return

    const isCorrect = userInput.trim().toLowerCase() === currentWord.word.toLowerCase()
    setShowFeedback(isCorrect ? 'correct' : 'wrong')

    await saveStudyRecord(currentWord.id, 'fill-blank', isCorrect)

    if (isCorrect) {
      setCorrectCount(prev => prev + 1)
    } else {
      setWrongCount(prev => prev + 1)
    }

    setTimeout(() => {
      if (currentIndex < studyWords.length - 1) {
        setCurrentIndex(prev => prev + 1)
        setUserInput('')
        setShowFeedback(null)
      } else {
        setIsComplete(true)
      }
    }, 1500)
  }, [currentWord, currentIndex, studyWords.length, userInput, saveStudyRecord, showFeedback])

  const handleSkip = async () => {
    if (!currentWord || showFeedback) return

    await saveStudyRecord(currentWord.id, 'fill-blank', false)
    setWrongCount(prev => prev + 1)

    if (currentIndex < studyWords.length - 1) {
      setCurrentIndex(prev => prev + 1)
      setUserInput('')
    } else {
      setIsComplete(true)
    }
  }

  const handleRestart = () => {
    const wordsWithExamples = words.filter(w => w.example)
    const shuffled = wordsWithExamples.length > 0
      ? [...wordsWithExamples].sort(() => Math.random() - 0.5)
      : [...words].sort(() => Math.random() - 0.5)
    setStudyWords(shuffled)
    setCurrentIndex(0)
    setUserInput('')
    setCorrectCount(0)
    setWrongCount(0)
    setIsComplete(false)
    setShowFeedback(null)
  }

  if (studyWords.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500">로딩 중...</div>
      </div>
    )
  }

  if (isComplete) {
    const accuracy = Math.round((correctCount / (correctCount + wrongCount)) * 100)
    return (
      <div className="max-w-lg mx-auto text-center animate-fade-in">
        <div className="card py-12">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-6">학습 완료!</h2>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div>
              <div className="text-3xl font-bold text-green-600">{correctCount}</div>
              <div className="text-slate-500 text-sm">정답</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-600">{wrongCount}</div>
              <div className="text-slate-500 text-sm">오답</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-600">{accuracy}%</div>
              <div className="text-slate-500 text-sm">정답률</div>
            </div>
          </div>
          <div className="flex gap-4">
            <button onClick={handleRestart} className="btn btn-primary flex-1">
              다시 학습
            </button>
            <button onClick={() => navigate('/study')} className="btn btn-secondary flex-1">
              돌아가기
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">빈칸 채우기</h1>
        <div className="text-slate-500">
          {currentIndex + 1} / {studyWords.length}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 bg-slate-200 rounded-full mb-8">
        <div
          className="h-full bg-primary-600 rounded-full transition-all"
          style={{ width: `${((currentIndex) / studyWords.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className={`card text-center py-10 mb-6 ${showFeedback === 'correct' ? 'animate-bounce-once' : ''} ${showFeedback === 'wrong' ? 'animate-shake' : ''}`}>
        <div className="text-slate-500 mb-4">뜻: {currentWord?.meaning}</div>
        <div className="text-2xl text-slate-800 mb-6 font-medium">
          {createBlankSentence(currentWord?.example, currentWord?.word)}
        </div>

        <input
          type="text"
          className="input max-w-xs mx-auto text-center text-xl"
          placeholder="단어를 입력하세요"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          disabled={showFeedback !== null}
          autoFocus
        />

        {showFeedback && (
          <div className={`mt-6 text-lg font-medium ${showFeedback === 'correct' ? 'text-green-600' : 'text-red-600'}`}>
            {showFeedback === 'correct' ? '정답입니다! 🎉' : `오답! 정답: ${currentWord?.word}`}
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="flex gap-4">
        <button
          onClick={handleSkip}
          disabled={showFeedback !== null}
          className="btn btn-secondary flex-1"
        >
          건너뛰기
        </button>
        <button
          onClick={handleSubmit}
          disabled={showFeedback !== null || !userInput.trim()}
          className="btn btn-primary flex-1"
        >
          확인
        </button>
      </div>

      {/* Keyboard shortcuts hint */}
      <div className="text-center text-slate-400 text-sm mt-6">
        Enter: 확인
      </div>
    </div>
  )
}

export default FillBlank
