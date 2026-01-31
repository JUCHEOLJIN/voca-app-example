import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useWordStore } from '../../stores/wordStore'
import type { Word } from '../../types'

function FlashCard() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const vocabularyId = searchParams.get('vocabulary')

  const { words, fetchWords, saveStudyRecord } = useWordStore()

  const [studyWords, setStudyWords] = useState<Word[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [knownCount, setKnownCount] = useState(0)
  const [unknownCount, setUnknownCount] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    const vocabId = vocabularyId ? parseInt(vocabularyId) : undefined
    fetchWords(vocabId)
  }, [vocabularyId, fetchWords])

  useEffect(() => {
    if (words.length > 0) {
      // Shuffle words
      const shuffled = [...words].sort(() => Math.random() - 0.5)
      setStudyWords(shuffled)
    }
  }, [words])

  const currentWord = studyWords[currentIndex]

  const handleFlip = () => {
    setIsFlipped(!isFlipped)
  }

  const handleNext = useCallback(async (known: boolean) => {
    if (currentWord) {
      await saveStudyRecord(currentWord.id, 'flashcard', known)
    }

    if (known) {
      setKnownCount(prev => prev + 1)
    } else {
      setUnknownCount(prev => prev + 1)
    }

    if (currentIndex < studyWords.length - 1) {
      setCurrentIndex(prev => prev + 1)
      setIsFlipped(false)
    } else {
      setIsComplete(true)
    }
  }, [currentWord, currentIndex, studyWords.length, saveStudyRecord])

  const handleRestart = () => {
    const shuffled = [...words].sort(() => Math.random() - 0.5)
    setStudyWords(shuffled)
    setCurrentIndex(0)
    setIsFlipped(false)
    setKnownCount(0)
    setUnknownCount(0)
    setIsComplete(false)
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isComplete) return

      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        handleFlip()
      } else if (e.key === 'ArrowLeft' && isFlipped) {
        handleNext(false)
      } else if (e.key === 'ArrowRight' && isFlipped) {
        handleNext(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isFlipped, isComplete, handleNext])

  if (studyWords.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500">로딩 중...</div>
      </div>
    )
  }

  if (isComplete) {
    const accuracy = Math.round((knownCount / (knownCount + unknownCount)) * 100)
    return (
      <div className="max-w-lg mx-auto text-center animate-fade-in">
        <div className="card py-12">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-6">학습 완료!</h2>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div>
              <div className="text-3xl font-bold text-green-600">{knownCount}</div>
              <div className="text-slate-500 text-sm">알고 있음</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-600">{unknownCount}</div>
              <div className="text-slate-500 text-sm">모름</div>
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
        <h1 className="text-2xl font-bold text-slate-800">플래시 카드</h1>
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

      {/* Flash Card */}
      <div className="flashcard mx-auto mb-8" onClick={handleFlip}>
        <div className={`flashcard-inner ${isFlipped ? 'flipped' : ''}`}>
          <div className="flashcard-face flashcard-front">
            <div>
              <div className="text-4xl font-bold mb-4">{currentWord?.word}</div>
              <div className="text-white/70 text-sm">클릭하여 뒤집기</div>
            </div>
          </div>
          <div className="flashcard-face flashcard-back">
            <div>
              <div className="text-2xl font-bold text-slate-800 mb-4">{currentWord?.meaning}</div>
              {currentWord?.example && (
                <div className="text-slate-600 italic text-sm">{currentWord.example}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Buttons */}
      {isFlipped && (
        <div className="flex gap-4 animate-fade-in">
          <button
            onClick={() => handleNext(false)}
            className="flex-1 py-4 bg-red-100 text-red-700 rounded-xl font-medium hover:bg-red-200 transition-colors"
          >
            ❌ 모름
          </button>
          <button
            onClick={() => handleNext(true)}
            className="flex-1 py-4 bg-green-100 text-green-700 rounded-xl font-medium hover:bg-green-200 transition-colors"
          >
            ✅ 알고 있음
          </button>
        </div>
      )}

      {/* Keyboard shortcuts hint */}
      <div className="text-center text-slate-400 text-sm mt-6">
        스페이스: 뒤집기 | ← 모름 | → 알고 있음
      </div>
    </div>
  )
}

export default FlashCard
