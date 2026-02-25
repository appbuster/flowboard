'use client'

import React, { useState, useEffect } from 'react'
import { Plus, Search, Filter, Edit, Trash2, Calendar, Hash, FileText, Folder } from 'lucide-react'
import { toast } from 'react-hot-toast'

interface Column {
  id: string
  title: string
  position: number
  boardId: string
  createdAt: Date
}

interface Board {
  id: string
  name: string
}

export default function ColumnsPage() {
  const [columns, setColumns] = useState<Column[]>([])
  const [boards, setBoards] = useState<Board[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterBoardId, setFilterBoardId] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedColumn, setSelectedColumn] = useState<Column | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    position: 0,
    boardId: ''
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchColumns()
    fetchBoards()
  }, [])

  const fetchColumns = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/columns')
      if (response.ok) {
        const data = await response.json()
        setColumns(data.map((col: any) => ({
          ...col,
          createdAt: new Date(col.createdAt)
        })))
      } else {
        toast.error('Failed to fetch columns')
      }
    } catch (error) {
      toast.error('Error loading columns')
    } finally {
      setLoading(false)
    }
  }

  const fetchBoards = async () => {
    try {
      const response = await fetch('/api/boards')
      if (response.ok) {
        const data = await response.json()
        setBoards(data)
      }
    } catch (error) {
      console.error('Error loading boards:', error)
    }
  }

  const filteredColumns = columns.filter(column => {
    const matchesSearch = column.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesBoard = !filterBoardId || column.boardId === filterBoardId
    return matchesSearch && matchesBoard
  })

  const resetForm = () => {
    setFormData({
      title: '',
      position: 0,
      boardId: ''
    })
  }

  const handleCreate = async () => {
    if (!formData.title.trim() || !formData.boardId) {
      toast.error('Title and board are required')
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch('/api/columns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          position: Number(formData.position)
        }),
      })

      if (response.ok) {
        const newColumn = await response.json()
        setColumns(prev => [...prev, {
          ...newColumn,
          createdAt: new Date(newColumn.createdAt)
        }])
        setShowCreateModal(false)
        resetForm()
        toast.success('Column created successfully')
      } else {
        const error = await response.json()
        toast.error(error.message || 'Failed to create column')
      }
    } catch (error) {
      toast.error('Error creating column')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (column: Column) => {
    setSelectedColumn(column)
    setFormData({
      title: column.title,
      position: column.position,
      boardId: column.boardId
    })
    setShowEditModal(true)
  }

  const handleUpdate = async () => {
    if (!formData.title.trim() || !formData.boardId || !selectedColumn) {
      toast.error('Title and board are required')
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch(`/api/columns/${selectedColumn.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          position: Number(formData.position)
        }),
      })

      if (response.ok) {
        const updatedColumn = await response.json()
        setColumns(prev => prev.map(col => 
          col.id === selectedColumn.id 
            ? { ...updatedColumn, createdAt: new Date(updatedColumn.createdAt) }
            : col
        ))
        setShowEditModal(false)
        setSelectedColumn(null)
        resetForm()
        toast.success('Column updated successfully')
      } else {
        const error = await response.json()
        toast.error(error.message || 'Failed to update column')
      }
    } catch (error) {
      toast.error('Error updating column')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this column? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/columns/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setColumns(prev => prev.filter(col => col.id !== id))
        toast.success('Column deleted successfully')
      } else {
        const error = await response.json()
        toast.error(error.message || 'Failed to delete column')
      }
    } catch (error) {
      toast.error('Error deleting column')
    }
  }

  const getBoardName = (boardId: string) => {
    const board = boards.find(b => b.id === boardId)
    return board?.name || 'Unknown Board'
  }

  const ColumnSkeleton = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-8 bg-gray-200 rounded"></div>
          <div className="h-8 w-8 bg-gray-200 rounded"></div>
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
      </div>
    </div>
  )

  const Modal = ({ 
    isOpen, 
    onClose, 
    title, 
    onSubmit 
  }: { 
    isOpen: boolean
    onClose: () => void
    title: string
    onSubmit: () => void
  }) => {
    if (!isOpen) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg max-w-md w-full p-6">
          <h3 className="text-lg font-semibold mb-4">{title}</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter column title"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Board *
              </label>
              <select
                value={formData.boardId}
                onChange={(e) => setFormData(prev => ({ ...prev, boardId: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select a board</option>
                {boards.map((board) => (
                  <option key={board.id} value={board.id}>
                    {board.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Position
              </label>
              <input
                type="number"
                value={formData.position}
                onChange={(e) => setFormData(prev => ({ ...prev, position: Number(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
                min="0"
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              onClick={onSubmit}
              disabled={submitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Columns</h1>
              <p className="text-gray-600 mt-1">Manage your board columns</p>
            </div>
            <button
              onClick={() => {
                resetForm()
                setShowCreateModal(true)
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Column
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search columns..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="sm:w-64">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <select
                  value={filterBoardId}
                  onChange={(e) => setFilterBoardId(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="">All boards</option>
                  {boards.map((board) => (
                    <option key={board.id} value={board.id}>
                      {board.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <ColumnSkeleton key={i} />
            ))}
          </div>
        ) : filteredColumns.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm || filterBoardId ? 'No columns found' : 'No columns yet'}
              </h3>
              <p className="text-gray-500 mb-6">
                {searchTerm || filterBoardId 
                  ? 'Try adjusting your search or filter criteria'
                  : 'Get started by creating your first column'
                }
              </p>
              {!searchTerm && !filterBoardId && (
                <button
                  onClick={() => {
                    resetForm()
                    setShowCreateModal(true)
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <Plus