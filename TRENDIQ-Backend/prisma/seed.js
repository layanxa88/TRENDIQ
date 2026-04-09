/**
 * Database Seed Script
 * Creates default admin user: layanbatarfi123@gmail.com
 */

require('dotenv').config()

const prisma = require('../src/lib/prisma')
const bcrypt = require('bcryptjs')

const SUPER_ADMIN_EMAIL = 'layan@gmail.com'
const SUPER_ADMIN_PASSWORD = 'admin123456'  // يفضل تغييرها بعد أول تسجيل دخول
const SUPER_ADMIN_NAME = 'Layan Super Admin'

async function seed() {
  try {
    // التحقق إذا الـ Super Admin موجود
    const existingSuperAdmin = await prisma.user.findUnique({
      where: { email: SUPER_ADMIN_EMAIL }
    })

    if (existingSuperAdmin) {
      // تحديث الـ role لـ SUPER_ADMIN إذا كان موجود
      await prisma.user.update({
        where: { email: SUPER_ADMIN_EMAIL },
        data: { role: 'SUPER_ADMIN' }
      })
      console.log(`✅ Updated ${SUPER_ADMIN_EMAIL} to SUPER_ADMIN role`)
    } else {
      // إنشاء Super Admin جديد
      const hashedPassword = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 10)
      
      await prisma.user.create({
        data: {
          email: SUPER_ADMIN_EMAIL,
          password: hashedPassword,
          name: SUPER_ADMIN_NAME,
          role: 'SUPER_ADMIN',
        }
      })
      console.log(`✅ Created Super Admin user: ${SUPER_ADMIN_EMAIL}`)
      console.log(`🔑 Default password: ${SUPER_ADMIN_PASSWORD}`)
    }

    console.log('\n🎉 Seed completed successfully!')
    console.log(`\n� Super Admin Email: ${SUPER_ADMIN_EMAIL}`)
    console.log(`🔑 Super Admin Password: ${SUPER_ADMIN_PASSWORD}`)
    console.log('\n⚠️  Important: Change password after first login!')

  } catch (error) {
    console.error('❌ Seed failed:', error.message)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

seed()
