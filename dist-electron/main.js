"use strict";
const electron = require("electron");
const path = require("path");
const Database = require("better-sqlite3");
let db = null;
function initDatabase() {
  const userDataPath = electron.app.getPath("userData");
  const dbPath = path.join(userDataPath, "voca.db");
  db = new Database(dbPath);
  db.pragma("foreign_keys = ON");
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
  `);
  const count = db.prepare("SELECT COUNT(*) as count FROM vocabularies").get();
  if (count.count === 0) {
    insertSampleData(db);
  }
  return db;
}
function insertSampleData(db2) {
  const vocab1 = db2.prepare("INSERT INTO vocabularies (name) VALUES (?)").run("TOEIC 필수 단어");
  const vocab2 = db2.prepare("INSERT INTO vocabularies (name) VALUES (?)").run("일상 영어");
  const toeicWords = [
    { word: "accomplish", meaning: "성취하다, 달성하다", example: "We accomplished our goal." },
    { word: "acknowledge", meaning: "인정하다, 감사하다", example: "He acknowledged his mistake." },
    { word: "acquire", meaning: "획득하다, 습득하다", example: "She acquired new skills." },
    { word: "adequate", meaning: "적절한, 충분한", example: "The salary is adequate." },
    { word: "adjacent", meaning: "인접한, 가까운", example: "The adjacent room is empty." },
    { word: "adjust", meaning: "조정하다, 적응하다", example: "Please adjust the settings." },
    { word: "administration", meaning: "관리, 행정", example: "The administration approved it." },
    { word: "affordable", meaning: "감당할 수 있는", example: "The price is affordable." },
    { word: "alternative", meaning: "대안, 대체의", example: "We need an alternative plan." },
    { word: "anticipate", meaning: "예상하다, 기대하다", example: "I anticipate good results." }
  ];
  const dailyWords = [
    { word: "appreciate", meaning: "감사하다, 인식하다", example: "I appreciate your help." },
    { word: "convenient", meaning: "편리한", example: "This location is convenient." },
    { word: "eventually", meaning: "결국, 마침내", example: "Eventually, we succeeded." },
    { word: "frequent", meaning: "빈번한, 자주", example: "Frequent exercise is important." },
    { word: "hesitate", meaning: "주저하다, 망설이다", example: "Don't hesitate to ask." },
    { word: "immediate", meaning: "즉각적인", example: "We need immediate action." },
    { word: "obvious", meaning: "명백한, 분명한", example: "The answer is obvious." },
    { word: "opportunity", meaning: "기회", example: "This is a great opportunity." },
    { word: "recommend", meaning: "추천하다", example: "I recommend this book." },
    { word: "struggle", meaning: "투쟁하다, 애쓰다", example: "They struggle with the problem." }
  ];
  const insertWord = db2.prepare("INSERT INTO words (vocabulary_id, word, meaning, example) VALUES (?, ?, ?, ?)");
  for (const w of toeicWords) {
    insertWord.run(vocab1.lastInsertRowid, w.word, w.meaning, w.example);
  }
  for (const w of dailyWords) {
    insertWord.run(vocab2.lastInsertRowid, w.word, w.meaning, w.example);
  }
}
function getDatabase() {
  if (!db) {
    throw new Error("Database not initialized");
  }
  return db;
}
let mainWindow = null;
function createWindow() {
  mainWindow = new electron.BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    },
    titleBarStyle: "hiddenInset",
    backgroundColor: "#f8fafc"
  });
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}
electron.app.whenReady().then(() => {
  initDatabase();
  createWindow();
  electron.app.on("activate", () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    electron.app.quit();
  }
});
electron.ipcMain.handle("get-vocabularies", () => {
  const db2 = getDatabase();
  return db2.prepare("SELECT * FROM vocabularies ORDER BY created_at DESC").all();
});
electron.ipcMain.handle("create-vocabulary", (_, name) => {
  const db2 = getDatabase();
  const result = db2.prepare("INSERT INTO vocabularies (name) VALUES (?)").run(name);
  return { id: result.lastInsertRowid, name, created_at: (/* @__PURE__ */ new Date()).toISOString() };
});
electron.ipcMain.handle("delete-vocabulary", (_, id) => {
  const db2 = getDatabase();
  db2.prepare("DELETE FROM words WHERE vocabulary_id = ?").run(id);
  db2.prepare("DELETE FROM vocabularies WHERE id = ?").run(id);
  return true;
});
electron.ipcMain.handle("get-words", (_, vocabularyId) => {
  const db2 = getDatabase();
  if (vocabularyId) {
    return db2.prepare(`
      SELECT w.*, v.name as vocabulary_name
      FROM words w
      LEFT JOIN vocabularies v ON w.vocabulary_id = v.id
      WHERE w.vocabulary_id = ?
      ORDER BY w.created_at DESC
    `).all(vocabularyId);
  }
  return db2.prepare(`
    SELECT w.*, v.name as vocabulary_name
    FROM words w
    LEFT JOIN vocabularies v ON w.vocabulary_id = v.id
    ORDER BY w.created_at DESC
  `).all();
});
electron.ipcMain.handle("create-word", (_, word) => {
  const db2 = getDatabase();
  const result = db2.prepare(
    "INSERT INTO words (vocabulary_id, word, meaning, example) VALUES (?, ?, ?, ?)"
  ).run(word.vocabulary_id, word.word, word.meaning, word.example || null);
  return { id: result.lastInsertRowid, ...word, created_at: (/* @__PURE__ */ new Date()).toISOString() };
});
electron.ipcMain.handle("update-word", (_, word) => {
  const db2 = getDatabase();
  db2.prepare("UPDATE words SET word = ?, meaning = ?, example = ? WHERE id = ?").run(word.word, word.meaning, word.example || null, word.id);
  return word;
});
electron.ipcMain.handle("delete-word", (_, id) => {
  const db2 = getDatabase();
  db2.prepare("DELETE FROM study_records WHERE word_id = ?").run(id);
  db2.prepare("DELETE FROM words WHERE id = ?").run(id);
  return true;
});
electron.ipcMain.handle("save-study-record", (_, record) => {
  const db2 = getDatabase();
  const result = db2.prepare(
    "INSERT INTO study_records (word_id, study_type, is_correct) VALUES (?, ?, ?)"
  ).run(record.word_id, record.study_type, record.is_correct ? 1 : 0);
  return { id: result.lastInsertRowid, ...record, studied_at: (/* @__PURE__ */ new Date()).toISOString() };
});
electron.ipcMain.handle("get-study-stats", () => {
  const db2 = getDatabase();
  const total = db2.prepare("SELECT COUNT(*) as count FROM study_records").get();
  const correct = db2.prepare("SELECT COUNT(*) as count FROM study_records WHERE is_correct = 1").get();
  const today = db2.prepare(`
    SELECT COUNT(*) as count FROM study_records
    WHERE date(studied_at) = date('now')
  `).get();
  const wordCount = db2.prepare("SELECT COUNT(*) as count FROM words").get();
  return {
    totalStudied: total.count,
    correctCount: correct.count,
    todayStudied: today.count,
    wordCount: wordCount.count,
    accuracy: total.count > 0 ? Math.round(correct.count / total.count * 100) : 0
  };
});
electron.ipcMain.handle("get-wrong-words", () => {
  const db2 = getDatabase();
  return db2.prepare(`
    SELECT DISTINCT w.*, v.name as vocabulary_name,
      (SELECT COUNT(*) FROM study_records sr WHERE sr.word_id = w.id AND sr.is_correct = 0) as wrong_count
    FROM words w
    LEFT JOIN vocabularies v ON w.vocabulary_id = v.id
    INNER JOIN study_records sr ON w.id = sr.word_id
    WHERE sr.is_correct = 0
    ORDER BY wrong_count DESC
  `).all();
});
electron.ipcMain.handle("import-words", (_, data) => {
  const db2 = getDatabase();
  const insert = db2.prepare("INSERT INTO words (vocabulary_id, word, meaning, example) VALUES (?, ?, ?, ?)");
  const insertMany = db2.transaction((words) => {
    for (const w of words) {
      insert.run(data.vocabulary_id, w.word, w.meaning, w.example || null);
    }
  });
  insertMany(data.words);
  return true;
});
