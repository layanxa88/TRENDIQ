/**
 * Task Controller Tests
 * Tests for task endpoints
 */

const request = require('supertest')
const app = require('../src/app')
const prisma = require('../src/lib/prisma')

describe('Task Endpoints', () => {
  let token
  let userId
  let meetingId
  let taskId

  beforeAll(async () => {
    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Task Test',
        email: 'taskctrl@example.com',
        password: 'Test123456'
      })
    
    token = registerRes.body.data.token
    userId = registerRes.body.data.user.id

    const meetingRes = await request(app)
      .post('/api/v1/meetings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Task Test Meeting',
        date: new Date().toISOString()
      })
    
    meetingId = meetingRes.body.data.id
  })

  afterAll(async () => {
    await prisma.task.deleteMany({ where: { meetingId } })
    await prisma.meeting.deleteMany({ where: { userId } })
    await prisma.user.deleteMany({ where: { email: 'taskctrl@example.com' } })
    await prisma.$disconnect()
  })

  describe('GET /api/v1/meetings/:id/tasks', () => {
    it('should return list of tasks for meeting', async () => {
      const res = await request(app)
        .get(`/api/v1/meetings/${meetingId}/tasks`)
        .set('Authorization', `Bearer ${token}`)

      expect(res.statusCode).toBe(200)
      expect(Array.isArray(res.body.data)).toBe(true)
    })

    it('should return 401 without authentication', async () => {
      const res = await request(app)
        .get(`/api/v1/meetings/${meetingId}/tasks`)

      expect(res.statusCode).toBe(401)
    })
  })

  describe('POST /api/v1/meetings/:id/tasks', () => {
    it('should create a new task', async () => {
      const res = await request(app)
        .post(`/api/v1/meetings/${meetingId}/tasks`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Test Task',
          assignee: 'John Doe',
          status: 'PENDING'
        })

      expect([200, 201]).toContain(res.statusCode)
      expect(res.body.data).toHaveProperty('id')
      
      taskId = res.body.data?.id
    })

    it('should return 400 if title is missing', async () => {
      const res = await request(app)
        .post(`/api/v1/meetings/${meetingId}/tasks`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          assignee: 'John'
        })

      expect(res.statusCode).toBe(400)
    })
  })

  describe('PUT /api/v1/tasks/:id', () => {
    it('should update task status', async () => {
      // First create a task
      const createRes = await request(app)
        .post(`/api/v1/meetings/${meetingId}/tasks`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Update Test Task',
          status: 'PENDING'
        })

      const newTaskId = createRes.body.data?.id

      if (newTaskId) {
        const res = await request(app)
          .put(`/api/v1/tasks/${newTaskId}`)
          .set('Authorization', `Bearer ${token}`)
          .send({
            status: 'COMPLETED'
          })

        expect(res.statusCode).toBe(200)
      }
    })

    it('should return 404 for non-existent task', async () => {
      const res = await request(app)
        .put('/api/v1/tasks/non-existent-id')
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'COMPLETED' })

      expect(res.statusCode).toBe(404)
    })
  })

  describe('DELETE /api/v1/tasks/:id', () => {
    it('should delete task', async () => {
      // First create a task
      const createRes = await request(app)
        .post(`/api/v1/meetings/${meetingId}/tasks`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Delete Test Task'
        })

      const deleteTaskId = createRes.body.data?.id

      if (deleteTaskId) {
        const res = await request(app)
          .delete(`/api/v1/tasks/${deleteTaskId}`)
          .set('Authorization', `Bearer ${token}`)

        expect(res.statusCode).toBe(200)
      }
    })
  })

  describe('GET /api/v1/tasks', () => {
    it('should return all user tasks', async () => {
      const res = await request(app)
        .get('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)

      expect(res.statusCode).toBe(200)
      expect(Array.isArray(res.body.data)).toBe(true)
    })
  })
})
