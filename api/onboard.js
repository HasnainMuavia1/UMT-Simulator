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
  const record = {event: 'onboard', email, at: new Date().toISOString()}
  console.log(JSON.stringify(record))
  if (process.env.ONBOARD_WEBHOOK) {
    try {
      await fetch(process.env.ONBOARD_WEBHOOK, {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(record)
      })
    } catch (err) { console.error(err) }
  }
  return res.status(200).json({ok: true})
}
