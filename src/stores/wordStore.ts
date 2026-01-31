import { create } from 'zustand'
import type { Word, Vocabulary, StudyStats, StudyType } from '../types'

interface WordStore {
  vocabularies: Vocabulary[]
  words: Word[]
  currentVocabularyId: number | null
  stats: StudyStats | null
  isLoading: boolean

  // Actions
  fetchVocabularies: () => Promise<void>
  fetchWords: (vocabularyId?: number) => Promise<void>
  fetchStats: () => Promise<void>
  createVocabulary: (name: string) => Promise<void>
  deleteVocabulary: (id: number) => Promise<void>
  createWord: (word: { vocabulary_id: number; word: string; meaning: string; example?: string }) => Promise<void>
  updateWord: (word: { id: number; word: string; meaning: string; example?: string }) => Promise<void>
  deleteWord: (id: number) => Promise<void>
  saveStudyRecord: (wordId: number, studyType: StudyType, isCorrect: boolean) => Promise<void>
  setCurrentVocabulary: (id: number | null) => void
}

export const useWordStore = create<WordStore>((set, get) => ({
  vocabularies: [],
  words: [],
  currentVocabularyId: null,
  stats: null,
  isLoading: false,

  fetchVocabularies: async () => {
    set({ isLoading: true })
    try {
      const vocabularies = await window.electronAPI.vocabulary.getVocabularies()
      set({ vocabularies })
    } finally {
      set({ isLoading: false })
    }
  },

  fetchWords: async (vocabularyId?: number) => {
    set({ isLoading: true })
    try {
      const words = await window.electronAPI.word.getWords(vocabularyId)
      set({ words })
    } finally {
      set({ isLoading: false })
    }
  },

  fetchStats: async () => {
    try {
      const stats = await window.electronAPI.study.getStudyStats()
      set({ stats })
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  },

  createVocabulary: async (name: string) => {
    await window.electronAPI.vocabulary.createVocabulary(name)
    await get().fetchVocabularies()
  },

  deleteVocabulary: async (id: number) => {
    await window.electronAPI.vocabulary.deleteVocabulary(id)
    await get().fetchVocabularies()
    if (get().currentVocabularyId === id) {
      set({ currentVocabularyId: null })
    }
  },

  createWord: async (word) => {
    await window.electronAPI.word.createWord(word)
    await get().fetchWords(get().currentVocabularyId || undefined)
    await get().fetchStats()
  },

  updateWord: async (word) => {
    await window.electronAPI.word.updateWord(word)
    await get().fetchWords(get().currentVocabularyId || undefined)
  },

  deleteWord: async (id: number) => {
    await window.electronAPI.word.deleteWord(id)
    await get().fetchWords(get().currentVocabularyId || undefined)
    await get().fetchStats()
  },

  saveStudyRecord: async (wordId: number, studyType: StudyType, isCorrect: boolean) => {
    await window.electronAPI.study.saveStudyRecord({
      word_id: wordId,
      study_type: studyType,
      is_correct: isCorrect
    })
    await get().fetchStats()
  },

  setCurrentVocabulary: (id: number | null) => {
    set({ currentVocabularyId: id })
  }
}))
