import { useEffect, useRef, useState } from 'react'
import { FiMove } from 'react-icons/fi'
import poster from '../assets/knot.webp'
import smallPoster from '../assets/knot-small.webp'

export default function Sculpture() {
  const canvas = useRef(null)
  const [live, setLive] = useState(false)
  useEffect(() => {
    const el = canvas.current
    const query = matchMedia(
      '(min-width: 760px) and (pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference)',
    )
    let stop = () => {},
      revision = 0
    async function configure() {
      const id = ++revision
      stop()
      stop = () => {}
      setLive(false)
      if (!query.matches || navigator.connection?.saveData) return
      const { createKnot } = await import('../art/knot.js')
      if (id !== revision) return
      const scene = createKnot(el)
      if (!scene) return
      let frame = 0,
        inView = false,
        last = 0,
        phase = 0
      let x = 0,
        y = 0,
        targetX = 0,
        targetY = 0,
        drag = null
      function draw(time) {
        frame = 0
        if (!inView || document.hidden) return
        if (time - last >= 32) {
          phase += Math.min(time - last, 48) * 0.00013
          last = time
          x += (targetX - x) * 0.12
          y += (targetY - y) * 0.12
          scene.draw(
            x + Math.sin(phase) * 0.2,
            y + Math.sin(phase * 0.7) * 0.08,
          )
        }
        frame = requestAnimationFrame(draw)
      }
      function resume() {
        cancelAnimationFrame(frame)
        if (inView && !document.hidden) frame = requestAnimationFrame(draw)
      }
      function move(e) {
        const rect = el.getBoundingClientRect()
        if (drag) {
          targetX = drag.angle + (e.clientX - drag.start) * 0.011
        } else {
          targetX =
            ((e.clientX - rect.left - rect.width / 2) / rect.width) * 0.45
        }
        targetY =
          ((e.clientY - rect.top - rect.height / 2) / rect.height) * 0.35
      }
      function down(e) {
        drag = { start: e.clientX, angle: targetX }
        el.setPointerCapture(e.pointerId)
      }
      function up() {
        drag = null
      }
      function leave() {
        if (!drag) targetX = targetY = 0
      }
      function lost(e) {
        e.preventDefault()
        ++revision
        stop()
        stop = () => {}
        setLive(false)
      }
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting
        resume()
      })
      observer.observe(el)
      scene.draw()
      setLive(true)
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerdown', down)
      el.addEventListener('pointerup', up)
      el.addEventListener('pointercancel', up)
      el.addEventListener('pointerleave', leave)
      el.addEventListener('webglcontextlost', lost)
      document.addEventListener('visibilitychange', resume)
      stop = () => {
        observer.disconnect()
        cancelAnimationFrame(frame)
        scene.dispose()
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerdown', down)
        el.removeEventListener('pointerup', up)
        el.removeEventListener('pointercancel', up)
        el.removeEventListener('pointerleave', leave)
        el.removeEventListener('webglcontextlost', lost)
        document.removeEventListener('visibilitychange', resume)
      }
    }
    const start = () => configure().catch(() => {})
    start()
    query.addEventListener('change', start)
    return () => {
      ++revision
      stop()
      query.removeEventListener('change', start)
    }
  }, [])
  return (
    <figure className="study" aria-label="A metallic violet torus knot">
      <div className="study-field">
        <i className="orbit orbit-a" />
        <i className="orbit orbit-b" />
        <i className="register top" />
        <i className="register bottom" />
        <div className="particles" aria-hidden="true">
          {Array.from({ length: 30 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37 + 7) % 97) + '%',
                top: ((i * i * 7 + 9) % 96) + '%',
                animationDelay: (i % 5) * -0.7 + 's',
              }}
            />
          ))}
        </div>
        <img
          className="knot"
          src={poster}
          srcSet={smallPoster + ' 460w, ' + poster + ' 940w'}
          sizes="(max-width:760px) 290px, (max-width:1500px) 40vw, 570px"
          alt=""
          width="940"
          height="940"
          fetchPriority="high"
          style={{ visibility: live ? 'hidden' : 'visible' }}
        />
        <canvas
          className="knot"
          ref={canvas}
          aria-hidden="true"
          style={{ opacity: live ? 1 : 0 }}
        />
      </div>
      <figcaption>
        <span>
          <i /> Torus knot <b>/</b> 3D study
        </span>
        {live && (
          <span>
            <FiMove /> Drag to rotate
          </span>
        )}
      </figcaption>
    </figure>
  )
}
