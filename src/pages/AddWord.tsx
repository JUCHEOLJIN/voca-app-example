import { useEffect, useState } from 'react'
import { useWordStore } from '../stores/wordStore'

function AddWord() {
  const { vocabularies, fetchVocabularies, createVocabulary, createWord, deleteVocabulary } = useWordStore()

  const [selectedVocabulary, setSelectedVocabulary] = useState<number | null>(null)
  const [newVocabularyName, setNewVocabularyName] = useState('')
  const [showNewVocabulary, setShowNewVocabulary] = useState(false)

  const [word, setWord] = useState('')
  const [meaning, setMeaning] = useState('')
  const [example, setExample] = useState('')

  const [bulkInput, setBulkInput] = useState('')
  const [isBulkMode, setIsBulkMode] = useState(false)

  useEffect(() => {
    fetchVocabularies()
  }, [fetchVocabularies])

  useEffect(() => {
    if (vocabularies.length > 0 && !selectedVocabulary) {
      setSelectedVocabulary(vocabularies[0].id)
    }
  }, [vocabularies, selectedVocabulary])

  const handleCreateVocabulary = async () => {
    if (newVocabularyName.trim()) {
      await createVocabulary(newVocabularyName.trim())
      setNewVocabularyName('')
      setShowNewVocabulary(false)
    }
  }

  const handleDeleteVocabulary = async (id: number) => {
    if (confirm('이 단어장과 포함된 모든 단어가 삭제됩니다. 계속하시겠습니까?')) {
      await deleteVocabulary(id)
      if (selectedVocabulary === id) {
        setSelectedVocabulary(vocabularies.length > 1 ? vocabularies.find(v => v.id !== id)?.id || null : null)
      }
    }
  }

  const handleAddWord = async () => {
    if (!selectedVocabulary || !word.trim() || !meaning.trim()) {
      alert('단어장, 단어, 뜻을 모두 입력해주세요.')
      return
    }

    await createWord({
      vocabulary_id: selectedVocabulary,
      word: word.trim(),
      meaning: meaning.trim(),
      example: example.trim() || undefined
    })

    setWord('')
    setMeaning('')
    setExample('')
  }

  const handleBulkAdd = async () => {
    if (!selectedVocabulary || !bulkInput.trim()) {
      alert('단어장과 단어 목록을 입력해주세요.')
      return
    }

    const lines = bulkInput.trim().split('\n')
    const wordsToAdd: Array<{ word: string; meaning: string; example?: string }> = []

    for (const line of lines) {
      const parts = line.split(/[,\t]/).map(p => p.trim())
      if (parts.length >= 2) {
        wordsToAdd.push({
          word: parts[0],
          meaning: parts[1],
          example: parts[2] || undefined
        })
      }
    }

    if (wordsToAdd.length > 0) {
      await window.electronAPI.word.importWords({
        vocabulary_id: selectedVocabulary,
        words: wordsToAdd
      })
      setBulkInput('')
      alert(`${wordsToAdd.length}개의 단어가 추가되었습니다.`)
    }
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">단어 추가</h1>

      {/* Vocabulary Selection */}
      <div className="card mb-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">단어장 선택</h2>

        <div className="flex gap-2 flex-wrap mb-4">
          {vocabularies.map((vocab) => (
            <div key={vocab.id} className="flex items-center gap-1">
              <button
                onClick={() => setSelectedVocabulary(vocab.id)}
                className={`px-4 py-2 rounded-l-full text-sm ${
                  selectedVocabulary === vocab.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                {vocab.name}
              </button>
              <button
                onClick={() => handleDeleteVocabulary(vocab.id)}
                className={`px-2 py-2 rounded-r-full text-sm ${
                  selectedVocabulary === vocab.id
                    ? 'bg-primary-700 text-white hover:bg-primary-800'
                    : 'bg-slate-300 text-slate-600 hover:bg-slate-400'
                }`}
              >
                ×
              </button>
            </div>
          ))}
          <button
            onClick={() => setShowNewVocabulary(true)}
            className="px-4 py-2 rounded-full text-sm border-2 border-dashed border-slate-300 text-slate-500 hover:border-primary-400 hover:text-primary-600"
          >
            + 새 단어장
          </button>
        </div>

        {showNewVocabulary && (
          <div className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="새 단어장 이름"
              className="input flex-1"
              value={newVocabularyName}
              onChange={(e) => setNewVocabularyName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateVocabulary()}
            />
            <button onClick={handleCreateVocabulary} className="btn btn-primary">
              추가
            </button>
            <button onClick={() => setShowNewVocabulary(false)} className="btn btn-secondary">
              취소
            </button>
          </div>
        )}
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setIsBulkMode(false)}
          className={`btn ${!isBulkMode ? 'btn-primary' : 'btn-secondary'}`}
        >
          개별 추가
        </button>
        <button
          onClick={() => setIsBulkMode(true)}
          className={`btn ${isBulkMode ? 'btn-primary' : 'btn-secondary'}`}
        >
          일괄 추가
        </button>
      </div>

      {/* Single Word Add */}
      {!isBulkMode && (
        <div className="card">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">새 단어</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">단어 *</label>
              <input
                type="text"
                className="input"
                placeholder="영어 단어를 입력하세요"
                value={word}
                onChange={(e) => setWord(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">뜻 *</label>
              <input
                type="text"
                className="input"
                placeholder="단어의 뜻을 입력하세요"
                value={meaning}
                onChange={(e) => setMeaning(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">예문</label>
              <input
                type="text"
                className="input"
                placeholder="예문을 입력하세요 (선택)"
                value={example}
                onChange={(e) => setExample(e.target.value)}
              />
            </div>
            <button
              onClick={handleAddWord}
              disabled={!selectedVocabulary}
              className="btn btn-primary w-full"
            >
              단어 추가
            </button>
          </div>
        </div>
      )}

      {/* Bulk Add */}
      {isBulkMode && (
        <div className="card">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">일괄 추가</h2>
          <p className="text-sm text-slate-500 mb-4">
            각 줄에 "단어, 뜻, 예문(선택)" 형식으로 입력하세요. 탭이나 쉼표로 구분됩니다.
          </p>
          <textarea
            className="input min-h-[200px] font-mono text-sm"
            placeholder={`accomplish, 성취하다, We accomplished our goal.
acknowledge, 인정하다, He acknowledged his mistake.
acquire, 획득하다`}
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
          />
          <button
            onClick={handleBulkAdd}
            disabled={!selectedVocabulary}
            className="btn btn-primary w-full mt-4"
          >
            일괄 추가
          </button>
        </div>
      )}
    </div>
  )
}

export default AddWord
