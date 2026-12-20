import http from 'node:http'
import { handleCard, handleProfile } from './handler.ts'

const port = Number(process.env.PORT || 4173)

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`).pathname

  if (pathname === '/api/card') {
    void handleCard(req, res)
    return
  }
  if (pathname === '/api/profile') {
    void handleProfile(req, res)
    return
  }

  res.statusCode = 200
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.end('ghid API: /api/card?username=... and /api/profile?username=...')
})

server.listen(port, () => {
  console.log(`ghid API listening on http://localhost:${port}`)
})
