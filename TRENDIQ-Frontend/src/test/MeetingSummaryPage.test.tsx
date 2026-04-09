import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import { renderWithRouter } from './utils'
import MeetingSummaryPage from '../pages/MeetingSummaryPage'

const { mockNavigate, mockShowToast } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockShowToast: vi.fn(),
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('../hooks/useToast', () => ({ showToast: mockShowToast }))

beforeEach(() => {
  mockNavigate.mockClear()
  mockShowToast.mockClear()
})

describe('MeetingSummaryPage — initial state', () => {
  it('renders both summary card headings', () => {
    renderWithRouter(<MeetingSummaryPage />)
    expect(screen.getByText('Expansion Strategy')).toBeInTheDocument()
    expect(screen.getByText('Infrastructure Upgrade')).toBeInTheDocument()
  })

  it('renders summary text as paragraphs (not textareas) by default', () => {
    renderWithRouter(<MeetingSummaryPage />)
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('renders the Approve & Go Home button', () => {
    renderWithRouter(<MeetingSummaryPage />)
    expect(screen.getByText('Approve & Go Home')).toBeInTheDocument()
  })

  it('renders the Save as PDF button', () => {
    renderWithRouter(<MeetingSummaryPage />)
    expect(screen.getByText('Save as PDF')).toBeInTheDocument()
  })
})

describe('MeetingSummaryPage — Expansion card inline editing', () => {
  it('enters edit mode when the edit icon is clicked', () => {
    renderWithRouter(<MeetingSummaryPage />)
    const editButtons = screen.getAllByTitle('Edit')
    fireEvent.click(editButtons[0])
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('shows Save and Cancel buttons after entering edit mode', () => {
    renderWithRouter(<MeetingSummaryPage />)
    const editButtons = screen.getAllByTitle('Edit')
    fireEvent.click(editButtons[0])
    expect(screen.getByText('Save')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
  })

  it('updates the draft when typing in the textarea', () => {
    renderWithRouter(<MeetingSummaryPage />)
    const editButtons = screen.getAllByTitle('Edit')
    fireEvent.click(editButtons[0])
    const textarea = screen.getByRole('textbox')
    fireEvent.change(textarea, { target: { value: 'Updated expansion text' } })
    expect((textarea as HTMLTextAreaElement).value).toBe('Updated expansion text')
  })

  it('commits the new text and fires toast when Save is clicked', () => {
    renderWithRouter(<MeetingSummaryPage />)
    const editButtons = screen.getAllByTitle('Edit')
    fireEvent.click(editButtons[0])
    const textarea = screen.getByRole('textbox')
    fireEvent.change(textarea, { target: { value: 'New expansion content' } })
    fireEvent.click(screen.getByText('Save'))
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByText('New expansion content')).toBeInTheDocument()
    expect(mockShowToast).toHaveBeenCalledWith('Summary updated')
  })

  it('discards the draft and exits edit mode when Cancel is clicked', () => {
    renderWithRouter(<MeetingSummaryPage />)
    const editButtons = screen.getAllByTitle('Edit')
    fireEvent.click(editButtons[0])
    const textarea = screen.getByRole('textbox')
    const originalText = (textarea as HTMLTextAreaElement).value
    fireEvent.change(textarea, { target: { value: 'Discarded text' } })
    fireEvent.click(screen.getByText('Cancel'))
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByText(originalText)).toBeInTheDocument()
  })
})

describe('MeetingSummaryPage — Edit All mode', () => {
  it('activates edit mode on both cards when Edit All is clicked', () => {
    renderWithRouter(<MeetingSummaryPage />)
    fireEvent.click(screen.getByText('Edit All'))
    const textareas = screen.getAllByRole('textbox')
    expect(textareas).toHaveLength(2)
  })

  it('deactivates Edit All mode on second click', () => {
    renderWithRouter(<MeetingSummaryPage />)
    fireEvent.click(screen.getByText('Edit All'))
    fireEvent.click(screen.getByText('Edit All'))
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
})

describe('MeetingSummaryPage — bottom bar actions', () => {
  it('fires showToast("Summary saved as PDF") when Save as PDF is clicked', () => {
    renderWithRouter(<MeetingSummaryPage />)
    fireEvent.click(screen.getByText('Save as PDF'))
    expect(mockShowToast).toHaveBeenCalledWith('Summary saved as PDF')
  })

  it('navigates to "/" when Approve & Go Home is clicked', () => {
    renderWithRouter(<MeetingSummaryPage />)
    fireEvent.click(screen.getByText('Approve & Go Home'))
    expect(mockNavigate).toHaveBeenCalledWith('/')
  })

  it('fires showToast("Summary approved!") when Approve & Go Home is clicked', () => {
    renderWithRouter(<MeetingSummaryPage />)
    fireEvent.click(screen.getByText('Approve & Go Home'))
    expect(mockShowToast).toHaveBeenCalledWith('Summary approved!')
  })
})
