const prisma = require('../lib/prisma')
const { ok, serverError, notFound, badRequest } = require('../utils/response')

/**
 * Get all users with their roles
 * Super Admin can see all users and filter by role
 */
async function listAllUsers(req, res) {
  try {
    const { role, search, page = 1, limit = 10 } = req.query
    
    const where = {}
    if (role) where.role = role
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ]
    }

    const skip = (parseInt(page) - 1) * parseInt(limit)
    
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { meetings: true } }
        }
      }),
      prisma.user.count({ where })
    ])

    return ok(res, {
      users,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit))
    })
  } catch (err) {
    return serverError(res, err.message)
  }
}

/**
 * Update user role (ADMIN, USER, SUPER_ADMIN)
 */
async function updateUserRole(req, res) {
  try {
    const { userId } = req.params
    const { role } = req.body

    if (!['USER', 'ADMIN', 'SUPER_ADMIN'].includes(role)) {
      return badRequest(res, 'Invalid role. Must be USER, ADMIN, or SUPER_ADMIN')
    }

    // Prevent demoting yourself
    if (userId === req.user.id && role !== 'SUPER_ADMIN') {
      return badRequest(res, 'You cannot demote yourself')
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        updatedAt: true
      }
    })

    return ok(res, user, `User role updated to ${role}`)
  } catch (err) {
    if (err.code === 'P2025') return notFound(res, 'User not found')
    return serverError(res, err.message)
  }
}

/**
 * Get system statistics (Super Admin dashboard)
 */
async function getSystemStats(req, res) {
  try {
    const [
      totalUsers,
      totalMeetings,
      totalTasks,
      adminCount,
      superAdminCount,
      recentMeetings,
      recentUsers
    ] = await Promise.all([
      prisma.user.count(),
      prisma.meeting.count(),
      prisma.task.count(),
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.user.count({ where: { role: 'SUPER_ADMIN' } }),
      prisma.meeting.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          status: true,
          createdAt: true,
          user: { select: { name: true, email: true } }
        }
      }),
      prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        }
      })
    ])

    // Get meetings by status
    const meetingsByStatus = await prisma.meeting.groupBy({
      by: ['status'],
      _count: { status: true }
    })

    // Get users by role
    const usersByRole = await prisma.user.groupBy({
      by: ['role'],
      _count: { role: true }
    })

    return ok(res, {
      overview: {
        totalUsers,
        totalMeetings,
        totalTasks,
        adminCount,
        superAdminCount
      },
      meetingsByStatus: meetingsByStatus.map(m => ({ status: m.status, count: m._count.status })),
      usersByRole: usersByRole.map(u => ({ role: u.role, count: u._count.role })),
      recentMeetings,
      recentUsers
    })
  } catch (err) {
    return serverError(res, err.message)
  }
}

/**
 * Delete any user (Super Admin only)
 */
async function deleteUser(req, res) {
  try {
    const { userId } = req.params

    // Prevent deleting yourself
    if (userId === req.user.id) {
      return badRequest(res, 'You cannot delete yourself')
    }

    await prisma.user.delete({ where: { id: userId } })

    return ok(res, null, 'User deleted successfully')
  } catch (err) {
    if (err.code === 'P2025') return notFound(res, 'User not found')
    return serverError(res, err.message)
  }
}

/**
 * Get system activity logs
 */
async function getActivityLogs(req, res) {
  try {
    // This is a placeholder - in production you'd have a proper ActivityLog model
    // For now, return recent meetings as activity
    const recentActivity = await prisma.meeting.findMany({
      take: 20,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        status: true,
        updatedAt: true,
        user: { select: { name: true, email: true, role: true } }
      }
    })

    return ok(res, { activities: recentActivity })
  } catch (err) {
    return serverError(res, err.message)
  }
}

module.exports = {
  listAllUsers,
  updateUserRole,
  getSystemStats,
  deleteUser,
  getActivityLogs
}
