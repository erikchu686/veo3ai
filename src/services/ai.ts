import axios from 'axios'
import { SecretsService } from './secrets'

export class AIService {
  private secretsService = new SecretsService()

  async generateStory(data: any): Promise<any> {
    const apiKey = await this.secretsService.get('GOOGLE_AI_STUDIO_API_KEY')
    if (!apiKey) {
      throw new Error('Google AI Studio API key not found')
    }

    const prompt = `You are a narrative planner. Expand user idea/links into a coherent story.
Return JSON with: title, logline, outline (beats), scenes (id, summary, key visuals),
characters (name, role, appearance). Target length: ${data.length} words. Style: ${data.style}. Lang: ${data.language}.

Input: ${data.input}`

    try {
      const response = await axios.post(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
        {
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      )

      const content = response.data.candidates[0].content.parts[0].text
      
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
          characters: [],
          scenes: [{
            id: 1,
            summary: content.substring(0, 200) + "...",
            key_visuals: []
          }]
        }
      }
    } catch (error) {
      console.error('Error calling AI service:', error)
      throw error
    }
  }

  async getYouTubeTranscript(data: any): Promise<any> {
    // This would integrate with yt-dlp or YouTube transcript API
    // For now, return a mock response
    return {
      script_md: "# YouTube Transcript\n\nThis is a mock transcript from the YouTube video.",
      bullets: [
        "Key point 1",
        "Key point 2", 
        "Key point 3",
        "Key point 4",
        "Key point 5"
      ],
      sections: [],
      keywords: []
    }
  }

  async rewriteYouTube(data: any): Promise<any> {
    const apiKey = await this.secretsService.get('GOOGLE_AI_STUDIO_API_KEY')
    if (!apiKey) {
      throw new Error('Google AI Studio API key not found')
    }

    const prompt = `Using the transcript, produce:
1) Full markdown script,
2) 5 key bullets,
3) Creative outline (original angle) while keeping factual accuracy.

Transcript: ${data.transcript}`

    try {
      const response = await axios.post(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
        {
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      )

      const content = response.data.candidates[0].content.parts[0].text
      
      return {
        script_md: content,
        bullets: [
          "Key point 1",
          "Key point 2",
          "Key point 3", 
          "Key point 4",
          "Key point 5"
        ],
        sections: [],
        keywords: []
      }
    } catch (error) {
      console.error('Error rewriting YouTube:', error)
      throw error
    }
  }

  async generatePrompts(data: any): Promise<any> {
    // New implementation for VideoPromptConfig
    if (data.config) {
      return this.generateVideoPrompts(data.config)
    }
    
    // Legacy implementation for story-based prompts
    const apiKey = await this.secretsService.get('GOOGLE_AI_STUDIO_API_KEY')
    if (!apiKey) {
      throw new Error('Google AI Studio API key not found')
    }

    const prompt = `From the story, generate 8–20 scene prompts. If 'Chi tiết', ensure each prompt covers a single coherent 8s shot with clear subject, camera, lighting, and background.
Enforce character consistency. Output EN if requested, else VI. Include 'shot_type' and 'negative_prompt'.

Story: ${JSON.stringify(data.story)}`

    try {
      const response = await axios.post(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
        {
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      )

      const content = response.data.candidates[0].content.parts[0].text
      
      // Try to parse JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      } else {
        // Fallback: create basic prompts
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
    } catch (error) {
      console.error('Error generating prompts:', error)
      throw error
    }
  }

  async generateVideoPrompts(config: any): Promise<any> {
    const enhancedPrompts = config.scenePrompts.map((originalPrompt: string, index: number) => {
      // Find characters mentioned in this specific scene
      const mentionedCharacters = config.characters.filter((char: any) => {
        const charName = char.name.toLowerCase()
        const sceneText = originalPrompt.toLowerCase()
        return sceneText.includes(charName)
      })

      // Only include character descriptions for characters mentioned in this scene
      let characterDescriptions = ''
      if (mentionedCharacters.length > 0) {
        characterDescriptions = mentionedCharacters.map((char: any) => 
          `Character: ${char.name} – ${char.appearance}`
        ).join('. ')
      }

      // Clean up style preset - remove quotes and extra dots
      const cleanStylePreset = config.stylePreset
        .replace(/["""]/g, '') // Remove all types of quotes
        .replace(/\.\.+/g, '.') // Replace multiple dots with single dot
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .trim()
      
      // Sound Design Preset is optional
      let soundDesignPart = ''
      if (config.soundDesignPreset && config.soundDesignPreset.trim()) {
        const cleanSoundPreset = config.soundDesignPreset
          .replace(/["""]/g, '') // Remove all types of quotes
          .replace(/\.\.+/g, '.') // Replace multiple dots with single dot
          .replace(/\s+/g, ' ') // Replace multiple spaces with single space
          .trim()
        soundDesignPart = `. Sound Design: ${cleanSoundPreset}`
      }
      
      // Build enhanced prompt
      let enhancedPrompt = ''
      if (characterDescriptions) {
        enhancedPrompt = `Character Descriptions: ${characterDescriptions}. Style Preset: ${cleanStylePreset}${soundDesignPart}. Action (Scene ${index + 1}): ${originalPrompt.trim()}`
      } else {
        enhancedPrompt = `Style Preset: ${cleanStylePreset}${soundDesignPart}. Action (Scene ${index + 1}): ${originalPrompt.trim()}`
      }
      
      // Clean up the final prompt - remove quotes, fix dots, and clean spaces
      enhancedPrompt = enhancedPrompt
        .replace(/["""''`]/g, '') // Remove all types of quotes including smart quotes
        .replace(/[""]/g, '') // Remove smart quotes specifically
        .replace(/\.\.+/g, '.') // Replace multiple dots with single dot
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .trim()
      
      return {
        scene_id: index + 1,
        original_prompt: originalPrompt.trim(),
        enhanced_prompt: enhancedPrompt,
        characters_used: mentionedCharacters.map((char: any) => char.name)
      }
    })

    return enhancedPrompts
  }

  async validatePrompts(data: any): Promise<any> {
    const errors: string[] = []
    
    if (!data.scenePrompts || data.scenePrompts.length === 0) {
      errors.push('Vui lòng nhập scene prompts')
      return { isValid: false, errors }
    }

    // No maximum limit for scenes

    // Check if each prompt has reasonable length
    const shortPrompts = data.scenePrompts.filter((prompt: string) => prompt.trim().length < 10)
    if (shortPrompts.length > 0) {
      errors.push('Một số scene prompts quá ngắn (dưới 10 ký tự)')
    }

    return { isValid: errors.length === 0, errors }
  }
}




