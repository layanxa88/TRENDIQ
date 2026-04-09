const router = require('express').Router()
const ctrl = require('../controllers/diarization.controller')
const multer = require('multer')
const path = require('path')
const fs = require('fs')

// Configure multer for audio file uploads
const uploadDir = path.join(process.cwd(), 'uploads', 'audio')
fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueName = `audio_${Date.now()}_${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`
    cb(null, uniqueName)
  }
})

const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /audio\/(mp3|wav|m4a|ogg|webm)|video\/(mp4|webm)/
    if (allowedTypes.test(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type. Only audio/video files allowed.'))
    }
  }
})

// Analyze audio for speaker diarization
router.post('/analyze', upload.single('audio'), ctrl.analyzeAudio)

// Analyze audio and merge with transcription
router.post('/analyze-with-transcript', upload.single('audio'), ctrl.analyzeWithTranscript)

module.exports = router
