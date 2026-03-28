import express from 'express'
import dotenv from 'dotenv'
import { WebSocketServer } from 'ws'
import { createServer } from 'node:http'
import { fetchIssues } from './lib/gitlab.js'
import { renderHomePage } from './lib/render.js'

dotenv.config()

const app = express()
const port = process.env.PORT || 3000

const server = createServer(app)
const wss = new WebSocketServer({ server })

app.use(express.urlencoded({ extended: false }))
app.use(express.json())
app.use(express.static('public'))

const clients = new Set()

wss.on('connection', (ws) => {
  clients.add(ws)

  ws.send(JSON.stringify({
    type: 'connected',
    message: 'WebSocket connection established.'
  }))

  ws.on('close', () => {
    clients.delete(ws)
  })
})

const broadcast = (payload) => {
  const message = JSON.stringify(payload)

  for (const client of clients) {
    if (client.readyState === 1) {
      client.send(message)
    }
  }
}

const getWebhookSummary = (payload = {}) => {
  const event = payload.object_kind || 'unknown'

  if (event === 'issue') {
    const action = payload.object_attributes?.action || 'updated'
    const title = payload.object_attributes?.title || 'Untitled issue'

    return `Issue ${action}: ${title}`
  }

  return `Webhook event received: ${event}`
}

app.get('/', async (req, res) => {
  try {
    const issues = await fetchIssues()
    res.send(renderHomePage(issues))
  } catch (error) {
    console.error('Failed to load issues:', error.message)

    res.status(500).send(`
      <!doctype html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <title>Error</title>
        </head>
        <body>
          <h1>Could not load issues</h1>
          <p>${error.message}</p>
        </body>
      </html>
    `)
  }
})

app.post('/webhook', async (req, res) => {
  const token = req.get('x-gitlab-token')

  if (!token || token !== process.env.WEBHOOK_SECRET) {
    return res.status(401).json({ error: 'Invalid webhook token.' })
  }

  const event = req.body.object_kind || 'unknown'
  const summary = getWebhookSummary(req.body)

  console.log('Webhook received:', event, summary)

  if (event === 'issue') {
    try {
      const issues = await fetchIssues()

      broadcast({
        type: 'issuesUpdated',
        event,
        summary,
        issues,
        payload: req.body
      })
    } catch (error) {
      console.error('Failed to refresh issues after webhook:', error.message)

      broadcast({
        type: 'webhook',
        event,
        summary,
        payload: req.body
      })
    }
  } else {
    broadcast({
      type: 'webhook',
      event,
      summary,
      payload: req.body
    })
  }

  res.status(200).json({ status: 'Webhook received.' })
})

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`)
})
