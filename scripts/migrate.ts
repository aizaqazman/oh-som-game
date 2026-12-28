import { existsSync, readFileSync } from 'node:fs'
import { sambungNeon } from '../server/db.js'

if (!process.env.DATABASE_URL && existsSync('.env')) process.loadEnvFile('.env')
const url = process.env.DATABASE_URL
if (!url) {
  console.error('Isi DATABASE_URL dalam fail .env dahulu.')
  process.exit(1)
}

const query = sambungNeon(url)
const arahan = readFileSync('db/schema.sql', 'utf8').split(';').map((s) => s.trim()).filter(Boolean)
for (const a of arahan) await query(a)
console.log(`Siap: ${arahan.length} arahan dijalankan di Neon.`)
