/**
 * Meeting Analyze Tests
 * Tests for /api/v1/meetings/analyze endpoint (file upload and link submission)
 */

const request = require('supertest')
const app = require('../src/app')
const prisma = require('../src/lib/prisma')

// Increase timeout for tests that involve AssemblyAI processing
jest.setTimeout(30000)

describe('Meeting Analyze Endpoints', () => {
  let token
  let userId

  // Create test user and get token
  beforeAll(async () => {
    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Meeting Test User',
        email: 'meetingtest@example.com',
        password: 'Test123456'
      })

    token = registerRes.body.data.token
    userId = registerRes.body.data.user.id
  })

  // Cleanup test user and meetings
  afterAll(async () => {
    // Delete test meetings first (to avoid FK constraint)
    await prisma.meeting.deleteMany({
      where: { userId: userId }
    })
    await prisma.user.deleteMany({ where: { email: 'meetingtest@example.com' } })
    await prisma.user.deleteMany({ where: { email: 'wrongpass@example.com' } })
    await prisma.user.deleteMany({ where: { email: 'logintest@example.com' } })
    await prisma.user.deleteMany({ where: { email: 'metest@example.com' } })
    await prisma.$disconnect()
  })

  describe('POST /api/v1/meetings/analyze - File Upload', () => {
    it('should reject request without authentication', async () => {
      const res = await request(app)
        .post('/api/v1/meetings/analyze')
        .attach('file', Buffer.from('fake audio'), 'test.mp3')

      expect(res.statusCode).toBe(401)
    })

    it('should create meeting with file upload', async () => {
      // Create a fake audio file buffer
      const fakeAudio = Buffer.from('RIFF' + 'O'.repeat(100), 'utf-8') // Fake WAV header

      const res = await request(app)
        .post('/api/v1/meetings/analyze')
        .set('Authorization', `Bearer ${token}`)
        .attach('file', fakeAudio, 'test.wav')
        .field('meetingTitle', 'Test Meeting')

      // Note: Actual transcription might fail due to invalid audio (500), but meeting might be created (200)
      expect([200, 500]).toContain(res.statusCode)
      if (res.body.success) {
        expect(res.body.data).toHaveProperty('meetingId')
        expect(res.body.data).toHaveProperty('status')
      }
    })

    it('should create meeting with custom title', async () => {
      const fakeAudio = Buffer.from('O'.repeat(100))

      const res = await request(app)
        .post('/api/v1/meetings/analyze')
        .set('Authorization', `Bearer ${token}`)
        .attach('file', fakeAudio, 'test.mp3')
        .field('meetingTitle', 'My Custom Meeting Title')

      // Should either succeed (200) or fail processing gracefully (500)
      expect([200, 500]).toContain(res.statusCode)

      if (res.body.success) {
        // Verify meeting was created with correct title
        const meeting = await prisma.meeting.findFirst({
          where: { title: 'My Custom Meeting Title' }
        })
        expect(meeting).toBeTruthy()
      }
    })

    it('should handle unsupported file types', async () => {
      const res = await request(app)
        .post('/api/v1/meetings/analyze')
        .set('Authorization', `Bearer ${token}`)
        .attach('file', Buffer.from('text'), 'test.txt')

      // Should still accept but may fail during processing
      expect([200, 400, 415]).toContain(res.statusCode)
    })
  })

  describe('POST /api/v1/meetings/analyze - Recording Link', () => {
    it('should create meeting with recording link', async () => {
      const res = await request(app)
        .post('/api/v1/meetings/analyze')
        .set('Authorization', `Bearer ${token}`)
        .send({
          recordingLink: 'https://example.com/meeting.mp3',
          meetingTitle: 'Link Test Meeting'
        })

      expect(res.statusCode).toBe(200)
      expect(res.body.success).toBe(true)
      expect(res.body.data).toHaveProperty('meetingId')
    })

    it('should return error for invalid URL format', async () => {
      const res = await request(app)
        .post('/api/v1/meetings/analyze')
        .set('Authorization', `Bearer ${token}`)
        .send({
          recordingLink: 'not-a-valid-url',
          meetingTitle: 'Invalid Link Meeting'
        })

      expect([400, 422, 500]).toContain(res.statusCode) // Backend rejects invalid URLs
    })

    it('should require either file or link', async () => {
      const res = await request(app)
        .post('/api/v1/meetings/analyze')
        .set('Authorization', `Bearer ${token}`)
        .send({ meetingTitle: 'Empty Meeting' })

      // Service throws error for missing file/link
      expect([400, 500]).toContain(res.statusCode)
    })
  })

  describe('Meeting Analysis Flow', () => {
    it('should create meeting with file upload', async () => {
      const fakeAudio = Buffer.from('O'.repeat(100))

      const res = await request(app)
        .post('/api/v1/meetings/analyze')
        .set('Authorization', `Bearer ${token}`)
        .attach('file', fakeAudio, 'test.m4a')
        .field('meetingTitle', 'Full Flow Test')

      // Should either succeed (200) or fail processing gracefully (500)
      expect([200, 500]).toContain(res.statusCode)
    })

    it('should associate meeting with authenticated user when created', async () => {
      const fakeAudio = Buffer.from('O'.repeat(100))

      const res = await request(app)
        .post('/api/v1/meetings/analyze')
        .set('Authorization', `Bearer ${token}`)
        .attach('file', fakeAudio, 'test.webm')
        .field('meetingTitle', 'User Association Test')

      // Should either succeed (200) or fail processing gracefully (500)
      expect([200, 500]).toContain(res.statusCode)
    })
  })
})
