import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { readSupabasePublicEnv } from './env.ts'

describe('readSupabasePublicEnv', () => {
  it('returns null when both values are missing', () => {
    assert.equal(readSupabasePublicEnv({}), null)
  })

  it('returns null when the URL is missing', () => {
    assert.equal(
      readSupabasePublicEnv({ NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key' }),
      null,
    )
  })

  it('returns null when the anon key is missing', () => {
    assert.equal(
      readSupabasePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      }),
      null,
    )
  })

  it('returns null for empty or whitespace-only values', () => {
    assert.equal(
      readSupabasePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: '   ',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
      }),
      null,
    )
    assert.equal(
      readSupabasePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: '  ',
      }),
      null,
    )
  })

  it('returns null for an invalid or non-http URL', () => {
    assert.equal(
      readSupabasePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: 'not-a-url',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
      }),
      null,
    )
    assert.equal(
      readSupabasePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: 'ftp://example.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
      }),
      null,
    )
  })

  it('returns the trimmed URL and key when they are valid', () => {
    assert.deepEqual(
      readSupabasePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: ' https://example.supabase.co ',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: ' test-anon-key ',
      }),
      {
        url: 'https://example.supabase.co',
        anonKey: 'test-anon-key',
      },
    )
  })
})
