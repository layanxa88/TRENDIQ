const authService = require('../services/auth.service')
const prisma      = require('../lib/prisma')
const { ok, created, notFound } = require('../utils/response')

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body)
    return created(res, result, 'Account created')
  } catch (err) {
    next(err)
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body)
    // Debug log
    console.log('[AUTH] Login response:', JSON.stringify(result.user, null, 2))
    return ok(res, result)
  } catch (err) {
    next(err)
  }
}

async function me(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where:  { id: req.user.id },
      select: { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true },
    })
    if (!user) return notFound(res, 'User not found')
    return ok(res, user)
  } catch (err) {
    next(err)
  }
}

// Temporary debug endpoint
async function debugUser(req, res, next) {
  try {
    const { email } = req.query
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, role: true, createdAt: true }
    })
    return ok(res, { user, message: user ? 'User found' : 'User not found' })
  } catch (err) {
    next(err)
  }
}

module.exports = { register, login, me, debugUser }
