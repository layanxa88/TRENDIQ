/**
 * Auth Controller Tests
 * Tests for /api/v1/auth/register and /api/v1/auth/login endpoints
 */

const request = require('supertest')
const app = require('../src/app')
const prisma = require('../src/lib/prisma')

describe('Auth Endpoints', () => {
  const testUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'Test123456'
  }

  // Clean up test user before tests
  beforeAll(async () => {
    await prisma.user.deleteMany({ where: { email: testUser.email } })
  })

  // Clean up after tests
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: testUser.email } })
    await prisma.$disconnect()
  })

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser)

      expect(res.statusCode).toBe(201)
      expect(res.body.success).toBe(true)
      expect(res.body.data).toHaveProperty('token')
      expect(res.body.data.user).toHaveProperty('id')
      expect(res.body.data.user.email).toBe(testUser.email)
    })

    it('should return 409 if email already exists', async () => {
      // Register first time
      await request(app)
        .post('/api/v1/auth/register')
        .send(testUser)

      // Try to register again with same email
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser)

      expect(res.statusCode).toBe(409)
      expect(res.body.success).toBe(false)
      expect(res.body.message).toContain('already in use')
    })

    it('should return 400 if validation fails (missing fields)', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ name: 'Test', email: 'test@example.com' }) // missing password

      expect(res.statusCode).toBe(400)
      expect(res.body.success).toBe(false)
    })

    it('should return 400 if email is invalid', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Test User',
          email: 'invalid-email',
          password: 'Test123456'
        })

      expect(res.statusCode).toBe(400)
      expect(res.body.success).toBe(false)
    })

    it('should return 400 if password is too short', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Test User',
          email: 'test2@example.com',
          password: '123' // too short
        })

      expect(res.statusCode).toBe(400)
      expect(res.body.success).toBe(false)
    })
  })

  describe('POST /api/v1/auth/login', () => {
    it('should login with valid credentials', async () => {
      // First ensure user exists
      await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Login Test',
          email: 'logintest@example.com',
          password: 'Test123456'
        })

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'logintest@example.com',
          password: 'Test123456'
        })

      expect(res.statusCode).toBe(200)
      expect(res.body.success).toBe(true)
      expect(res.body.data).toHaveProperty('token')
      expect(res.body.data.user).toHaveProperty('email', 'logintest@example.com')

      // Cleanup
      await prisma.user.deleteMany({ where: { email: 'logintest@example.com' } })
    })

    it('should return 401 with invalid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'WrongPassword123'
        })

      expect(res.statusCode).toBe(401)
      expect(res.body.success).toBe(false)
      expect(res.body.message).toContain('Invalid')
    })

    it('should return 401 with wrong password', async () => {
      // Create user
      await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Wrong Pass Test',
          email: 'wrongpass@example.com',
          password: 'Test123456'
        })

      // Try login with wrong password
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'wrongpass@example.com',
          password: 'WrongPassword123'
        })

      expect(res.statusCode).toBe(401)
      expect(res.body.success).toBe(false)

      // Cleanup
      await prisma.user.deleteMany({ where: { email: 'wrongpass@example.com' } })
    })

    it('should return 400 if validation fails (missing fields)', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'test@example.com' }) // missing password

      expect(res.statusCode).toBe(400)
      expect(res.body.success).toBe(false)
    })
  })

  describe('GET /api/v1/auth/me', () => {
    let token

    beforeAll(async () => {
      // Register and get token
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Me Test',
          email: 'metest@example.com',
          password: 'Test123456'
        })
      token = res.body.data.token
    })

    afterAll(async () => {
      await prisma.user.deleteMany({ where: { email: 'metest@example.com' } })
    })

    it('should return user info with valid token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`)

      expect(res.statusCode).toBe(200)
      expect(res.body.success).toBe(true)
      expect(res.body.data).toHaveProperty('email', 'metest@example.com')
      expect(res.body.data).toHaveProperty('name', 'Me Test')
    })

    it('should return 401 without token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')

      expect(res.statusCode).toBe(401)
    })

    it('should return 401 with invalid token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token')

      expect(res.statusCode).toBe(401)
    })
  })
})
