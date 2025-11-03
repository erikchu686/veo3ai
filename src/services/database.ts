import { Database } from 'sqlite3'
import { join } from 'path'
import { app } from 'electron'
import { Project, HistoryItem } from '../types/project'

export class DatabaseService {
  private db: Database

  constructor() {
    const userDataPath = app.getPath('userData')
    const dbPath = join(userDataPath, 'upzvideoai.db')
    this.db = new Database(dbPath)
    this.initializeTables()
  }

  private initializeTables() {
    // Projects table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        data TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )
    `)

    // Clips table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS clips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id TEXT NOT NULL,
        scene_id INTEGER NOT NULL,
        file TEXT NOT NULL,
        status TEXT NOT NULL,
        meta TEXT,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (project_id) REFERENCES projects (id)
      )
    `)

    // History table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS history (
        id TEXT PRIMARY KEY,
        module TEXT NOT NULL,
        payload TEXT NOT NULL,
        ts INTEGER NOT NULL
      )
    `)
  }

  async saveProject(project: Project): Promise<void> {
    return new Promise((resolve, reject) => {
      const stmt = this.db.prepare(`
        INSERT OR REPLACE INTO projects (id, name, data, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `)
      
      stmt.run([
        project.id,
        project.name,
        JSON.stringify(project),
        project.created_at,
        project.updated_at
      ], (err) => {
        if (err) reject(err)
        else resolve()
      })
    })
  }

  async getProject(id: string): Promise<Project | null> {
    return new Promise((resolve, reject) => {
      this.db.get(
        'SELECT * FROM projects WHERE id = ?',
        [id],
        (err, row: any) => {
          if (err) reject(err)
          else if (row) {
            resolve(JSON.parse(row.data))
          } else {
            resolve(null)
          }
        }
      )
    })
  }

  async listHistory(filters?: any): Promise<HistoryItem[]> {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM history'
      const params: any[] = []

      if (filters?.module) {
        query += ' WHERE module = ?'
        params.push(filters.module)
      }

      query += ' ORDER BY ts DESC LIMIT 100'

      this.db.all(query, params, (err, rows: any[]) => {
        if (err) reject(err)
        else {
          const history = rows.map(row => ({
            id: row.id,
            module: row.module,
            payload: JSON.parse(row.payload),
            ts: row.ts
          }))
          resolve(history)
        }
      })
    })
  }
}












