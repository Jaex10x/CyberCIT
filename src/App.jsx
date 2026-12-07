import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Stats from './components/Stats.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import Curriculum from './components/Curriculum.jsx'
import Audience from './components/Audience.jsx'
import Footer from './components/Footer.jsx'
import './App.css'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Stats />
        <HowItWorks />
        <Curriculum />
        <Audience />
      </main>
      <Footer />
    </>
  )
}
