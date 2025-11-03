import React from 'react'
import { Clapperboard } from 'lucide-react'

const MergePage: React.FC = () => {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <Clapperboard className="w-8 h-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">Ghép Video</h1>
        </div>
        <p className="text-gray-600">Merge local files hoặc toàn bộ thư mục</p>
      </div>

      <div className="card">
        <div className="text-center py-12">
          <Clapperboard className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Video Merging Disabled</h3>
          <p className="text-gray-500 mb-4">
            Video merging functionality has been disabled. This feature is not available in the current version.
          </p>
        </div>
      </div>
    </div>
  )
}

export default MergePage












