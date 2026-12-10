import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

export function mountMotion(root) {
  gsap.registerPlugin(ScrollTrigger, SplitText)
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.17,
      smoothWheel: matchMedia('(pointer:fine)').matches,
    })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    root.querySelectorAll('h2').forEach((heading) => {
      const split = SplitText.create(heading, { type: 'words', mask: 'words' })
      gsap.from(split.words, {
        yPercent: 45,
        stagger: 0.06,
        duration: 0.56,
        ease: 'power2.out',
        scrollTrigger: { trigger: heading, start: 'top 98%', once: true },
      })
    })
    root.querySelectorAll('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 18,
        opacity: 0.88,
        duration: 0.62,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 98%', once: true },
      })
    })
    const line = root.querySelector('.timeline')
    gsap.fromTo(
      line,
      { '--progress': '0%' },
      {
        '--progress': '100%',
        scrollTrigger: {
          trigger: line,
          start: 'top 85%',
          end: 'bottom 65%',
          scrub: true,
        },
      },
    )
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  })
  media.add(
    '(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',
    () => {
      const cursor = root.querySelector('.cursor')
      const hero = root.querySelector('.hero')
      let active = null
      function reset() {
        if (active) {
          for (const key of ['--mx', '--my', '--rx', '--ry'])
            active.style.removeProperty(key)
          active = null
        }
      }
      function move(e) {
        const el = e.target.closest(
          'a,button,input,textarea,.project-visual,canvas',
        )
        cursor.style.transform =
          'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)'
        cursor.classList.toggle('visible', !e.target.closest('form') && !!el)
        const next = e.target.closest('.magnetic,.project-visual')
        if (next !== active) reset()
        if (next) {
          active = next
          const r = next.getBoundingClientRect(),
            x = (e.clientX - r.left) / r.width - 0.5,
            y = (e.clientY - r.top) / r.height - 0.5
          next.style.setProperty('--mx', x * 5 + 'px')
          next.style.setProperty('--my', y * 5 + 'px')
          next.style.setProperty('--rx', -y * 3 + 'deg')
          next.style.setProperty('--ry', x * 3 + 'deg')
        }
        if (hero.contains(e.target)) {
          const rect = hero.getBoundingClientRect()
          hero.style.setProperty('--spot-x', e.clientX - rect.left + 'px')
          hero.style.setProperty('--spot-y', e.clientY - rect.top + 'px')
        }
      }
      function leave() {
        cursor.classList.remove('visible')
        reset()
      }
      document.addEventListener('pointermove', move, { passive: true })
      document.addEventListener('pointerleave', leave)
      return () => {
        leave()
        document.removeEventListener('pointermove', move)
        document.removeEventListener('pointerleave', leave)
      }
    },
  )
  return () => media.revert()
}
