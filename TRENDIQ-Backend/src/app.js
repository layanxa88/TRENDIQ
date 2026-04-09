require('dotenv').config()

const express = require('express')
const cors    = require('cors')
const helmet  = require('helmet')
const morgan  = require('morgan')

const routes     = require('./routes/index')
const notFound   = require('./middleware/notFound')
const errorHandler = require('./middleware/errorHandler')
const logger     = require('./utils/logger')

const superAdminRoutes = require('./routes/superAdmin.routes')

const app = express()

// ── Security & parsing middleware ──────────────────────────────
app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

// ── Request logging to files ────────────────────────────────────
// Morgan stream that writes to logger
const morganStream = {
  write: (message) => logger.access(message.trim())
}

// Log all requests to access.log
app.use(morgan(':method :url :status :res[content-length] - :response-time ms', { 
  stream: morganStream 
}))

// Console output in dev mode
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// ── Health check ───────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ── API routes ─────────────────────────────────────────────────
app.use('/api/v1', routes)
app.use('/api/v1/super-admin', superAdminRoutes)

// ── 404 and global error handler ──────────────────────────────
app.use(notFound)
app.use(errorHandler)

module.exports = app
