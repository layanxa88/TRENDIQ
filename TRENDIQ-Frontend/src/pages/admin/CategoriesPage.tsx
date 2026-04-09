import React, { useEffect, useState, useCallback } from 'react'
import {
  FolderOpen, Search, Plus, Trash2, Edit2, Check, X,
  RefreshCw, Tag, MoreHorizontal
} from 'lucide-react'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' })

// Default categories
const DEFAULT_CATEGORIES = [
  'Daily Standup',
  'CEO Meeting',
  'Cross Department',
  'Sprint Planning',
  '1:1 Meeting',
  'Client Meeting',
]

interface Category {
  id: string
  name: string
  description: string | null
  color: string
  meetingCount: number
  isDefault: boolean
  createdAt: string
}

const CATEGORY_COLORS = [
  { name: 'Blue', value: '#3B82F6', bg: 'bg-blue-100', text: 'text-blue-700' },
  { name: 'Green', value: '#10B981', bg: 'bg-green-100', text: 'text-green-700' },
  { name: 'Purple', value: '#8B5CF6', bg: 'bg-purple-100', text: 'text-purple-700' },
  { name: 'Orange', value: '#F59E0B', bg: 'bg-orange-100', text: 'text-orange-700' },
  { name: 'Red', value: '#EF4444', bg: 'bg-red-100', text: 'text-red-700' },
  { name: 'Pink', value: '#EC4899', bg: 'bg-pink-100', text: 'text-pink-700' },
  { name: 'Teal', value: '#14B8A6', bg: 'bg-teal-100', text: 'text-teal-700' },
  { name: 'Gray', value: '#6B7280', bg: 'bg-gray-100', text: 'text-gray-700' },
]

const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  
  // Form state
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryDesc, setNewCategoryDesc] = useState('')
  const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0].value)

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    try {
      // For now, use local storage or mock data
      // In production, this would call: ${API}/admin/categories
      const stored = localStorage.getItem('meetingCategories')
      if (stored) {
        setCategories(JSON.parse(stored))
      } else {
        // Initialize with defaults
        const defaults: Category[] = DEFAULT_CATEGORIES.map((name, idx) => ({
          id: `default-${idx}`,
          name,
          description: null,
          color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length].value,
          meetingCount: 0,
          isDefault: true,
          createdAt: new Date().toISOString(),
        }))
        setCategories(defaults)
        localStorage.setItem('meetingCategories', JSON.stringify(defaults))
      }
    } catch {
      // Silent error
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchCategories() }, [fetchCategories])

  const handleAdd = () => {
    if (!newCategoryName.trim()) return
    
    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name: newCategoryName.trim(),
      description: newCategoryDesc.trim() || null,
      color: selectedColor,
      meetingCount: 0,
      isDefault: false,
      createdAt: new Date().toISOString(),
    }
    
    const updated = [...categories, newCategory]
    setCategories(updated)
    localStorage.setItem('meetingCategories', JSON.stringify(updated))
    
    // Reset form
    setNewCategoryName('')
    setNewCategoryDesc('')
    setSelectedColor(CATEGORY_COLORS[0].value)
    setShowAddModal(false)
  }

  const handleEdit = (id: string, newName: string) => {
    const updated = categories.map(c => 
      c.id === id ? { ...c, name: newName.trim() } : c
    )
    setCategories(updated)
    localStorage.setItem('meetingCategories', JSON.stringify(updated))
    setEditingId(null)
  }

  const handleDelete = (id: string) => {
    const updated = categories.filter(c => c.id !== id)
    setCategories(updated)
    localStorage.setItem('meetingCategories', JSON.stringify(updated))
    setDeleteConfirm(null)
  }

  const handleResetDefaults = () => {
    const defaults: Category[] = DEFAULT_CATEGORIES.map((name, idx) => ({
      id: `default-${idx}`,
      name,
      description: null,
      color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length].value,
      meetingCount: 0,
      isDefault: true,
      createdAt: new Date().toISOString(),
    }))
    setCategories(defaults)
    localStorage.setItem('meetingCategories', JSON.stringify(defaults))
  }

  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  const getColorClass = (colorValue: string) => {
    const color = CATEGORY_COLORS.find(c => c.value === colorValue)
    return color || CATEGORY_COLORS[7] // default gray
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#1a2b4f]">Meeting Categories</h1>
          <p className="text-sm text-gray-500 mt-1">Manage meeting types and categories across the platform.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Tag className="w-4 h-4" />
          {categories.length} categories
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 uppercase">Total Categories</p>
          <p className="text-2xl font-bold text-[#1a2b4f]">{categories.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 uppercase">Default</p>
          <p className="text-2xl font-bold text-blue-600">
            {categories.filter(c => c.isDefault).length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 uppercase">Custom</p>
          <p className="text-2xl font-bold text-green-600">
            {categories.filter(c => !c.isDefault).length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 uppercase">In Use</p>
          <p className="text-2xl font-bold text-purple-600">
            {categories.filter(c => c.meetingCount > 0).length}
          </p>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        <div className="p-5 border-b border-gray-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search categories..."
              value={search} 
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-colors" 
            />
          </div>
          <button 
            onClick={fetchCategories}
            className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={handleResetDefaults}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-100 transition-colors"
          >
            Reset Defaults
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-green-500 text-white rounded-xl text-sm font-medium hover:bg-green-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </button>
        </div>

        {/* Categories List */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Category</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Color</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Type</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Meetings</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Created</th>
                <th className="text-right text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-sm text-gray-400">
                    <RefreshCw className="w-4 h-4 animate-spin inline mr-2" />
                    Loading...
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-sm text-gray-400">
                    <FolderOpen className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    No categories found
                  </td>
                </tr>
              ) : (
                filteredCategories.map((category) => {
                  const colorClass = getColorClass(category.color)
                  return (
                    <tr key={category.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        {editingId === category.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              defaultValue={category.name}
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  handleEdit(category.id, e.currentTarget.value)
                                } else if (e.key === 'Escape') {
                                  setEditingId(null)
                                }
                              }}
                              className="px-2 py-1 border border-gray-300 rounded text-sm outline-none focus:border-green-500"
                            />
                            <button 
                              onClick={() => handleEdit(category.id, (document.querySelector('input') as HTMLInputElement)?.value || category.name)}
                              className="p-1 text-green-600 hover:bg-green-50 rounded"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setEditingId(null)}
                              className="p-1 text-gray-400 hover:bg-gray-100 rounded"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${colorClass.bg} ${colorClass.text}`}>
                              {category.name}
                            </span>
                            {category.description && (
                              <span className="text-xs text-gray-400">{category.description}</span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-4 h-4 rounded-full border border-gray-200"
                            style={{ backgroundColor: category.color }}
                          />
                          <span className="text-xs text-gray-500">{colorClass.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {category.isDefault ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-medium bg-blue-50 text-blue-600">
                            Default
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-medium bg-green-50 text-green-600">
                            Custom
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-900 font-medium">
                          {category.meetingCount}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-gray-500">
                          {new Date(category.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button 
                            onClick={() => setEditingId(category.id)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {!category.isDefault && (
                            deleteConfirm === category.id ? (
                              <div className="flex items-center gap-1">
                                <button 
                                  onClick={() => handleDelete(category.id)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => setDeleteConfirm(null)}
                                  className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button 
                                onClick={() => setDeleteConfirm(category.id)}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-[#1a2b4f] mb-4">Add New Category</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category Name *</label>
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g., Team Retrospective"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-green-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  value={newCategoryDesc}
                  onChange={(e) => setNewCategoryDesc(e.target.value)}
                  placeholder="Optional description..."
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-green-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setSelectedColor(color.value)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        selectedColor === color.value ? 'border-gray-900 scale-110' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={!newCategoryName.trim()}
                className="flex-1 px-4 py-2.5 bg-green-500 text-white rounded-xl text-sm font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CategoriesPage
