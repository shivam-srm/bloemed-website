import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Icon } from './Icon'

const endpoint = import.meta.env.VITE_FORMSPREE_URL || 'https://formspree.io/f/xdkopbvk'

export default function SubmissionForm({ jobs = false }) {
  const [params] = useSearchParams()
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const form = useRef(null)
  const request = useRef(null)
  const product = params.get('product')

  useEffect(() => {
    if (!jobs && form.current) form.current.elements.subject.value = product ? 'Product enquiry — ' + product.slice(0, 120) : ''
  }, [jobs, product])
  useEffect(() => () => { request.current?.abort(); request.current = null }, [])

  async function submit(event) {
    event.preventDefault()
    if (request.current) return
    const element = event.currentTarget
    const controller = new AbortController()
    request.current = controller
    setSending(true)
    setStatus('Sending…')
    const timer = setTimeout(() => controller.abort(), 60000)
    try {
      const response = await fetch(endpoint, {
        method: 'POST', body: new FormData(element), headers: { Accept: 'application/json' }, signal: controller.signal,
      })
      if (!response.ok) throw new Error('Submission failed')
      if (request.current !== controller) return
      setStatus(jobs ? 'Thank you. Your application has been sent.' : 'Thank you. Your message has been sent.')
      element.reset()
    } catch {
      if (request.current === controller) setStatus('We couldn’t confirm delivery. Please try again or email info@bloemed.com.')
    } finally {
      clearTimeout(timer)
      if (request.current === controller) { request.current = null; setSending(false) }
    }
  }

  return <form className="panel" action={endpoint} method="post" encType={jobs ? 'multipart/form-data' : undefined} ref={form} onSubmit={submit}>
    <h2>{jobs ? 'Apply now' : 'Send a message'}</h2>
    <label>Full name<input name="name" autoComplete="name" required maxLength="120" /></label>
    <label>Email address<input name="email" autoComplete="email" type="email" required /></label>
    {jobs ? <>
      <label>Phone number<input type="tel" autoComplete="tel" name="phone" required /></label>
      <label>Position<select name="position" required defaultValue=""><option value="">Select position</option><option>Medical Representative</option><option>Area Business Manager</option><option>Product Manager</option><option>Other</option></select></label>
      <label>Résumé (PDF, DOC or DOCX)<input type="file" name="resume" accept=".pdf,.doc,.docx" required /></label>
    </> : <>
      <label>Subject<input name="subject" maxLength="160" required /></label>
      <label>Message<textarea rows="4" name="message" required maxLength="5000" aria-describedby="privacy" /></label>
      <small id="privacy">Please leave out personal medical information.</small>
    </>}{'\n    '}
    <button className="button" type="submit" disabled={sending}>{jobs ? 'Submit application' : 'Send message'}<Icon name="arrow" /></button>
    <div className="feedback" role="status">{status}</div>
  </form>
}
