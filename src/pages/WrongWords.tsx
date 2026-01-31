import { useEffect, useState } from 'react'
import type { Word } from '../types'

function WrongWords() {
  const [wrongWords, setWrongWords] = useState<(Word & { wrong_count: number })[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadWrongWords()
  }, [])

  const loadWrongWords = async () => {
    setIsLoading(true)
    try {
      const words = await window.electronAPI.study.getWrongWords()
      setWrongWords(words)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500">로딩 중...</div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">오답 노트</h1>

      {wrongWords.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">🎉</div>
          <div className="text-xl text-slate-600 mb-2">틀린 단어가 없습니다!</div>
          <div className="text-slate-500">학습을 시작하면 틀린 단어가 이곳에 표시됩니다.</div>
        </div>
      ) : (
        <div className="card">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 text-slate-600 font-medium">단어</th>
                <th className="text-left py-3 px-4 text-slate-600 font-medium">뜻</th>
                <th className="text-left py-3 px-4 text-slate-600 font-medium">예문</th>
                <th className="text-left py-3 px-4 text-slate-600 font-medium">단어장</th>
                <th className="text-center py-3 px-4 text-slate-600 font-medium">오답 횟수</th>
              </tr>
            </thead>
            <tbody>
              {wrongWords.map((word) => (
                <tr key={word.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4 font-medium text-slate-800">{word.word}</td>
                  <td className="py-3 px-4 text-slate-600">{word.meaning}</td>
                  <td className="py-3 px-4 text-slate-500 text-sm">{word.example || '-'}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">
                      {word.vocabulary_name}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full font-medium">
                      {word.wrong_count}회
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default WrongWords
