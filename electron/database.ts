import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

let db: Database.Database | null = null

export function initDatabase() {
  const userDataPath = app.getPath('userData')
  const dbPath = path.join(userDataPath, 'voca.db')

  db = new Database(dbPath)

  // Enable foreign keys
  db.pragma('foreign_keys = ON')

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS vocabularies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vocabulary_id INTEGER,
      word TEXT NOT NULL,
      meaning TEXT NOT NULL,
      example TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (vocabulary_id) REFERENCES vocabularies(id)
    );

    CREATE TABLE IF NOT EXISTS study_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word_id INTEGER,
      study_type TEXT NOT NULL,
      is_correct INTEGER NOT NULL DEFAULT 0,
      studied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (word_id) REFERENCES words(id)
    );
  `)

  // Insert sample data if empty
  const count = db.prepare('SELECT COUNT(*) as count FROM vocabularies').get() as { count: number }
  if (count.count === 0) {
    insertSampleData(db)
  }

  return db
}

function insertSampleData(db: Database.Database) {
  // Create sample vocabulary
  const vocab1 = db.prepare('INSERT INTO vocabularies (name) VALUES (?)').run('TOEIC 필수 단어')
  const vocab2 = db.prepare('INSERT INTO vocabularies (name) VALUES (?)').run('일상 영어')

  // Sample words for TOEIC
  const toeicWords = [
    { word: 'accomplish', meaning: '성취하다, 달성하다', example: 'We accomplished our goal.' },
    { word: 'acknowledge', meaning: '인정하다, 감사하다', example: 'He acknowledged his mistake.' },
    { word: 'acquire', meaning: '획득하다, 습득하다', example: 'She acquired new skills.' },
    { word: 'adequate', meaning: '적절한, 충분한', example: 'The salary is adequate.' },
    { word: 'adjacent', meaning: '인접한, 가까운', example: 'The adjacent room is empty.' },
    { word: 'adjust', meaning: '조정하다, 적응하다', example: 'Please adjust the settings.' },
    { word: 'administration', meaning: '관리, 행정', example: 'The administration approved it.' },
    { word: 'affordable', meaning: '감당할 수 있는', example: 'The price is affordable.' },
    { word: 'alternative', meaning: '대안, 대체의', example: 'We need an alternative plan.' },
    { word: 'anticipate', meaning: '예상하다, 기대하다', example: 'I anticipate good results.' },
  ]

  // Sample words for daily English
  const dailyWords = [
    { word: 'appreciate', meaning: '감사하다, 인식하다', example: 'I appreciate your help.' },
    { word: 'convenient', meaning: '편리한', example: 'This location is convenient.' },
    { word: 'eventually', meaning: '결국, 마침내', example: 'Eventually, we succeeded.' },
    { word: 'frequent', meaning: '빈번한, 자주', example: 'Frequent exercise is important.' },
    { word: 'hesitate', meaning: '주저하다, 망설이다', example: "Don't hesitate to ask." },
    { word: 'immediate', meaning: '즉각적인', example: 'We need immediate action.' },
    { word: 'obvious', meaning: '명백한, 분명한', example: 'The answer is obvious.' },
    { word: 'opportunity', meaning: '기회', example: 'This is a great opportunity.' },
    { word: 'recommend', meaning: '추천하다', example: 'I recommend this book.' },
    { word: 'struggle', meaning: '투쟁하다, 애쓰다', example: 'They struggle with the problem.' },
  ]

  const insertWord = db.prepare('INSERT INTO words (vocabulary_id, word, meaning, example) VALUES (?, ?, ?, ?)')

  for (const w of toeicWords) {
    insertWord.run(vocab1.lastInsertRowid, w.word, w.meaning, w.example)
  }

  for (const w of dailyWords) {
    insertWord.run(vocab2.lastInsertRowid, w.word, w.meaning, w.example)
  }
}

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized')
  }
  return db
}
