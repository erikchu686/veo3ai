import React from 'react'
import { LifeBuoy, Mail, MessageCircle, Book } from 'lucide-react'

const SupportPage: React.FC = () => {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <LifeBuoy className="w-8 h-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">Hỗ trợ</h1>
        </div>
        <p className="text-gray-600">Tài liệu, FAQ và liên hệ hỗ trợ</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            <MessageCircle className="w-6 h-6 text-primary-600" />
            <h3 className="text-lg font-semibold">Cộng đồng</h3>
          </div>
          <p className="text-gray-600 mb-4">Tham gia group cộng đồng để được hỗ trợ và chia sẻ kinh nghiệm</p>
          <button className="btn-primary">Tham gia Group</button>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            <Mail className="w-6 h-6 text-primary-600" />
            <h3 className="text-lg font-semibold">Liên hệ</h3>
          </div>
          <p className="text-gray-600 mb-4">Gửi email trực tiếp cho đội ngũ hỗ trợ</p>
          <button className="btn-primary">Gửi Email</button>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            <Book className="w-6 h-6 text-primary-600" />
            <h3 className="text-lg font-semibold">Tài liệu</h3>
          </div>
          <p className="text-gray-600 mb-4">Hướng dẫn sử dụng và tài liệu kỹ thuật</p>
          <button className="btn-primary">Xem Tài liệu</button>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            <LifeBuoy className="w-6 h-6 text-primary-600" />
            <h3 className="text-lg font-semibold">FAQ</h3>
          </div>
          <p className="text-gray-600 mb-4">Câu hỏi thường gặp và câu trả lời</p>
          <button className="btn-primary">Xem FAQ</button>
        </div>
      </div>
    </div>
  )
}

export default SupportPage












