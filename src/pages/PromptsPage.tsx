import React, { useState, useEffect } from 'react'
import { Wand2, Plus, Trash2, Copy, Users, Palette, Volume2, Film, ArrowLeft } from 'lucide-react'
import ProjectSelection from '../components/ProjectSelection'
import NewProjectModal from '../components/NewProjectModal'

interface Character {
  id: string
  name: string
  appearance: string
}

interface GeneratedPrompt {
  scene_id: number
  original_prompt: string
  enhanced_prompt: string
  characters_used: string[]
}

interface Project {
  id: string
  name: string
  language: 'vi' | 'en'
  created_at: number
  updated_at: number
  videoPromptConfig?: {
    characters: Character[]
    stylePreset: string
    soundDesignPreset: string
  }
}

const PromptsPage: React.FC = () => {
  const [currentView, setCurrentView] = useState<'project-selection' | 'prompt-creation'>('project-selection')
  const [currentProject, setCurrentProject] = useState<Project | null>(null)
  const [showNewProjectModal, setShowNewProjectModal] = useState(false)
  
  const [characters, setCharacters] = useState<Character[]>([])
  const [stylePreset, setStylePreset] = useState('')
  const [soundDesignPreset, setSoundDesignPreset] = useState('')
  const [scenePrompts, setScenePrompts] = useState('')
  const [includeSceneNumbers, setIncludeSceneNumbers] = useState(true)
  const [generatedPrompts, setGeneratedPrompts] = useState<GeneratedPrompt[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create')
  const [savedPrompts, setSavedPrompts] = useState<any[]>([])

  useEffect(() => {
    // Load saved prompts from localStorage
    const prompts = localStorage.getItem('saved_manual_prompts')
    if (prompts) {
      const parsedPrompts = JSON.parse(prompts)
      // Sort by creation date (newest first)
      const sortedPrompts = parsedPrompts.sort((a: any, b: any) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      setSavedPrompts(sortedPrompts)
    }
  }, [])

  const handleProjectSelect = (project: Project) => {
    setCurrentProject(project)
    
    // Load project's video config if exists
    if (project.videoPromptConfig) {
      setCharacters(project.videoPromptConfig.characters || [])
      setStylePreset(project.videoPromptConfig.stylePreset || '')
      setSoundDesignPreset(project.videoPromptConfig.soundDesignPreset || '')
    }
    
    setCurrentView('prompt-creation')
  }

  const handleNewProject = () => {
    setShowNewProjectModal(true)
  }

  const handleProjectCreated = (project: Project) => {
    setCurrentProject(project)
    setShowNewProjectModal(false)
    setCurrentView('prompt-creation')
  }

  const handleBackToProjects = () => {
    setCurrentView('project-selection')
    setCurrentProject(null)
  }

  const saveProjectConfig = () => {
    if (!currentProject) return

    const updatedProject = {
      ...currentProject,
      videoPromptConfig: {
        characters: characters,
        stylePreset: stylePreset,
        soundDesignPreset: soundDesignPreset
      },
      updated_at: Date.now()
    }

    // Update localStorage
    const projects = JSON.parse(localStorage.getItem('projects') || '[]')
    const updatedProjects = projects.map((p: Project) => 
      p.id === currentProject.id ? updatedProject : p
    )
    localStorage.setItem('projects', JSON.stringify(updatedProjects))
    setCurrentProject(updatedProject)
  }

  const addCharacter = () => {
    const newCharacter: Character = {
      id: Date.now().toString(),
      name: '',
      appearance: ''
    }
    setCharacters([...characters, newCharacter])
  }

  const removeCharacter = (id: string) => {
    setCharacters(characters.filter(char => char.id !== id))
  }

  const updateCharacter = (id: string, field: keyof Character, value: string) => {
    setCharacters(characters.map(char => 
      char.id === id ? { ...char, [field]: value } : char
    ))
  }

  const generatePrompts = async () => {
    // Validation
    if (characters.length === 0) {
      alert('Vui lòng thêm ít nhất một nhân vật!')
      return
    }
    
    if (!stylePreset.trim()) {
      alert('Vui lòng nhập Style Preset!')
      return
    }
    
    // Sound Design Preset is optional
    
    if (!scenePrompts.trim()) {
      alert('Vui lòng nhập Scene Prompts!')
      return
    }

    setIsGenerating(true)
    
    try {
      // Parse scene prompts - handle both formats (with/without empty lines)
      let sceneLines: string[] = []
      
      // Split by lines and filter out empty lines
      const allLines = scenePrompts.split('\n')
      
      // Group consecutive non-empty lines as scenes
      let currentScene = ''
      for (const line of allLines) {
        const trimmedLine = line.trim()
        if (trimmedLine) {
          // Check if this line starts a new scene (pattern: "Scene X:" or "Cảnh X:")
          const scenePattern = /^(Scene|Cảnh)\s*\d+:/i
          if (scenePattern.test(trimmedLine)) {
            // If we have a current scene, save it
            if (currentScene) {
              sceneLines.push(currentScene)
            }
            // Start new scene
            currentScene = trimmedLine
          } else {
            // Continue current scene
            if (currentScene) {
              currentScene += ' ' + trimmedLine
            } else {
              currentScene = trimmedLine
            }
          }
        } else if (currentScene) {
          // Empty line found, save current scene
          sceneLines.push(currentScene)
          currentScene = ''
        }
      }
      
      // Add the last scene if exists
      if (currentScene) {
        sceneLines.push(currentScene)
      }
      
      if (sceneLines.length === 0) {
        alert('Vui lòng nhập ít nhất một scene prompt!')
        return
      }

      // No maximum limit for scenes

      // Call AI service to generate enhanced prompts
      const config = {
        characters: characters,
        stylePreset: stylePreset,
        soundDesignPreset: soundDesignPreset,
        scenePrompts: sceneLines,
        includeSceneNumbers: includeSceneNumbers
      }

      // Debug: Check if electronAPI exists
      console.log('window.electronAPI:', window.electronAPI)
      console.log('window.electronAPI.ai:', window.electronAPI?.ai)
      
      if (!window.electronAPI || !window.electronAPI.ai) {
        throw new Error('electronAPI.ai is not available. Please check if the app is running in Electron.')
      }

      // Use the existing AI service
      const enhancedPrompts = await window.electronAPI.ai.generatePrompts({ config })
      setGeneratedPrompts(enhancedPrompts)

      // Save project config
      saveProjectConfig()

      // Save to localStorage
      const promptSet = {
        id: Date.now().toString(),
        projectId: currentProject?.id,
        projectName: currentProject?.name,
        characters: characters,
        stylePreset: stylePreset,
        soundDesignPreset: soundDesignPreset,
        scenePrompts: scenePrompts,
        includeSceneNumbers: includeSceneNumbers,
        generatedPrompts: enhancedPrompts,
        created_at: new Date().toISOString()
      }

      const existingPrompts = JSON.parse(localStorage.getItem('saved_manual_prompts') || '[]')
      existingPrompts.unshift(promptSet) // Add to beginning instead of end
      localStorage.setItem('saved_manual_prompts', JSON.stringify(existingPrompts))
      setSavedPrompts(existingPrompts)

    } catch (error) {
      console.error('Error generating prompts:', error)
      
      // Show detailed error message
      let errorMessage = 'Lỗi khi tạo prompts!'
      if (error instanceof Error) {
        errorMessage = `Lỗi: ${error.message}`
      } else if (typeof error === 'string') {
        errorMessage = `Lỗi: ${error}`
      } else if (error && typeof error === 'object' && 'message' in error) {
        errorMessage = `Lỗi: ${(error as any).message}`
      }
      
      alert(errorMessage)
    } finally {
      setIsGenerating(false)
    }
  }

  const copyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt)
    alert('Đã copy prompt!')
  }

  const copyAllPrompts = () => {
    const allPrompts = generatedPrompts.map(p => p.enhanced_prompt).join('\n\n')
    navigator.clipboard.writeText(allPrompts)
    alert('Đã copy tất cả prompts!')
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {currentView === 'project-selection' ? (
        <ProjectSelection 
          onProjectSelect={handleProjectSelect}
          onNewProject={handleNewProject}
        />
      ) : (
        <div>
          {/* Header with Back Button */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-2">
              <button
                onClick={handleBackToProjects}
                className="text-gray-600 hover:text-gray-800 flex items-center space-x-2"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Quay lại</span>
              </button>
            </div>
            <div className="flex items-center space-x-3 mb-2">
              <Wand2 className="w-8 h-8 text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Tạo Prompt Video</h1>
                <p className="text-gray-600">Project: {currentProject?.name}</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab('create')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'create'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Tạo Mới
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'history'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Lịch sử
                </button>
              </nav>
            </div>
          </div>

          {activeTab === 'create' ? (
            <div className="space-y-8">
              {/* Character Management */}
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold flex items-center space-x-2">
                    <Users className="w-5 h-5" />
                    <span>Mô tả nhân vật</span>
                  </h3>
                  <button
                    onClick={addCharacter}
                    className="btn-primary flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Thêm nhân vật</span>
                  </button>
                </div>

                {characters.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Chưa có nhân vật nào</p>
                    <p className="text-sm mt-2">Nhấn "Thêm nhân vật" để bắt đầu</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {characters.map((character, index) => (
                      <div key={character.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-medium text-gray-900">Nhân vật {index + 1}</h4>
                          <button
                            onClick={() => removeCharacter(character.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Tên nhân vật
                            </label>
                            <input
                              type="text"
                              value={character.name}
                              onChange={(e) => updateCharacter(character.id, 'name', e.target.value)}
                              placeholder="VD: Anh Minh"
                              className="input-field"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Mô tả ngoại hình
                            </label>
                            <input
                              type="text"
                              value={character.appearance}
                              onChange={(e) => updateCharacter(character.id, 'appearance', e.target.value)}
                              placeholder="VD: Nam, 25 tuổi, cao 1m75, tóc đen"
                              className="input-field"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Style Preset */}
              <div className="card">
                <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                  <Palette className="w-5 h-5" />
                  <span>Style Preset</span>
                </h3>
                <textarea
                  value={stylePreset}
                  onChange={(e) => setStylePreset(e.target.value)}
                  placeholder="VD: Phim noir, ánh sáng tối, bầu không khí bí ẩn, màu sắc tương phản cao"
                  className="input-field h-24 resize-none"
                />
              </div>

              {/* Sound Design Preset */}
              <div className="card">
                <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                  <Volume2 className="w-5 h-5" />
                  <span>Sound Design Preset</span>
                  <span className="text-sm text-gray-500 font-normal">(Tùy chọn)</span>
                </h3>
                <textarea
                  value={soundDesignPreset}
                  onChange={(e) => setSoundDesignPreset(e.target.value)}
                  placeholder="VD: Nhạc nền điện tử, tiếng động cơ, âm thanh môi trường thành phố (để trống nếu không cần)"
                  className="input-field h-24 resize-none"
                />
              </div>

              {/* Scene Numbers Option */}
              <div className="card">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="includeSceneNumbers"
                    checked={includeSceneNumbers}
                    onChange={(e) => setIncludeSceneNumbers(e.target.checked)}
                    className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 focus:ring-2"
                  />
                  <label htmlFor="includeSceneNumbers" className="text-sm font-medium text-gray-700">
                    Tạo list Scene
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {includeSceneNumbers 
                    ? 'Final prompt sẽ có số thứ tự: "Action (Scene 1): ..."' 
                    : 'Final prompt sẽ không có số thứ tự: "Action: ..."'
                  }
                </p>
              </div>

              {/* Scene Prompts */}
              <div className="card">
                <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                  <Film className="w-5 h-5" />
                  <span>Scene Prompts</span>
                </h3>
                <textarea
                  value={scenePrompts}
                  onChange={(e) => setScenePrompts(e.target.value)}
                  placeholder={`Cảnh 1: Anh Minh đang đi bộ trên phố vào buổi tối
Cảnh 2: Anh Minh nhìn thấy một cửa hàng sáng đèn
Cảnh 3: Anh Minh bước vào cửa hàng và nhìn xung quanh

Hoặc:

Cảnh 1: Anh Minh đang đi bộ trên phố vào buổi tối

Cảnh 2: Anh Minh nhìn thấy một cửa hàng sáng đèn

Cảnh 3: Anh Minh bước vào cửa hàng và nhìn xung quanh`}
                  className="input-field h-32 resize-none"
                />
                <p className="text-sm text-gray-500 mt-2">
                  Hỗ trợ 2 format: liên tục (không xuống dòng) hoặc có xuống dòng giữa các scene. Không giới hạn số lượng scenes.
                </p>
              </div>

              {/* Generate Button */}
              <button
                onClick={generatePrompts}
                disabled={isGenerating || characters.length === 0 || !stylePreset.trim() || !scenePrompts.trim()}
                className="btn-primary w-full flex items-center justify-center space-x-2"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Đang tạo prompts...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Tạo Prompt Video</span>
                  </>
                )}
              </button>

              {/* Results */}
              {generatedPrompts.length > 0 && (
                <div className="card">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold flex items-center space-x-2">
                      <Film className="w-5 h-5" />
                      <span>Kết quả Prompts</span>
                    </h3>
                    <button
                      onClick={copyAllPrompts}
                      className="btn-secondary flex items-center space-x-2"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy tất cả</span>
                    </button>
                  </div>

                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {generatedPrompts.map((prompt) => (
                      <div key={prompt.scene_id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-medium text-gray-900">
                            Scene {prompt.scene_id}
                          </span>
                          <button
                            onClick={() => copyPrompt(prompt.enhanced_prompt)}
                            className="btn-secondary text-sm flex items-center space-x-1"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </button>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-1">Prompt gốc:</h4>
                            <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                              {prompt.original_prompt}
                            </p>
                          </div>
                          
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-1">Prompt đã ghép:</h4>
                            <p className="text-sm text-gray-600 bg-blue-50 p-2 rounded">
                              {prompt.enhanced_prompt}
                            </p>
                          </div>
                          
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-1">Nhân vật sử dụng:</h4>
                            <p className="text-xs text-gray-500">{prompt.characters_used.join(', ')}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* History Tab */
            <div className="space-y-6">
              <div className="card">
                <h3 className="text-lg font-semibold mb-4">Lịch sử Prompts</h3>
                
                {savedPrompts.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Wand2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Chưa có prompts nào được lưu</p>
                    <p className="text-sm mt-2">Hãy tạo prompts đầu tiên của bạn!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {savedPrompts.map((promptSet) => (
                      <div key={promptSet.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-gray-900">
                              {promptSet.projectName || 'Unnamed Project'} • {promptSet.characters.length} nhân vật • {promptSet.generatedPrompts.length} scenes
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">
                              Style: {promptSet.stylePreset.substring(0, 50)}...
                            </p>
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(promptSet.created_at).toLocaleDateString('vi-VN')}
                          </div>
                        </div>
                        
                        <div className="mb-3">
                          <div className="text-sm text-gray-700 bg-gray-50 p-2 rounded max-h-20 overflow-y-auto">
                            {promptSet.scenePrompts.substring(0, 200)}
                            {promptSet.scenePrompts.length > 200 && '...'}
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => {
                              setCharacters(promptSet.characters)
                              setStylePreset(promptSet.stylePreset)
                              setSoundDesignPreset(promptSet.soundDesignPreset)
                              setScenePrompts(promptSet.scenePrompts)
                              setIncludeSceneNumbers(promptSet.includeSceneNumbers ?? true)
                              setGeneratedPrompts(promptSet.generatedPrompts)
                              setActiveTab('create')
                            }}
                            className="btn-primary text-sm px-3 py-1"
                          >
                            Xem chi tiết
                          </button>
                          <button 
                            onClick={() => {
                              if (confirm('Bạn có chắc muốn xóa prompts này?')) {
                                const updatedPrompts = savedPrompts.filter(p => p.id !== promptSet.id)
                                setSavedPrompts(updatedPrompts)
                                localStorage.setItem('saved_manual_prompts', JSON.stringify(updatedPrompts))
                              }
                            }}
                            className="btn-secondary text-sm px-3 py-1"
                          >
                            Xóa
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Project Modal */}
      <NewProjectModal
        isOpen={showNewProjectModal}
        onClose={() => setShowNewProjectModal(false)}
        onProjectCreated={handleProjectCreated}
      />
    </div>
  )
}

export default PromptsPage