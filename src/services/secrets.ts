import * as keytar from 'keytar'

export class SecretsService {
  private serviceName = 'UPZVideoAi'

  async set(key: string, value: string): Promise<void> {
    try {
      await keytar.setPassword(this.serviceName, key, value)
    } catch (error) {
      console.error('Error setting secret:', error)
      throw error
    }
  }

  async get(key: string): Promise<string | null> {
    try {
      return await keytar.getPassword(this.serviceName, key)
    } catch (error) {
      console.error('Error getting secret:', error)
      return null
    }
  }

  async delete(key: string): Promise<boolean> {
    try {
      return await keytar.deletePassword(this.serviceName, key)
    } catch (error) {
      console.error('Error deleting secret:', error)
      return false
    }
  }

  async list(): Promise<string[]> {
    try {
      const credentials = await keytar.findCredentials(this.serviceName)
      return credentials.map(cred => cred.account)
    } catch (error) {
      console.error('Error listing secrets:', error)
      return []
    }
  }
}












