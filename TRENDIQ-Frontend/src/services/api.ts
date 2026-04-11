const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1'

function getToken(): string {
  return localStorage.getItem('token') || ''
}

function getHeaders(contentType = true): Record<string, string> {
  const headers: Record<string, string> = {}
  const token = getToken()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  if (contentType) {
    headers['Content-Type'] = 'application/json'
  }
  return headers
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
    throw new Error('Session expired. Please login again.')
  }

  const text = await response.text()
  let data: any
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(`Server returned non-JSON response (${response.status})`)
  }

  if (!response.ok || !data.success) {
    throw new Error(data.message || `Server error (${response.status})`)
  }

  return data.data as T
}

// ==================== Auth API ====================
export interface AuthResponse {
  token: string
  user: {
    id: string
    name: string
    email: string
    role: string
  }
}

export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    return handleResponse<AuthResponse>(res)
  },

  register: async (name: string, email: string, password: string): Promise<AuthResponse> => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
    return handleResponse<AuthResponse>(res)
  },

  me: async (): Promise<AuthResponse['user']> => {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getHeaders(),
    })
    return handleResponse<AuthResponse['user']>(res)
  },
}

// ==================== Meetings API ====================
export interface Meeting {
  id: string
  title: string
  description?: string
  category?: string
  date: string
  expiryDate?: string
  status: 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED'
  createdAt: string
  updatedAt: string
  userId: string
}

export interface CreateMeetingData {
  title: string
  description?: string
  category?: string
  date: string
  expiryDate?: string
}

export const meetingsApi = {
  list: async (): Promise<Meeting[]> => {
    const res = await fetch(`${API_BASE_URL}/meetings`, {
      headers: getHeaders(),
    })
    return handleResponse<Meeting[]>(res)
  },

  listActive: async (): Promise<Meeting[]> => {
    const res = await fetch(`${API_BASE_URL}/meetings/active`, {
      headers: getHeaders(),
    })
    return handleResponse<Meeting[]>(res)
  },

  listExpired: async (): Promise<Meeting[]> => {
    const res = await fetch(`${API_BASE_URL}/meetings/expired`, {
      headers: getHeaders(),
    })
    return handleResponse<Meeting[]>(res)
  },

  getById: async (id: string): Promise<Meeting> => {
    const res = await fetch(`${API_BASE_URL}/meetings/${id}`, {
      headers: getHeaders(),
    })
    return handleResponse<Meeting>(res)
  },

  create: async (data: CreateMeetingData): Promise<Meeting> => {
    const res = await fetch(`${API_BASE_URL}/meetings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    return handleResponse<Meeting>(res)
  },

  update: async (id: string, data: Partial<CreateMeetingData>): Promise<Meeting> => {
    const res = await fetch(`${API_BASE_URL}/meetings/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    return handleResponse<Meeting>(res)
  },

  delete: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE_URL}/meetings/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    await handleResponse<void>(res)
  },
}

// ==================== Transcript API ====================
export interface Transcript {
  id: string
  meetingId: string
  content: string
  source: string
  createdAt: string
  updatedAt: string
}

export const transcriptApi = {
  create: async (meetingId: string, content: string): Promise<Transcript> => {
    const res = await fetch(`${API_BASE_URL}/meetings/${meetingId}/transcript`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ content }),
    })
    return handleResponse<Transcript>(res)
  },

  processWithSpeakers: async (content: string, segments?: any[]): Promise<any> => {
    const res = await fetch(`${API_BASE_URL}/transcripts/process`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ content, segments }),
    })
    return handleResponse<any>(res)
  },

  renameSpeakers: async (speakerMap: Record<string, string>): Promise<any> => {
    const res = await fetch(`${API_BASE_URL}/transcripts/rename-speakers`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ speakerMap }),
    })
    return handleResponse<any>(res)
  },
}

// ==================== Summary API ====================
export interface Summary {
  id: string
  meetingId: string
  content: string
  generatedBy: string
  createdAt: string
  updatedAt: string
}

export const summaryApi = {
  create: async (meetingId: string, content?: string): Promise<Summary> => {
    const res = await fetch(`${API_BASE_URL}/meetings/${meetingId}/summary`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(content ? { content } : {}),
    })
    return handleResponse<Summary>(res)
  },
}

// ==================== Tasks API ====================
export type TaskStatus = 'PENDING' | 'APPROVED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED'
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH'

export interface Task {
  id: string
  meetingId: string
  title: string
  description?: string
  assigneeName?: string
  dueDate?: string
  status: TaskStatus
  priority: Priority
  approved: boolean
  exportedToAsana: boolean
  assigneeParticipantId?: string
  createdAt: string
  updatedAt: string
}

export interface CreateTaskData {
  title: string
  description?: string
  assigneeName?: string
  dueDate?: string
  priority?: Priority
}

export const tasksApi = {
  listByMeeting: async (meetingId: string): Promise<Task[]> => {
    const res = await fetch(`${API_BASE_URL}/meetings/${meetingId}/tasks`, {
      headers: getHeaders(),
    })
    return handleResponse<Task[]>(res)
  },

  create: async (meetingId: string, tasks: CreateTaskData[]): Promise<Task[]> => {
    const res = await fetch(`${API_BASE_URL}/meetings/${meetingId}/tasks`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ tasks }),
    })
    return handleResponse<Task[]>(res)
  },

  update: async (taskId: string, data: Partial<CreateTaskData> & { status?: TaskStatus; approved?: boolean }): Promise<Task> => {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    return handleResponse<Task>(res)
  },

  delete: async (taskId: string): Promise<void> => {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    await handleResponse<void>(res)
  },
}

// ==================== Meeting Analysis API ====================
export interface AnalysisResult {
  meetingId: string
  status: string
  message: string
  transcript?: { content: string; speakers: string[] }
  summary?: string
  tasks?: { title: string; assignee: string }[]
}

export const analysisApi = {
  analyzeRecording: async (options: {
    file?: File | null
    recordingLink?: string
    meetingTitle?: string
    language?: string
  }): Promise<AnalysisResult> => {
    const { file, recordingLink, meetingTitle, language } = options

    if (file) {
      const form = new FormData()
      form.append('file', file)
      if (meetingTitle) form.append('meetingTitle', meetingTitle)
      if (recordingLink) form.append('recordingLink', recordingLink)
      form.append('language', language || 'ar')

      const res = await fetch(`${API_BASE_URL}/meetings/analyze`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: form,
      })
      return handleResponse<AnalysisResult>(res)
    }

    if (recordingLink) {
      const res = await fetch(`${API_BASE_URL}/meetings/analyze`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ recordingLink, meetingTitle, language: language || 'ar' }),
      })
      return handleResponse<AnalysisResult>(res)
    }

    throw new Error('Please provide a recording file or a recording link.')
  },
}

// ==================== Health Check ====================
export const healthApi = {
  check: async (): Promise<{ status: string; timestamp?: string }> => {
    const res = await fetch(`${API_BASE_URL.replace('/api/v1', '')}/health`)
    if (!res.ok) throw new Error('Server is not responding')
    return res.json()
  },
}

export { API_BASE_URL }
export default {
  auth: authApi,
  meetings: meetingsApi,
  transcript: transcriptApi,
  summary: summaryApi,
  tasks: tasksApi,
  analysis: analysisApi,
  health: healthApi,
}
