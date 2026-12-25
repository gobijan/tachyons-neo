'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { formatCss, interpolate, parse } = require('culori')

const generated = '/* Generated from src/palette.json by scripts/colors.js. Do not edit. */\n\n'
const alphaSteps = [0.035, 0.1, 0.19, 0.28, 0.36, 0.45, 0.55, 0.64, 0.73, 0.815, 0.895, 0.94]

function loadPaletteConfig () {
  return JSON.parse(fs.readFileSync(path.join(__dirname, '../src/palette.json'), 'utf8'))
}

function createPalette (config = loadPaletteConfig()) {
  const familyNames = new Set(Object.keys(config.families))
  const utilityFamilies = config.utilityFamilies || [...familyNames]
  for (const name of utilityFamilies) {
    if (!familyNames.has(name)) throw new Error(`Unknown utility family in palette.json: ${name}`)
  }

  return Object.entries(config.families).flatMap(([name, anchors]) => {
    if (!/^[a-z]+(?:-[a-z]+)*$/.test(name)) throw new Error(`Invalid palette family: ${name}`)
    const stops = Object.entries(anchors).map(([step, value]) => [Number(step), parse(value)])
    if (stops.length < 2 || stops[0][0] !== 0 || stops.at(-1)[0] !== 11 ||
      stops.some(([step], i) => !Number.isInteger(step) || step < 0 || step > 11 || (i > 0 && step <= stops[i - 1][0]))) {
      throw new Error(`${name}: anchors must use increasing integer steps from 0 to 11.`)
    }
    for (const [i, [step, color]] of stops.entries()) {
      if (!color || color.mode !== 'oklch' || !(color.l >= 0 && color.l <= 1) || !Number.isFinite(color.c) || color.c < 0 ||
        (color.c > 0 && !Number.isFinite(color.h)) || (color.alpha !== undefined && color.alpha !== 1)) {
        throw new Error(`${name}-${step}: anchor must be opaque OKLCH with lightness between 0 and 1.`)
      }
      if (i > 0 && color.l <= stops[i - 1][1].l) throw new Error(`${name}: anchor lightness must increase.`)
    }
    const scale = interpolate(stops.map(([step, color]) => [color, step / 11]), 'oklch')
    return Array.from({ length: 12 }, (_, step) => {
      const color = scale(step / 11)
      const value = formatCss({ mode: 'oklch', l: +color.l.toFixed(4), c: +color.c.toFixed(4), h: +(color.h || 0).toFixed(2) })
      return { family: name, step, name: `--${name}-${step}`, value }
    })
  })
}

function colorCss (palette = createPalette()) {
  const tints = alphaSteps.map((a, i) => `  --tint-${i}: oklch(1 0 0 / ${a});`)
  const shades = alphaSteps.map((a, i) => `  --shade-${i}: oklch(0 0 0 / ${a});`)
  const base = [
    '  --black: var(--gray-0);',
    '  --white: var(--gray-11);',
    '  --transparent: oklch(0 0 0 / 0);'
  ]
  return `${generated}:root {\n${[...base, ...tints, ...shades, ...palette.map(color => `  ${color.name}: ${color.value};`)].join('\n')}\n}\n`
}

function skinCss (palette = createPalette(), config = loadPaletteConfig()) {
  const utilitySet = new Set(config.utilityFamilies || [...new Set(palette.map(c => c.family))])
  const utilityColors = [
    ...['tint', 'shade'].flatMap(family => Array.from({ length: 12 }, (_, step) => `${family}-${step}`)),
    ...palette.filter(color => utilitySet.has(color.family)).map(color => color.name.slice(2))
  ]

  const baseRules = ['color', 'background-color'].map((property, isBg) => {
    const prefix = isBg ? 'bg-' : ''
    const lines = utilityColors.map(color => {
      const alias = ({ 'gray-0': 'black', 'gray-11': 'white' })[color]
      return `${alias ? `.${prefix}${alias}, ` : ''}.${prefix}${color} { ${property}: var(--${color}); }`
    })
    if (isBg) lines.push('.bg-transparent { background-color: var(--transparent); }')
    return lines.join('\n')
  }).join('\n\n')

  const hoverRules = ['color', 'background-color'].map((property, isBg) => {
    const prefix = isBg ? 'hover-bg-' : 'hover-'
    const lines = utilityColors.map(color => {
      const alias = ({ 'gray-0': 'black', 'gray-11': 'white' })[color]
      const sel = alias
        ? `:is(.${prefix}${alias}, .${prefix}${color}):is(:hover, :focus-visible)`
        : `.${prefix}${color}:is(:hover, :focus-visible)`
      return `${sel} { ${property}: var(--${color}); }`
    })
    if (isBg) lines.push('.hover-bg-transparent:is(:hover, :focus-visible) { background-color: var(--transparent); }')
    return lines.join('\n')
  }).join('\n\n')

  return {
    '_skins.css': `${generated}${baseRules}\n`,
    '_skins-pseudo.css': `${generated}${hoverRules}\n`
  }
}

function paletteData (palette = createPalette(), config = loadPaletteConfig()) {
  const utilitySet = new Set(config.utilityFamilies || [...new Set(palette.map(c => c.family))])
  const grouped = []
  for (const family of Object.keys(config.families)) {
    const steps = palette.filter(c => c.family === family).map(c => ({
      step: c.step,
      name: `${family}-${c.step}`,
      token: c.name,
      value: c.value,
      text: c.step < 6 ? 'white' : 'black'
    }))
    grouped.push({ name: family, utility: utilitySet.has(family), steps })
  }
  return JSON.stringify({ utilityFamilies: [...utilitySet], families: grouped }, null, 2) + '\n'
}

module.exports = { alphaSteps, loadPaletteConfig, createPalette, colorCss, skinCss, paletteData }
