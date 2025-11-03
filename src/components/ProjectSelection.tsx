import React, { useState, useEffect } from 'react'
import { FolderOpen, Plus, ArrowRight, Calendar, FileText } from 'lucide-react'

interface Project {
  id: string
  name: string
  language: 'vi' | 'en'
  created_at: number
  updated_at: number
  videoPromptConfig?: {
    characters: any[]
    stylePreset: string
    soundDesignPreset: string
  }
}

interface ProjectSelectionProps {
  onProjectSelect: (project: Project) => void
  onNewProject: () => void
}

const ProjectSelection: React.FC<ProjectSelectionProps> = ({ onProjectSelect, onNewProject }) => {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    try {
      setIsLoading(true)
      // Load projects from localStorage for now
      const savedProjects = localStorage.getItem('projects')
      if (savedProjects) {
        setProjects(JSON.parse(savedProjects))
      }
    } catch (error) {
      console.error('Error loading projects:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const hasVideoConfig = (project: Project) => {
    return project.videoPromptConfig && 
           project.videoPromptConfig.characters.length > 0 &&
           project.videoPromptConfig.stylePreset &&
           project.videoPromptConfig.soundDesignPreset
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <FolderOpen className="w-8 h-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">Chọn Project</h1>
        </div>
        <p className="text-gray-600">Chọn project để tiếp tục tạo prompt video hoặc tạo project mới</p>
      </div>

      {/* New Project Button */}
      <div className="mb-8">
        <button
          onClick={onNewProject}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Tạo Project Mới</span>
        </button>
      </div>

      {/* Projects List */}
      {projects.length === 0 ? (
        <div className="text-center py-12">
          <FolderOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có project nào</h3>
          <p className="text-gray-600 mb-6">Hãy tạo project đầu tiên để bắt đầu</p>
          <button
            onClick={onNewProject}
            className="btn-primary flex items-center space-x-2 mx-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo Project Mới</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              onClick={() => onProjectSelect(project)}
              className="card cursor-pointer hover:shadow-lg transition-shadow duration-200"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-primary-600" />
                  <h3 className="font-semibold text-gray-900 truncate">{project.name}</h3>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400" />
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Calendar className="w-3 h-3" />
                  <span>Tạo: {formatDate(project.created_at)}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Calendar className="w-3 h-3" />
                  <span>Cập nhật: {formatDate(project.updated_at)}</span>
                </div>
              </div>

              {/* Video Config Status */}
              <div className="mb-4">
                {hasVideoConfig(project) ? (
                  <div className="flex items-center space-x-2 text-sm text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Có cấu hình video</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    <span>Chưa có cấu hình video</span>
                  </div>
                )}
              </div>

              {/* Project Info */}
              <div className="text-xs text-gray-500">
                <div>Ngôn ngữ: {project.language === 'vi' ? 'Tiếng Việt' : 'English'}</div>
                {project.videoPromptConfig && (
                  <div>
                    Nhân vật: {project.videoPromptConfig.characters.length}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ProjectSelection








