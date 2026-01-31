import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useWordStore } from '../stores/wordStore'
import type { Word } from '../types'

function WordList() {
  const [searchParams] = useSearchParams()
  const vocabularyId = searchParams.get('vocabulary')

  const { words, vocabularies, fetchWords, fetchVocabularies, deleteWord, updateWord, setCurrentVocabulary } = useWordStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [editingWord, setEditingWord] = useState<Word | null>(null)

  useEffect(() => {
    fetchVocabularies()
    const vocabId = vocabularyId ? parseInt(vocabularyId) : undefined
    setCurrentVocabulary(vocabId ?? null)
    fetchWords(vocabId)
  }, [vocabularyId, fetchWords, fetchVocabularies, setCurrentVocabulary])

  const filteredWords = words.filter(
    (word) =>
      word.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
      word.meaning.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = async (id: number) => {
    if (confirm('정말 삭제하시겠습니까?')) {
      await deleteWord(id)
    }
  }

  const handleUpdate = async () => {
    if (editingWord) {
      await updateWord({
        id: editingWord.id,
        word: editingWord.word,
        meaning: editingWord.meaning,
        example: editingWord.example
      })
      setEditingWord(null)
    }
  }

  const currentVocabulary = vocabularies.find(v => v.id === parseInt(vocabularyId || '0'))

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          {currentVocabulary ? currentVocabulary.name : '전체 단어'}
        </h1>
        <div className="text-slate-500">{filteredWords.length}개의 단어</div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="단어 또는 뜻으로 검색..."
          className="input max-w-md"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Filter by vocabulary */}
      <div className="mb-6 flex gap-2 flex-wrap">
        <button
          onClick={() => {
            setCurrentVocabulary(null)
            fetchWords()
          }}
          className={`px-4 py-2 rounded-full text-sm ${
            !vocabularyId ? 'bg-primary-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
          }`}
        >
          전체
        </button>
        {vocabularies.map((vocab) => (
          <button
            key={vocab.id}
            onClick={() => {
              setCurrentVocabulary(vocab.id)
              fetchWords(vocab.id)
            }}
            className={`px-4 py-2 rounded-full text-sm ${
              parseInt(vocabularyId || '0') === vocab.id
                ? 'bg-primary-600 text-white'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
          >
            {vocab.name}
          </button>
        ))}
      </div>

      {/* Word List */}
      <div className="card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left py-3 px-4 text-slate-600 font-medium">단어</th>
              <th className="text-left py-3 px-4 text-slate-600 font-medium">뜻</th>
              <th className="text-left py-3 px-4 text-slate-600 font-medium">예문</th>
              <th className="text-left py-3 px-4 text-slate-600 font-medium">단어장</th>
              <th className="text-right py-3 px-4 text-slate-600 font-medium">작업</th>
            </tr>
          </thead>
          <tbody>
            {filteredWords.map((word) => (
              <tr key={word.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="py-3 px-4 font-medium text-slate-800">{word.word}</td>
                <td className="py-3 px-4 text-slate-600">{word.meaning}</td>
                <td className="py-3 px-4 text-slate-500 text-sm">{word.example || '-'}</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">
                    {word.vocabulary_name}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => setEditingWord(word)}
                    className="text-primary-600 hover:text-primary-700 mr-3"
                  >
                    수정
                  </button>
                  <button
                    onClick={() => handleDelete(word.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    삭제
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredWords.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            단어가 없습니다.
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingWord && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-slate-800 mb-4">단어 수정</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">단어</label>
                <input
                  type="text"
                  className="input"
                  value={editingWord.word}
                  onChange={(e) => setEditingWord({ ...editingWord, word: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">뜻</label>
                <input
                  type="text"
                  className="input"
                  value={editingWord.meaning}
                  onChange={(e) => setEditingWord({ ...editingWord, meaning: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">예문</label>
                <input
                  type="text"
                  className="input"
                  value={editingWord.example || ''}
                  onChange={(e) => setEditingWord({ ...editingWord, example: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setEditingWord(null)} className="btn btn-secondary flex-1">
                취소
              </button>
              <button onClick={handleUpdate} className="btn btn-primary flex-1">
                저장
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default WordList
