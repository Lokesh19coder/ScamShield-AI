import { Link, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Detector from './pages/Detector.jsx'
import './App.css'

const pageDetails = {
  '/assistant': {
    title: 'AI Recovery Assistant',
    description: 'Guided recovery support is coming soon. ScamShield will help you understand practical next steps after a suspected scam.',
  },
  '/report': {
    title: 'Report a Scam',
    description: 'Our reporting tools are in development. You can return here as ScamShield adds ways to document suspicious activity.',
  },
  '/login': {
    title: 'Welcome to ScamShield',
    description: 'Account access is not available yet. The ScamShield platform is currently being built.',
  },
}

function PlaceholderPage({ title, description }) {
  return (
    <main className="placeholder-page">
      <div className="placeholder-card">
        <span className="eyebrow">SCAMSHIELD PLATFORM</span>
        <h1>{title}</h1>
        <p>{description}</p>
        <Link className="button button-primary" to="/">Back to home</Link>
      </div>
    </main>
  )
}

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/detector" element={<Detector />} />
        {Object.entries(pageDetails).map(([path, details]) => (
          <Route key={path} path={path} element={<PlaceholderPage {...details} />} />
        ))}
        <Route path="*" element={<PlaceholderPage title="Page not found" description="This page isn’t part of ScamShield yet. Head back home to explore the platform." />} />
      </Routes>
    </>
  )
}

export default App
