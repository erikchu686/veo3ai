export interface Settings {
  story_lengths: number[]
  styles: string[]
  genres: string[]
  ratios: string[]
  prompt_modes: string[]
}

export const DEFAULT_SETTINGS: Settings = {
  story_lengths: [500, 1000, 2000],
  styles: [
    'Điện ảnh',
    'Phim hoạt hình 3D',
    'Noir',
    'Pixar',
    'Cyberpunk',
    'Lịch sử'
  ],
  genres: [
    'Hành động/Chiến đấu',
    'Tình cảm/Lãng mạn',
    'Kinh dị',
    'Bí ẩn/Trinh thám',
    'Drama',
    'Giáo dục/Học tập'
  ],
  ratios: ['16:9', '9:16', '1:1'],
  prompt_modes: ['Chi tiết (8s/clip)', 'Tổng hợp']
}












