import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Sidebar from './components/Sidebar'

// Pages
import StoryPage from './pages/StoryPage'
import YouTubePage from './pages/YouTubePage'
import PromptsPage from './pages/PromptsPage'
import ThumbnailPage from './pages/ThumbnailPage'
import Veo3Page from './pages/Veo3Page'
import MergePage from './pages/MergePage'
import HistoryPage from './pages/HistoryPage'
import BillingPage from './pages/BillingPage'
import ApiKeysPage from './pages/ApiKeysPage'
import SupportPage from './pages/SupportPage'
import LogoutPage from './pages/LogoutPage'

function App() {
  return (
    <Router>
      <Layout>
        <Sidebar />
        <main className="flex-1 flex flex-col">
          <Routes>
            <Route path="/" element={<StoryPage />} />
            <Route path="/story" element={<StoryPage />} />
            <Route path="/youtube" element={<YouTubePage />} />
            <Route path="/prompts" element={<PromptsPage />} />
            <Route path="/thumbnail" element={<ThumbnailPage />} />
            <Route path="/veo3" element={<Veo3Page />} />
            <Route path="/merge" element={<MergePage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/apikeys" element={<ApiKeysPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/logout" element={<LogoutPage />} />
          </Routes>
        </main>
      </Layout>
    </Router>
  )
}

export default App

