import type { ProfileSummary, SocialLink } from '../src/lib/types.ts'

const API_BASE = 'https://api.github.com'
const USER_AGENT = 'ghid-id-card'
const PROFILE_TTL = 10 * 60 * 1000
const AVATAR_TTL = 60 * 60 * 1000

interface CacheEntry<T> {
  value: T
  expires: number
}

interface RawUser {
  login: string
  id: number
  avatar_url: string
  html_url: string
  name: string | null
  company: string | null
  blog: string | null
  location: string | null
  bio: string | null
  type: string
  public_repos: number
  followers: number
  following: number
  created_at: string
  twitter_username: string | null
}

const cache = new Map<string, CacheEntry<unknown>>()
const inflight = new Map<string, Promise<unknown>>()

function prune(): void {
  if (cache.size < 300) return
  const oldest = [...cache.keys()].sort(
    (a, b) => (cache.get(a)?.expires ?? 0) - (cache.get(b)?.expires ?? 0),
  )
  for (const key of oldest.slice(0, cache.size - 200)) cache.delete(key)
}

async function cached<T>(key: string, ttl: number, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key) as CacheEntry<T> | undefined
  if (hit && hit.expires > Date.now()) return hit.value

  const pending = inflight.get(key)
  if (pending) return pending as Promise<T>

  const promise = load()
    .then((value) => {
      cache.set(key, { value, expires: Date.now() + ttl })
      prune()
      return value
    })
    .finally(() => {
      inflight.delete(key)
    })

  inflight.set(key, promise)
  return promise
}

async function fetchJson<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': USER_AGENT,
  }
  const token = process.env.GITHUB_TOKEN
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_BASE}${path}`, { headers })
  if (response.status === 404) throw new Error('NOT_FOUND')
  if (response.status === 403 || response.status === 429) throw new Error('RATE_LIMITED')
  if (!response.ok) throw new Error(`GITHUB_${response.status}`)
  return (await response.json()) as T
}

function normalizeUrl(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

function normalizeLinks(raw: SocialLink[], twitterUsername: string | null): SocialLink[] {
  const links: SocialLink[] = []
  const push = (provider: string, url: string) => {
    const normalized = normalizeUrl(url)
    if (normalized && !links.some((link) => link.url === normalized)) {
      links.push({ provider, url: normalized })
    }
  }

  if (twitterUsername && !raw.some((link) => /twitter|x\.com/i.test(link.url))) {
    push('twitter', `https://x.com/${twitterUsername}`)
  }
  for (const link of raw) push(link.provider, link.url)
  return links
}

export function getProfile(username: string): Promise<ProfileSummary> {
  const key = `profile:${username.toLowerCase()}`
  return cached(key, PROFILE_TTL, async () => {
    const encoded = encodeURIComponent(username)
    const [user, socials] = await Promise.all([
      fetchJson<RawUser>(`/users/${encoded}`),
      fetchJson<SocialLink[]>(`/users/${encoded}/social_accounts`).catch(() => []),
    ])

    return {
      login: user.login,
      name: user.name || user.login,
      id: user.id,
      idNumber: `GH-${String(user.id).padStart(8, '0')}`,
      avatarUrl: user.avatar_url,
      htmlUrl: user.html_url,
      bio: user.bio || '',
      company: user.company || '',
      location: user.location || '',
      blog: user.blog || '',
      type: user.type || 'User',
      publicRepos: user.public_repos ?? 0,
      followers: user.followers ?? 0,
      following: user.following ?? 0,
      createdAt: user.created_at || '',
      links: normalizeLinks(socials, user.twitter_username),
      fetchedAt: new Date().toISOString(),
    }
  })
}

export function getAvatarDataUri(avatarUrl: string): Promise<string | undefined> {
  const sized = `${avatarUrl}${avatarUrl.includes('?') ? '&' : '?'}s=280`
  return cached(`avatar:${sized}`, AVATAR_TTL, async () => {
    try {
      const response = await fetch(sized, { headers: { 'User-Agent': USER_AGENT } })
      if (!response.ok) return undefined
      const type = (response.headers.get('content-type') || 'image/png').split(';')[0]
      if (!/^image\/(png|jpeg|webp|gif)$/.test(type)) return undefined
      const bytes = Buffer.from(await response.arrayBuffer())
      return `data:${type};base64,${bytes.toString('base64')}`
    } catch {
      return undefined
    }
  })
}
