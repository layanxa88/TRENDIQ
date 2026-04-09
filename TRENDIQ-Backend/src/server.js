const app    = require('./app')
const prisma = require('./lib/prisma')
const logger = require('./utils/logger')
const scheduledJobs = require('./services/scheduled-jobs.service')

const PORT = process.env.PORT || 4000

console.log('🚀 Starting server...')
console.log('📁 PORT:', PORT)

async function start() {
  try {
    console.log('🔌 Connecting to database...')
    await prisma.$connect()
    console.log('✅ Database connected')
    logger.info('✅  Database connected')

    // Initialize scheduled jobs (expired meetings check, etc.)
    scheduledJobs.initializeScheduledJobs()

    app.listen(PORT, () => {
      logger.info(`🚀  TREND API running on http://localhost:${PORT}`)
      logger.info(`📋  Environment: ${process.env.NODE_ENV || 'development'}`)
    })
  } catch (err) {
    logger.error('❌  Failed to start server:', err)
    await prisma.$disconnect()
    process.exit(1)
  }
}

start()
