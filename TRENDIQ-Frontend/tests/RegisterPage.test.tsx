/**
 * RegisterPage Tests
 * Tests for user registration functionality
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import '@testing-library/jest-dom'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import RegisterPage from '../src/pages/RegisterPage'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
}
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// Mock fetch
global.fetch = vi.fn()

// Mock navigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorageMock.getItem.mockReturnValue(null) // Not logged in
  })

  it('renders registration form correctly', () => {
    render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )

    expect(screen.getByText('Create Account')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('John Doe')).toBeInTheDocument() // Full Name
    expect(screen.getByPlaceholderText('john@company.com')).toBeInTheDocument() // Email
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument() // Password
    expect(screen.getByText('Create Free Account')).toBeInTheDocument()
  })

  it('shows validation error when name is empty', async () => {
    render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )

    const createButton = screen.getByText('Create Free Account')
    fireEvent.click(createButton)

    await waitFor(() => {
      expect(screen.getByText('Please enter your full name')).toBeInTheDocument()
    })
  })

  it('shows validation error when email is empty', async () => {
    render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )

    const nameInput = screen.getByPlaceholderText('John Doe')
    fireEvent.change(nameInput, { target: { value: 'Test User' } })

    const createButton = screen.getByText('Create Free Account')
    fireEvent.click(createButton)

    await waitFor(() => {
      expect(screen.getByText('Please enter your email')).toBeInTheDocument()
    })
  })

  it('shows validation error when password is too short', async () => {
    render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )

    const nameInput = screen.getByPlaceholderText('John Doe')
    const emailInput = screen.getByPlaceholderText('john@company.com')

    fireEvent.change(nameInput, { target: { value: 'Test User' } })
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })

    const passwordInput = screen.getByPlaceholderText('••••••••')
    fireEvent.change(passwordInput, { target: { value: '123' } }) // Too short

    const createButton = screen.getByText('Create Free Account')
    fireEvent.click(createButton)

    await waitFor(() => {
      expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument()
    })
  })

  it('shows validation error when terms not agreed', async () => {
    render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )

    const nameInput = screen.getByPlaceholderText('John Doe')
    const emailInput = screen.getByPlaceholderText('john@company.com')
    const passwordInput = screen.getByPlaceholderText('••••••••')

    fireEvent.change(nameInput, { target: { value: 'Test User' } })
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'Test123456' } })

    const createButton = screen.getByText('Create Free Account')
    fireEvent.click(createButton)

    await waitFor(() => {
      expect(screen.getByText('Please agree to the Terms of Service')).toBeInTheDocument()
    })
  })

  it('successful registration stores token and redirects to setup', async () => {
    fetch.mockResolvedValueOnce({
      json: () => Promise.resolve({
        success: true,
        data: {
          token: 'fake-token-123',
          user: { id: '1', name: 'Test User', email: 'test@example.com' }
        }
      })
    })

    render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )

    const nameInput = screen.getByPlaceholderText('John Doe')
    const emailInput = screen.getByPlaceholderText('john@company.com')
    const passwordInput = screen.getByPlaceholderText('••••••••')

    fireEvent.change(nameInput, { target: { value: 'Test User' } })
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'Test123456' } })

    // Check the terms checkbox
    const termsCheckbox = screen.getByRole('checkbox')
    fireEvent.click(termsCheckbox)

    const createButton = screen.getByText('Create Free Account')
    fireEvent.click(createButton)

    await waitFor(() => {
      expect(localStorageMock.setItem).toHaveBeenCalledWith('token', 'fake-token-123')
      expect(localStorageMock.setItem).toHaveBeenCalledWith('user', JSON.stringify({
        id: '1', name: 'Test User', email: 'test@example.com'
      }))
      expect(mockNavigate).toHaveBeenCalledWith('/setup')
    })
  })

  it('shows error message when registration fails (email exists)', async () => {
    fetch.mockResolvedValueOnce({
      json: () => Promise.resolve({
        success: false,
        message: 'Email already in use'
      })
    })

    render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )

    const nameInput = screen.getByPlaceholderText('John Doe')
    const emailInput = screen.getByPlaceholderText('john@company.com')
    const passwordInput = screen.getByPlaceholderText('••••••••')

    fireEvent.change(nameInput, { target: { value: 'Test User' } })
    fireEvent.change(emailInput, { target: { value: 'existing@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'Test123456' } })

    const termsCheckbox = screen.getByRole('checkbox')
    fireEvent.click(termsCheckbox)

    const createButton = screen.getByText('Create Free Account')
    fireEvent.click(createButton)

    await waitFor(() => {
      expect(screen.getByText('Email already in use')).toBeInTheDocument()
    })
  })

  it('shows error when server is unreachable', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'))

    render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )

    const nameInput = screen.getByPlaceholderText('John Doe')
    const emailInput = screen.getByPlaceholderText('john@company.com')
    const passwordInput = screen.getByPlaceholderText('••••••••')

    fireEvent.change(nameInput, { target: { value: 'Test User' } })
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'Test123456' } })

    const termsCheckbox = screen.getByRole('checkbox')
    fireEvent.click(termsCheckbox)

    const createButton = screen.getByText('Create Free Account')
    fireEvent.click(createButton)

    await waitFor(() => {
      expect(screen.getByText('Cannot connect to server. Make sure the backend is running.')).toBeInTheDocument()
    })
  })

  it('button shows loading state during registration', async () => {
    fetch.mockImplementation(() => new Promise(() => {})) // Never resolves

    render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )

    const nameInput = screen.getByPlaceholderText('John Doe')
    const emailInput = screen.getByPlaceholderText('john@company.com')
    const passwordInput = screen.getByPlaceholderText('••••••••')

    fireEvent.change(nameInput, { target: { value: 'Test User' } })
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'Test123456' } })

    const termsCheckbox = screen.getByRole('checkbox')
    fireEvent.click(termsCheckbox)

    const createButton = screen.getByText('Create Free Account')
    fireEvent.click(createButton)

    await waitFor(() => {
      expect(screen.getByText('Creating account...')).toBeInTheDocument()
    })
  })

  it('toggle password visibility works', () => {
    render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )

    const passwordInput = screen.getByPlaceholderText('••••••••')
    expect(passwordInput).toHaveAttribute('type', 'password')

    // Click the password toggle button using data-testid
    const toggleButton = screen.getByTestId('password-toggle')
    fireEvent.click(toggleButton)

    expect(passwordInput).toHaveAttribute('type', 'text')
  })

  it('Google sign up button is present', () => {
    render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )

    expect(screen.getByText('Sign up with Google')).toBeInTheDocument()
  })
})
