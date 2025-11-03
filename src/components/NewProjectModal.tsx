import React, { useState } from 'react'
import { X, Save } from 'lucide-react'

interface NewProjectModalProps {
  isOpen: boolean
  onClose: () => void
  onProjectCreated: (project: any) => void
}

const NewProjectModal: React.FC<NewProjectModalProps> = ({ isOpen, onClose, onProjectCreated }) => {
  const [projectName, setProjectName] = useState('')
  const [language, setLanguage] = useState<'vi' | 'en'>('vi')
  const [isCreating, setIsCreating] = useState(false)

  const handleCreate = async () => {
    if (!projectName.trim()) {
      alert('Vui lòng nhập tên project!')
      return
    }

    setIsCreating(true)
    try {
      const newProject = {
        id: Date.now().toString(),
        name: projectName.trim(),
        language,
        created_at: Date.now(),
        updated_at: Date.now(),
        videoPromptConfig: {
          characters: [],
          stylePreset: '',
          soundDesignPreset: ''
        },
        youtubeMetadata: {
          title: '',
          description: ''
        }
      }

      // Save to localStorage
      const existingProjects = JSON.parse(localStorage.getItem('projects') || '[]')
      existingProjects.push(newProject)
      localStorage.setItem('projects', JSON.stringify(existingProjects))

      onProjectCreated(newProject)
      onClose()
      setProjectName('')
    } catch (error) {
      console.error('Error creating project:', error)
      alert('Lỗi khi tạo project!')
    } finally {
      setIsCreating(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Tạo Project Mới</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên Project
            </label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="VD: Video Marketing 2025"
              className="input-field"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ngôn ngữ
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'vi' | 'en')}
              className="input-field"
            >
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="btn-secondary"
            disabled={isCreating}
          >
            Hủy
          </button>
          <button
            onClick={handleCreate}
            disabled={isCreating || !projectName.trim()}
            className="btn-primary flex items-center space-x-2"
          >
            {isCreating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Đang tạo...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Tạo Project</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default NewProjectModal