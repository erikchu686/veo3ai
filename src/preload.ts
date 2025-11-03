import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // AI handlers
  ai: {
    generateStory: (data: any) => ipcRenderer.invoke('ai:story.generate', data),
    getYouTubeTranscript: (data: any) => ipcRenderer.invoke('ai:youtube.transcript', data),
    rewriteYouTube: (data: any) => ipcRenderer.invoke('ai:youtube.rewrite', data),
    generatePrompts: (data: any) => ipcRenderer.invoke('ai:prompts.generate', data),
  },
  
  // Video handlers
  video: {
    renderVeo3: (data: any) => ipcRenderer.invoke('video:veo3.render', data),
    merge: (data: any) => ipcRenderer.invoke('video:merge', data),
  },
  
  // Database handlers
  db: {
    saveProject: (data: any) => ipcRenderer.invoke('db:project.save', data),
    getProject: (data: any) => ipcRenderer.invoke('db:project.get', data),
    listHistory: (data: any) => ipcRenderer.invoke('db:history.list', data),
  },
  
  // Secrets handlers
  secrets: {
    set: (key: string, value: string) => ipcRenderer.invoke('secrets:set', { key, value }),
    get: (key: string) => ipcRenderer.invoke('secrets:get', { key }),
  },
  
  // Queue progress listener
  onQueueProgress: (callback: (data: any) => void) => {
    ipcRenderer.on('queue:progress', (_, data) => callback(data))
  },
  
  removeQueueProgressListener: () => {
    ipcRenderer.removeAllListeners('queue:progress')
  }
})

// Type definitions for the exposed API
export interface ElectronAPI {
  ai: {
    generateStory: (data: any) => Promise<any>
    getYouTubeTranscript: (data: any) => Promise<any>
    rewriteYouTube: (data: any) => Promise<any>
    generatePrompts: (data: any) => Promise<any>
  }
  video: {
    renderVeo3: (data: any) => Promise<any>
    merge: (data: any) => Promise<any>
  }
  db: {
    saveProject: (data: any) => Promise<any>
    getProject: (data: any) => Promise<any>
    listHistory: (data: any) => Promise<any>
  }
  secrets: {
    set: (key: string, value: string) => Promise<void>
    get: (key: string) => Promise<string>
  }
  onQueueProgress: (callback: (data: any) => void) => void
  removeQueueProgressListener: () => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}












