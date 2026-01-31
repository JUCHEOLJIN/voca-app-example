import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { initDatabase, getDatabase } from './database'

let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#f8fafc',
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  initDatabase()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// IPC Handlers for Database Operations

// Vocabulary handlers
ipcMain.handle('get-vocabularies', () => {
  const db = getDatabase()
  return db.prepare('SELECT * FROM vocabularies ORDER BY created_at DESC').all()
})

ipcMain.handle('create-vocabulary', (_, name: string) => {
  const db = getDatabase()
  const result = db.prepare('INSERT INTO vocabularies (name) VALUES (?)').run(name)
  return { id: result.lastInsertRowid, name, created_at: new Date().toISOString() }
})

ipcMain.handle('delete-vocabulary', (_, id: number) => {
  const db = getDatabase()
  db.prepare('DELETE FROM words WHERE vocabulary_id = ?').run(id)
  db.prepare('DELETE FROM vocabularies WHERE id = ?').run(id)
  return true
})

// Word handlers
ipcMain.handle('get-words', (_, vocabularyId?: number) => {
  const db = getDatabase()
  if (vocabularyId) {
    return db.prepare(`
      SELECT w.*, v.name as vocabulary_name
      FROM words w
      LEFT JOIN vocabularies v ON w.vocabulary_id = v.id
      WHERE w.vocabulary_id = ?
      ORDER BY w.created_at DESC
    `).all(vocabularyId)
  }
  return db.prepare(`
    SELECT w.*, v.name as vocabulary_name
    FROM words w
    LEFT JOIN vocabularies v ON w.vocabulary_id = v.id
    ORDER BY w.created_at DESC
  `).all()
})

ipcMain.handle('create-word', (_, word: { vocabulary_id: number; word: string; meaning: string; example?: string }) => {
  const db = getDatabase()
  const result = db.prepare(
    'INSERT INTO words (vocabulary_id, word, meaning, example) VALUES (?, ?, ?, ?)'
  ).run(word.vocabulary_id, word.word, word.meaning, word.example || null)
  return { id: result.lastInsertRowid, ...word, created_at: new Date().toISOString() }
})

ipcMain.handle('update-word', (_, word: { id: number; word: string; meaning: string; example?: string }) => {
  const db = getDatabase()
  db.prepare('UPDATE words SET word = ?, meaning = ?, example = ? WHERE id = ?')
    .run(word.word, word.meaning, word.example || null, word.id)
  return word
})

ipcMain.handle('delete-word', (_, id: number) => {
  const db = getDatabase()
  db.prepare('DELETE FROM study_records WHERE word_id = ?').run(id)
  db.prepare('DELETE FROM words WHERE id = ?').run(id)
  return true
})

// Study record handlers
ipcMain.handle('save-study-record', (_, record: { word_id: number; study_type: string; is_correct: boolean }) => {
  const db = getDatabase()
  const result = db.prepare(
    'INSERT INTO study_records (word_id, study_type, is_correct) VALUES (?, ?, ?)'
  ).run(record.word_id, record.study_type, record.is_correct ? 1 : 0)
  return { id: result.lastInsertRowid, ...record, studied_at: new Date().toISOString() }
})

ipcMain.handle('get-study-stats', () => {
  const db = getDatabase()
  const total = db.prepare('SELECT COUNT(*) as count FROM study_records').get() as { count: number }
  const correct = db.prepare('SELECT COUNT(*) as count FROM study_records WHERE is_correct = 1').get() as { count: number }
  const today = db.prepare(`
    SELECT COUNT(*) as count FROM study_records
    WHERE date(studied_at) = date('now')
  `).get() as { count: number }
  const wordCount = db.prepare('SELECT COUNT(*) as count FROM words').get() as { count: number }

  return {
    totalStudied: total.count,
    correctCount: correct.count,
    todayStudied: today.count,
    wordCount: wordCount.count,
    accuracy: total.count > 0 ? Math.round((correct.count / total.count) * 100) : 0
  }
})

ipcMain.handle('get-wrong-words', () => {
  const db = getDatabase()
  return db.prepare(`
    SELECT DISTINCT w.*, v.name as vocabulary_name,
      (SELECT COUNT(*) FROM study_records sr WHERE sr.word_id = w.id AND sr.is_correct = 0) as wrong_count
    FROM words w
    LEFT JOIN vocabularies v ON w.vocabulary_id = v.id
    INNER JOIN study_records sr ON w.id = sr.word_id
    WHERE sr.is_correct = 0
    ORDER BY wrong_count DESC
  `).all()
})

// Bulk import
ipcMain.handle('import-words', (_, data: { vocabulary_id: number; words: Array<{ word: string; meaning: string; example?: string }> }) => {
  const db = getDatabase()
  const insert = db.prepare('INSERT INTO words (vocabulary_id, word, meaning, example) VALUES (?, ?, ?, ?)')

  const insertMany = db.transaction((words: Array<{ word: string; meaning: string; example?: string }>) => {
    for (const w of words) {
      insert.run(data.vocabulary_id, w.word, w.meaning, w.example || null)
    }
  })

  insertMany(data.words)
  return true
})
