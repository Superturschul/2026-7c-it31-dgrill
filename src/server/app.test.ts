import { describe, expect, it } from 'vitest'
import { createApp } from './app'
import { createMemoryStore } from './store'

describe('API', () => {
  const app = () =>
    createApp(
      createMemoryStore([
        { id: 1, title: 'Test', category: 'A', note: '', dueDate: '', done: false, createdAt: '2026-01-01T00:00:00.000Z' },
      ]),
    )

  it('health liefert ok', async () => {
    const res = await app().request('/api/health')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
  })

  it('GET /api/items liefert die Einträge', async () => {
    const res = await app().request('/api/items')
    const body = (await res.json()) as unknown[]
    expect(body).toHaveLength(1)
  })

  it('POST /api/items akzeptiert gültige Abgabetermine im Format TT.MM.JJ', async () => {
    const res = await app().request('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', category: 'A', dueDate: '29.02.24' }),
    })

    expect(res.status).toBe(201)
    await expect(res.json()).resolves.toMatchObject({ dueDate: '29.02.24' })
  })

  it('POST /api/items lehnt ungültige Abgabetermine ab', async () => {
    const res = await app().request('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', category: 'A', dueDate: '31.02.26' }),
    })

    expect(res.status).toBe(400)
  })

  it('POST /api/items erstellt einen Eintrag', async () => {
    const res = await app().request('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Neu' }),
    })

    expect(res.status).toBe(201)
  })

  it('POST /api/items lehnt einen leeren Titel ab', async () => {
    const res = await app().request('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '' }),
    })

    expect(res.status).toBe(400)
  })

  it('PATCH /api/items/1 aktualisiert den Erledigt-Status', async () => {
    const res = await app().request('/api/items/1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: true }),
    })

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toMatchObject({ done: true })
  })

  it('DELETE /api/items/999 liefert 404 für einen fehlenden Eintrag', async () => {
    const res = await app().request('/api/items/999', { method: 'DELETE' })

    expect(res.status).toBe(404)
  })

  it('DELETE /api/items/abc lehnt eine ungültige ID ab', async () => {
    const res = await app().request('/api/items/abc', { method: 'DELETE' })

    expect(res.status).toBe(400)
  })
})
