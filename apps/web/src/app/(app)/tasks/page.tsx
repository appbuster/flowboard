'use client'

import { useState, useEffect } from 'react'
import { Search, Plus, Filter, Calendar, CheckCircle, Circle, MoreHorizontal, Edit, Trash2, Eye } from 'lucide-react'
import { toast } from 'sonner'

interface Task {
  id: string
  title: string
  description?: string
  position: number
  dueDate?: Date
  isCompleted: boolean
  columnId: string
  createdAt: Date
  column?: {
    id: string
    name: string
  }
}

interface TaskFormData {
  title: string
  description: string
  position: number
  dueDate: string
  isCompleted: boolean
  columnId: string
}

const TaskSkeleton = () => (
  <div className="bg-white border border-gray-200 rounded-lg p-4 animate-pulse">
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center space-x-2">
        <div className="w-5 h-5 bg-gray-200 rounded"></div>
        <div className="h-5 bg-gray-200 rounded w-48"></div>
      </div>
      <div className="w-8 h-8 bg-gray-200 rounded"></div>
    </div>
    <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
    <div className="h-4 bg-gray-200 rounded w-2/3 mb-3"></div>
    <div className="flex items-center justify-between">
      <div className="h-4 bg-gray-200 rounded w-24"></div>
      <div className="h-6 bg-gray-200 rounded w-16"></div>
    </div>
  </div>
)

const EmptyState = ({ onCreateClick }: { onCreateClick: () => void }) => (
  <div className="text-center py-12">
    <CheckCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
    <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
    <p className="text-gray-500 mb-6">Get started by creating your first task.</p>
    <button
      onClick={onCreateClick}
      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
    >
      <Plus className="w-4 h-4 mr-2" />
      Create Task
    </button>
  </div>
)

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending'>('all')
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: '',
    position: 0,
    dueDate: '',
    isCompleted: false,
    columnId: ''
  })

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockTasks: Task[] = [
        {
          id: '1',
          title: 'Design landing page',
          description: 'Create wireframes and mockups for the new landing page',
          position: 1,
          dueDate: new Date('2024-01-15'),
          isCompleted: false,
          columnId: 'col-1',
          createdAt: new Date('2024-01-01'),
          column: { id: 'col-1', name: 'To Do' }
        },
        {
          id: '2',
          title: 'Implement user authentication',
          description: 'Set up JWT authentication with login and registration',
          position: 2,
          dueDate: new Date('2024-01-20'),
          isCompleted: true,
          columnId: 'col-2',
          createdAt: new Date('2024-01-02'),
          column: { id: 'col-2', name: 'In Progress' }
        },
        {
          id: '3',
          title: 'Write API documentation',
          description: 'Document all REST endpoints with examples',
          position: 3,
          isCompleted: false,
          columnId: 'col-1',
          createdAt: new Date('2024-01-03'),
          column: { id: 'col-1', name: 'To Do' }
        }
      ]
      
      setTasks(mockTasks)
    } catch (error) {
      toast.error('Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingTask) {
        const updatedTask: Task = {
          ...editingTask,
          ...formData,
          dueDate: formData.dueDate ? new Date(formData.dueDate) : undefined
        }
        setTasks(prev => prev.map(task => task.id === editingTask.id ? updatedTask : task))
        toast.success('Task updated successfully')
      } else {
        const newTask: Task = {
          id: Date.now().toString(),
          ...formData,
          dueDate: formData.dueDate ? new Date(formData.dueDate) : undefined,
          createdAt: new Date(),
          column: { id: formData.columnId, name: 'To Do' }
        }
        setTasks(prev => [...prev, newTask])
        toast.success('Task created successfully')
      }
      
      setShowForm(false)
      setEditingTask(null)
      setFormData({
        title: '',
        description: '',
        position: 0,
        dueDate: '',
        isCompleted: false,
        columnId: ''
      })
    } catch (error) {
      toast.error('Failed to save task')
    }
  }

  const handleEdit = (task: Task) => {
    setEditingTask(task)
    setFormData({
      title: task.title,
      description: task.description || '',
      position: task.position,
      dueDate: task.dueDate ? task.dueDate.toISOString().split('T')[0] : '',
      isCompleted: task.isCompleted,
      columnId: task.columnId
    })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return
    
    try {
      setTasks(prev => prev.filter(task => task.id !== id))
      toast.success('Task deleted successfully')
    } catch (error) {
      toast.error('Failed to delete task')
    }
  }

  const toggleComplete = async (task: Task) => {
    try {
      const updatedTask = { ...task, isCompleted: !task.isCompleted }
      setTasks(prev => prev.map(t => t.id === task.id ? updatedTask : t))
      toast.success(updatedTask.isCompleted ? 'Task completed' : 'Task marked as pending')
    } catch (error) {
      toast.error('Failed to update task')
    }
  }

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'completed' && task.isCompleted) ||
                         (statusFilter === 'pending' && !task.isCompleted)
    return matchesSearch && matchesStatus
  })

  const formatDate = (date?: Date) => {
    if (!date) return 'No due date'
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date)
  }

  const isOverdue = (date?: Date) => {
    if (!date) return false
    return new Date(date) < new Date() && !loading
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
              <p className="mt-1 text-sm text-gray-500">
                Manage and track your tasks
              </p>
            </div>
            <div className="mt-4 sm:mt-0">
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </button>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'completed' | 'pending')}
              className="border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Task List */}
        <div className="space-y-4">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <TaskSkeleton key={i} />
            ))
          ) : filteredTasks.length === 0 ? (
            <EmptyState onCreateClick={() => setShowForm(true)} />
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <button
                      onClick={() => toggleComplete(task)}
                      className="mt-0.5 text-gray-400 hover:text-green-600"
                    >
                      {task.isCompleted ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <h3 className={`text-lg font-medium ${task.isCompleted ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                        {task.title}
                      </h3>
                      {task.description && (
                        <p className="mt-1 text-sm text-gray-600">
                          {task.description}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span className={isOverdue(task.dueDate) ? 'text-red-600 font-medium' : ''}>
                            {formatDate(task.dueDate)}
                          </span>
                        </div>
                        {task.column && (
                          <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs">
                            {task.column.name}
                          </span>
                        )}
                        <span>Position: {task.position}</span>
                      </div>
                    </div>
                  </div>
                  <div className="relative">
                    <button className="p-1 text-gray-400 hover:text-gray-600 group">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                    <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-md shadow-lg py-1 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                      <button
                        onClick={() => handleEdit(task)}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(task.id)}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h2 className="text-lg font-medium mb-4">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-