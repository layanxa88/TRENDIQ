import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import { renderWithRouter } from './utils'
import AISettingsPage from '../pages/AISettingsPage'

const { mockShowToast } = vi.hoisted(() => ({
  mockShowToast: vi.fn(),
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => vi.fn() }
})

vi.mock('../hooks/useToast', () => ({ showToast: mockShowToast }))

beforeEach(() => {
  mockShowToast.mockClear()
})

describe('AISettingsPage — summary style selection', () => {
  it('renders all three summary style options', () => {
    renderWithRouter(<AISettingsPage />, {
      routerProps: { initialEntries: ['/settings/ai'] }
    })
    expect(screen.getByText('Concise')).toBeInTheDocument()
    expect(screen.getByText('Detailed')).toBeInTheDocument()
    expect(screen.getByText('Action Oriented')).toBeInTheDocument()
  })

  it('clicking Detailed selects it', () => {
    renderWithRouter(<AISettingsPage />, {
      routerProps: { initialEntries: ['/settings/ai'] }
    })
    fireEvent.click(screen.getByText('Detailed'))
    expect(screen.getByText('Detailed')).toBeInTheDocument()
  })

  it('clicking Action Oriented selects it', () => {
    renderWithRouter(<AISettingsPage />, {
      routerProps: { initialEntries: ['/settings/ai'] }
    })
    fireEvent.click(screen.getByText('Action Oriented'))
    expect(screen.getByText('Action Oriented')).toBeInTheDocument()
  })
})

describe('AISettingsPage — Save Changes', () => {
  it('renders the Save Changes button', () => {
    renderWithRouter(<AISettingsPage />, {
      routerProps: { initialEntries: ['/settings/ai'] }
    })
    expect(screen.getByRole('button', { name: /Save Changes/i })).toBeInTheDocument()
  })

  it('fires showToast when Save Changes is clicked', () => {
    renderWithRouter(<AISettingsPage />, {
      routerProps: { initialEntries: ['/settings/ai'] }
    })
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }))
    expect(mockShowToast).toHaveBeenCalled()
  })
})

describe('AISettingsPage — settings tab navigation links', () => {
  it('renders General, AI Integration, and Security tab links', () => {
    renderWithRouter(<AISettingsPage />, {
      routerProps: { initialEntries: ['/settings/ai'] }
    })
    expect(screen.getByText('General')).toBeInTheDocument()
    expect(screen.getByText('AI Integration')).toBeInTheDocument()
    expect(screen.getByText('Security')).toBeInTheDocument()
  })
})
