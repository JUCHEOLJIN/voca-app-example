import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useWordStore } from '../../stores/wordStore'
import type { Word } from '../../types'

interface QuizQuestion {
  word: Word
  displayedMeaning: string
  isCorrectPair: boolean
}

function OXQuiz() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const vocabularyId = searchParams.get('vocabulary')

  const { words, fetchWords, saveStudyRecord } = useWordStore()

  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [isComplete, setIsComplete] = useState(false)
  const [showFeedback, setShowFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null)

  useEffect(() => {
    const vocabId = vocabularyId ? parseInt(vocabularyId) : undefined
    fetchWords(vocabId)
  }, [vocabularyId, fetchWords])

  useEffect(() => {
    if (words.length >= 2) {
      generateQuestions()
    }
  }, [words])

  const generateQuestions = () => {
    const shuffledWords = [...words].sort(() => Math.random() - 0.5)
    const generatedQuestions: QuizQuestion[] = shuffledWords.map(word => {
      const isCorrectPair = Math.random() > 0.5
      let displayedMeaning: string

      if (isCorrectPair) {
        displayedMeaning = word.meaning
      } else {
        // Pick a random wrong meaning from other words
        const otherWords = words.filter(w => w.id !== word.id)
        const randomWord = otherWords[Math.floor(Math.random() * otherWords.length)]
        displayedMeaning = randomWord?.meaning || word.meaning
      }

      return {
        word,
        displayedMeaning,
        isCorrectPair
      }
    })

    setQuestions(generatedQuestions)
  }

  const currentQuestion = questions[currentIndex]

  const handleAnswer = useCallback(async (userAnswer: boolean) => {
    if (showFeedback || !currentQuestion) return

    const isCorrect = userAnswer === currentQuestion.isCorrectPair
    setSelectedAnswer(userAnswer)
    setShowFeedback(isCorrect ? 'correct' : 'wrong')

    await saveStudyRecord(currentQuestion.word.id, 'ox-quiz', isCorrect)

    if (isCorrect) {
      setCorrectCount(prev => prev + 1)
    } else {
      setWrongCount(prev => prev + 1)
    }

    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1)
        setShowFeedback(null)
        setSelectedAnswer(null)
      } else {
        setIsComplete(true)
      }
    }, 1000)
  }, [currentQuestion, currentIndex, questions.length, saveStudyRecord, showFeedback])

  const handleRestart = () => {
    generateQuestions()
    setCurrentIndex(0)
    setCorrectCount(0)
    setWrongCount(0)
    setIsComplete(false)
    setShowFeedback(null)
    setSelectedAnswer(null)
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isComplete || showFeedback) return

      if (e.key === 'o' || e.key === 'O') {
        handleAnswer(true)
      } else if (e.key === 'x' || e.key === 'X') {
        handleAnswer(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isComplete, showFeedback, handleAnswer])

  if (questions.length === 0) {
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
        <h1 className="text-2xl font-bold text-slate-800">OX 퀴즈</h1>
        <div className="text-slate-500">
          {currentIndex + 1} / {questions.length}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 bg-slate-200 rounded-full mb-8">
        <div
          className="h-full bg-primary-600 rounded-full transition-all"
          style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className={`card text-center py-12 mb-8 ${showFeedback === 'correct' ? 'animate-bounce-once' : ''} ${showFeedback === 'wrong' ? 'animate-shake' : ''}`}>
        <div className="text-4xl font-bold text-slate-800 mb-6">
          {currentQuestion?.word.word}
        </div>
        <div className="text-2xl text-slate-600 mb-4">
          {currentQuestion?.displayedMeaning}
        </div>
        <div className="text-slate-400">
          이 단어와 뜻이 맞나요?
        </div>

        {showFeedback && (
          <div className={`mt-6 text-lg font-medium ${showFeedback === 'correct' ? 'text-green-600' : 'text-red-600'}`}>
            {showFeedback === 'correct' ? '정답입니다! 🎉' : `오답! 정답: ${currentQuestion?.word.meaning}`}
          </div>
        )}
      </div>

      {/* Answer Buttons */}
      <div className="flex gap-4">
        <button
          onClick={() => handleAnswer(false)}
          disabled={showFeedback !== null}
          className={`flex-1 py-6 rounded-xl font-bold text-3xl transition-all ${
            selectedAnswer === false
              ? showFeedback === 'correct'
                ? 'bg-green-500 text-white'
                : 'bg-red-500 text-white'
              : 'bg-red-100 text-red-700 hover:bg-red-200'
          } ${showFeedback ? 'cursor-not-allowed' : ''}`}
        >
          ❌
        </button>
        <button
          onClick={() => handleAnswer(true)}
          disabled={showFeedback !== null}
          className={`flex-1 py-6 rounded-xl font-bold text-3xl transition-all ${
            selectedAnswer === true
              ? showFeedback === 'correct'
                ? 'bg-green-500 text-white'
                : 'bg-red-500 text-white'
              : 'bg-green-100 text-green-700 hover:bg-green-200'
          } ${showFeedback ? 'cursor-not-allowed' : ''}`}
        >
          ⭕
        </button>
      </div>

      {/* Keyboard shortcuts hint */}
      <div className="text-center text-slate-400 text-sm mt-6">
        X: 틀림 | O: 맞음
      </div>
    </div>
  )
}

export default OXQuiz
