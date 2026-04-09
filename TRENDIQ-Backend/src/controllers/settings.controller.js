const settingsService = require('../services/settings.service')
const { ok, serverError } = require('../utils/response')

function isSelf(req, res) {
  if (req.params.id !== req.user.id) {
    res.status(403).json({ success: false, message: 'Forbidden — you can only access your own settings' })
    return false
  }
  return true
}

async function getByUser(req, res) {
  try {
    if (!isSelf(req, res)) return
    const settings = await settingsService.getSettingsByUser(req.params.id)
    return ok(res, settings)
  } catch (err) {
    return serverError(res, err.message)
  }
}

async function update(req, res) {
  try {
    if (!isSelf(req, res)) return
    const settings = await settingsService.updateSettings(req.params.id, req.body)
    return ok(res, settings, 'Settings updated')
  } catch (err) {
    return serverError(res, err.message)
  }
}

module.exports = { getByUser, update }
