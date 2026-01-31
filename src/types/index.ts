export interface Vocabulary {
  id: number
  name: string
  created_at: string
}

export interface Word {
  id: number
  vocabulary_id: number
  vocabulary_name?: string
  word: string
  meaning: string
  example?: string
  created_at: string
}

export interface StudyRecord {
  id: number
  word_id: number
  study_type: StudyType
  is_correct: boolean
  studied_at: string
}

export type StudyType = 'flashcard' | 'ox-quiz' | 'fill-blank' | 'write-meaning' | 'write-word'

export interface StudyStats {
  totalStudied: number
  correctCount: number
  todayStudied: number
  wordCount: number
  accuracy: number
}

export interface StudySession {
  words: Word[]
  currentIndex: number
  correctCount: number
  wrongCount: number
  studyType: StudyType
}
