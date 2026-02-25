'use client'

import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  Download, 
  Trash2, 
  Edit, 
  Calendar,
  File,
  FileImage,
  FileVideo,
  FileAudio,
  Archive,
  X,
  Upload
} from 'lucide-react'
import { toast } from 'react-hot-toast'

interface Attachment {
  id: string
  filename: string
  fileUrl: string
  fileSize: number
  mimeType: string
  taskId: string
  uploadedAt: Date
}

interface Task {
  id: string
  title: string
}

export default function AttachmentsPage() {
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterTaskId, setFilterTaskId] = useState('')
  const [filterMimeType, setFilterMimeType] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingAttachment, setEditingAttachment] = useState<Attachment | null>(null)
  const [formData, setFormData] = useState({
    filename: '',
    fileUrl: '',
    fileSize: 0,
    mimeType: '',
    taskId: ''
  })

  useEffect(() => {
    fetchAttachments()
    fetchTasks()
  }, [])

  const fetchAttachments = async () => {
    try {
      setLoading(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      const mockAttachments: Attachment[] = [
        {
          id: '1',
          filename: 'project-requirements.pdf',
          fileUrl: '/files/project-requirements.pdf',
          fileSize: 2048576,
          mimeType: 'application/pdf',
          taskId: '1',
          uploadedAt: new Date('2024-01-15T10:30:00Z')
        },
        {
          id: '2',
          filename: 'design-mockup.png',
          fileUrl: '/files/design-mockup.png',
          fileSize: 1024000,
          mimeType: 'image/png',
          taskId: '2',
          uploadedAt: new Date('2024-01-14T14:20:00Z')
        },
        {
          id: '3',
          filename: 'meeting-recording.mp4',
          fileUrl: '/files/meeting-recording.mp4',
          fileSize: 52428800,
          mimeType: 'video/mp4',
          taskId: '1',
          uploadedAt: new Date('2024-01-13T16:45:00Z')
        }
      ]
      setAttachments(mockAttachments)
    } catch (error) {
      toast.error('Failed to fetch attachments')
    } finally {
      setLoading(false)
    }
  }

  const fetchTasks = async () => {
    try {
      const mockTasks: Task[] = [
        { id: '1', title: 'Project Planning' },
        { id: '2', title: 'UI Design' },
        { id: '3', title: 'Development' }
      ]
      setTasks(mockTasks)
    } catch (error) {
      toast.error('Failed to fetch tasks')
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const newAttachment: Attachment = {
        id: Date.now().toString(),
        ...formData,
        uploadedAt: new Date()
      }
      setAttachments([...attachments, newAttachment])
      setIsCreateModalOpen(false)
      setFormData({ filename: '', fileUrl: '', fileSize: 0, mimeType: '', taskId: '' })
      toast.success('Attachment created successfully')
    } catch (error) {
      toast.error('Failed to create attachment')
    }
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingAttachment) return
    
    try {
      const updatedAttachment: Attachment = {
        ...editingAttachment,
        ...formData
      }
      setAttachments(attachments.map(attachment => 
        attachment.id === editingAttachment.id ? updatedAttachment : attachment
      ))
      setIsEditModalOpen(false)
      setEditingAttachment(null)
      setFormData({ filename: '', fileUrl: '', fileSize: 0, mimeType: '', taskId: '' })
      toast.success('Attachment updated successfully')
    } catch (error) {
      toast.error('Failed to update attachment')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this attachment?')) return
    
    try {
      setAttachments(attachments.filter(attachment => attachment.id !== id))
      toast.success('Attachment deleted successfully')
    } catch (error) {
      toast.error('Failed to delete attachment')
    }
  }

  const openEditModal = (attachment: Attachment) => {
    setEditingAttachment(attachment)
    setFormData({
      filename: attachment.filename,
      fileUrl: attachment.fileUrl,
      fileSize: attachment.fileSize,
      mimeType: attachment.mimeType,
      taskId: attachment.taskId
    })
    setIsEditModalOpen(true)
  }

  const filteredAttachments = attachments.filter(attachment => {
    const matchesSearch = attachment.filename.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTask = !filterTaskId || attachment.taskId === filterTaskId
    const matchesMimeType = !filterMimeType || attachment.mimeType.startsWith(filterMimeType)
    return matchesSearch && matchesTask && matchesMimeType
  })

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return FileImage
    if (mimeType.startsWith('video/')) return FileVideo
    if (mimeType.startsWith('audio/')) return FileAudio
    if (mimeType.includes('zip') || mimeType.includes('rar')) return Archive
    return FileText
  }

  const getTaskTitle = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId)
    return task ? task.title : 'Unknown Task'
  }

  const LoadingSkeleton = () => (
    <div className="space-y-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gray-200 rounded animate-pulse"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
                <div className="h-3 bg-gray-200 rounded w-32 animate-pulse"></div>
              </div>
            </div>
            <div className="flex space-x-2">
              <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
              <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
              <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Attachments</h1>
          <p className="mt-2 text-gray-600">Manage your file attachments</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search attachments..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-64"
                  />
                </div>
                
                <select
                  value={filterTaskId}
                  onChange={(e) => setFilterTaskId(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Tasks</option>
                  {tasks.map(task => (
                    <option key={task.id} value={task.id}>{task.title}</option>
                  ))}
                </select>

                <select
                  value={filterMimeType}
                  onChange={(e) => setFilterMimeType(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Types</option>
                  <option value="image/">Images</option>
                  <option value="video/">Videos</option>
                  <option value="audio/">Audio</option>
                  <option value="application/pdf">PDF</option>
                </select>
              </div>

              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Attachment
              </button>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <LoadingSkeleton />
            ) : filteredAttachments.length === 0 ? (
              <div className="text-center py-12">
                <File className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No attachments</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm || filterTaskId || filterMimeType ? 'No attachments match your filters.' : 'Get started by uploading your first attachment.'}
                </p>
                {!searchTerm && !filterTaskId && !filterMimeType && (
                  <div className="mt-6">
                    <button
                      onClick={() => setIsCreateModalOpen(true)}
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Attachment
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAttachments.map((attachment) => {
                  const FileIcon = getFileIcon(attachment.mimeType)
                  return (
                    <div key={attachment.id} className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="p-2 bg-blue-50 rounded-lg">
                            <FileIcon className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-sm font-medium text-gray-900">{attachment.filename}</h3>
                            <div className="mt-1 text-xs text-gray-500 space-x-4">
                              <span>{formatFileSize(attachment.fileSize)}</span>
                              <span>•</span>
                              <span>{attachment.mimeType}</span>
                              <span>•</span>
                              <span>{getTaskTitle(attachment.taskId)}</span>
                              <span>•</span>
                              <span>{attachment.uploadedAt.toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => window.open(attachment.fileUrl, '_blank')}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(attachment)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(attachment.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50