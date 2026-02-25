'use client'

import { useState, useEffect } from 'react'
import { Search, Plus, Edit, Trash2, Eye, Users, Calendar, Globe, Lock, MoreVertical } from 'lucide-react'
import { toast } from 'react-hot-toast'

interface Workspace {
  id: string
  name: string
  description?: string
  isPublic: boolean
  ownerId: string
  createdAt: string
  owner?: {
    id: string
    name: string
  }
  _count?: {
    boards: number
    members: number
  }
}

interface CreateWorkspaceData {
  name: string
  description?: string
  isPublic: boolean
}

interface UpdateWorkspaceData extends CreateWorkspaceData {}

export default function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPublic, setFilterPublic] = useState<'all' | 'public' | 'private'>('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingWorkspace, setEditingWorkspace] = useState<Workspace | null>(null)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)

  const [createFormData, setCreateFormData] = useState<CreateWorkspaceData>({
    name: '',
    description: '',
    isPublic: false
  })

  const [updateFormData, setUpdateFormData] = useState<UpdateWorkspaceData>({
    name: '',
    description: '',
    isPublic: false
  })

  useEffect(() => {
    fetchWorkspaces()
  }, [])

  const fetchWorkspaces = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/workspaces')
      if (!response.ok) throw new Error('Failed to fetch workspaces')
      const data = await response.json()
      setWorkspaces(data)
    } catch (error) {
      toast.error('Failed to load workspaces')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createFormData)
      })
      
      if (!response.ok) throw new Error('Failed to create workspace')
      
      const newWorkspace = await response.json()
      setWorkspaces(prev => [newWorkspace, ...prev])
      setShowCreateModal(false)
      setCreateFormData({ name: '', description: '', isPublic: false })
      toast.success('Workspace created successfully')
    } catch (error) {
      toast.error('Failed to create workspace')
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingWorkspace) return

    try {
      const response = await fetch(`/api/workspaces/${editingWorkspace.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateFormData)
      })
      
      if (!response.ok) throw new Error('Failed to update workspace')
      
      const updatedWorkspace = await response.json()
      setWorkspaces(prev => prev.map(w => w.id === editingWorkspace.id ? updatedWorkspace : w))
      setShowEditModal(false)
      setEditingWorkspace(null)
      toast.success('Workspace updated successfully')
    } catch (error) {
      toast.error('Failed to update workspace')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this workspace?')) return

    try {
      const response = await fetch(`/api/workspaces/${id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) throw new Error('Failed to delete workspace')
      
      setWorkspaces(prev => prev.filter(w => w.id !== id))
      toast.success('Workspace deleted successfully')
    } catch (error) {
      toast.error('Failed to delete workspace')
    }
  }

  const openEditModal = (workspace: Workspace) => {
    setEditingWorkspace(workspace)
    setUpdateFormData({
      name: workspace.name,
      description: workspace.description || '',
      isPublic: workspace.isPublic
    })
    setShowEditModal(true)
    setActiveDropdown(null)
  }

  const filteredWorkspaces = workspaces.filter(workspace => {
    const matchesSearch = workspace.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         workspace.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterPublic === 'all' ||
                         (filterPublic === 'public' && workspace.isPublic) ||
                         (filterPublic === 'private' && !workspace.isPublic)
    return matchesSearch && matchesFilter
  })

  const WorkspaceSkeleton = () => (
    <div className="bg-white border rounded-lg p-6 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="space-y-2 flex-1">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
        <div className="h-6 w-6 bg-gray-200 rounded"></div>
      </div>
      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-1">
          <div className="h-4 w-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded w-8"></div>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-4 w-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded w-8"></div>
        </div>
        <div className="h-4 bg-gray-200 rounded w-20"></div>
      </div>
    </div>
  )

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Workspaces</h1>
        <p className="text-gray-600">Manage your workspaces and collaborate with your team</p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search workspaces..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <select
          value={filterPublic}
          onChange={(e) => setFilterPublic(e.target.value as 'all' | 'public' | 'private')}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Workspaces</option>
          <option value="public">Public Only</option>
          <option value="private">Private Only</option>
        </select>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Create Workspace
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <WorkspaceSkeleton key={i} />
          ))}
        </div>
      ) : filteredWorkspaces.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <Users className="h-12 w-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || filterPublic !== 'all' ? 'No workspaces found' : 'No workspaces yet'}
          </h3>
          <p className="text-gray-500 mb-4">
            {searchTerm || filterPublic !== 'all'
              ? 'Try adjusting your search or filter criteria'
              : 'Get started by creating your first workspace'
            }
          </p>
          {!searchTerm && filterPublic === 'all' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Workspace
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredWorkspaces.map((workspace) => (
            <div key={workspace.id} className="bg-white border rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {workspace.name}
                    </h3>
                    {workspace.isPublic ? (
                      <Globe className="h-4 w-4 text-green-500" />
                    ) : (
                      <Lock className="h-4 w-4 text-gray-500" />
                    )}
                  </div>
                  {workspace.description && (
                    <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                      {workspace.description}
                    </p>
                  )}
                </div>
                
                <div className="relative">
                  <button
                    onClick={() => setActiveDropdown(activeDropdown === workspace.id ? null : workspace.id)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <MoreVertical className="h-4 w-4 text-gray-500" />
                  </button>
                  
                  {activeDropdown === workspace.id && (
                    <div className="absolute right-0 mt-1 w-48 bg-white border rounded-lg shadow-lg z-10">
                      <button
                        onClick={() => openEditModal(workspace)}
                        className="flex items-center gap-2 w-full px-4 py-2 text-left text-sm hover:bg-gray-50"
                      >
                        <Edit className="h-4 w-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(workspace.id)}
                        className="flex items-center gap-2 w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-4 text-sm text-gray-500">
                {workspace._count && (
                  <>
                    <div className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      <span>{workspace._count.boards} boards</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{workspace._count.members} members</span>
                    </div>
                  </>
                )}
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(workspace.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Create Workspace</h2>
            <form onSubmit={handleCreate}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={createFormData.name}
                    onChange={(e) => setCreateFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter workspace name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={createFormData.description}
                    onChange={(e) => setCreateFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter workspace description"
                    rows={3}
                  />
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isPublic"
                    checked={create