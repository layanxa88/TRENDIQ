const cron = require('node-cron')
const meetingService = require('./meeting.service')

/**
 * Scheduled Jobs Service
 * Runs periodic tasks like updating expired meeting statuses
 */

let isInitialized = false

/**
 * Initialize all scheduled jobs
 */
function initializeScheduledJobs() {
  if (isInitialized) {
    console.log('⚠️ Scheduled jobs already initialized')
    return
  }

  console.log('🕐 Initializing scheduled jobs...')

  // Job 1: Check and update expired meetings every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    try {
      console.log('🔄 Running scheduled job: Update expired meetings')
      const result = await meetingService.updateExpiredMeetingsStatus()
      console.log(`✅ Updated ${result.count} expired meetings`)
    } catch (error) {
      console.error('❌ Error updating expired meetings:', error.message)
    }
  })

  // Job 2: Log system health every hour
  cron.schedule('0 * * * *', () => {
    console.log('💚 System health check - ' + new Date().toISOString())
  })

  isInitialized = true
  console.log('✅ All scheduled jobs initialized')
}

/**
 * Run a job manually (for testing)
 */
async function runJobManually(jobName) {
  switch (jobName) {
    case 'update-expired-meetings':
      const result = await meetingService.updateExpiredMeetingsStatus()
      return { success: true, updatedCount: result.count }
    
    default:
      return { success: false, error: `Unknown job: ${jobName}` }
  }
}

module.exports = {
  initializeScheduledJobs,
  runJobManually
}
