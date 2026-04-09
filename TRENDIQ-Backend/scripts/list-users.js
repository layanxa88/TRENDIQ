const prisma = require('../src/lib/prisma')

async function main() {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
    take: 10,
  })
  console.table(users)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
