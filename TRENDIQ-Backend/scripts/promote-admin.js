const prisma = require('../src/lib/prisma')

async function main() {
  const updated = await prisma.user.update({
    where: { email: 'layanbatarfi123@gmail.com' },
    data: { role: 'ADMIN' },
    select: { id: true, name: true, email: true, role: true },
  })
  console.log('Updated user to ADMIN:')
  console.table([updated])
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
