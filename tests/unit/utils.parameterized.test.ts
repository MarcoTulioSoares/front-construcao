import { describe, it, expect } from 'vitest'
import { cn } from '@/lib/utils'

describe('cn utility function - Testes Parametrizados', () => {
  /**
   * Testes parametrizados para merge de classes simples
   * Usa it.each para testar múltiplos cenários com uma única definição de teste
   */
  describe.each([
    // [inputs, expected output, description]
    [['foo', 'bar'], 'foo bar', 'duas classes simples'],
    [['a', 'b', 'c'], 'a b c', 'três classes simples'],
    [['single'], 'single', 'uma única classe'],
    [[''], '', 'string vazia'],
    [[], '', 'sem argumentos'],
  ])('merge básico de classes', (inputs, expected, description) => {
    it(`deve mesclar ${description} corretamente`, () => {
      expect(cn(...inputs)).toBe(expected)
    })
  })

  /**
   * Testes parametrizados para valores condicionais
   */
  describe('classes condicionais', () => {
    it.each([
      [['base', true && 'included'], 'base included', 'condição verdadeira'],
      [['base', false && 'excluded'], 'base', 'condição falsa'],
      [['base', true && 'a', false && 'b', true && 'c'], 'base a c', 'múltiplas condições'],
      [['base', null, 'valid'], 'base valid', 'valor null'],
      [['base', undefined, 'valid'], 'base valid', 'valor undefined'],
    ])('deve processar %s resultando em "%s" (%s)', (inputs, expected) => {
      expect(cn(...inputs)).toBe(expected)
    })
  })

  /**
   * Testes parametrizados para objetos com valores booleanos
   */
  describe('classes via objeto', () => {
    it.each([
      [{ 'class-a': true, 'class-b': true }, 'class-a class-b', 'ambos true'],
      [{ 'class-a': true, 'class-b': false }, 'class-a', 'um true um false'],
      [{ 'class-a': false, 'class-b': false }, '', 'ambos false'],
      [{ active: true, disabled: false, visible: true }, 'active visible', 'três propriedades'],
    ])('deve processar objeto %o resultando em "%s" (%s)', (input, expected) => {
      expect(cn(input)).toBe(expected)
    })
  })

  /**
   * Testes parametrizados para arrays de classes
   */
  describe('arrays de classes', () => {
    it.each([
      [[['foo', 'bar']], 'foo bar', 'array simples'],
      [[['a', 'b'], 'c'], 'a b c', 'array + string'],
      [[['a'], ['b'], 'c'], 'a b c', 'múltiplos arrays + string'],
      [[[]], '', 'array vazio'],
    ])('deve processar %o resultando em "%s" (%s)', (inputs, expected) => {
      expect(cn(...inputs)).toBe(expected)
    })
  })

  /**
   * Testes parametrizados para merge de classes Tailwind conflitantes
   */
  describe('merge de classes Tailwind', () => {
    it.each([
      // Padding
      [['px-2', 'px-4'], 'px-4', 'padding horizontal conflitante'],
      [['py-2', 'py-8'], 'py-8', 'padding vertical conflitante'],
      [['p-2', 'p-6'], 'p-6', 'padding geral conflitante'],
      [['px-2 py-4', 'px-6'], 'py-4 px-6', 'padding parcial conflitante'],

      // Margin
      [['m-2', 'm-4'], 'm-4', 'margin conflitante'],
      [['mx-2', 'mx-auto'], 'mx-auto', 'margin horizontal conflitante'],

      // Colors
      [['text-red-500', 'text-blue-500'], 'text-blue-500', 'cor de texto conflitante'],
      [['bg-red-500', 'bg-blue-500'], 'bg-blue-500', 'cor de fundo conflitante'],
      [['border-red-500', 'border-blue-500'], 'border-blue-500', 'cor de borda conflitante'],

      // Typography
      [['text-sm', 'text-lg'], 'text-lg', 'tamanho de fonte conflitante'],
      [['font-bold', 'font-normal'], 'font-normal', 'peso de fonte conflitante'],

      // Display
      [['block', 'inline'], 'inline', 'display conflitante'],
      [['flex', 'grid'], 'grid', 'layout conflitante'],

      // Sizing
      [['w-full', 'w-1/2'], 'w-1/2', 'largura conflitante'],
      [['h-10', 'h-20'], 'h-20', 'altura conflitante'],
    ])('deve resolver conflito entre "%s" e "%s" para "%s"', (inputs, expected) => {
      expect(cn(...inputs)).toBe(expected)
    })
  })

  /**
   * Testes parametrizados para estados e variantes Tailwind
   */
  describe('estados e variantes Tailwind', () => {
    it.each([
      [['hover:bg-red-500', 'hover:bg-blue-500'], 'hover:bg-blue-500', 'hover conflitante'],
      [['focus:ring-2', 'focus:ring-4'], 'focus:ring-4', 'focus conflitante'],
      [['dark:bg-gray-800', 'dark:bg-gray-900'], 'dark:bg-gray-900', 'dark mode conflitante'],
      [['sm:text-sm', 'sm:text-lg'], 'sm:text-lg', 'responsivo sm conflitante'],
      [['md:flex', 'md:grid'], 'md:grid', 'responsivo md conflitante'],
      [['lg:p-4', 'lg:p-8'], 'lg:p-8', 'responsivo lg conflitante'],
    ])('deve resolver conflito entre "%s" resultando em "%s" (%s)', (inputs, expected) => {
      expect(cn(...inputs)).toBe(expected)
    })
  })

  /**
   * Testes parametrizados para preservação de classes não-conflitantes
   */
  describe('preservação de classes não-conflitantes', () => {
    it.each([
      [['p-4', 'm-2', 'text-lg', 'font-bold'], 'p-4 m-2 text-lg font-bold', 'múltiplas propriedades diferentes'],
      [['bg-red-500', 'text-white', 'rounded-lg'], 'bg-red-500 text-white rounded-lg', 'estilo de botão'],
      [['flex', 'items-center', 'gap-2'], 'flex items-center gap-2', 'layout flexbox'],
      [['grid', 'grid-cols-3', 'gap-4'], 'grid grid-cols-3 gap-4', 'layout grid'],
    ])('deve preservar "%s" como "%s" (%s)', (inputs, expected) => {
      expect(cn(...inputs)).toBe(expected)
    })
  })

  /**
   * Testes parametrizados para cenários complexos mistos
   */
  describe('cenários complexos', () => {
    it.each([
      [
        ['base-class', { active: true, disabled: false }, ['extra', 'classes'], 'final'],
        'base-class active extra classes final',
        'mix de tipos'
      ],
      [
        ['p-4', true && 'bg-blue-500', false && 'bg-red-500', { 'text-white': true }],
        'p-4 bg-blue-500 text-white',
        'classes condicionais com objeto'
      ],
      [
        ['btn', 'btn-primary', { 'btn-disabled': false, 'btn-loading': true }],
        'btn btn-primary btn-loading',
        'padrão de componente com estados'
      ],
    ])('deve processar %o resultando em "%s" (%s)', (inputs, expected) => {
      expect(cn(...inputs)).toBe(expected)
    })
  })
})
