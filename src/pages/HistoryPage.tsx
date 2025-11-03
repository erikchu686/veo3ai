import React from 'react'
import { History } from 'lucide-react'

const HistoryPage: React.FC = () => {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <History className="w-8 h-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">Lịch sử</h1>
        </div>
        <p className="text-gray-600">Hiển thị lịch sử các hành động</p>
      </div>

      <div className="card">
        <div className="text-center py-12 text-gray-500">
          <History className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>Trang đang được phát triển...</p>
        </div>
      </div>
    </div>
  )
}

export default HistoryPage












