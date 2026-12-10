import { useRef, useState } from 'react'
import { FiArrowUpRight } from 'react-icons/fi'

export default function Contact({ endpoint, children }) {
  const pending = useRef(false)
  const [status, setStatus] = useState({ state: 'idle', message: '' })
  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    const payload = Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, value.trim()]),
    )
    if (Object.values(payload).some((value) => !value)) {
      setStatus({
        state: 'error',
        message: 'Please enter your name, email and message.',
      })
      return
    }
    pending.current = true
    setStatus({ state: 'sending', message: 'Sending your message…' })
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(60000),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw Error(
          response.status < 500 && typeof data.error === 'string'
            ? data.error
            : 'Your message could not be sent. Please try again.',
        )
      }
      form.reset()
      setStatus({
        state: 'success',
        message: 'Message sent. Thank you for getting in touch!',
      })
    } catch (error) {
      setStatus({
        state: 'error',
        message:
          error instanceof TypeError || error.name === 'TimeoutError'
            ? 'Couldn’t reach the contact service. Please try again or reach out on LinkedIn.'
            : error.message,
      })
    } finally {
      pending.current = false
    }
  }
  return (
    <section id="contact" className="section contact wrap">
      <div data-reveal>
        <p className="kicker">Contact</p>
        <h2>
          Let’s build
          <br />
          something <em>great.</em>
        </h2>
        <p className="section-copy">
          Have a role, a project or an idea in mind? I’d love to hear about it.
        </p>
        <a className="email-link" href="mailto:abdulrazzak8805@gmail.com">
          abdulrazzak8805@gmail.com <FiArrowUpRight />
        </a>
        {children}
      </div>
      <form onSubmit={submit} className="contact-form">
        <div className="form-row">
          <label>
            Your name
            <input
              name="name"
              required
              maxLength={100}
              autoComplete="name"
              placeholder="Name"
            />
          </label>
          <label>
            Email address
            <input
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              placeholder="you@example.com"
            />
          </label>
        </div>
        <label>
          Message
          <textarea
            name="message"
            rows="4"
            placeholder="Tell me about your project…"
            required
          />
        </label>
        <button
          className="button primary"
          disabled={status.state === 'sending'}
        >
          {status.state === 'sending' ? 'Sending…' : 'Send message'}{' '}
          <FiArrowUpRight />
        </button>
        <p
          role="status"
          aria-live="polite"
          className={'form-status ' + status.state}
        >
          {status.message}
        </p>
      </form>
    </section>
  )
}
