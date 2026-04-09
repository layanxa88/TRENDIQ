const router  = require('express').Router()
const protect = require('../middleware/protect')

const authRoutes       = require('./auth.routes')
const meetingRoutes    = require('./meeting.routes')
const transcriptRoutes = require('./transcript.routes')
const summaryRoutes    = require('./summary.routes')
const { meetingTasksRouter, taskRouter } = require('./task.routes')
const settingsRoutes   = require('./settings.routes')
const adminRoutes      = require('./admin.routes')
const superAdminRoutes = require('./superAdmin.routes')
const diarizationRoutes      = require('./diarization.routes')
const meetingAnalyzeRoutes   = require('./meetingAnalyze.routes')
const translationRoutes      = require('./translation.routes')
const transcriptCtrl         = require('../controllers/transcript.controller')

// ── Public routes (no token required) ─────────────────────────────
router.use('/auth', authRoutes)

// ── Protected routes (Bearer token required) ──────────────────────
router.use(protect)

// Meeting analysis (upload / link) — must come before /meetings/:id
router.use('/meetings/analyze', meetingAnalyzeRoutes)

// Meetings
router.use('/meetings', meetingRoutes)

// Nested under meetings
router.use('/meetings/:id/transcript', transcriptRoutes)
router.use('/meetings/:id/summary',    summaryRoutes)
router.use('/meetings/:id/tasks',      meetingTasksRouter)

// Standalone transcript processing
router.post('/transcripts/process',        transcriptCtrl.processWithSpeakers)
router.post('/transcripts/rename-speakers', transcriptCtrl.renameSpeakers)

// Speaker diarization (audio-based)
router.use('/diarization', diarizationRoutes)

// Standalone task operations
router.use('/tasks', taskRouter)

// User settings
router.use('/users', settingsRoutes)

// Translation
router.use('/translate', translationRoutes)

// Admin dashboard
router.use('/admin', adminRoutes)

// Super Admin routes
router.use('/super-admin', superAdminRoutes)

module.exports = router
