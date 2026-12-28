// Server tempatan sahaja. Vercel guna api/index.ts.
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import app from './app.js'
import { pasangDb, type Baris } from './db.js'

if (existsSync('.env')) process.loadEnvFile('.env')

if (!process.env.DATABASE_URL) {
  const { PGlite } = await import('@electric-sql/pglite')
  mkdirSync('.data', { recursive: true })
  const db = new PGlite('.data/pg')
  await db.exec(readFileSync('db/schema.sql', 'utf8'))
  pasangDb(async (sql, params) => (await db.query<Baris>(sql, params)).rows)
  console.log('DATABASE_URL kosong: guna database tempatan (.data/pg)')
}

app.listen(8787, () => console.log('API di http://localhost:8787'))
