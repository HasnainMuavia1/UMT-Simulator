// Saves each email as a response to the "UMT Tour Trip" Google Form, which fills the linked sheet.
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSf_Ld-9g526Bs-0cIONUTTvLNPidNC4eAlFS63arcfDbIAUnw/formResponse'
const FIELD = 'entry.306231672'

async function save(email) {
  const res = await fetch(FORM, {
    method: 'POST',
    body: new URLSearchParams({[FIELD]: email}),
    signal: AbortSignal.timeout(4000)
  })
  // Google answers 200 for a closed or changed form too, and only a saved response leaves out the question field.
  const page = await res.text()
  if (!res.ok || page.includes('FB_PUBLIC_LOAD_DATA_') || res.url.includes('accounts.google.com')) throw new Error('Google Form refused the email: ' + res.status)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({error: 'Send the email with POST.'})
  }
  let body = req.body || {}
  if (typeof body === 'string') { try { body = JSON.parse(body || '{}') } catch { body = {} } }
  const email = String(body.email || '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) {
    return res.status(400).json({error: 'Enter a full email address.'})
  }
  if (process.env.ONBOARD_WEBHOOK) {
    try {
      await fetch(process.env.ONBOARD_WEBHOOK, {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({event: 'onboard', email, at: new Date().toISOString()})
      })
    } catch (err) { console.error(err) }
  }
  try { await save(email) } catch (err) {
    // Keep the address in the server log so it can still be added to the sheet by hand.
    console.error(JSON.stringify({event: 'onboard-unsaved', email, at: new Date().toISOString(), reason: String(err)}))
    return res.status(502).json({error: 'The email could not be saved.'})
  }
  return res.status(200).json({ok: true})
}
