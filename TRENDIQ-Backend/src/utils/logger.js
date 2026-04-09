const fs = require('fs')
const path = require('path')

const isDev = process.env.NODE_ENV === 'development'
const LOGS_DIR = path.join(process.cwd(), 'logs')

// Ensure logs directory exists
if (!fs.existsSync(LOGS_DIR)) {
  fs.mkdirSync(LOGS_DIR, { recursive: true })
}

// Create write streams
const errorStream = fs.createWriteStream(path.join(LOGS_DIR, 'error.log'), { flags: 'a' })
const combinedStream = fs.createWriteStream(path.join(LOGS_DIR, 'combined.log'), { flags: 'a' })
const accessStream = fs.createWriteStream(path.join(LOGS_DIR, 'access.log'), { flags: 'a' })

function formatMessage(level, args) {
  const timestamp = new Date().toISOString()
  const message = args.map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
  ).join(' ')
  return `[${timestamp}] [${level}] ${message}`
}

function writeToFile(stream, message) {
  stream.write(message + '\n')
}

const logger = {
  info: (...args) => {
    const msg = formatMessage('INFO', args)
    if (isDev) console.log('[INFO]', ...args)
    writeToFile(combinedStream, msg)
  },
  warn: (...args) => {
    const msg = formatMessage('WARN', args)
    console.warn('[WARN]', ...args)
    writeToFile(combinedStream, msg)
    writeToFile(errorStream, msg)
  },
  error: (...args) => {
    const msg = formatMessage('ERROR', args)
    console.error('[ERROR]', ...args)
    writeToFile(combinedStream, msg)
    writeToFile(errorStream, msg)
  },
  // For HTTP access logging
  access: (message) => {
    const timestamp = new Date().toISOString()
    const logLine = `[${timestamp}] ${message}`
    if (isDev) console.log(message)
    writeToFile(accessStream, logLine)
    writeToFile(combinedStream, logLine)
  }
}

// Handle process termination gracefully
process.on('exit', () => {
  errorStream.end()
  combinedStream.end()
  accessStream.end()
})

module.exports = logger
