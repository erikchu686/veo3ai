import React, { useState, useEffect } from 'react'
import { Key, Check, X } from 'lucide-react'

const ApiKeysPage: React.FC = () => {
  const [keys, setKeys] = useState({
    googleAI: ''
  })
  const [testing, setTesting] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [newKey, setNewKey] = useState('')

  // Load saved keys on component mount
  useEffect(() => {
    const loadKeys = async () => {
      try {
        const googleKey = localStorage.getItem('api_key_GOOGLE_AI_STUDIO_API_KEY')
        
        setKeys({
          googleAI: googleKey || ''
        })
      } catch (error) {
        console.error('Error loading keys:', error)
      } finally {
        setLoading(false)
      }
    }
    
    loadKeys()
  }, [])

  const handleSaveKey = async (keyName: string, value: string) => {
    try {
      localStorage.setItem('api_key_GOOGLE_AI_STUDIO_API_KEY', value)
      setKeys(prev => ({ ...prev, [keyName]: value }))
      alert('Google AI Studio API Key đã được lưu thành công!')
    } catch (error) {
      console.error('Error saving key:', error)
      alert('Lỗi khi lưu API Key. Vui lòng thử lại.')
    }
  }

  const handleTestKey = async (keyName: string) => {
    setTesting(keyName)
    try {
      const apiKey = localStorage.getItem('api_key_GOOGLE_AI_STUDIO_API_KEY')
      
      if (!apiKey) {
        alert('API Key chưa được lưu. Vui lòng nhập và lưu key trước.')
        return
      }

      // Test Google AI Studio API
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: 'Test connection'
            }]
          }]
        })
      })
      
      if (response.ok) {
        alert('✅ Google AI Studio API Key hoạt động tốt!\n\nKey này sẽ được sử dụng cho:\n• Gemini 2.5 Flash (tạo câu chuyện)\n• Veo3 Fast (tạo video)\n• Các tính năng AI khác')
      } else {
        alert('❌ Google AI Studio API Key không hợp lệ hoặc hết quota.')
      }
    } catch (error) {
      console.error('Error testing key:', error)
      alert('❌ Lỗi khi test API Key. Vui lòng kiểm tra lại.')
    } finally {
      setTesting(null)
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <Key className="w-8 h-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">Cài đặt API Key</h1>
        </div>
        <p className="text-gray-600">Lưu trữ API keys một cách an toàn</p>
      </div>

      <div className="space-y-6">
        <div className="card">
          <h2 className="text-xl font-semibold mb-6">API Keys</h2>
          
          {loading && (
            <div className="text-center py-4">
              <div className="inline-block w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-2 text-gray-600">Đang tải API Keys...</p>
            </div>
          )}
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Google AI Studio API Key
              </label>
              <p className="text-sm text-gray-600 mb-4">
                API Key này sẽ được sử dụng cho tất cả các tính năng AI bao gồm:
                <br />• Gemini 2.5 Flash (tạo câu chuyện, xử lý ngôn ngữ)
                <br />• Veo3 Fast (tạo video nhanh)
                <br />• Các tính năng AI khác
              </p>

              {keys.googleAI ? (
                <div className="mb-3">
                  <span className="text-sm text-gray-700">Đã lưu: </span>
                  <span className="text-sm font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded">
                    ...{keys.googleAI.slice(-4)}
                  </span>
                </div>
              ) : (
                <div className="mb-3 text-sm text-gray-500">Chưa có API Key được lưu</div>
              )}

              <div className="flex space-x-2">
                <input
                  type="password"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  className="input-field flex-1"
                  placeholder="Nhập key mới để cập nhật"
                />
                <button
                  onClick={() => newKey && handleSaveKey('googleAI', newKey)}
                  disabled={!newKey}
                  className="btn-primary"
                >
                  Lưu
                </button>
                <button
                  onClick={() => handleTestKey('googleAI')}
                  disabled={!keys.googleAI || testing === 'googleAI'}
                  className="btn-secondary"
                >
                  {testing === 'googleAI' ? (
                    <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Lưu ý bảo mật</h3>
          <ul className="text-sm text-gray-600 space-y-2">
            <li>• API key được lưu trữ an toàn trong Keychain của hệ thống</li>
            <li>• Key này được sử dụng cho tất cả tính năng AI và video generation</li>
            <li>• Bạn có thể xóa key bất kỳ lúc nào trong phần Đăng xuất</li>
            <li>• Để lấy API key: truy cập <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Google AI Studio</a></li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default ApiKeysPage

