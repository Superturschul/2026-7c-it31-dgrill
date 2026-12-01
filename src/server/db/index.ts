import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'

export async function openDb(databasePath = process.env.DATABASE_PATH ?? './data/app.db') {
  const resolvedPath = resolve(databasePath)
  await mkdir(dirname(resolvedPath), { recursive: true })

  const client = createClient({ url: pathToFileURL(resolvedPath).href })
  const db = drizzle(client)
  await migrate(db, { migrationsFolder: resolve('./drizzle') })
  return db
}
