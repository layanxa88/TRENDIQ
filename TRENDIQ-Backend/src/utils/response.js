const ok = (res, data, message = 'Success', status = 200) =>
  res.status(status).json({ success: true, message, data })

const created = (res, data, message = 'Created') =>
  ok(res, data, message, 201)

const notFound = (res, message = 'Resource not found') =>
  res.status(404).json({ success: false, message })

const badRequest = (res, message = 'Bad request') =>
  res.status(400).json({ success: false, message })

const serverError = (res, message = 'Internal server error') =>
  res.status(500).json({ success: false, message })

module.exports = { ok, created, notFound, badRequest, serverError }
