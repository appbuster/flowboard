'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Filter, Edit, Trash2, MessageSquare, Calendar, User, FileText } from 'lucide-react'
import { toast } from 'sonner'

interface Comment {
  id: string
  content: string
  taskId: string
  authorId: string
  createdAt: Date
  task?: {
    id: string
    title: string
  }
  author?: {
    id: string
    name: string
    email: string
  }
}

interface CommentFormData {
  content: string
  taskId: string
  authorId: string
}

const CommentSkeleton = () => (
  <div className="bg-white border border-gray-200 rounded-lg p-6 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
        <div>
          <div className="h-4 bg-gray-200 rounded w-24 mb-1"></div>
          <div className="h-3 bg-gray-200 rounded w-32"></div>
        </div>
      </div>
      <div className="h-3 bg-gray-200 rounded w-20"></div>
    </div>
    <div className="space-y-2 mb-4">
      <div className="h-4 bg-gray-200 rounded w-full"></div>
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
    </div>
    <div className="h-3 bg-gray-200 rounded w-32"></div>
  </div>
)

const EmptyState = ({ onCreateNew }: { onCreateNew: () => void }) => (
  <div className="text-center py-16 bg-white border border-gray-200 rounded-lg">
    <MessageSquare className="mx-auto h-16 w-16 text-gray-400 mb-4" />
    <h3 className="text-lg font-semibold text-gray-900 mb-2">No comments found</h3>
    <p className="text-gray-600 mb-6 max-w-sm mx-auto">
      Get started by creating your first comment to begin conversations.
    </p>
    <button
      onClick={onCreateNew}
      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center space-x-2"
    >
      <Plus className="h-4 w-4" />
      <span>Add Comment</span>
    </button>
  </div>
)

const CommentForm = ({ 
  comment, 
  onSubmit, 
  onCancel, 
  loading 
}: { 
  comment?: Comment
  onSubmit: (data: CommentFormData) => void
  onCancel: () => void
  loading: boolean
}) => {
  const [formData, setFormData] = useState<CommentFormData>({
    content: comment?.content || '',
    taskId: comment?.taskId || '',
    authorId: comment?.authorId || '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {comment ? 'Edit Comment' : 'New Comment'}
          </h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content *
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
              placeholder="Enter comment content"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Task ID *
            </label>
            <input
              type="text"
              value={formData.taskId}
              onChange={(e) => setFormData({ ...formData, taskId: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter task ID"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Author ID *
            </label>
            <input
              type="text"
              value={formData.authorId}
              onChange={(e) => setFormData({ ...formData, authorId: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter author ID"
              required
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-2 px-4 rounded-lg font-medium transition-colors"
            >
              {loading ? 'Saving...' : (comment ? 'Update' : 'Create')}
            </button>
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function CommentsPage() {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingComment, setEditingComment] = useState<Comment | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null)

  // Mock data - replace with actual API calls
  const mockComments: Comment[] = [
    {
      id: '1',
      content: 'This is a great approach to solving the authentication issue. I think we should also consider implementing rate limiting.',
      taskId: 'task-1',
      authorId: 'user-1',
      createdAt: new Date('2024-01-15T10:30:00Z'),
      task: { id: 'task-1', title: 'Implement Authentication' },
      author: { id: 'user-1', name: 'John Doe', email: 'john@example.com' }
    },
    {
      id: '2',
      content: 'I tested the latest changes and everything looks good. Ready for deployment!',
      taskId: 'task-2',
      authorId: 'user-2',
      createdAt: new Date('2024-01-14T14:22:00Z'),
      task: { id: 'task-2', title: 'Fix Navigation Bug' },
      author: { id: 'user-2', name: 'Jane Smith', email: 'jane@example.com' }
    },
    {
      id: '3',
      content: 'Could we add some validation for the email field? Currently it accepts invalid formats.',
      taskId: 'task-1',
      authorId: 'user-3',
      createdAt: new Date('2024-01-13T09:15:00Z'),
      task: { id: 'task-1', title: 'Implement Authentication' },
      author: { id: 'user-3', name: 'Bob Wilson', email: 'bob@example.com' }
    }
  ]

  useEffect(() => {
    fetchComments()
  }, [])

  const fetchComments = async () => {
    try {
      setLoading(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      setComments(mockComments)
    } catch (error) {
      toast.error('Failed to fetch comments')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateComment = async (data: CommentFormData) => {
    try {
      setFormLoading(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const newComment: Comment = {
        id: Date.now().toString(),
        ...data,
        createdAt: new Date(),
        task: { id: data.taskId, title: `Task ${data.taskId}` },
        author: { id: data.authorId, name: `User ${data.authorId}`, email: `user${data.authorId}@example.com` }
      }
      
      setComments([newComment, ...comments])
      setShowForm(false)
      toast.success('Comment created successfully')
    } catch (error) {
      toast.error('Failed to create comment')
    } finally {
      setFormLoading(false)
    }
  }

  const handleUpdateComment = async (data: CommentFormData) => {
    if (!editingComment) return
    
    try {
      setFormLoading(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setComments(comments.map(comment =>
        comment.id === editingComment.id
          ? { ...comment, ...data }
          : comment
      ))
      setEditingComment(null)
      toast.success('Comment updated successfully')
    } catch (error) {
      toast.error('Failed to update comment')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDeleteComment = async (id: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return
    
    try {
      setDeleteLoading(id)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setComments(comments.filter(comment => comment.id !== id))
      toast.success('Comment deleted successfully')
    } catch (error) {
      toast.error('Failed to delete comment')
    } finally {
      setDeleteLoading(null)
    }
  }

  const filteredComments = comments.filter(comment =>
    comment.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    comment.task?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    comment.author?.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Comments</h1>
          <p className="text-gray-600">Manage and view all comments across your tasks</p>
        </div>

        {/* Actions Bar */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search comments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-80"
                />
              </div>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Add Comment</span>
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <CommentSkeleton key={i} />
            ))}
          </div>
        ) : filteredComments.length === 0 ? (
          searchTerm ? (
            <div className="text-center py-16 bg-white border border-gray-200 rounded-lg">
              <Search className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No comments found</h3>
              <p className="text-gray-600">Try adjusting your search terms or filters.</p>
            </div>
          ) : (
            <EmptyState onCreateNew={() => setShowForm(true)} />
          )
        ) : (
          <div className="space-y-6">
            {filteredComments.map((comment) => (
              <div key={comment.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:border-gray-300 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text