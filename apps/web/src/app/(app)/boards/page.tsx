'use client';

import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Eye,
  Calendar,
  Building,
  Template,
  Grid
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Board {
  id: string;
  title: string;
  description?: string;
  backgroundColor?: string;
  isTemplate: boolean;
  workspaceId: string;
  createdAt: Date;
  workspace?: {
    id: string;
    name: string;
  };
}

interface BoardFilters {
  search: string;
  workspaceId: string;
  isTemplate: string;
}

export default function BoardsPage() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<BoardFilters>({
    search: '',
    workspaceId: '',
    isTemplate: ''
  });
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchBoards();
  }, [filters]);

  const fetchBoards = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.workspaceId) queryParams.append('workspaceId', filters.workspaceId);
      if (filters.isTemplate) queryParams.append('isTemplate', filters.isTemplate);

      const response = await fetch(`/api/boards?${queryParams}`);
      if (!response.ok) throw new Error('Failed to fetch boards');
      
      const data = await response.json();
      setBoards(data);
    } catch (error) {
      toast.error('Failed to load boards');
      console.error('Error fetching boards:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setFilters(prev => ({ ...prev, search: searchTerm }));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const clearFilters = () => {
    setFilters({ search: '', workspaceId: '', isTemplate: '' });
    setSearchTerm('');
  };

  const deleteBoard = async (id: string) => {
    if (!confirm('Are you sure you want to delete this board?')) return;
    
    try {
      setActionLoading(id);
      const response = await fetch(`/api/boards/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete board');
      
      setBoards(prev => prev.filter(board => board.id !== id));
      toast.success('Board deleted successfully');
    } catch (error) {
      toast.error('Failed to delete board');
      console.error('Error deleting board:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredBoards = boards.filter(board => {
    if (searchTerm && !board.title.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    return true;
  });

  const BoardSkeleton = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
      <div className="flex justify-between items-start mb-4">
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="h-8 w-8 bg-gray-200 rounded"></div>
      </div>
      <div className="space-y-2">
        <div className="h-3 bg-gray-200 rounded w-full"></div>
        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
      </div>
      <div className="flex justify-between items-center mt-4 pt-4 border-t">
        <div className="flex space-x-2">
          <div className="h-5 w-5 bg-gray-200 rounded"></div>
          <div className="h-3 bg-gray-200 rounded w-16"></div>
        </div>
        <div className="h-3 bg-gray-200 rounded w-20"></div>
      </div>
    </div>
  );

  const EmptyState = () => (
    <div className="text-center py-12">
      <Grid className="h-12 w-12 text-gray-400 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">No boards found</h3>
      <p className="text-gray-500 mb-6">Get started by creating your first board.</p>
      <button
        onClick={() => window.location.href = '/boards/new'}
        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <Plus className="h-4 w-4 mr-2" />
        Create Board
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Boards</h1>
            <p className="mt-2 text-gray-600">Manage your project boards and templates</p>
          </div>
          <div className="mt-4 sm:mt-0">
            <button
              onClick={() => window.location.href = '/boards/new'}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Board
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Search boards..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSearch}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Search
              </button>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Filter className="h-4 w-4" />
              </button>
              {(filters.search || filters.workspaceId || filters.isTemplate) && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Workspace</label>
                <select
                  value={filters.workspaceId}
                  onChange={(e) => setFilters(prev => ({ ...prev, workspaceId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Workspaces</option>
                  <option value="workspace-1">Design Team</option>
                  <option value="workspace-2">Development</option>
                  <option value="workspace-3">Marketing</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={filters.isTemplate}
                  onChange={(e) => setFilters(prev => ({ ...prev, isTemplate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Types</option>
                  <option value="true">Templates</option>
                  <option value="false">Regular Boards</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Boards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <BoardSkeleton key={i} />
            ))}
          </div>
        ) : filteredBoards.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBoards.map((board) => (
              <div
                key={board.id}
                className="bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-all duration-200 hover:shadow-md"
              >
                {/* Board Header */}
                <div 
                  className="h-24 rounded-t-lg p-4 flex justify-between items-start"
                  style={{ 
                    backgroundColor: board.backgroundColor || '#6366f1',
                    backgroundImage: board.backgroundColor ? 'none' : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
                  }}
                >
                  <h3 className="text-white font-semibold text-lg truncate">
                    {board.title}
                  </h3>
                  <div className="relative">
                    <button className="text-white hover:bg-white/20 rounded-lg p-1 transition-colors">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Board Content */}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Building className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {board.workspace?.name || 'Unknown Workspace'}
                    </span>
                    {board.isTemplate && (
                      <>
                        <span className="text-gray-300">•</span>
                        <div className="flex items-center gap-1">
                          <Template className="h-4 w-4 text-blue-500" />
                          <span className="text-sm text-blue-600 font-medium">Template</span>
                        </div>
                      </>
                    )}
                  </div>

                  {board.description && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {board.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>{new Date(board.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => window.location.href = `/boards/${board.id}`}
                      className="flex-1 inline-flex items-center justify-center px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </button>
                    <button
                      onClick={() => window.location.href = `/boards/${board.id}/edit`}
                      className="flex-1 inline-flex items-center justify-center px-3 py-2 text-sm bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </button>
                    <button
                      onClick={() => deleteBoard(board.id)}
                      disabled={actionLoading === board.id}
                      className="px-3 py-2 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                    >
                      {actionLoading === board.id ? (
                        <div className="h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}