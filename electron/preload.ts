import { contextBridge, ipcRenderer } from 'electron'

export interface VocabularyAPI {
  getVocabularies: () => Promise<any[]>
  createVocabulary: (name: string) => Promise<any>
  deleteVocabulary: (id: number) => Promise<boolean>
}

export interface WordAPI {
  getWords: (vocabularyId?: number) => Promise<any[]>
  createWord: (word: { vocabulary_id: number; word: string; meaning: string; example?: string }) => Promise<any>
  updateWord: (word: { id: number; word: string; meaning: string; example?: string }) => Promise<any>
  deleteWord: (id: number) => Promise<boolean>
  importWords: (data: { vocabulary_id: number; words: Array<{ word: string; meaning: string; example?: string }> }) => Promise<boolean>
}

export interface StudyAPI {
  saveStudyRecord: (record: { word_id: number; study_type: string; is_correct: boolean }) => Promise<any>
  getStudyStats: () => Promise<{
    totalStudied: number
    correctCount: number
    todayStudied: number
    wordCount: number
    accuracy: number
  }>
  getWrongWords: () => Promise<any[]>
}

const vocabularyAPI: VocabularyAPI = {
  getVocabularies: () => ipcRenderer.invoke('get-vocabularies'),
  createVocabulary: (name) => ipcRenderer.invoke('create-vocabulary', name),
  deleteVocabulary: (id) => ipcRenderer.invoke('delete-vocabulary', id),
}

const wordAPI: WordAPI = {
  getWords: (vocabularyId) => ipcRenderer.invoke('get-words', vocabularyId),
  createWord: (word) => ipcRenderer.invoke('create-word', word),
  updateWord: (word) => ipcRenderer.invoke('update-word', word),
  deleteWord: (id) => ipcRenderer.invoke('delete-word', id),
  importWords: (data) => ipcRenderer.invoke('import-words', data),
}

const studyAPI: StudyAPI = {
  saveStudyRecord: (record) => ipcRenderer.invoke('save-study-record', record),
  getStudyStats: () => ipcRenderer.invoke('get-study-stats'),
  getWrongWords: () => ipcRenderer.invoke('get-wrong-words'),
}

contextBridge.exposeInMainWorld('electronAPI', {
  vocabulary: vocabularyAPI,
  word: wordAPI,
  study: studyAPI,
})

declare global {
  interface Window {
    electronAPI: {
      vocabulary: VocabularyAPI
      word: WordAPI
      study: StudyAPI
    }
  }
}
