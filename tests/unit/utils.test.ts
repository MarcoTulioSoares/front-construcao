import { describe, it, expect } from 'vitest'
import { cn } from '@/lib/utils'

describe('cn utility function', () => {
  it('should merge class names correctly', () => {
    const result = cn('foo', 'bar')
    expect(result).toBe('foo bar')
  })

  it('should handle conditional classes', () => {
    const result = cn('base', true && 'included', false && 'excluded')
    expect(result).toBe('base included')
  })

  it('should merge tailwind classes correctly', () => {
    const result = cn('px-2 py-1', 'px-4')
    expect(result).toBe('py-1 px-4')
  })

  it('should handle arrays of classes', () => {
    const result = cn(['foo', 'bar'], 'baz')
    expect(result).toBe('foo bar baz')
  })

  it('should handle objects with boolean values', () => {
    const result = cn({
      'class-a': true,
      'class-b': false,
      'class-c': true,
    })
    expect(result).toBe('class-a class-c')
  })

  it('should handle empty inputs', () => {
    const result = cn()
    expect(result).toBe('')
  })

  it('should handle undefined and null values', () => {
    const result = cn('foo', undefined, null, 'bar')
    expect(result).toBe('foo bar')
  })

  it('should deduplicate conflicting tailwind utilities', () => {
    const result = cn('text-red-500', 'text-blue-500')
    expect(result).toBe('text-blue-500')
  })

  it('should handle complex tailwind merges', () => {
    const result = cn(
      'bg-red-500 hover:bg-red-600',
      'bg-blue-500'
    )
    expect(result).toBe('hover:bg-red-600 bg-blue-500')
  })

  it('should preserve non-conflicting classes', () => {
    const result = cn('p-4 m-2 text-lg', 'font-bold')
    expect(result).toBe('p-4 m-2 text-lg font-bold')
  })
})
