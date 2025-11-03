import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  BookOpen, 
  Youtube, 
  Wand2, 
  Image, 
  Film, 
  Clapperboard, 
  History, 
  Sparkles, 
  Key, 
  LifeBuoy, 
  LogOut 
} from 'lucide-react'
import { MENU } from '../types/menu'
import UserCard from './UserCard'

const iconMap = {
  'book-open': BookOpen,
  'youtube': Youtube,
  'wand': Wand2,
  'image': Image,
  'film': Film,
  'clapper': Clapperboard,
  'history': History,
  'sparkles': Sparkles,
  'key': Key,
  'life-buoy': LifeBuoy,
  'log-out': LogOut,
}

const Sidebar: React.FC = () => {
  const location = useLocation()

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">UPZ</span>
          </div>
          <div>
            <h1 className="font-bold text-gray-900">UPZVideoAi</h1>
            <p className="text-xs text-gray-500">Video Creation Suite</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {MENU.map((item) => {
          const IconComponent = iconMap[item.icon as keyof typeof iconMap]
          const isActive = location.pathname === item.to
          
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary-50 text-primary-700 border border-primary-200'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <IconComponent className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Divider */}
      <div className="px-4">
        <div className="border-t border-gray-200"></div>
      </div>

      {/* User Info */}
      <UserCard name="Erik Chu" plan="Free Fast3" />
    </div>
  )
}

export default Sidebar

