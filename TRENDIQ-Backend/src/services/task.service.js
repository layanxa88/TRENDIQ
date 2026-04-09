const prisma = require('../lib/prisma')

async function createTasks(meetingId, tasks) {
  return prisma.task.createMany({
    data: tasks.map((t) => ({
      meetingId,
      title:        t.title,
      description:  t.description  || null,
      assigneeName: t.assigneeName || null,
      dueDate:      t.dueDate ? new Date(t.dueDate) : null,
      priority:     t.priority || 'MEDIUM',
    })),
  })
}

async function getTasksByMeeting(meetingId) {
  return prisma.task.findMany({
    where:   { meetingId },
    orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
  })
}

async function updateTask(id, data) {
  return prisma.task.update({
    where: { id },
    data: {
      ...data,
      ...(data.dueDate !== undefined && {
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
      }),
    },
  })
}

async function deleteTask(id) {
  return prisma.task.delete({ where: { id } })
}

module.exports = { createTasks, getTasksByMeeting, updateTask, deleteTask }
