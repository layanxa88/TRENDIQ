import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, fireEvent, within } from '@testing-library/react'
import { renderWithRouter } from './utils'
import TranscriptDashboardPage from '../pages/TranscriptDashboardPage'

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

describe('TranscriptDashboardPage — initial state', () => {
  it('renders the transcript panel with speaker messages', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    expect(screen.getByText('Speaker A')).toBeInTheDocument()
    expect(screen.getByText('Speaker B')).toBeInTheDocument()
    expect(screen.getByText('Speaker C')).toBeInTheDocument()
  })

  it('renders no AI-generated task cards on load', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    expect(screen.queryByText(/FROM TRANSCRIPT/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Include/i)).not.toBeInTheDocument()
  })

  it('shows "0 of 0 Selected" in the bottom bar on load', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    expect(screen.getByText(/0 of 0 Selected/i)).toBeInTheDocument()
  })

  it('renders the Approve & Sync button in disabled state when no tasks are present', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    const approveBtn = screen.getByRole('button', { name: /Approve & Sync to Asana/i })
    expect(approveBtn).toBeDisabled()
  })
})

describe('TranscriptDashboardPage — task creation from transcript', () => {
  function setupSelectionMock(text: string) {
    Object.defineProperty(window, 'getSelection', {
      writable: true,
      value: () => ({
        toString: () => text,
        isCollapsed: false,
        anchorNode: null,
        getRangeAt: () => ({
          getBoundingClientRect: () => ({ left: 100, top: 200, width: 60, height: 20 }),
        }),
        removeAllRanges: vi.fn(),
      }),
    })
  }

  it('shows the Convert to Task popup after text selection in the transcript', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    setupSelectionMock('finalize the color palette')
    const transcriptArea = screen.getByText(/Let's start by reviewing/i).closest('div')!
    fireEvent.mouseUp(transcriptArea)
    expect(screen.getByText('Convert to Task')).toBeInTheDocument()
  })

  it('adds a new task card when Convert to Task is clicked', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    setupSelectionMock('finalize the color palette')
    const transcriptArea = screen.getByText(/Let's start by reviewing/i).closest('div')!
    fireEvent.mouseUp(transcriptArea)
    fireEvent.click(screen.getByText('Convert to Task'))
    // Task text is rendered in a controlled <input>, so use getByDisplayValue
    expect(screen.getByDisplayValue('finalize the color palette')).toBeInTheDocument()
  })

  it('fires showToast("Task added from transcript") after task creation', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    setupSelectionMock('create documentation for the team')
    const transcriptArea = screen.getByText(/Let's start by reviewing/i).closest('div')!
    fireEvent.mouseUp(transcriptArea)
    fireEvent.click(screen.getByText('Convert to Task'))
    expect(mockShowToast).toHaveBeenCalledWith('Task added from transcript')
  })

  it('hides the popup after task is created', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    setupSelectionMock('establish the gray scale')
    const transcriptArea = screen.getByText(/Let's start by reviewing/i).closest('div')!
    fireEvent.mouseUp(transcriptArea)
    fireEvent.click(screen.getByText('Convert to Task'))
    expect(screen.queryByText('Convert to Task')).not.toBeInTheDocument()
  })
})

describe('TranscriptDashboardPage — task interactions', () => {
  function addTask(text = 'test task text') {
    Object.defineProperty(window, 'getSelection', {
      writable: true,
      value: () => ({
        toString: () => text,
        isCollapsed: false,
        anchorNode: null,
        getRangeAt: () => ({
          getBoundingClientRect: () => ({ left: 100, top: 200, width: 60, height: 20 }),
        }),
        removeAllRanges: vi.fn(),
      }),
    })
    const transcriptArea = screen.getByText(/Let's start by reviewing/i).closest('div')!
    fireEvent.mouseUp(transcriptArea)
    fireEvent.click(screen.getByText('Convert to Task'))
  }

  it('Include checkbox toggles the task selection state', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    addTask('task to include')
    const checkbox = screen.getByRole('checkbox')
    expect(checkbox).not.toBeChecked()
    fireEvent.click(checkbox)
    expect(checkbox).toBeChecked()
  })

  it('enables Approve & Sync button when at least one task is included', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    addTask('task for sync')
    const checkbox = screen.getByRole('checkbox')
    fireEvent.click(checkbox)
    const approveBtn = screen.getByRole('button', { name: /Approve & Sync to Asana/i })
    expect(approveBtn).not.toBeDisabled()
  })

  it('removes the task when the Remove button is clicked', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    addTask('task to remove')
    expect(screen.getByDisplayValue('task to remove')).toBeInTheDocument()
    fireEvent.click(screen.getByTitle('Remove task'))
    expect(screen.queryByDisplayValue('task to remove')).not.toBeInTheDocument()
  })

  it('task title input can be edited', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    addTask('original title')
    const input = screen.getByDisplayValue('original title')
    fireEvent.change(input, { target: { value: 'updated title' } })
    expect(screen.getByDisplayValue('updated title')).toBeInTheDocument()
  })
})

describe('TranscriptDashboardPage — Approve & Sync flow', () => {
  function addAndSelectTask(text = 'sync this task') {
    Object.defineProperty(window, 'getSelection', {
      writable: true,
      value: () => ({
        toString: () => text,
        isCollapsed: false,
        anchorNode: null,
        getRangeAt: () => ({
          getBoundingClientRect: () => ({ left: 100, top: 200, width: 60, height: 20 }),
        }),
        removeAllRanges: vi.fn(),
      }),
    })
    const transcriptArea = screen.getByText(/Let's start by reviewing/i).closest('div')!
    fireEvent.mouseUp(transcriptArea)
    fireEvent.click(screen.getByText('Convert to Task'))
    fireEvent.click(screen.getByRole('checkbox'))
  }

  it('does not navigate when Approve & Sync is clicked with no tasks selected', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    const approveBtn = screen.getByRole('button', { name: /Approve & Sync to Asana/i })
    fireEvent.click(approveBtn)
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('navigates to /minutes-verified when tasks are approved', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    addAndSelectTask()
    fireEvent.click(screen.getByRole('button', { name: /Approve & Sync to Asana/i }))
    expect(mockNavigate).toHaveBeenCalledWith('/minutes-verified')
  })

  it('fires showToast with task count when syncing', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    addAndSelectTask()
    fireEvent.click(screen.getByRole('button', { name: /Approve & Sync to Asana/i }))
    expect(mockShowToast).toHaveBeenCalledWith('1 task synced to Asana')
  })

  it('removes synced tasks from the list after approval', () => {
    renderWithRouter(<TranscriptDashboardPage />)
    addAndSelectTask('task to be synced and removed')
    fireEvent.click(screen.getByRole('button', { name: /Approve & Sync to Asana/i }))
    expect(screen.queryByDisplayValue('task to be synced and removed')).not.toBeInTheDocument()
  })
})
