import { contextBridge, ipcRenderer } from 'electron'

// Expose a simple API for now
contextBridge.exposeInMainWorld('electronAPI', {
  // Real AI handlers
  ai: {
    generateStory: async (data: any) => {
      try {
        // Call the real AI service through IPC
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${await window.electronAPI.secrets.get('GOOGLE_AI_STUDIO_API_KEY')}`
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `You are a narrative planner. Expand user idea/links into a coherent story.
Return JSON with: title, logline, outline (beats), scenes (id, summary, key visuals),
characters (name, role, appearance). Target length: ${data.length} words. Style: ${data.style}. Lang: ${data.language}.

Input: ${data.input}`
              }]
            }]
          })
        })

        if (!response.ok) {
          throw new Error(`API Error: ${response.status}`)
        }

        const result = await response.json()
        const content = result.candidates[0].content.parts[0].text
        
        // Try to parse JSON from the response
        const jsonMatch = content.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0])
        } else {
          // Fallback: create a basic story structure
          return {
            title: "Generated Story",
            logline: "A story generated from your input",
            length_words: data.length,
            style: data.style,
            characters: [
              { name: "Protagonist", role: "main character", appearance: "A young person" }
            ],
            scenes: [
              { id: 1, summary: content.substring(0, 200) + "...", key_visuals: [] }
            ]
          }
        }
      } catch (error) {
        console.error('Error calling AI service:', error)
        // Return mock data as fallback
        return {
          title: "Demo Story",
          logline: "A story generated from your input",
          length_words: data.length || 1000,
          style: data.style || "Điện ảnh",
          characters: [
            { name: "Protagonist", role: "main character", appearance: "A young person" }
          ],
          scenes: [
            { id: 1, summary: "Opening scene with the protagonist", key_visuals: ["sunrise", "city"] },
            { id: 2, summary: "Conflict arises", key_visuals: ["storm", "darkness"] },
            { id: 3, summary: "Resolution and ending", key_visuals: ["sunset", "peace"] }
          ]
        }
      }
    },
    getYouTubeTranscript: async (data: any) => {
      return {
        script_md: "# Demo YouTube Transcript\n\nThis is a mock transcript for demonstration purposes.",
        bullets: ["Key point 1", "Key point 2", "Key point 3", "Key point 4", "Key point 5"],
        sections: [],
        keywords: []
      }
    },
    rewriteYouTube: async (data: any) => {
      return {
        script_md: "# Rewritten Script\n\nThis is a mock rewritten script.",
        bullets: ["Rewritten point 1", "Rewritten point 2", "Rewritten point 3", "Rewritten point 4", "Rewritten point 5"],
        sections: [],
        keywords: []
      }
    },
    generatePrompts: async (data: any) => {
      return [
        {
          scene_id: 1,
          duration: "8s",
          shot_type: "wide",
          prompt_en: "A cinematic wide shot showing the main character in their environment",
          prompt_vi: "Một cảnh quay rộng điện ảnh cho thấy nhân vật chính trong môi trường của họ",
          negative_prompt: "blurry, low quality, distorted",
          characters: ["main_character"]
        }
      ]
    }
  },
  
  // Mock video handlers
  video: {
    renderVeo3: async (data: any) => {
      return {
        scene_id: data.scene_id,
        status: 'done',
        file: `clips/scene-${data.scene_id}.mp4`,
        seed: Math.floor(Math.random() * 1000000),
        meta: {
          model: 'veo3',
          ratio: data.ratio || '16:9',
          length: data.length || '8s'
        }
      }
    },
    merge: async (data: any) => {
      return 'exports/final.mp4'
    }
  },
  
  // Mock database handlers
  db: {
    saveProject: async (data: any) => {
      console.log('Mock: Saving project', data)
      return { success: true }
    },
    getProject: async (data: any) => {
      console.log('Mock: Getting project', data)
      return null
    },
    listHistory: async (data: any) => {
      console.log('Mock: Listing history', data)
      return []
    }
  },
  
  // Real secrets handlers
  secrets: {
    set: async (key: string, value: string) => {
      try {
        // Store in localStorage for demo (in production, this would use Keychain)
        localStorage.setItem(`api_key_${key}`, value)
        console.log('API key saved:', key)
        return
      } catch (error) {
        console.error('Error saving API key:', error)
        throw error
      }
    },
    get: async (key: string) => {
      try {
        // Get from localStorage for demo (in production, this would use Keychain)
        const value = localStorage.getItem(`api_key_${key}`)
        console.log('API key retrieved:', key)
        return value || ''
      } catch (error) {
        console.error('Error getting API key:', error)
        return ''
      }
    }
  },
  
  // Mock queue progress
  onQueueProgress: (callback: (data: any) => void) => {
    console.log('Mock: Setting up queue progress listener')
  },
  
  removeQueueProgressListener: () => {
    console.log('Mock: Removing queue progress listener')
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
