```tsx
'use client'

import React, { useState, useEffect } from 'react'
import { Search, Plus, Edit, Trash2, Mail, Calendar, User as UserIcon, MoreVertical, Filter, SortAsc, SortDesc } from 'lucide-react'
import { toast } from 'react-hot-toast'

interface User {
  id: string
  email: string
  name: string
  avatar?: string
  createdAt: Date
  lastActive?: Date
}

interface UserFormData {
  email: string
  name: string
  avatar?: string
}

const UserListPage = () => {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortField, setSortField] = useState<keyof User>('createdAt')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState<UserFormData>({ email: '', name: '', avatar: '' })
  const [submitting, setSubmitting] = useState(false)

  // Mock data for demonstration
  const mockUsers: User[] = [
    {
      id: '1',
      email: 'john.doe@example.com',
      name: 'John Doe',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
      createdAt: new Date('2024-01-15'),
      lastActive: new Date('2024-03-10')
    },
    {
      id: '2',
      email: 'jane.smith@example.com',
      name: 'Jane Smith',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b152f8be?w=40&h=40&fit=crop&crop=face',
      createdAt: new Date('2024-02-01'),
      lastActive: new Date('2024-03-12')
    },
    {
      id: '3',
      email: 'mike.johnson@example.com',
      name: 'Mike Johnson',
      createdAt: new Date('2024-01-20'),
      lastActive: new Date('2024-02-28')
    },
    {
      id: '4',
      email: 'sarah.wilson@example.com',
      name: 'Sarah Wilson',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face',
      createdAt: new Date('2024-03-01'),
      lastActive: new Date('2024-03-11')
    }
  ]

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      setUsers(mockUsers)
    } catch (error) {
      toast.error('Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  const handleSort = (field: keyof User) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const filteredAndSortedUsers = users
    .filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.email.toLowerCase().includes(searchTerm.toLowerCase())
      
      if (filterActive === 'all') return matchesSearch
      if (filterActive === 'active') {
        const daysSinceActive = user.lastActive ? 
          Math.floor((new Date().getTime() - user.lastActive.getTime()) / (1000 * 60 * 60 * 24)) : Infinity
        return matchesSearch && daysSinceActive <= 30
      }
      if (filterActive === 'inactive') {
        const daysSinceActive = user.lastActive ? 
          Math.floor((new Date().getTime() - user.lastActive.getTime()) / (1000 * 60 * 60 * 24)) : Infinity
        return matchesSearch && daysSinceActive > 30
      }
      return matchesSearch
    })
    .sort((a, b) => {
      const aVal = a[sortField]
      const bVal = b[sortField]
      
      if (aVal === undefined && bVal === undefined) return 0
      if (aVal === undefined) return 1
      if (bVal === undefined) return -1
      
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1
      return 0
    })

  const handleCreate = async () => {
    try {
      setSubmitting(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const newUser: User = {
        id: Date.now().toString(),
        email: formData.email,
        name: formData.name,
        avatar: formData.avatar,
        createdAt: new Date(),
        lastActive: new Date()
      }
      
      setUsers([newUser, ...users])
      setIsCreateModalOpen(false)
      setFormData({ email: '', name: '', avatar: '' })
      toast.success('User created successfully')
    } catch (error) {
      toast.error('Failed to create user')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async () => {
    if (!editingUser) return
    
    try {
      setSubmitting(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      
      setUsers(users.map(user => 
        user.id === editingUser.id 
          ? { ...user, email: formData.email, name: formData.name, avatar: formData.avatar }
          : user
      ))
      setIsEditModalOpen(false)
      setEditingUser(null)
      setFormData({ email: '', name: '', avatar: '' })
      toast.success('User updated successfully')
    } catch (error) {
      toast.error('Failed to update user')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      setUsers(users.filter(user => user.id !== id))
      toast.success('User deleted successfully')
    } catch (error) {
      toast.error('Failed to delete user')
    }
  }

  const openEditModal = (user: User) => {
    setEditingUser(user)
    setFormData({
      email: user.email,
      name: user.name,
      avatar: user.avatar || ''
    })
    setIsEditModalOpen(true)
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date)
  }

  const getActivityStatus = (lastActive?: Date) => {
    if (!lastActive) return 'Never'
    const daysSince = Math.floor((new Date().getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24))
    if (daysSince === 0) return 'Today'
    if (daysSince === 1) return 'Yesterday'
    if (daysSince <= 7) return `${daysSince} days ago`
    if (daysSince <= 30) return `${Math.floor(daysSince / 7)} weeks ago`
    return `${Math.floor(daysSince / 30)} months ago`
  }

  const SkeletonRow = () => (
    <tr className="border-b border-gray-200">
      <td className="px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
          <div className="space-y-2">
            <div className="w-24 h-4 bg-gray-200 rounded animate-pulse" />
            <div className="w-32 h-3 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="w-20 h-4 bg-gray-200 rounded animate-pulse" />
      </td>
      <td className="px-6 py-4">
        <div className="w-16 h-4 bg-gray-200 rounded animate-pulse" />
      </td>
      <td className="px-6 py-4">
        <div className="w-8 h-8 bg-gray-200 rounded animate-pulse" />
      </td>
    </tr>
  )

  const Modal = ({ isOpen, onClose, title, children }: { 
    isOpen: boolean
    onClose: () => void
    title: string
    children: React.ReactNode 
  }) => {
    if (!isOpen) return null
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              ✕
            </button>
          </div>
          {children}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-600 mt-2">Manage your team members and user accounts</p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg border border-gray-200 mb-6">
          <div className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Filter */}
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-400" />
                <select
                  value={filterActive}
                  onChange={(e) => setFilterActive(e.target.value as 'all' | 'active' | 'inactive')}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Users</option>
                  <option value="active">Active (30 days)</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              {/* Create Button */}
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <Plus className="w-5 h-5" />
                Add User
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <button
                      onClick={() => handleSort('name')}
                      className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                    >
                      User
                      {sortField === 'name' && (
                        sortDirection === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left">
                    <button
                      onClick={() => handleSort('createdAt')}
                      className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                    >
                      Created
                      {sortField === 'createdAt' && (
                        sortDirection === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left">
                    <button
                      onClick={() => handleSort('lastActive')}
                      className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                    >
                      Last Active
                      {sortField === 'lastActive' && (
                        sortDirection === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left