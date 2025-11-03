import React, { useState } from 'react'
import { LogOut, Trash2, AlertTriangle } from 'lucide-react'

const LogoutPage: React.FC = () => {
  const [showConfirm, setShowConfirm] = useState(false)

  const handleLogout = () => {
    // Clear session logic
    console.log('Logging out...')
  }

  const handleClearKeys = () => {
    // Clear API keys logic
    console.log('Clearing API keys...')
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <LogOut className="w-8 h-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">Đăng xuất</h1>
        </div>
        <p className="text-gray-600">Quản lý phiên đăng nhập và dữ liệu</p>
      </div>

      <div className="space-y-6">
        <div className="card">
          <h2 className="text-xl font-semibold mb-6">Phiên đăng nhập</h2>
          
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <LogOut className="w-5 h-5 text-blue-600" />
                <h3 className="font-medium text-blue-900">Đăng xuất</h3>
              </div>
              <p className="text-blue-700 text-sm mb-4">
                Xóa phiên đăng nhập hiện tại. API keys sẽ được giữ lại trừ khi bạn chọn xóa chúng.
              </p>
              <button
                onClick={handleLogout}
                className="btn-primary"
              >
                Đăng xuất
              </button>
            </div>

            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <h3 className="font-medium text-red-900">Xóa API Keys</h3>
              </div>
              <p className="text-red-700 text-sm mb-4">
                Xóa tất cả API keys đã lưu. Bạn sẽ cần nhập lại các keys để sử dụng các tính năng AI.
              </p>
              <button
                onClick={() => setShowConfirm(true)}
                className="btn-secondary bg-red-600 hover:bg-red-700 text-white"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Xóa API Keys
              </button>
            </div>
          </div>
        </div>

        {showConfirm && (
          <div className="card border-red-200 bg-red-50">
            <div className="flex items-center space-x-2 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-semibold text-red-900">Xác nhận xóa API Keys</h3>
            </div>
            <p className="text-red-700 mb-4">
              Bạn có chắc chắn muốn xóa tất cả API keys? Hành động này không thể hoàn tác.
            </p>
            <div className="flex space-x-2">
              <button
                onClick={handleClearKeys}
                className="btn-secondary bg-red-600 hover:bg-red-700 text-white"
              >
                Xác nhận xóa
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="btn-secondary"
              >
                Hủy
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default LogoutPage












