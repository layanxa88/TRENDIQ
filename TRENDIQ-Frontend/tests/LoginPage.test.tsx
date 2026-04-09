/**
 * LoginPage Tests
 * Tests for user login functionality
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import '@testing-library/jest-dom'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import LoginPage from '../src/pages/LoginPage'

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

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorageMock.getItem.mockReturnValue(null) // Not logged in
  })

  it('renders login form correctly', () => {
    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    )

    expect(screen.getByText('Welcome to Trend IQ')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('name@company.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument()
    expect(screen.getByText('Sign In')).toBeInTheDocument()
  })

  it('shows validation error when email is empty', async () => {
    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    )

    const signInButton = screen.getByText('Sign In')
    fireEvent.click(signInButton)

    await waitFor(() => {
      expect(screen.getByText('Please enter email and password')).toBeInTheDocument()
    })
  })

  it('shows validation error when password is empty', async () => {
    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    )

    const emailInput = screen.getByPlaceholderText('name@company.com')
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })

    const signInButton = screen.getByText('Sign In')
    fireEvent.click(signInButton)

    await waitFor(() => {
      expect(screen.getByText('Please enter email and password')).toBeInTheDocument()
    })
  })

  it('successful login stores token and redirects to setup', async () => {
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
        <LoginPage />
      </BrowserRouter>
    )

    const emailInput = screen.getByPlaceholderText('name@company.com')
    const passwordInput = screen.getByPlaceholderText('Enter your password')

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'Test123456' } })

    const signInButton = screen.getByText('Sign In')
    fireEvent.click(signInButton)

    await waitFor(() => {
      expect(localStorageMock.setItem).toHaveBeenCalledWith('token', 'fake-token-123')
      expect(localStorageMock.setItem).toHaveBeenCalledWith('user', JSON.stringify({
        id: '1', name: 'Test User', email: 'test@example.com'
      }))
      expect(mockNavigate).toHaveBeenCalledWith('/setup')
    })
  })

  it('shows error message when login fails', async () => {
    fetch.mockResolvedValueOnce({
      json: () => Promise.resolve({
        success: false,
        message: 'Invalid email or password'
      })
    })

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    )

    const emailInput = screen.getByPlaceholderText('name@company.com')
    const passwordInput = screen.getByPlaceholderText('Enter your password')

    fireEvent.change(emailInput, { target: { value: 'wrong@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'WrongPassword' } })

    const signInButton = screen.getByText('Sign In')
    fireEvent.click(signInButton)

    await waitFor(() => {
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument()
    })
  })

  it('shows error when server is unreachable', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'))

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    )

    const emailInput = screen.getByPlaceholderText('name@company.com')
    const passwordInput = screen.getByPlaceholderText('Enter your password')

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'Test123456' } })

    const signInButton = screen.getByText('Sign In')
    fireEvent.click(signInButton)

    await waitFor(() => {
      expect(screen.getByText('Cannot connect to server. Make sure the backend is running.')).toBeInTheDocument()
    })
  })

  it('button shows loading state during login', async () => {
    fetch.mockImplementation(() => new Promise(() => {})) // Never resolves

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    )

    const emailInput = screen.getByPlaceholderText('name@company.com')
    const passwordInput = screen.getByPlaceholderText('Enter your password')

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'Test123456' } })

    const signInButton = screen.getByText('Sign In')
    fireEvent.click(signInButton)

    await waitFor(() => {
      expect(screen.getByText('Signing in...')).toBeInTheDocument()
    })
  })

  it('toggle password visibility works', () => {
    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    )

    const passwordInput = screen.getByPlaceholderText('Enter your password')
    expect(passwordInput).toHaveAttribute('type', 'password')

    // Find and click the toggle button (eye icon)
    const toggleButton = screen.getAllByRole('button').find(btn => 
      btn.querySelector('svg')
    )
    fireEvent.click(toggleButton)

    expect(passwordInput).toHaveAttribute('type', 'text')
  })
})
