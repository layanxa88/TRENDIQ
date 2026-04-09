const prisma = require('../lib/prisma')

async function upsertSummary(meetingId, { content, generatedBy }) {
  const summary = await prisma.summary.upsert({
    where:  { meetingId },
    update: { content, generatedBy },
    create: { meetingId, content, generatedBy },
  })

  await prisma.meeting.update({
    where: { id: meetingId },
    data:  { status: 'IN_PROGRESS' },
  })

  return summary
}

async function getSummaryByMeeting(meetingId) {
  return prisma.summary.findUnique({ where: { meetingId } })
}

module.exports = { upsertSummary, getSummaryByMeeting }
