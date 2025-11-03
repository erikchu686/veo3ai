export interface MenuItem {
  label: string
  icon: string
  to: string
}

export const MENU: MenuItem[] = [
  { label: 'Tạo câu chuyện', icon: 'book-open', to: '/story' },
  { label: 'Kịch bản YouTube', icon: 'youtube', to: '/youtube' },
  { label: 'Tạo Prompt Video', icon: 'wand', to: '/prompts' },
  { label: 'Tạo ảnh Thumbnail', icon: 'image', to: '/thumbnail' },
  { label: 'Tạo Video Veo3', icon: 'film', to: '/veo3' },
  { label: 'Ghép Video', icon: 'clapper', to: '/merge' },
  { label: 'Lịch sử', icon: 'history', to: '/history' },
  { label: 'Nâng cấp', icon: 'sparkles', to: '/billing' },
  { label: 'Cài đặt API Key', icon: 'key', to: '/apikeys' },
  { label: 'Hỗ trợ', icon: 'life-buoy', to: '/support' },
  { label: 'Đăng xuất', icon: 'log-out', to: '/logout' }
]












