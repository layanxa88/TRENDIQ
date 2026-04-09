/**
 * Meeting Controller Tests
 * Tests for meeting CRUD operations
 */

const request = require('supertest')
const app = require('../src/app')
const prisma = require('../src/lib/prisma')

describe('Meeting Endpoints', () => {
  let token
  let userId
  let testMeetingId

  beforeAll(async () => {
    // Create test user
    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Meeting Controller Test',
        email: 'meetingctrl@example.com',
        password: 'Test123456'
      })
    
    token = registerRes.body.data.token
    userId = registerRes.body.data.user.id
  })

  afterAll(async () => {
    // Cleanup
    await prisma.meeting.deleteMany({ where: { userId } })
    await prisma.user.deleteMany({ where: { email: 'meetingctrl@example.com' } })
    await prisma.$disconnect()
  })

  describe('POST /api/v1/meetings', () => {
    it('should create a new meeting', async () => {
      const res = await request(app)
        .post('/api/v1/meetings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Test Meeting',
          description: 'Test description',
          date: new Date().toISOString(),
          category: 'Team'
        })

      expect(res.statusCode).toBe(201)
      expect(res.body.success).toBe(true)
      expect(res.body.data).toHaveProperty('id')
      expect(res.body.data.title).toBe('Test Meeting')
      
      testMeetingId = res.body.data.id
    })

    it('should return 400 if title is missing', async () => {
      const res = await request(app)
        .post('/api/v1/meetings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          description: 'Test description'
        })

      expect(res.statusCode).toBe(400)
    })

    it('should return 401 without authentication', async () => {
      const res = await request(app)
        .post('/api/v1/meetings')
        .send({
          title: 'Test Meeting'
        })

      expect(res.statusCode).toBe(401)
    })
  })

  describe('GET /api/v1/meetings', () => {
    it('should return list of user meetings', async () => {
      const res = await request(app)
        .get('/api/v1/meetings')
        .set('Authorization', `Bearer ${token}`)

      expect(res.statusCode).toBe(200)
      expect(res.body.success).toBe(true)
      expect(Array.isArray(res.body.data)).toBe(true)
    })

    it('should return 401 without authentication', async () => {
      const res = await request(app)
        .get('/api/v1/meetings')

      expect(res.statusCode).toBe(401)
    })
  })

  describe('GET /api/v1/meetings/:id', () => {
    it('should return meeting details', async () => {
      // First create a meeting
      const createRes = await request(app)
        .post('/api/v1/meetings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Get Test Meeting',
          description: 'For get test',
          date: new Date().toISOString()
        })

      const meetingId = createRes.body.data.id

      const res = await request(app)
        .get(`/api/v1/meetings/${meetingId}`)
        .set('Authorization', `Bearer ${token}`)

      expect(res.statusCode).toBe(200)
      expect(res.body.success).toBe(true)
      expect(res.body.data.title).toBe('Get Test Meeting')
    })

    it('should return 404 for non-existent meeting', async () => {
      const res = await request(app)
        .get('/api/v1/meetings/non-existent-id')
        .set('Authorization', `Bearer ${token}`)

      expect(res.statusCode).toBe(404)
    })

    it('should return 403 for other user meeting', async () => {
      // Create another user
      const otherUserRes = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Other User',
          email: 'other@example.com',
          password: 'Test123456'
        })

      const otherToken = otherUserRes.body.data.token

      // Create meeting for other user
      const meetingRes = await request(app)
        .post('/api/v1/meetings')
        .set('Authorization', `Bearer ${otherToken}`)
        .send({
          title: 'Other User Meeting',
          date: new Date().toISOString()
        })

      const otherMeetingId = meetingRes.body.data.id

      // Try to access with first user
      const res = await request(app)
        .get(`/api/v1/meetings/${otherMeetingId}`)
        .set('Authorization', `Bearer ${token}`)

      expect(res.statusCode).toBe(403)

      // Cleanup other user
      await prisma.user.deleteMany({ where: { email: 'other@example.com' } })
    })
  })

  describe('PUT /api/v1/meetings/:id', () => {
    it('should update meeting', async () => {
      // Create meeting
      const createRes = await request(app)
        .post('/api/v1/meetings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Update Test',
          date: new Date().toISOString()
        })

      const meetingId = createRes.body.data.id

      // Update it
      const res = await request(app)
        .put(`/api/v1/meetings/${meetingId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Updated Title',
          description: 'Updated description'
        })

      expect(res.statusCode).toBe(200)
      expect(res.body.data.title).toBe('Updated Title')
    })

    it('should return 404 for non-existent meeting', async () => {
      const res = await request(app)
        .put('/api/v1/meetings/non-existent-id')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'New Title' })

      expect(res.statusCode).toBe(404)
    })
  })

  describe('DELETE /api/v1/meetings/:id', () => {
    it('should delete meeting', async () => {
      // Create meeting
      const createRes = await request(app)
        .post('/api/v1/meetings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Delete Test',
          date: new Date().toISOString()
        })

      const meetingId = createRes.body.data.id

      // Delete it
      const res = await request(app)
        .delete(`/api/v1/meetings/${meetingId}`)
        .set('Authorization', `Bearer ${token}`)

      expect(res.statusCode).toBe(200)

      // Verify it's gone
      const getRes = await request(app)
        .get(`/api/v1/meetings/${meetingId}`)
        .set('Authorization', `Bearer ${token}`)

      expect(getRes.statusCode).toBe(404)
    })

    it('should return 404 for non-existent meeting', async () => {
      const res = await request(app)
        .delete('/api/v1/meetings/non-existent-id')
        .set('Authorization', `Bearer ${token}`)

      expect(res.statusCode).toBe(404)
    })
  })
})
