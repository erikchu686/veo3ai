import { ipcMain } from 'electron'
import { DatabaseService } from '../services/database'
import { SecretsService } from '../services/secrets'
import { AIService } from '../services/ai'
import { VideoService } from '../services/video'

// Initialize services
const dbService = new DatabaseService()
const secretsService = new SecretsService()
const aiService = new AIService()
const videoService = new VideoService()

// AI Handlers
ipcMain.handle('ai:story.generate', async (event, data) => {
  try {
    return await aiService.generateStory(data)
  } catch (error) {
    console.error('Error generating story:', error)
    throw error
  }
})

ipcMain.handle('ai:youtube.transcript', async (event, data) => {
  try {
    return await aiService.getYouTubeTranscript(data)
  } catch (error) {
    console.error('Error getting YouTube transcript:', error)
    throw error
  }
})

ipcMain.handle('ai:youtube.rewrite', async (event, data) => {
  try {
    return await aiService.rewriteYouTube(data)
  } catch (error) {
    console.error('Error rewriting YouTube:', error)
    throw error
  }
})

ipcMain.handle('ai:prompts.generate', async (event, data) => {
  try {
    return await aiService.generatePrompts(data)
  } catch (error) {
    console.error('Error generating prompts:', error)
    throw error
  }
})

ipcMain.handle('ai:prompts.validate', async (event, data) => {
  try {
    return await aiService.validatePrompts(data)
  } catch (error) {
    console.error('Error validating prompts:', error)
    throw error
  }
})

// Video Handlers
ipcMain.handle('video:veo3.render', async (event, data) => {
  try {
    return await videoService.renderVeo3(data)
  } catch (error) {
    console.error('Error rendering Veo3:', error)
    throw error
  }
})

ipcMain.handle('video:merge', async (event, data) => {
  try {
    return await videoService.merge(data)
  } catch (error) {
    console.error('Error merging video:', error)
    throw error
  }
})

// Database Handlers
ipcMain.handle('db:project.save', async (event, data) => {
  try {
    return await dbService.saveProject(data)
  } catch (error) {
    console.error('Error saving project:', error)
    throw error
  }
})

ipcMain.handle('db:project.get', async (event, data) => {
  try {
    return await dbService.getProject(data)
  } catch (error) {
    console.error('Error getting project:', error)
    throw error
  }
})

ipcMain.handle('db:history.list', async (event, data) => {
  try {
    return await dbService.listHistory(data)
  } catch (error) {
    console.error('Error listing history:', error)
    throw error
  }
})

// Secrets Handlers
ipcMain.handle('secrets:set', async (event, data) => {
  try {
    return await secretsService.set(data.key, data.value)
  } catch (error) {
    console.error('Error setting secret:', error)
    throw error
  }
})

ipcMain.handle('secrets:get', async (event, data) => {
  try {
    return await secretsService.get(data)
  } catch (error) {
    console.error('Error getting secret:', error)
    throw error
  }
})




