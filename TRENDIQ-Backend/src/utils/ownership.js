const prisma = require('../lib/prisma')

function forbidden(res) {
  return res.status(403).json({ success: false, message: 'Forbidden — you do not own this resource' })
}

async function assertMeetingOwner(res, meetingId, userId) {
  const meeting = await prisma.meeting.findUnique({ where: { id: meetingId }, select: { id: true, userId: true } })
  if (!meeting) {
    res.status(404).json({ success: false, message: 'Meeting not found' })
    return null
  }
  if (meeting.userId !== userId) {
    forbidden(res)
    return null
  }
  return meeting
}

async function assertTaskOwner(res, taskId, userId) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: { id: true, meetingId: true, meeting: { select: { userId: true } } },
  })
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' })
    return null
  }
  if (task.meeting.userId !== userId) {
    forbidden(res)
    return null
  }
  return task
}

module.exports = { assertMeetingOwner, assertTaskOwner }
