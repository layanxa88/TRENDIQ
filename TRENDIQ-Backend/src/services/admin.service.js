const prisma = require('../lib/prisma')

async function getDashboardStats() {
  const [
    totalUsers,
    totalMeetings,
    totalTasks,
    totalTranscripts,
    usersByRole,
    meetingsByStatus,
    tasksByStatus,
    tasksByPriority,
    recentUsers,
    recentMeetings,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.meeting.count(),
    prisma.task.count(),
    prisma.transcript.count(),

    prisma.user.groupBy({ by: ['role'], _count: { id: true } }),
    prisma.meeting.groupBy({ by: ['status'], _count: { id: true } }),
    prisma.task.groupBy({ by: ['status'], _count: { id: true } }),
    prisma.task.groupBy({ by: ['priority'], _count: { id: true } }),

    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),

    prisma.meeting.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { tasks: true, participants: true } },
      },
    }),
  ])

  // Convert groupBy arrays to objects for easier frontend consumption
  const toMap = (arr) => {
    const map = {}
    arr.forEach((item) => {
      const key = item.role || item.status || item.priority
      map[key] = item._count.id
    })
    return map
  }

  return {
    counts: {
      users: totalUsers,
      meetings: totalMeetings,
      tasks: totalTasks,
      transcripts: totalTranscripts,
    },
    usersByRole: toMap(usersByRole),
    meetingsByStatus: toMap(meetingsByStatus),
    tasksByStatus: toMap(tasksByStatus),
    tasksByPriority: toMap(tasksByPriority),
    recentUsers,
    recentMeetings,
  }
}

async function getAllUsers({ page = 1, limit = 20, search = '', role = '' }) {
  const where = {}
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ]
  }
  if (role) {
    where.role = role
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { meetings: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ])

  return { users, total, page, limit, totalPages: Math.ceil(total / limit) }
}

async function updateUserRole(userId, role) {
  return prisma.user.update({
    where: { id: userId },
    data: { role },
    select: { id: true, name: true, email: true, role: true },
  })
}

async function deleteUser(userId) {
  // Delete user's meetings (cascades to transcripts, summaries, tasks, participants)
  await prisma.meeting.deleteMany({ where: { userId } })
  // Delete integration settings
  await prisma.integrationSettings.deleteMany({ where: { userId } })
  // Delete meeting participant records
  await prisma.meetingParticipant.deleteMany({ where: { userId } })
  // Finally delete the user
  return prisma.user.delete({ where: { id: userId } })
}

async function getUserDetail(userId) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { meetings: true } },
      integrationSettings: true,
    },
  })
}

async function getAllMeetings({ page = 1, limit = 20, search = '', status = '' }) {
  const where = {}
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { user: { name: { contains: search, mode: 'insensitive' } } },
    ]
  }
  if (status) where.status = status

  const [meetings, total] = await Promise.all([
    prisma.meeting.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        _count: { select: { tasks: true, participants: true } },
        transcript: { select: { id: true } },
        summary: { select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.meeting.count({ where }),
  ])

  return { meetings, total, page, limit, totalPages: Math.ceil(total / limit) }
}

async function deleteMeeting(meetingId) {
  return prisma.meeting.delete({ where: { id: meetingId } })
}

async function updateMeetingStatus(meetingId, status) {
  return prisma.meeting.update({
    where: { id: meetingId },
    data: { status },
    select: { id: true, title: true, status: true },
  })
}

async function getAllTasks({ page = 1, limit = 20, search = '', status = '', priority = '' }) {
  const where = {}
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { assigneeName: { contains: search, mode: 'insensitive' } },
    ]
  }
  if (status) where.status = status
  if (priority) where.priority = priority

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      include: {
        meeting: { select: { id: true, title: true, user: { select: { name: true } } } },
      },
      orderBy: [{ createdAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.task.count({ where }),
  ])

  return { tasks, total, page, limit, totalPages: Math.ceil(total / limit) }
}

async function updateTaskStatus(taskId, status) {
  return prisma.task.update({
    where: { id: taskId },
    data: { status },
    select: { id: true, title: true, status: true },
  })
}

async function deleteTask(taskId) {
  return prisma.task.delete({ where: { id: taskId } })
}

module.exports = {
  getDashboardStats, getAllUsers, updateUserRole, deleteUser, getUserDetail,
  getAllMeetings, deleteMeeting, updateMeetingStatus,
  getAllTasks, updateTaskStatus, deleteTask,
}
