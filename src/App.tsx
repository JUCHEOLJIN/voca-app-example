import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import WordList from './pages/WordList'
import AddWord from './pages/AddWord'
import StudySelect from './pages/Study/StudySelect'
import FlashCard from './pages/Study/FlashCard'
import OXQuiz from './pages/Study/OXQuiz'
import FillBlank from './pages/Study/FillBlank'
import WriteMeaning from './pages/Study/WriteMeaning'
import WriteWord from './pages/Study/WriteWord'
import WrongWords from './pages/WrongWords'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/words" element={<WordList />} />
        <Route path="/add-word" element={<AddWord />} />
        <Route path="/study" element={<StudySelect />} />
        <Route path="/study/flashcard" element={<FlashCard />} />
        <Route path="/study/ox-quiz" element={<OXQuiz />} />
        <Route path="/study/fill-blank" element={<FillBlank />} />
        <Route path="/study/write-meaning" element={<WriteMeaning />} />
        <Route path="/study/write-word" element={<WriteWord />} />
        <Route path="/wrong-words" element={<WrongWords />} />
      </Routes>
    </Layout>
  )
}

export default App
