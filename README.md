# UPZVideoAi

Desktop app to automate: **Story → YouTube Script → Video Prompts → Thumbnails → Veo3 Video → Merge → History → Billing → API Keys**.

## Tech Stack

- **Electron** - Desktop app framework
- **React + Vite** - Frontend with fast build
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **SQLite** - Local database for projects and history
- **Keytar** - Secure API key storage
- **FFmpeg** - Video processing and merging

## Features

### 🎬 Story Creation
- Input ideas or article links
- AI-powered story generation with customizable length and style
- Character and scene management
- Multiple language support (Vietnamese/English)

### 📺 YouTube Integration
- Extract transcripts from YouTube videos
- AI-powered script rewriting
- Multiple processing options (summary, humor, analysis)

### 🎨 Video Prompts
- Convert stories/scripts to scene prompts
- Character consistency across scenes
- Multiple shot types and styles
- Batch prompt generation

### 🖼️ Thumbnail Generation
- Auto-generate from story scenes
- Manual prompt creation
- Multiple aspect ratios (16:9, 1:1, 9:16)
- Style presets

### 🎥 Veo3 Video Rendering
- Batch video generation from prompts
- Multiple models (Fast/Pro)
- Progress tracking and queue management
- Retry failed renders

### ✂️ Video Merging
- Merge multiple video files
- Audio mixing (voiceover + BGM)
- Subtitle support
- FFmpeg-powered processing

### 📊 History & Management
- Project history with filters
- Export capabilities (JSON/Markdown)
- Project duplication and management

### 🔐 Security
- Secure API key storage using Keychain
- Local data encryption
- No cloud dependency for sensitive data

## Development

### Prerequisites
- Node.js 18+
- FFmpeg installed on system
- API keys for Google AI Studio and Veo3

### Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Create distribution packages
npm run dist
```

### API Keys Setup
1. Get Google AI Studio API key from [Google AI Studio](https://aistudio.google.com/)
2. Get Veo3 API key from [Veo3](https://veo3.com/)
3. Add keys in the app's "Cài đặt API Key" section

## Build Targets

- **macOS**: DMG with hardened runtime and notarization
- **Windows**: NSIS installer
- **Linux**: AppImage (planned)

## Architecture

### Main Process
- Electron main process handles IPC communication
- Database operations (SQLite)
- Secret management (Keytar)
- AI service integration
- Video processing (FFmpeg)

### Renderer Process
- React app with routing
- Sidebar navigation
- Form handling and validation
- Real-time progress updates

### IPC Communication
- Secure communication between main and renderer
- Type-safe API contracts
- Error handling and progress reporting

## License

MIT License - see LICENSE file for details.












