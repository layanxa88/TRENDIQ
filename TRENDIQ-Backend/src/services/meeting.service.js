const prisma = require('../lib/prisma')

/**
 * Calculate expiry date based on meeting category
 * - Daily Standup: expires at next daily meeting (next day same time)
 * - Other meetings: expires immediately after meeting ends (24h after meeting date)
 */
function calculateExpiryDate(category, meetingDate) {
  const date = new Date(meetingDate)
  
  if (!category) {
    // Default: 24 hours after meeting
    return new Date(date.getTime() + 24 * 60 * 60 * 1000)
  }
  
  const categoryLower = category.toLowerCase()
  
  if (categoryLower.includes('daily') || categoryLower === 'daily_standup') {
    // Daily meetings: expire at next daily meeting (next day)
    const nextDay = new Date(date)
    nextDay.setDate(nextDay.getDate() + 1)
    nextDay.setHours(9, 0, 0, 0) // Next day 9 AM (typical daily standup time)
    return nextDay
  }
  
  // For all other meetings (CEO, Cross Department, Sprint, 1:1, Client, etc.)
  // Expire 24 hours after meeting date
  return new Date(date.getTime() + 24 * 60 * 60 * 1000)
}

async function createMeeting({ userId, title, description, category, date }) {
  const meetingDate = new Date(date)
  const expiryDate = calculateExpiryDate(category, meetingDate)
  
  return prisma.meeting.create({
    data: { 
      userId, 
      title, 
      description, 
      category,
      date: meetingDate,
      expiryDate
    },
  })
}

async function getMeetingsByUser(userId) {
  return prisma.meeting.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
    include: {
      tasks: true,
      summary:    { select: { id: true } },
      transcript: { select: { id: true } },
    },
  })
}

async function getMeetingById(id) {
  return prisma.meeting.findUnique({
    where: { id },
    include: { transcript: true, summary: true, tasks: true },
  })
}

async function updateMeeting(id, data) {
  const updateData = { ...data }
  
  if (data.date) {
    updateData.date = new Date(data.date)
    // Recalculate expiry if date or category changes
    const meeting = await prisma.meeting.findUnique({ where: { id } })
    const category = data.category || meeting.category
    updateData.expiryDate = calculateExpiryDate(category, updateData.date)
  }
  
  if (data.category && !data.date) {
    // Recalculate expiry if only category changes
    const meeting = await prisma.meeting.findUnique({ where: { id } })
    updateData.expiryDate = calculateExpiryDate(data.category, meeting.date)
  }
  
  return prisma.meeting.update({
    where: { id },
    data: updateData,
  })
}

async function deleteMeeting(id) {
  return prisma.meeting.delete({ where: { id } })
}

/**
 * Get active meetings (not expired)
 */
async function getActiveMeetings(userId) {
  const now = new Date()
  return prisma.meeting.findMany({
    where: { 
      userId,
      OR: [
        { expiryDate: null },
        { expiryDate: { gt: now } }
      ]
    },
    orderBy: { date: 'desc' },
    include: {
      _count: { select: { tasks: true } },
      summary:    { select: { id: true } },
      transcript: { select: { id: true } },
    },
  })
}

/**
 * Get expired meetings
 */
async function getExpiredMeetings(userId) {
  const now = new Date()
  return prisma.meeting.findMany({
    where: { 
      userId,
      expiryDate: { lte: now }
    },
    orderBy: { date: 'desc' },
    include: {
      _count: { select: { tasks: true } },
      summary:    { select: { id: true } },
      transcript: { select: { id: true } },
    },
  })
}

/**
 * Check and update expired meetings status
 */
async function updateExpiredMeetingsStatus() {
  const now = new Date()
  return prisma.meeting.updateMany({
    where: {
      expiryDate: { lte: now },
      status: { not: 'ARCHIVED' }
    },
    data: { status: 'ARCHIVED' }
  })
}

module.exports = { 
  createMeeting, 
  getMeetingsByUser, 
  getMeetingById, 
  updateMeeting, 
  deleteMeeting,
  getActiveMeetings,
  getExpiredMeetings,
  updateExpiredMeetingsStatus
}
