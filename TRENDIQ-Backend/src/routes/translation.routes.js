const router = require('express').Router()
const { ok, serverError } = require('../utils/response')

// Simple translation endpoint (can be enhanced with actual translation API)
router.post('/', async (req, res) => {
  try {
    const { text, targetLanguage } = req.body

    if (!text || !targetLanguage) {
      return serverError(res, 'Text and targetLanguage are required')
    }

    // For now, return a mock translation
    // In production, integrate with Google Translate, DeepL, or similar API
    const translatedText = targetLanguage === 'ar' 
      ? `[AR] ${text}` 
      : `[EN] ${text}`

    return ok(res, { translatedText }, 'Translation completed')
  } catch (err) {
    return serverError(res, err.message)
  }
})

module.exports = router
