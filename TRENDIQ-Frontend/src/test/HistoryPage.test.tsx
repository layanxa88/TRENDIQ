import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import { renderWithRouter } from './utils'
import HistoryPage from '../pages/HistoryPage'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

beforeEach(() => {
  mockNavigate.mockClear()
})

describe('HistoryPage — initial state', () => {
  it('renders the meeting list without any row selected', () => {
    renderWithRouter(<HistoryPage />)
    expect(screen.getByText('Product Roadmap Sync: Q4 Priorities')).toBeInTheDocument()
    expect(screen.getByText('Client Kickoff: Zenith Interactive')).toBeInTheDocument()
    expect(screen.getByText('Marketing Brainstorming Session')).toBeInTheDocument()
  })

  it('does not show the AI Analysis panel on load', () => {
    renderWithRouter(<HistoryPage />)
    expect(screen.queryByText('AI Analysis')).not.toBeInTheDocument()
  })

  it('does not show the Open Full Transcript button on load', () => {
    renderWithRouter(<HistoryPage />)
    expect(screen.queryByText('Open Full Transcript')).not.toBeInTheDocument()
  })
})

describe('HistoryPage — row selection', () => {
  it('shows AI Analysis panel after clicking a meeting row', () => {
    renderWithRouter(<HistoryPage />)
    fireEvent.click(screen.getByText('Product Roadmap Sync: Q4 Priorities'))
    expect(screen.getByText('AI Analysis')).toBeInTheDocument()
  })

  it('shows the correct summary for the selected meeting', () => {
    renderWithRouter(<HistoryPage />)
    fireEvent.click(screen.getByText('Product Roadmap Sync: Q4 Priorities'))
    expect(screen.getByText(/Q4 product goals focus/i)).toBeInTheDocument()
  })

  it('shows different analysis content when switching meetings', () => {
    renderWithRouter(<HistoryPage />)
    fireEvent.click(screen.getByText('Client Kickoff: Zenith Interactive'))
    expect(screen.getByText(/Kickoff meeting with Zenith Interactive covering project scope/i)).toBeInTheDocument()
  })

  it('deselects the meeting and hides the panel when the same row is clicked again', () => {
    renderWithRouter(<HistoryPage />)
    const row = screen.getByText('Product Roadmap Sync: Q4 Priorities')
    fireEvent.click(row)
    expect(screen.getByText('AI Analysis')).toBeInTheDocument()
    fireEvent.click(row)
    expect(screen.queryByText('AI Analysis')).not.toBeInTheDocument()
  })

  it('closes the AI Analysis panel when the X button is clicked', () => {
    renderWithRouter(<HistoryPage />)
    fireEvent.click(screen.getByText('Product Roadmap Sync: Q4 Priorities'))
    expect(screen.getByText('AI Analysis')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /close/i }))
    expect(screen.queryByText('AI Analysis')).not.toBeInTheDocument()
  })
})

describe('HistoryPage — Open Full Transcript navigation', () => {
  it('navigates to /transcript when Open Full Transcript is clicked', () => {
    renderWithRouter(<HistoryPage />)
    fireEvent.click(screen.getByText('Product Roadmap Sync: Q4 Priorities'))
    fireEvent.click(screen.getByText('Open Full Transcript'))
    expect(mockNavigate).toHaveBeenCalledWith('/transcript')
  })
})

describe('HistoryPage — filter dropdowns', () => {
  it('opens the Date Range dropdown and selects an option', () => {
    renderWithRouter(<HistoryPage />)
    fireEvent.click(screen.getByText(/Date Range:/i))
    fireEvent.click(screen.getByText('Last 7 Days'))
    expect(screen.getByText(/Last 7 Days/i)).toBeInTheDocument()
  })

  it('opens the Asana Project dropdown and selects an option', () => {
    renderWithRouter(<HistoryPage />)
    fireEvent.click(screen.getByText(/Asana Project:/i))
    fireEvent.click(screen.getByText('Project Alpha'))
    expect(screen.getByText(/Project Alpha/i)).toBeInTheDocument()
  })
})
