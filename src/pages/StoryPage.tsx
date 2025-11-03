import React, { useState, useEffect } from 'react'
import { BookOpen, Wand2, FileText, Users, Camera, History, Clock, User } from 'lucide-react'
import { DEFAULT_SETTINGS } from '../types/settings'
import { Story } from '../types/project'

const StoryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create')
  const [formData, setFormData] = useState({
    inputType: 'idea',
    input: '',
    length: 1000,
    style: 'Điện ảnh',
    language: 'vi'
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [result, setResult] = useState<Story | null>(null)
  const [savedStories, setSavedStories] = useState<any[]>([])

  useEffect(() => {
    // Load saved stories from localStorage
    const stories = localStorage.getItem('saved_stories')
    if (stories) {
      setSavedStories(JSON.parse(stories))
    }
  }, [])

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      const apiKey = localStorage.getItem('api_key_GOOGLE_AI_STUDIO_API_KEY')
      
      if (!apiKey) {
        alert('Vui lòng cài đặt Google AI Studio API Key trước!')
        setIsGenerating(false)
        return
      }

      const prompt = `You are a narrative planner. Expand user idea/links into a coherent, complete story.
Return JSON with: title, logline, full_story (complete narrative text), characters (name, role, appearance).
Target length: ${formData.length} words. Style: ${formData.style}. Lang: ${formData.language}.

Input: ${formData.input}`

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            thinkingConfig: {
              thinkingBudget: 0  // Tắt thinking để tối ưu tốc độ
            }
          }
        })
      })

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} - ${response.statusText}`)
      }

      const result = await response.json()
      const content = result.candidates[0].content.parts[0].text
      
      // Try to parse JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const storyData = JSON.parse(jsonMatch[0])
        setResult(storyData)
        
        // Save story to localStorage for Veo3Page
        const storyToSave = {
          id: Date.now().toString(),
          title: storyData.title,
          logline: storyData.logline,
          full_story: storyData.full_story,
          style: formData.style,
          created_at: new Date().toISOString()
        }
        
        const existingStories = JSON.parse(localStorage.getItem('saved_stories') || '[]')
        existingStories.push(storyToSave)
        localStorage.setItem('saved_stories', JSON.stringify(existingStories))
        setSavedStories(existingStories)
      } else {
        // Fallback: create a basic story structure from the text
        setResult({
          title: "Generated Story",
          logline: content.substring(0, 200) + "...",
          length_words: formData.length,
          style: formData.style,
          characters: [
            { name: "Protagonist", role: "main character", appearance: "A young person" }
          ],
          full_story: content
        })
      }
    } catch (error) {
      console.error('Error generating story:', error)
      alert(`Lỗi khi tạo câu chuyện: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <BookOpen className="w-8 h-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">Tạo câu chuyện</h1>
        </div>
        <p className="text-gray-600">Nhập ý tưởng hoặc links để tạo câu chuyện với AI</p>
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
          {/* Form */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-6">Thông tin câu chuyện</h2>
          
          <div className="space-y-6">
            {/* Input Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loại đầu vào
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="inputType"
                    value="idea"
                    checked={formData.inputType === 'idea'}
                    onChange={(e) => handleInputChange('inputType', e.target.value)}
                    className="mr-2"
                  />
                  Ý tưởng
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="inputType"
                    value="links"
                    checked={formData.inputType === 'links'}
                    onChange={(e) => handleInputChange('inputType', e.target.value)}
                    className="mr-2"
                  />
                  Links bài viết
                </label>
              </div>
            </div>

            {/* Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {formData.inputType === 'idea' ? 'Ý tưởng của bạn' : 'Danh sách URL (mỗi dòng một URL)'}
              </label>
              <textarea
                value={formData.input}
                onChange={(e) => handleInputChange('input', e.target.value)}
                placeholder={formData.inputType === 'idea' 
                  ? 'Mô tả ý tưởng câu chuyện của bạn...' 
                  : 'https://example.com/article1\nhttps://example.com/article2'
                }
                className="input-field h-32 resize-none"
                rows={4}
              />
            </div>

            {/* Story Length */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Độ dài câu chuyện
              </label>
              <div className="grid grid-cols-2 gap-2">
                {DEFAULT_SETTINGS.story_lengths.map((length) => (
                  <button
                    key={length}
                    onClick={() => handleInputChange('length', length)}
                    className={`px-4 py-2 rounded-lg border text-center ${
                      formData.length === length
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {length} từ
                  </button>
                ))}
                <button
                  onClick={() => handleInputChange('length', 0)}
                  className={`px-4 py-2 rounded-lg border text-center ${
                    formData.length === 0
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  Tùy chỉnh
                </button>
              </div>
              {formData.length === 0 && (
                <input
                  type="number"
                  placeholder="Nhập số từ"
                  className="input-field mt-2"
                  onChange={(e) => handleInputChange('length', parseInt(e.target.value) || 0)}
                />
              )}
            </div>

            {/* Style */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phong cách kể chuyện
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  'Kể chuyện', 'Hành động/Chiến đấu', 'Tình cảm/Lãng mạn', 'Hài hước/Vui nhộn',
                  'Kinh dị/Horror', 'Bí ẩn/Trinh thám', 'Fantasy/Thần thoại', 'Khoa học viễn tưởng',
                  'Drama/Chính kịch', 'Giáo dục/Học tập', 'Phiêu lưu/Thám hiểm', 'Đời thường/Slice of Life',
                  'Tin tức', 'Hoạt Hình', 'Thể thao', 'Du lịch',
                  'Thời trang', 'Ẩm thực', 'Công nghệ', 'Âm nhạc',
                  'Phim tài liệu', 'Quảng cáo/Marketing', 'Truyền cảm hứng', 'Hướng dẫn/Tutorial',
                  'Tin tức/Nhật ký thời sự', 'Phim ngắn', 'Trailer phim', 'Phát triển dựa trên nội dung gốc'
                ].map((style) => (
                  <button
                    key={style}
                    onClick={() => handleInputChange('style', style)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      formData.style === style
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ngôn ngữ
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="language"
                    value="vi"
                    checked={formData.language === 'vi'}
                    onChange={(e) => handleInputChange('language', e.target.value)}
                    className="mr-2"
                  />
                  Tiếng Việt
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="language"
                    value="en"
                    checked={formData.language === 'en'}
                    onChange={(e) => handleInputChange('language', e.target.value)}
                    className="mr-2"
                  />
                  English
                </label>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!formData.input || isGenerating}
              className="btn-primary w-full flex items-center justify-center space-x-2"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Đang tạo...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>Tạo câu chuyện</span>
                </>
              )}
            </button>
          </div>
          </div>

          {/* Result */}
          <div className="card">
          <h2 className="text-xl font-semibold mb-6">Kết quả</h2>
          
          {result ? (
            <div className="space-y-6">
              {console.log('Rendering result:', result)}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{result.title}</h3>
                {result.logline && (
                  <p className="text-gray-600 italic">"{result.logline}"</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-gray-500" />
                  <span>{result.length_words} từ</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Camera className="w-4 h-4 text-gray-500" />
                  <span>{result.style}</span>
                </div>
              </div>

              {result.characters.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2 flex items-center space-x-2">
                    <Users className="w-4 h-4" />
                    <span>Nhân vật</span>
                  </h4>
                  <div className="space-y-2">
                    {result.characters.map((char, index) => (
                      <div key={index} className="text-sm">
                        <span className="font-medium">{char.name}</span>
                        {char.role && <span className="text-gray-600"> - {char.role}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Câu chuyện hoàn chỉnh</h4>
                <div className="max-h-60 overflow-y-auto p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-700 whitespace-pre-wrap">
                    {result.full_story || 'Câu chuyện đang được tạo...'}
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                <button className="btn-primary flex-1">
                  Chuyển sang Tạo Prompt Video
                </button>
                <button className="btn-secondary">
                  Xuất Markdown
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Nhập thông tin và nhấn "Tạo câu chuyện" để bắt đầu</p>
            </div>
          )}
          </div>
        </div>
      ) : (
        /* History Tab */
        <div className="card">
          <h2 className="text-xl font-semibold mb-6 flex items-center space-x-2">
            <History className="w-5 h-5" />
            <span>Lịch sử câu chuyện</span>
          </h2>
          
          {savedStories.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <History className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Chưa có câu chuyện nào được lưu</p>
              <p className="text-sm mt-2">Hãy tạo câu chuyện đầu tiên của bạn!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {savedStories.map((story, index) => (
                <div key={story.id || index} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">{story.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{story.logline}</p>
                    </div>
                    <div className="flex items-center space-x-3 text-xs text-gray-500">
                      <span className="flex items-center">
                        <User className="w-3 h-3 mr-1" />
                        {story.style}
                      </span>
                      <span className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {new Date(story.created_at).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="max-h-32 overflow-y-auto p-3 bg-gray-50 rounded text-sm text-gray-700">
                      {story.full_story?.substring(0, 300)}
                      {story.full_story?.length > 300 && '...'}
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => {
                        const storyData = {
                          title: story.title,
                          logline: story.logline,
                          full_story: story.full_story,
                          characters: story.characters || [],
                          length_words: story.length_words || 1000,
                          style: story.style
                        }
                        console.log('Loading story:', storyData)
                        setResult(storyData)
                        setActiveTab('create')
                      }}
                      className="btn-primary text-sm px-3 py-1"
                    >
                      Xem chi tiết
                    </button>
                    <button 
                      onClick={() => {
                        if (confirm('Bạn có chắc muốn xóa câu chuyện này?')) {
                          const updatedStories = savedStories.filter(s => s.id !== story.id)
                          setSavedStories(updatedStories)
                          localStorage.setItem('saved_stories', JSON.stringify(updatedStories))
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
      )}
    </div>
  )
}

export default StoryPage

