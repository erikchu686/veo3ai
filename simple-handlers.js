const { ipcMain } = require('electron')

// Simple AI service for prompts generation
class SimpleAIService {
  async generatePrompts(data) {
    try {
      // Check if this is the new manual prompt generation
      if (data.config) {
        return this.generateVideoPrompts(data.config)
      }
      // Fallback to legacy story-based prompt generation
      return this.generatePromptsFromStory(data)
    } catch (error) {
      console.error('Error generating prompts:', error)
      throw error
    }
  }

  generateVideoPrompts(config) {
    const enhancedPrompts = config.scenePrompts.map((originalPrompt, index) => {
      // Find characters mentioned in this specific scene
      const mentionedCharacters = config.characters.filter((char) => {
        const charName = char.name.toLowerCase()
        const sceneText = originalPrompt.toLowerCase()
        return sceneText.includes(charName)
      })

      // Only include character descriptions for characters mentioned in this scene
      let characterDescriptions = ''
      if (mentionedCharacters.length > 0) {
        characterDescriptions = mentionedCharacters.map((char) => 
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
        if (config.includeSceneNumbers) {
          enhancedPrompt = `Character Descriptions: ${characterDescriptions}. Style Preset: ${cleanStylePreset}${soundDesignPart}. Action (Scene ${index + 1}): ${originalPrompt.trim()}`
        } else {
          enhancedPrompt = `Character Descriptions: ${characterDescriptions}. Style Preset: ${cleanStylePreset}${soundDesignPart}. Action: ${originalPrompt.trim()}`
        }
      } else {
        if (config.includeSceneNumbers) {
          enhancedPrompt = `Style Preset: ${cleanStylePreset}${soundDesignPart}. Action (Scene ${index + 1}): ${originalPrompt.trim()}`
        } else {
          enhancedPrompt = `Style Preset: ${cleanStylePreset}${soundDesignPart}. Action: ${originalPrompt.trim()}`
        }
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
        characters_used: mentionedCharacters.map((char) => char.name)
      }
    })

    return enhancedPrompts
  }

  generatePromptsFromStory(data) {
    // Simple fallback for story-based generation
    return [{
      scene_id: 1,
      original_prompt: data.story || 'Generated scene',
      enhanced_prompt: data.story || 'Generated scene',
      characters_used: []
    }]
  }
}

// Initialize simple AI service
const aiService = new SimpleAIService()

// Register IPC handlers
ipcMain.handle('ai:prompts.generate', async (event, data) => {
  try {
    console.log('IPC Handler: ai:prompts.generate called with data:', data)
    const result = await aiService.generatePrompts(data)
    console.log('IPC Handler: ai:prompts.generate result:', result)
    return result
  } catch (error) {
    console.error('Error generating prompts:', error)
    throw error
  }
})

ipcMain.handle('ai:prompts.validate', async (event, data) => {
  try {
    const errors = []
    
    if (!data.scenePrompts || data.scenePrompts.length === 0) {
      errors.push('Vui lòng nhập scene prompts')
      return { isValid: false, errors }
    }

    // No maximum limit for scenes

    // Check if each prompt has reasonable length
    const shortPrompts = data.scenePrompts.filter((prompt) => prompt.trim().length < 10)
    if (shortPrompts.length > 0) {
      errors.push('Một số scene prompts quá ngắn (dưới 10 ký tự)')
    }

    return { isValid: errors.length === 0, errors }
  } catch (error) {
    console.error('Error validating prompts:', error)
    throw error
  }
})

// Add other basic handlers if needed
ipcMain.handle('ai:story.generate', async (event, data) => {
  return { title: 'Generated Story', logline: 'A story', scenes: [] }
})

ipcMain.handle('ai:youtube.transcript', async (event, data) => {
  return { transcript: 'Sample transcript' }
})

ipcMain.handle('ai:youtube.rewrite', async (event, data) => {
  return { rewritten: 'Sample rewritten content' }
})

ipcMain.handle('secrets:set', async (event, data) => {
  // Simple localStorage fallback
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(`api_key_${data.key}`, data.value)
  }
  return true
})

ipcMain.handle('secrets:get', async (event, key) => {
  // Simple localStorage fallback
  if (typeof localStorage !== 'undefined') {
    return localStorage.getItem(`api_key_${key}`)
  }
  return null
})
