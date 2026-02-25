'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Edit, Trash2, Filter, X, Palette } from 'lucide-react'

interface Label {
  id: string
  name: string
  color: string
  boardId: string
}

interface Board {
  id: string
  name: string
}

export default function LabelsPage() {
  const [labels, setLabels] = useState<Label[]>([])
  const [boards, setBoards] = useState<Board[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedBoard, setSelectedBoard] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingLabel, setEditingLabel] = useState<Label | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    color: '#3B82F6',
    boardId: ''
  })

  const colors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B',
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
  ]

  useEffect(() => {
    fetchLabels()
    fetchBoards()
  }, [])

  const fetchLabels = async () => {
    try {
      setLoading(true)
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      const mockLabels: Label[] = [
        { id: '1', name: 'Bug', color: '#EF4444', boardId: '1' },
        { id: '2', name: 'Feature', color: '#10B981', boardId: '1' },
        { id: '3', name: 'Documentation', color: '#3B82F6', boardId: '2' },
        { id: '4', name: 'Priority', color: '#F59E0B', boardId: '1' }
      ]
      setLabels(mockLabels)
    } catch (error) {
      showToast('Failed to fetch labels', 'error')
    } finally {
      setLoading(false)
    }
  }

  const fetchBoards = async () => {
    try {
      // Mock API call
      const mockBoards: Board[] = [
        { id: '1', name: 'Development Board' },
        { id: '2', name: 'Marketing Board' },
        { id: '3', name: 'Design Board' }
      ]
      setBoards(mockBoards)
    } catch (error) {
      showToast('Failed to fetch boards', 'error')
    }
  }

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingLabel) {
        // Mock update API call
        await new Promise(resolve => setTimeout(resolve, 500))
        setLabels(labels.map(label => 
          label.id === editingLabel.id 
            ? { ...label, ...formData }
            : label
        ))
        showToast('Label updated successfully', 'success')
      } else {
        // Mock create API call
        await new Promise(resolve => setTimeout(resolve, 500))
        const newLabel: Label = {
          id: Date.now().toString(),
          ...formData
        }
        setLabels([...labels, newLabel])
        showToast('Label created successfully', 'success')
      }
      resetForm()
    } catch (error) {
      showToast('Failed to save label', 'error')
    }
  }

  const handleEdit = (label: Label) => {
    setEditingLabel(label)
    setFormData({
      name: label.name,
      color: label.color,
      boardId: label.boardId
    })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    try {
      // Mock delete API call
      await new Promise(resolve => setTimeout(resolve, 500))
      setLabels(labels.filter(label => label.id !== id))
      showToast('Label deleted successfully', 'success')
    } catch (error) {
      showToast('Failed to delete label', 'error')
    }
  }

  const resetForm = () => {
    setFormData({ name: '', color: '#3B82F6', boardId: '' })
    setEditingLabel(null)
    setShowForm(false)
  }

  const filteredLabels = labels.filter(label => {
    const matchesSearch = label.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesBoard = !selectedBoard || label.boardId === selectedBoard
    return matchesSearch && matchesBoard
  })

  const getBoardName = (boardId: string) => {
    return boards.find(board => board.id === boardId)?.name || 'Unknown Board'
  }

  const LabelSkeleton = () => (
    <div className="bg-white rounded-lg border p-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-4 h-4 bg-gray-200 rounded"></div>
          <div>
            <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-32"></div>
          </div>
        </div>
        <div className="flex space-x-2">
          <div className="w-8 h-8 bg-gray-200 rounded"></div>
          <div className="w-8 h-8 bg-gray-200 rounded"></div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {toast && (
        <div className={`fixed top-4 right-4 p-4 rounded-lg text-white z-50 ${
          toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`}>
          {toast.message}
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Labels</h1>
          <p className="text-gray-600">Manage your project labels</p>
        </div>

        <div className="bg-white rounded-lg shadow mb-6 p-4 md:p-6">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search labels..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={selectedBoard}
                  onChange={(e) => setSelectedBoard(e.target.value)}
                  className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Boards</option>
                  {boards.map(board => (
                    <option key={board.id} value={board.id}>{board.name}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => setShowForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Label</span>
              </button>
            </div>
          </div>

          {showForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-40">
              <div className="bg-white rounded-lg w-full max-w-md">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">
                      {editingLabel ? 'Edit Label' : 'Create Label'}
                    </h3>
                    <button
                      onClick={resetForm}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Name *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Color *
                      </label>
                      <div className="flex gap-2 mb-2">
                        {colors.map(color => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setFormData({ ...formData, color })}
                            className={`w-8 h-8 rounded-full border-2 ${
                              formData.color === color ? 'border-gray-800' : 'border-gray-300'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <input
                        type="color"
                        value={formData.color}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                        className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Board *
                      </label>
                      <select
                        value={formData.boardId}
                        onChange={(e) => setFormData({ ...formData, boardId: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        <option value="">Select a board</option>
                        {boards.map(board => (
                          <option key={board.id} value={board.id}>{board.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-3 pt-4">
                      <button
                        type="submit"
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        {editingLabel ? 'Update' : 'Create'}
                      </button>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-4">
          {loading ? (
            Array(6).fill(0).map((_, index) => <LabelSkeleton key={index} />)
          ) : filteredLabels.length === 0 ? (
            <div className="bg-white rounded-lg border p-12 text-center">
              <Palette className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No labels found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedBoard ? 
                  'Try adjusting your search or filters.' : 
                  'Get started by creating your first label.'
                }
              </p>
              {!searchTerm && !selectedBoard && (
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Create Label
                </button>
              )}
            </div>
          ) : (
            filteredLabels.map(label => (
              <div key={label.id} className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: label.color }}
                    ></div>
                    <div>
                      <h3 className="font-medium text-gray-900">{label.name}</h3>
                      <p className="text-sm text-gray-600">{getBoardName(label.boardId)}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(label)}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(label.id)}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash