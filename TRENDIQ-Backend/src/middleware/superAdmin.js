/**
 * Middleware to check if user is SUPER_ADMIN
 * Must be used AFTER authenticate middleware
 */
function requireSuperAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' })
  }

  if (req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ success: false, message: 'Super Admin access required' })
  }

  next()
}

/**
 * Middleware to check if user is ADMIN or SUPER_ADMIN
 * Must be used AFTER authenticate middleware
 */
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' })
  }

  if (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ success: false, message: 'Admin access required' })
  }

  next()
}

module.exports = { requireSuperAdmin, requireAdmin }
