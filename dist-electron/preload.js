"use strict";
const electron = require("electron");
const vocabularyAPI = {
  getVocabularies: () => electron.ipcRenderer.invoke("get-vocabularies"),
  createVocabulary: (name) => electron.ipcRenderer.invoke("create-vocabulary", name),
  deleteVocabulary: (id) => electron.ipcRenderer.invoke("delete-vocabulary", id)
};
const wordAPI = {
  getWords: (vocabularyId) => electron.ipcRenderer.invoke("get-words", vocabularyId),
  createWord: (word) => electron.ipcRenderer.invoke("create-word", word),
  updateWord: (word) => electron.ipcRenderer.invoke("update-word", word),
  deleteWord: (id) => electron.ipcRenderer.invoke("delete-word", id),
  importWords: (data) => electron.ipcRenderer.invoke("import-words", data)
};
const studyAPI = {
  saveStudyRecord: (record) => electron.ipcRenderer.invoke("save-study-record", record),
  getStudyStats: () => electron.ipcRenderer.invoke("get-study-stats"),
  getWrongWords: () => electron.ipcRenderer.invoke("get-wrong-words")
};
electron.contextBridge.exposeInMainWorld("electronAPI", {
  vocabulary: vocabularyAPI,
  word: wordAPI,
  study: studyAPI
});
