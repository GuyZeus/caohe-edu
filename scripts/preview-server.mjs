import { preview } from 'vite'

const host = '127.0.0.1'
const port = 4173

const server = await preview({
  preview: {
    host,
    port,
    strictPort: true,
  },
})

console.log(`Listening on http://${host}:${port}`)

const shutdown = () => {
  void server.httpServer.close(() => process.exit(0))
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)