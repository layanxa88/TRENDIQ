/**
 * Make layan@gmail.com an ADMIN
 */

require('dotenv').config()

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

const ADMIN_EMAIL = 'layan@gmail.com'
const ADMIN_PASSWORD = 'admin123456'
const ADMIN_NAME = 'Layan Admin'

async function main() {
  try {
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10)
    
    // Upsert - create if not exists, update if exists
    const user = await prisma.user.upsert({
      where: { email: ADMIN_EMAIL },
      update: { role: 'ADMIN' },
      create: {
        email: ADMIN_EMAIL,
        name: ADMIN_NAME,
        passwordHash: hashedPassword,
        role: 'ADMIN',
      },
    })
    
    console.log('✅ Admin user ready:')
    console.log('   Email:', user.email)
    console.log('   Role:', user.role)
    console.log('   Name:', user.name)
    console.log('\n🔑 Password:', ADMIN_PASSWORD)
    console.log('\n🎉 You can now login with layan@gmail.com as ADMIN!')
    
  } catch (error) {
    console.error('❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

main()
