import React, { useState, useEffect } from 'react'
import { User, Crown, Wifi, WifiOff } from 'lucide-react'

interface UserCardProps {
  name: string
  plan: string
}

const UserCard: React.FC<UserCardProps> = ({ name, plan }) => {
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking')

  useEffect(() => {
    const checkConnection = async () => {
      setConnectionStatus('checking')
      try {
        const apiKey = localStorage.getItem('api_key_GOOGLE_AI_STUDIO_API_KEY')
        if (!apiKey) {
          setConnectionStatus('disconnected')
          return
        }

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
          setConnectionStatus('connected')
        } else {
          setConnectionStatus('disconnected')
        }
      } catch (error) {
        setConnectionStatus('disconnected')
      }
    }

    checkConnection()
  }, [])

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-600'
      case 'disconnected': return 'text-red-600'
      case 'checking': return 'text-yellow-600'
      default: return 'text-gray-600'
    }
  }

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'API Connected'
      case 'disconnected': return 'API Disconnected'
      case 'checking': return 'Checking...'
      default: return 'Unknown'
    }
  }

  return (
    <div className="p-4 border-t border-gray-200 bg-white">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
          <User className="w-5 h-5 text-gray-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">{name}</p>
          <div className="flex items-center space-x-1">
            <Crown className="w-3 h-3 text-yellow-500" />
            <p className="text-xs text-gray-500">{plan}</p>
          </div>
        </div>
      </div>
      
      {/* Connection Status */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center space-x-2">
          {connectionStatus === 'checking' ? (
            <div className="w-3 h-3 border border-yellow-600 border-t-transparent rounded-full animate-spin" />
          ) : connectionStatus === 'connected' ? (
            <Wifi className="w-3 h-3 text-green-600" />
          ) : (
            <WifiOff className="w-3 h-3 text-red-600" />
          )}
          <span className={`text-xs font-medium ${getStatusColor()}`}>
            {getStatusText()}
          </span>
        </div>
        {connectionStatus === 'disconnected' && (
          <p className="text-xs text-gray-500 mt-1">
            Cần cài đặt API Key
          </p>
        )}
      </div>
    </div>
  )
}

export default UserCard

