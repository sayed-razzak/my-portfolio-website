import { useCallback, useEffect, useRef, useState } from 'react'
import {
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaPython,
  FaReact,
  FaGitAlt,
} from 'react-icons/fa'
import { SiDjango, SiJavascript } from 'react-icons/si'
import {
  FiArrowDown,
  FiArrowUp,
  FiArrowUpRight,
  FiCpu,
  FiDownload,
} from 'react-icons/fi'
import Navigation, { Brand } from './components/Navigation'
import { sections } from './data/sections'
import Sculpture from './components/Sculpture'
import Projects from './components/Projects'
import Profile from './components/Profile'
import Contact from './components/Contact'
import snapshot from './data/profile.json'

const API = 'https://portfolio-backend-3uzd.onrender.com/api'
const socialIcons = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
}
const socialNames = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
}
const technology = [
  ['React', FaReact],
  ['Django', SiDjango],
  ['Python', FaPython],
  ['JavaScript', SiJavascript],
  ['Machine Learning', FiCpu],
  ['Git', FaGitAlt],
]
function Socials({ links }) {
  return (
    <div className="socials">
      {Object.keys(socialIcons).map((name) => {
        const Icon = socialIcons[name]
        return (
          links[name] && (
            <a
              href={links[name]}
              key={name}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={socialNames[name]}
              title={socialNames[name]}
            >
              <Icon />
            </a>
          )
        )
      })}
    </div>
  )
}
function readStorage(type, key) {
  try {
    return window[type].getItem(key)
  } catch {
    return null
  }
}
function saveStorage(type, key, value) {
  try {
    window[type].setItem(key, value)
  } catch {
    /* Browsing with storage disabled. */
  }
}
function shouldIntroduce() {
  return (
    !location.hash &&
    !matchMedia('(prefers-reduced-motion:reduce)').matches &&
    !readStorage('sessionStorage', 'intro-seen')
  )
}
function Intro({ finish }) {
  useEffect(() => {
    saveStorage('sessionStorage', 'intro-seen', '1')
    const timer = setTimeout(finish, 1750)
    const key = (e) => {
      if (e.key === 'Escape') finish()
    }
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => {
      if (mq.matches) finish()
    }
    document.addEventListener('keydown', key)
    mq.addEventListener('change', change)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('keydown', key)
      mq.removeEventListener('change', change)
    }
  }, [finish])
  return (
    <div className="intro">
      <div className="intro-name" aria-label="Sayed Razzak">
        {[...'SAYED RAZZAK'].map((c, i) => (
          <span key={i} style={{ '--i': i }} aria-hidden="true">
            {c === ' ' ? '\u00a0' : c}
          </span>
        ))}
      </div>
      <div className="intro-track" />
      <button className="skip-intro" onClick={finish}>
        Skip intro <FiArrowUpRight />
      </button>
    </div>
  )
}
export default function App() {
  const root = useRef(null)
  const [intro, setIntro] = useState(shouldIntroduce)
  const closeIntro = useCallback(() => setIntro(false), [])
  const [theme, setTheme] = useState(() =>
    readStorage('localStorage', 'theme') === 'light' ? 'light' : 'dark',
  )
  const [profile, setProfile] = useState(snapshot)
  const [resume, setResume] = useState(true)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveStorage('localStorage', 'theme', theme)
  }, [theme])
  useEffect(() => {
    const controller = new AbortController()
    async function load(path, apply) {
      try {
        const response = await fetch(API + path, { signal: controller.signal })
        if (response.ok) apply(await response.json())
      } catch {
        /* Keep the public profile snapshot during a cold start. */
      }
    }
    load('/portfolio/', (data) =>
      setProfile({
        ...snapshot,
        ...data,
        tech_stack: Array.isArray(data.tech_stack)
          ? data.tech_stack
          : snapshot.tech_stack,
        socials: { ...snapshot.socials, ...data.socials },
      }),
    )
    load('/resume/', (data) => setResume(Boolean(data.available)))
    return () => controller.abort()
  }, [])
  useEffect(() => {
    let active = true,
      dispose
    import('./motion')
      .then(({ mountMotion }) => {
        if (active) dispose = mountMotion(root.current)
      })
      .catch(() => {})
    return () => {
      active = false
      dispose?.()
    }
  }, [])
  useEffect(() => {
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])
  return (
    <div ref={root}>
      {intro && <Intro finish={closeIntro} />}
      <div inert={intro || undefined}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Navigation
          theme={theme}
          toggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        />
        <main id="main" tabIndex="-1">
          <section className="hero" id="home">
            <div className="hero-grain" />
            <div className="wrap hero-inner">
              <div className="hero-main">
                <div className="hero-copy">
                  {profile.open_to_work && (
                    <div className="availability">
                      <i />
                      Available for work
                    </div>
                  )}
                  <p className="kicker hero-kicker">Software developer</p>
                  <h1 aria-label="Sayed Razzak">
                    <span>Sayed</span>
                    <em>
                      Razzak<span>.</span>
                    </em>
                  </h1>
                  <p className="hero-role">
                    Full-stack development <b>/</b> AI & machine learning
                  </p>
                  <p className="hero-description">
                    I build intelligent digital experiences that combine
                    creativity, technology and real-world problem solving.
                  </p>
                  <div className="hero-actions">
                    <a className="button primary magnetic" href="#projects">
                      Explore my work <FiArrowUpRight />
                    </a>
                    {resume && (
                      <a
                        className="button secondary"
                        href={API + '/resume/download/'}
                      >
                        Download resume <FiDownload />
                      </a>
                    )}
                    <a className="mobile-contact" href="#contact">
                      Get in touch <FiArrowUpRight />
                    </a>
                  </div>
                </div>
                <Sculpture />
              </div>
              <div className="hero-bottom">
                <a className="scroll-link" href="#projects">
                  <FiArrowDown /> Scroll to explore
                </a>
                <Socials links={profile.socials} />
              </div>
            </div>
          </section>
          <div className="tech-strip" aria-label="Core technologies">
            <div className="wrap tech-track">
              {technology.map(([name, icon]) => {
                const Icon = icon
                return (
                  <span key={name}>
                    <Icon aria-hidden="true" />
                    {name}
                  </span>
                )
              })}
            </div>
          </div>
          <Projects />
          <Profile profile={profile} />
          <Contact endpoint={API + '/contact/'}>
            <Socials links={profile.socials} />
          </Contact>
        </main>
        <footer className="wrap">
          <div className="footer-main">
            <Brand />
            <nav aria-label="Footer">
              {sections.slice(1).map((s) => (
                <a key={s} href={'#' + s.toLowerCase()}>
                  {s}
                </a>
              ))}
            </nav>
            <a className="back" href="#home" aria-label="Back to top">
              <FiArrowUp />
            </a>
          </div>
          <div className="footer-base">
            © {new Date().getFullYear()} Sayed Razzak{' '}
            <Socials links={profile.socials} />
          </div>
        </footer>
      </div>
      <i className="cursor" aria-hidden="true" />
    </div>
  )
}
