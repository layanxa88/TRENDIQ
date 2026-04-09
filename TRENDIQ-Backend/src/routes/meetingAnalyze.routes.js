const router = require('express').Router()
const ctrl = require('../controllers/meetingAnalyze.controller')
const multer = require('multer')
const path = require('path')
const fs = require('fs')

// ── Upload directory ──
const uploadDir = path.join(process.cwd(), 'uploads', 'recordings')
fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `rec_${Date.now()}_${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`
    cb(null, unique)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200 MB
  fileFilter: (_req, file, cb) => {
    const allowed = /\.(mp3|wav|mp4|mov|m4a|ogg|webm)$/i
    if (allowed.test(path.extname(file.originalname))) {
      cb(null, true)
    } else {
      cb(new Error('Unsupported file type. Use MP3, WAV, MP4, MOV, M4A, OGG, or WebM.'))
    }
  },
})

// The multer middleware is optional – if no file field is present it just
// falls through to the JSON body handling in the controller.
router.post('/', (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      console.error('[MeetingAnalyze] Multer error:', err.message)
      return res.status(400).json({ success: false, message: err.message })
    }
    next()
  })
}, ctrl.analyze)

module.exports = router
