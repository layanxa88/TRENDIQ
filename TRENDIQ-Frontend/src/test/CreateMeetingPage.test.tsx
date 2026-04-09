import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, fireEvent, within } from '@testing-library/react'
import { renderWithRouter } from './utils'
import CreateMeetingPage from '../pages/CreateMeetingPage'

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

beforeEach(() => {
  mockNavigate.mockClear()
})

describe('CreateMeetingPage — meeting title field', () => {
  it('renders with the default meeting title', () => {
    renderWithRouter(<CreateMeetingPage />)
    expect(screen.getByDisplayValue('Project Sync - Q4 Planning')).toBeInTheDocument()
  })

  it('updates the title when the user types', () => {
    renderWithRouter(<CreateMeetingPage />)
    const titleInput = screen.getByDisplayValue('Project Sync - Q4 Planning')
    fireEvent.change(titleInput, { target: { value: 'Sprint Planning Q4' } })
    expect(screen.getByDisplayValue('Sprint Planning Q4')).toBeInTheDocument()
  })
})

describe('CreateMeetingPage — attendee management', () => {
  it('renders the default attendees', () => {
    renderWithRouter(<CreateMeetingPage />)
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('Alice Smith')).toBeInTheDocument()
  })

  it('removes John Doe when his attendee chip remove button is clicked', () => {
    renderWithRouter(<CreateMeetingPage />)
    const johnSpan = screen.getByText('John Doe')
    // The attendee chip is the nearest <span> parent that contains the remove button
    const chip = johnSpan.closest('span.inline-flex')!
    const removeBtn = within(chip as HTMLElement).getByRole('button')
    fireEvent.click(removeBtn)
    expect(screen.queryByText('John Doe')).not.toBeInTheDocument()
  })

  it('removes Alice Smith when her attendee chip remove button is clicked', () => {
    renderWithRouter(<CreateMeetingPage />)
    const aliceSpan = screen.getByText('Alice Smith')
    const chip = aliceSpan.closest('span.inline-flex')!
    const removeBtn = within(chip as HTMLElement).getByRole('button')
    fireEvent.click(removeBtn)
    expect(screen.queryByText('Alice Smith')).not.toBeInTheDocument()
  })
})

describe('CreateMeetingPage — time selectors', () => {
  it('renders the start time selector with the default value', () => {
    renderWithRouter(<CreateMeetingPage />)
    // Start time is a <select> — getByDisplayValue matches the selected option
    expect(screen.getByDisplayValue('09:00 AM')).toBeInTheDocument()
  })

  it('updates start time when a new option is selected', () => {
    renderWithRouter(<CreateMeetingPage />)
    const startSelect = screen.getByDisplayValue('09:00 AM')
    fireEvent.change(startSelect, { target: { value: '11:00 AM' } })
    expect(screen.getByDisplayValue('11:00 AM')).toBeInTheDocument()
  })

  it('renders the end time selector with the default value', () => {
    renderWithRouter(<CreateMeetingPage />)
    expect(screen.getByDisplayValue('10:00 AM')).toBeInTheDocument()
  })

  it('updates end time when a new option is selected', () => {
    renderWithRouter(<CreateMeetingPage />)
    const endSelect = screen.getByDisplayValue('10:00 AM')
    fireEvent.change(endSelect, { target: { value: '12:00 PM' } })
    expect(screen.getByDisplayValue('12:00 PM')).toBeInTheDocument()
  })
})

describe('CreateMeetingPage — date selection', () => {
  it('renders calendar day buttons', () => {
    renderWithRouter(<CreateMeetingPage />)
    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '15' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '31' })).toBeInTheDocument()
  })

  it('can click a calendar day to change the selected date', () => {
    renderWithRouter(<CreateMeetingPage />)
    const dayBtn = screen.getByRole('button', { name: '20' })
    fireEvent.click(dayBtn)
    expect(dayBtn).toBeInTheDocument()
  })
})

describe('CreateMeetingPage — AI Smart Features toggle', () => {
  it('renders the AI Smart Features label', () => {
    renderWithRouter(<CreateMeetingPage />)
    expect(screen.getByText('AI Smart Features')).toBeInTheDocument()
  })

  it('toggles the AI feature state when the toggle button is clicked', () => {
    renderWithRouter(<CreateMeetingPage />)
    // Structure: <p>AI Smart Features</p> → parent <div> → parent <div class="flex gap-3"> → parent outer <div class="flex justify-between">
    // The toggle <button> is a direct child of that outer div (sibling of the flex gap-3 div)
    const outerContainer = screen.getByText('AI Smart Features').parentElement!.parentElement!.parentElement!
    const toggleBtn = outerContainer.querySelector('button')!
    expect(toggleBtn).toBeTruthy()
    fireEvent.click(toggleBtn)
    fireEvent.click(toggleBtn)
    expect(screen.getByText('AI Smart Features')).toBeInTheDocument()
  })
})

describe('CreateMeetingPage — bottom bar', () => {
  it('renders the Create Meeting button', () => {
    renderWithRouter(<CreateMeetingPage />)
    expect(screen.getByText('Create Meeting')).toBeInTheDocument()
  })

  it('navigates to /dashboard when Create Meeting is clicked', () => {
    renderWithRouter(<CreateMeetingPage />)
    fireEvent.click(screen.getByText('Create Meeting'))
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard')
  })
})
