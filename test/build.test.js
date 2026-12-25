'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test } = require('node:test')
const postcss = require('postcss')
const { buildCss } = require('../scripts/build-css')
const { breakpoints } = require('../scripts/responsive')

function fixture (t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'neo-v5-build-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  for (const [name, css] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), css)
  return path.join(dir, 'entry.css')
}

test('native imports preserve cascade layer order and entry rules', t => {
  const entry = fixture(t, {
    'entry.css': `@layer reset, tokens, utilities, app, debug;
      @import './reset.css' layer(reset);
      @import './utility.css' layer(utilities);
      .application { color: blue; }`,
    'reset.css': 'button { margin: 0; }',
    'utility.css': '@responsive { .example { color: var(--color, red); } }'
  })
  for (const css of Object.values(buildCss(entry))) {
    const root = postcss.parse(css)
    const layers = new Map()
    root.walkRules(rule => layers.set(rule.selector, rule.parent.name === 'layer' ? rule.parent.params : rule.parent.type))
    assert.equal(layers.get('button'), 'reset')
    assert.equal(layers.get('.example'), 'utilities')
    assert.equal(layers.get('.application'), 'root')
    assert.match(css.toString(), /TACHYONS NEO v/)
    assert.doesNotMatch(css.toString(), /@import|@responsive/)
  }
})

test('responsive generation emits open-ended rem container queries in s, m, l, xl order', t => {
  const entry = fixture(t, {
    'entry.css': `@import './first.css' layer(utilities);
      @import './second.css' layer(utilities);`,
    'first.css': '@responsive { .flex { display: flex; } }',
    'second.css': '@responsive { .gc4 { column-gap: var(--spacing-4); } } .base-only { color: red; }'
  })
  const expected = Object.entries(breakpoints)
  for (const css of Object.values(buildCss(entry))) {
    const root = postcss.parse(css)
    const queries = []
    root.walkAtRules('container', query => queries.push(query))
    assert.equal(queries.length, expected.length)
    for (const [index, [suffix, rem]] of expected.entries()) {
      assert.match(queries[index].params, new RegExp(`width\\s*>=\\s*${rem}rem`))
      const selectors = queries[index].nodes.flatMap(rule => rule.selectors)
      for (const selector of [`.flex-${suffix}`, `.gc4-${suffix}`]) {
        assert.ok(selectors.includes(selector), selector)
      }
      assert.ok(!selectors.some(selector => selector.includes('base-only')))
    }
    const rules = []
    root.walkRules(rule => rules.push(rule.selector))
    assert.ok(rules.indexOf('.base-only') < rules.findIndex(selector => selector.includes('.flex-s')))
  }
})

test('shipped bundle preserves layer order reset < tokens < utilities < app < debug', () => {
  const root = postcss.parse(fs.readFileSync(path.join(__dirname, '..', 'tachyons.css'), 'utf8'))
  const seen = []
  for (const node of root.nodes) {
    if (node.type === 'atrule' && node.name === 'layer') {
      for (const name of node.params.split(',').map(s => s.trim())) {
        if (!seen.includes(name)) seen.push(name)
      }
    }
  }
  assert.deepEqual(seen, ['reset', 'tokens', 'utilities', 'app', 'debug'])
})

test('invalid responsive definitions and missing imports fail the build', t => {
  const cases = [
    ['@responsive { .a { color: red } }', /layer\(utilities\)/],
    ['@layer utilities { @responsive { .parent .child { color: red } } }', /single class/],
    ['@layer utilities { @responsive { @media print { .a { color: red } } } }', /flat utility rules/],
    ["@import './missing.css';", /./]
  ]
  for (const [css, message] of cases) {
    const entry = fixture(t, { 'entry.css': css })
    assert.throws(() => buildCss(entry), message)
  }
})
