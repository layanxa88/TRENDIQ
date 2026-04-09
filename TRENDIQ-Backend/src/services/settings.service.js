const prisma = require('../lib/prisma')

async function getSettingsByUser(userId) {
  let settings = await prisma.integrationSettings.findUnique({ where: { userId } })

  if (!settings) {
    settings = await prisma.integrationSettings.create({ data: { userId } })
  }

  return settings
}

async function updateSettings(userId, data) {
  return prisma.integrationSettings.upsert({
    where:  { userId },
    update: data,
    create: { userId, ...data },
  })
}

module.exports = { getSettingsByUser, updateSettings }
