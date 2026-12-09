import { createHmac } from 'node:crypto'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import type { H3Event } from 'h3'

let client: PrismaClient | undefined
export function orbitDb() {
  const url = process.env.DATABASE_URL
  if (!url) throw createError({ statusCode: 503, statusMessage: 'Storage unavailable' })
  return (client ??= new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) }))
}

export function orbitVisitor(event: H3Event) {
  const secret = process.env.NUXT_APP_SECRET
  if (!secret || secret.length < 32)
    throw createError({ statusCode: 503, statusMessage: 'Service unavailable' })
  return createHmac('sha256', secret)
    .update(getRequestIP(event) || 'shared')
    .digest('hex')
}

export function orbitJson(event: H3Event) {
  if (
    getHeader(event, 'content-type')?.split(';')[0]?.trim() !== 'application/json' ||
    getHeader(event, 'sec-fetch-site') === 'cross-site'
  ) {
    throw createError({ statusCode: 415, statusMessage: 'Same-site JSON required' })
  }
}

export async function reserveOrbitUsage(entries: { key: string; amount: number; limit: number }[]) {
  await orbitDb().$transaction(async (tx) => {
    for (const { key, amount, limit } of entries) {
      const row = await tx.usageBucket.upsert({
        where: { key },
        create: { key, amount },
        update: { amount: { increment: amount } },
      })
      if (row.amount > limit)
        throw createError({ statusCode: 429, statusMessage: 'Usage limit reached' })
    }
  })
}
