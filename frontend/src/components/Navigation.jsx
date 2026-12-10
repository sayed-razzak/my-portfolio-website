import { useEffect, useRef, useState } from 'react'
import { FiMenu, FiMoon, FiSun, FiX, FiArrowUpRight } from 'react-icons/fi'

import { sections } from '../data/sections'
export function Brand() {
  return (
    <a className="brand" href="#home" title="Home">
      <span className="monogram" aria-hidden="true">
        sr<span>.</span>
      </span>
      Sayed Razzak<span className="brand-dot">.</span>
    </a>
  )
}
export default function Navigation({ theme, toggleTheme }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const toggle = useRef(null)
  const header = useRef(null)
  useEffect(() => {
    const elements = sections.map((s) =>
      document.getElementById(s.toLowerCase()),
    )
    let frame = 0
    function update() {
      frame = 0
      const nearest = elements
        .filter((el) => el.getBoundingClientRect().top <= innerHeight * 0.35)
        .at(-1)
      setActive(nearest?.id || 'home')
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', scroll)
      cancelAnimationFrame(frame)
    }
  }, [])
  useEffect(() => {
    if (!open) return
    function close(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current.focus()
      } else if (e.type === 'pointerdown' && !header.current.contains(e.target))
        setOpen(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
    }
  }, [open])
  return (
    <header ref={header} className="site-header">
      <div className="wrap header-inner">
        <Brand />
        <nav
          aria-label="Primary"
          id="main-nav"
          className={open ? 'nav open' : 'nav'}
        >
          {sections.map((item) => {
            const id = item.toLowerCase()
            return (
              <a
                key={id}
                href={'#' + id}
                aria-current={active === id ? 'location' : undefined}
                onClick={() => setOpen(false)}
              >
                {item}
              </a>
            )
          })}
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="icon-button"
            aria-label={
              'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme'
            }
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>
          <a className="nav-contact" href="#contact">
            Get in touch <FiArrowUpRight />
          </a>
          <button
            className="menu icon-button"
            ref={toggle}
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
          >
            {open ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>
    </header>
  )
}
