'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')
const { converter, differenceEuclidean, inGamut, toGamut, wcagContrast } = require('culori')
const postcss = require('postcss')
const { createPalette, colorCss, loadPaletteConfig } = require('../scripts/colors')

const config = loadPaletteConfig()
const palette = createPalette(config)
const oklch = converter('oklch')
const families = Object.keys(config.families)
const utilityFamilies = config.utilityFamilies
const neutrals = ['gray', 'slate-gray', 'stone', 'taupe', 'mauve', 'mist', 'olive', 'steel']

test('all 26 color families form increasing scales and preserve wide-gamut accents', () => {
  assert.equal(families.length, 26)
  assert.equal(palette.length, families.length * 12)
  for (const family of families) {
    const previous = { rgb: -1, p3: -1 }
    const colors = Array.from({ length: 12 }, (_, i) => palette.find(color => color.name === `--${family}-${i}`))
    for (const color of colors) {
      assert.ok(color, family)
      for (const gamut of ['rgb', 'p3']) {
        const l = oklch(toGamut(gamut)(color.value)).l
        assert.ok(l > previous[gamut], `${color.name} is not lighter in ${gamut}`)
        previous[gamut] = l
      }
    }
    if (!neutrals.includes(family)) {
      assert.ok(colors.some(color => !inGamut('rgb')(color.value)), `${family} needs actual wide-gamut colors`)
    }
  }
  assert.equal(palette.find(c => c.name === '--gray-0').value, 'oklch(0 0 0)')
  assert.equal(palette.find(c => c.name === '--gray-11').value, 'oklch(1 0 0)')
})

test('OKLCH tones pass 4.5:1 contrast checks with reference sRGB and P3 gamut mapping', () => {
  for (const color of palette) {
    const foreground = color.step < 6 ? 'oklch(1 0 0)' : 'oklch(0 0 0)'
    for (const gamut of ['rgb', 'p3']) {
      assert.ok(wcagContrast(toGamut(gamut)(color.value), foreground) >= 4.5, `${color.name} in ${gamut}`)
    }
  }
})

test('source and both root bundles emit one unconditional OKLCH value per palette token', () => {
  const css = postcss.parse(colorCss(palette))
  const rules = css.nodes.filter(node => node.type !== 'comment')
  assert.equal(rules.length, 1)
  assert.equal(rules[0].selector, ':root')
  const names = new Set(palette.map(color => color.name))
  for (const root of [css, ...['tachyons.css', 'tachyons.min.css'].map(file => postcss.parse(fs.readFileSync(path.join(__dirname, '..', file))))]) {
    const found = new Set()
    root.walkDecls(declaration => {
      if (!names.has(declaration.prop)) return
      assert.match(declaration.value, /^oklch\(/)
      assert.ok(!found.has(declaration.prop), `Duplicate ${declaration.prop}`)
      found.add(declaration.prop)
      for (let parent = declaration.parent; parent; parent = parent.parent) {
        assert.ok(!['media', 'supports'].includes(parent.name), `Conditional ${declaration.prop}`)
      }
    })
    assert.equal(found.size, families.length * 12)
  }
})

test('curated utility families plus tints and shades expose text, bg, and hover/focus-visible helpers', () => {
  for (const file of ['tachyons.css', 'tachyons.min.css']) {
    const root = postcss.parse(fs.readFileSync(path.join(__dirname, '..', file)))
    const declarations = new Map()
    root.walkRules(rule => {
      for (const selector of rule.selectors) {
        rule.walkDecls(declaration => declarations.set(`${selector}/${declaration.prop}`, declaration.value))
      }
    })
    for (const family of [...utilityFamilies, 'tint', 'shade']) {
      for (let step = 0; step < 12; step++) {
        const name = `${family}-${step}`
        assert.equal(declarations.get(`.${name}/color`), `var(--${name})`, `${file}: .${name}`)
        assert.equal(declarations.get(`.bg-${name}/background-color`), `var(--${name})`, `${file}: .bg-${name}`)
        const hasHover = declarations.has(`.hover-${name}:is(:hover, :focus-visible)/color`) ||
          declarations.has(`.hover-${name}:is(:hover,:focus-visible)/color`) ||
          declarations.has(`:is(.hover-black, .hover-${name}):is(:hover, :focus-visible)/color`) ||
          declarations.has(`:is(.hover-black,.hover-${name}):is(:hover,:focus-visible)/color`) ||
          declarations.has(`:is(.hover-white, .hover-${name}):is(:hover, :focus-visible)/color`) ||
          declarations.has(`:is(.hover-white,.hover-${name}):is(:hover,:focus-visible)/color`)
        assert.ok(hasHover, `${file}: missing hover/focus-visible for ${name}`)
      }
    }
    for (const [alias, step] of [['black', 0], ['white', 11]]) {
      assert.equal(declarations.get(`.${alias}/color`), `var(--gray-${step})`)
      assert.equal(declarations.get(`.bg-${alias}/background-color`), `var(--gray-${step})`)
    }
  }
})

test('changing an anchor regenerates neighboring tones without changing unrelated colors', () => {
  const changed = structuredClone(config)
  changed.families.blue[5] = 'oklch(50% 0.25 250)'
  const next = createPalette(changed)
  for (const [i, color] of palette.entries()) {
    if (/^--blue-[1-6]$/.test(color.name)) assert.notEqual(next[i].value, color.value)
    else assert.deepEqual(next[i], color)
  }
})

test('key reference anchors keep their perceptual character', () => {
  const color = name => palette.find(c => c.name === `--${name}`)
  const difference = differenceEuclidean('oklab')
  for (const [name, value] of Object.entries({ 'gray-5': '#757575', 'slate-gray-5': '#6d6c7d', 'orange-5': '#a65d13', 'gold-5': '#946818' })) {
    assert.ok(difference(color(name).value, value) < 0.002)
  }
  assert.ok(difference(color('blue-5').value, 'oklch(0.4644 0.2658 261.93)') < 0.002)
  assert.ok(oklch(color('yellow-7').value).l > 0.9)
  assert.ok(oklch(color('yellow-7').value).c > 0.15)
})

test('invalid anchors and unknown utility families fail with actionable errors', () => {
  const run = anchors => createPalette({ families: { blue: anchors } })
  const black = 'oklch(0 0 0)'
  const white = 'oklch(1 0 0)'
  for (const value of ['bogus', 'transparent', '#757575', 'color(display-p3 0.2 0.3 0.4)', 'oklch(50% 0.2 30 / .5)']) {
    assert.throws(() => run({ 0: black, 5: value, 11: white }), /blue-5: anchor must be opaque OKLCH/)
  }
  for (const anchors of [{ 1: black, 11: white }, { 0: black, 10: white }, { 0: black, 2.5: 'oklch(.5 0 0)', 11: white }]) {
    assert.throws(() => run(anchors), /increasing integer steps from 0 to 11/)
  }
  assert.throws(() => run({ 0: black, 5: white, 11: 'oklch(.8 0 0)' }), /anchor lightness must increase/)
  assert.throws(() => createPalette({ utilityFamilies: ['missing'], families: { gray: { 0: black, 11: white } } }), /Unknown utility family/)
})
