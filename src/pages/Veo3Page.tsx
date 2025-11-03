import React, { useState, useEffect } from 'react'
import { Film, Play, Clock, User, Settings, FolderOpen, Trash2, PlayCircle, X, CheckCircle, AlertCircle } from 'lucide-react'

interface Story {
  id: string
  title: string
  logline: string
  full_story: string
  style: string
  created_at: string
}

interface PromptSet {
  id: string
  storyId: string
  storyTitle: string
  script: string
  settings: {
    genres: string[]
    promptType: string
    syncCharacters: string[]
  }
  prompts: any[]
  created_at: string
}

interface VideoPrompt {
  id: string
  prompt: string
  status: 'ready' | 'processing' | 'completed' | 'failed'
  result?: string
}

const Veo3Page: React.FC = () => {
  const [stories, setStories] = useState<Story[]>([])
  const [savedPrompts, setSavedPrompts] = useState<PromptSet[]>([])
  const [selectedPromptSet, setSelectedPromptSet] = useState<PromptSet | null>(null)
  const [videoPrompts, setVideoPrompts] = useState<VideoPrompt[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  
  // Configuration
  const [model, setModel] = useState('Veo 3 - Fast')
  const [aspectRatio, setAspectRatio] = useState('16:9 Ngang')
  const [autoSave, setAutoSave] = useState(true)
  const [outputFolder, setOutputFolder] = useState('')
  
  // Status
  const [totalPrompts, setTotalPrompts] = useState(0)
  const [successful, setSuccessful] = useState(0)
  const [failed, setFailed] = useState(0)
  const [progress, setProgress] = useState(0)
  
  // Debug
  const [showDebug, setShowDebug] = useState(true) // Set to false for production
  const [debugData, setDebugData] = useState<{[key: string]: {request: any, response: any}}>({})

  useEffect(() => {
    // Load stories from localStorage
    const savedStories = localStorage.getItem('saved_stories')
    if (savedStories) {
      setStories(JSON.parse(savedStories))
    }
    
    // Load saved prompts from localStorage
    const prompts = localStorage.getItem('saved_prompts')
    if (prompts) {
      setSavedPrompts(JSON.parse(prompts))
    }
  }, [])

  const handleLoadPromptsFromStory = (promptSet: PromptSet) => {
    setSelectedPromptSet(promptSet)
    const videoPromptsData = promptSet.prompts.map((prompt, index) => ({
      id: `prompt-${index + 1}`,
      prompt: prompt.prompt,
      status: 'ready' as const,
      result: undefined
    }))
    setVideoPrompts(videoPromptsData)
    setTotalPrompts(videoPromptsData.length)
    setSuccessful(0)
    setFailed(0)
    setProgress(0)
  }

  const handleImportFromTXT = () => {
    // TODO: Implement TXT file import
    alert('Tính năng nhập từ file TXT sẽ được phát triển')
  }

  const handleDeleteAll = () => {
    if (confirm('Bạn có chắc muốn xóa tất cả prompts?')) {
      setVideoPrompts([])
      setTotalPrompts(0)
      setSuccessful(0)
      setFailed(0)
      setProgress(0)
    }
  }

  const handleRunSinglePrompt = async (promptId: string) => {
    const prompt = videoPrompts.find(p => p.id === promptId)
    if (!prompt) return
    
    // Update status to processing
    setVideoPrompts(prev => prev.map(p => 
      p.id === promptId ? { ...p, status: 'processing' } : p
    ))
    
    try {
      // Call Veo3 Fast API - Try multiple key names
      let apiKey = localStorage.getItem('api_key_GOOGLE_AI_STUDIO_API_KEY')
      
      if (!apiKey) {
        // Try alternative key names
        apiKey = localStorage.getItem('GOOGLE_AI_STUDIO_API_KEY')
      }
      
      if (!apiKey) {
        throw new Error('API Key chưa được cài đặt. Vui lòng cài đặt API Key trong phần Cài đặt.')
      }

      const requestData = {
        prompt: prompt.prompt,
        model: model.toLowerCase().replace(' ', '-'),
        aspect_ratio: aspectRatio.split(' ')[0], // Extract ratio like "16:9"
        duration: 8 // Default duration
      }

      // Store debug request data
      if (showDebug) {
        setDebugData(prev => ({
          ...prev,
          [promptId]: {
            request: {
              url: 'https://generativelanguage.googleapis.com/v1beta/models/veo-3.0-fast-generate-001:predictLongRunning',
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': `${apiKey.substring(0, 10)}...`
              },
              body: {
                instances: [{
                  prompt: requestData.prompt
                }]
              }
            },
            response: null
          }
        }))
      }

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/veo-3.0-fast-generate-001:predictLongRunning`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          instances: [{
            prompt: requestData.prompt
          }]
        })
      })

      const responseData = await response.json()

      // Store debug response data
      if (showDebug) {
        setDebugData(prev => ({
          ...prev,
          [promptId]: {
            ...prev[promptId],
            response: {
              status: response.status,
              statusText: response.statusText,
              headers: Object.fromEntries(response.headers.entries()),
              data: responseData
            }
          }
        }))
      }

      if (response.ok) {
        // Veo3 API returns an operation name, not the video directly
        const operationName = responseData.name
        
        // Start polling for completion
        pollVideoGeneration(promptId, operationName, apiKey)
      } else {
        let errorMessage = `API Error: ${response.status} - ${response.statusText}`
        
        // Handle specific error cases
        if (response.status === 429) {
          errorMessage = 'Rate limit exceeded. Vui lòng thử lại sau ít phút.'
        } else if (response.status === 401) {
          errorMessage = 'API Key không hợp lệ. Vui lòng kiểm tra lại API Key.'
        } else if (response.status === 403) {
          errorMessage = 'Không có quyền truy cập Veo3 API. Vui lòng kiểm tra API Key và billing.'
        } else if (response.status === 400) {
          errorMessage = 'Request không hợp lệ. Vui lòng kiểm tra prompt.'
        }
        
        throw new Error(errorMessage)
      }
    } catch (error) {
      console.error('Error generating video:', error)
      
      // Store debug error data
      if (showDebug) {
        setDebugData(prev => ({
          ...prev,
          [promptId]: {
            ...prev[promptId],
            response: {
              error: error.message,
              stack: error.stack
            }
          }
        }))
      }
      
      // Update status to failed
      setVideoPrompts(prev => prev.map(p => 
        p.id === promptId ? { 
          ...p, 
          status: 'failed', 
          result: `Lỗi: ${error.message}\n\n💡 Gợi ý:\n- Kiểm tra API Key trong Cài đặt\n- Đợi ít phút nếu gặp lỗi rate limit\n- Đảm bảo có đủ quota cho Veo3 API` 
        } : p
      ))
      setFailed(prev => prev + 1)
    }
  }

  const handleRunAll = async () => {
    if (videoPrompts.length === 0) return
    
    setIsGenerating(true)
    setSuccessful(0)
    setFailed(0)
    
    for (let i = 0; i < videoPrompts.length; i++) {
      const prompt = videoPrompts[i]
      await handleRunSinglePrompt(prompt.id)
      setProgress(Math.round(((i + 1) / videoPrompts.length) * 100))
    }
    
    setIsGenerating(false)
  }

  const pollVideoGeneration = async (promptId: string, operationName: string, apiKey: string) => {
    try {
      while (true) {
        const statusResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/${operationName}`, {
          headers: {
            'x-goog-api-key': apiKey
          }
        })
        
        const statusData = await statusResponse.json()
        
        // Update debug data with polling status
        if (showDebug) {
          setDebugData(prev => ({
            ...prev,
            [promptId]: {
              ...prev[promptId],
              response: {
                ...prev[promptId]?.response,
                polling: statusData
              }
            }
          }))
        }
        
        if (statusData.done) {
          if (statusData.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri) {
            const videoUri = statusData.response.generateVideoResponse.generatedSamples[0].video.uri
            
            // Update status to completed
            setVideoPrompts(prev => prev.map(p => 
              p.id === promptId ? { 
                ...p, 
                status: 'completed', 
                result: `Video generated successfully!\nDownload URI: ${videoUri}\nClick to download video` 
              } : p
            ))
            setSuccessful(prev => prev + 1)
          } else {
            throw new Error('Video generation completed but no video URI found')
          }
          break
        }
        
        // Wait 10 seconds before next poll
        await new Promise(resolve => setTimeout(resolve, 10000))
      }
    } catch (error) {
      console.error('Error polling video generation:', error)
      
      // Update status to failed
      setVideoPrompts(prev => prev.map(p => 
        p.id === promptId ? { 
          ...p, 
          status: 'failed', 
          result: `Lỗi polling: ${error.message}` 
        } : p
      ))
      setFailed(prev => prev + 1)
    }
  }

  const handleSelectOutputFolder = () => {
    // TODO: Implement folder selection
    alert('Tính năng chọn thư mục sẽ được phát triển')
  }

  const checkApiKey = () => {
    // Debug: Show all localStorage keys
    const allKeys = Object.keys(localStorage)
    console.log('All localStorage keys:', allKeys)
    
    const apiKey = localStorage.getItem('api_key_GOOGLE_AI_STUDIO_API_KEY')
    console.log('API Key found:', apiKey ? `${apiKey.substring(0, 10)}...` : 'null')
    
    if (!apiKey) {
      // Try alternative key names
      const altKey1 = localStorage.getItem('GOOGLE_AI_STUDIO_API_KEY')
      const altKey2 = localStorage.getItem('api_key_GOOGLE_AI_STUDIO_API_KEY')
      
      let foundKey = null
      let keyName = ''
      
      if (altKey1) {
        foundKey = altKey1
        keyName = 'GOOGLE_AI_STUDIO_API_KEY'
      } else if (altKey2) {
        foundKey = altKey2
        keyName = 'api_key_GOOGLE_AI_STUDIO_API_KEY'
      }
      
      if (foundKey) {
        alert(`✅ API Key tìm thấy với key: ${keyName}\n\nKey: ${foundKey.substring(0, 10)}...${foundKey.substring(foundKey.length - 4)}\n\nSẽ sử dụng key này.`)
        return true
      }
      
      alert(`❌ API Key chưa được cài đặt!\n\nCác key có sẵn: ${allKeys.join(', ')}\n\nVui lòng vào phần "Cài đặt" để cài đặt Google AI Studio API Key.`)
      return false
    }
    
    // Check if API key format looks valid
    if (!apiKey.startsWith('AIza')) {
      alert('⚠️ API Key có vẻ không đúng định dạng!\n\nAPI Key Google AI Studio thường bắt đầu bằng "AIza".')
      return false
    }
    
    alert(`✅ API Key đã được cài đặt!\n\nKey: ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}\n\nBạn có thể tạo video ngay bây giờ.`)
    return true
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <Film className="w-8 h-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">Tạo video bằng Veo3</h1>
        </div>
        <p className="text-gray-600">Tự động hóa quy trình tạo video hàng loạt</p>
      </div>

      {/* Configuration Section */}
      <div className="card mb-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Settings className="w-5 h-5" />
          <span>Cấu hình</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="input-field"
            >
              <option value="Veo 3 - Fast">Veo 3 - Fast</option>
              <option value="Veo 3 - Quality">Veo 3 - Quality</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tỷ lệ</label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="input-field"
            >
              <option value="16:9 Ngang">16:9 Ngang</option>
              <option value="9:16 Dọc">9:16 Dọc</option>
              <option value="1:1 Vuông">1:1 Vuông</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tải prompt từ Story</label>
            <select
              value={selectedPromptSet?.id || ''}
              onChange={(e) => {
                const promptSet = savedPrompts.find(p => p.id === e.target.value)
                if (promptSet) handleLoadPromptsFromStory(promptSet)
              }}
              className="input-field"
            >
              <option value="">Chọn prompt set...</option>
              {savedPrompts.map((promptSet) => (
                <option key={promptSet.id} value={promptSet.id}>
                  {promptSet.storyTitle} ({promptSet.prompts.length} prompts)
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tự động lưu</label>
            <div className="flex items-center">
              <button
                onClick={() => setAutoSave(!autoSave)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  autoSave ? 'bg-green-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    autoSave ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className="ml-2 text-sm text-gray-600">
                {autoSave ? 'Bật' : 'Tắt'}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Thư mục đầu ra</label>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                {outputFolder || 'Chưa chọn thư mục...'}
              </span>
              <button
                onClick={handleSelectOutputFolder}
                className="btn-secondary text-sm px-3 py-1"
              >
                Đổi
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-4 mb-6">
        <button
          onClick={checkApiKey}
          className="btn-secondary flex items-center space-x-2"
        >
          <span>🔑</span>
          <span>Kiểm tra API Key</span>
        </button>
        
        <button
          onClick={handleImportFromTXT}
          className="btn-primary flex items-center space-x-2"
        >
          <FolderOpen className="w-4 h-4" />
          <span>Nhập Prompt từ File TXT</span>
        </button>
        
        <button
          onClick={handleDeleteAll}
          className="btn-secondary flex items-center space-x-2"
        >
          <Trash2 className="w-4 h-4" />
          <span>Xóa tất cả</span>
        </button>
        
        <button
          onClick={handleRunAll}
          disabled={isGenerating || videoPrompts.length === 0}
          className="btn-success flex items-center space-x-2"
        >
          <PlayCircle className="w-4 h-4" />
          <span>{isGenerating ? 'Đang chạy...' : 'Chạy tất cả'}</span>
        </button>
      </div>

      {/* Status Bar */}
      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <span className="text-sm text-gray-600">
              {isGenerating ? 'Đang chạy...' : 'Đã dừng.'}
            </span>
            <span className="text-sm text-gray-600">
              Tổng prompt: {totalPrompts}
            </span>
            <span className="text-sm text-green-600">
              Thành công: {successful}
            </span>
            <span className="text-sm text-red-600">
              Thất bại: {failed}
            </span>
          </div>
          <div className="text-sm text-gray-600">
            {progress}%
          </div>
        </div>
      </div>

      {/* Video Prompts List */}
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {videoPrompts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Film className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>Chưa có prompts nào</p>
            <p className="text-sm mt-2">Hãy tải prompts từ Story hoặc nhập từ file TXT</p>
          </div>
        ) : (
          videoPrompts.map((prompt, index) => (
            <div key={prompt.id} className="card">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">Prompt #{index + 1}</h4>
                <div className="flex items-center space-x-2">
                  {prompt.status === 'ready' && (
                    <div className="flex items-center space-x-2">
                      <span className="flex items-center text-sm text-green-600">
                        <Play className="w-4 h-4 mr-1" />
                        Sẵn sàng
                      </span>
                      <button
                        onClick={() => handleRunSinglePrompt(prompt.id)}
                        className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-all duration-200 hover:scale-110"
                        title="Tạo video cho prompt này"
                      >
                        <PlayCircle className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                  {prompt.status === 'processing' && (
                    <span className="flex items-center text-sm text-blue-600">
                      <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-1" />
                      Đang tải
                    </span>
                  )}
                  {prompt.status === 'completed' && (
                    <div className="flex items-center space-x-2">
                      <span className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Thành công
                      </span>
                    </div>
                  )}
                  {prompt.status === 'failed' && (
                    <div className="flex items-center space-x-2">
                      <span className="flex items-center text-sm text-red-600">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        Lỗi
                      </span>
                      <button
                        onClick={() => handleRunSinglePrompt(prompt.id)}
                        className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-all duration-200 hover:scale-110"
                        title="Thử lại tạo video"
                      >
                        <PlayCircle className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                  <button 
                    className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-all duration-200 hover:scale-110"
                    title="Xóa prompt này"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prompt</label>
                  <div className="bg-gray-50 p-3 rounded border max-h-40 overflow-y-auto">
                    <pre className="text-xs text-gray-700 whitespace-pre-wrap">{prompt.prompt}</pre>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Kết quả</label>
                  <div className="bg-gray-50 p-3 rounded border h-32 flex items-center justify-center">
                    {prompt.result ? (
                      <span className="text-sm text-gray-600">{prompt.result}</span>
                    ) : (
                      <span className="text-sm text-gray-400">Kết quả sẽ hiện ở đây</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Debug Panel - Development Only */}
              {showDebug && debugData[prompt.id] && (
                <div className="mt-4 space-y-4">
                  <div className="border-t border-gray-200 pt-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center space-x-2">
                      <span>🔍</span>
                      <span>Debug Information</span>
                    </h5>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Request Debug */}
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <h6 className="text-sm font-medium text-yellow-800 mb-2">Request gửi lên server</h6>
                        <div className="bg-white p-2 rounded border max-h-40 overflow-y-auto">
                          <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                            {JSON.stringify(debugData[prompt.id].request, null, 2)}
                          </pre>
                        </div>
                      </div>
                      
                      {/* Response Debug */}
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <h6 className="text-sm font-medium text-blue-800 mb-2">Response từ server</h6>
                        <div className="bg-white p-2 rounded border max-h-40 overflow-y-auto">
                          <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                            {debugData[prompt.id].response ? 
                              JSON.stringify(debugData[prompt.id].response, null, 2) : 
                              'Chưa có response...'
                            }
                          </pre>
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-xs text-gray-500 mt-2">
                      ⚠️ Debug panel chỉ hiển thị trong development mode
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Veo3Page

