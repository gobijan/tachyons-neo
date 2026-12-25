'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { parseArgs } = require('node:util')
const { gzipSync, brotliCompressSync } = require('node:zlib')
const { bundle, transform } = require('lightningcss')
const { customAtRules, expandResponsive } = require('./responsive')
const { loadPaletteConfig, createPalette, colorCss, skinCss, paletteData } = require('./colors')

const root = path.resolve(__dirname, '..')
const entryFile = path.join(root, 'src/tachyons.css')
const generatedColors = new Set(['_colors.css', '_skins.css', '_skins-pseudo.css'])
// Native container queries, cascade layers, OKLCH, relative color syntax, and light-dark() are required.
// Newer features (grid-lanes, interpolate-size, contrast-color) progressively enhance.
const targets = { chrome: 123 << 16, firefox: 128 << 16, safari: (17 << 16) | (5 << 8) }

function readBanner () {
  const config = fs.readFileSync(path.join(root, '_config.yml'), 'utf8')
  const version = config.match(/^version:\s*"([^"]+)"/m)?.[1] || '5.0.0'
  const cdnRef = config.match(/^cdn_ref:\s*"([^"]+)"/m)?.[1] || 'main'
  const tag = `v${version}${cdnRef === 'main' ? '+dev' : ''}`
  return `/*! TACHYONS NEO ${tag} | Screen Island edition https://github.com/gobijan/tachyons-neo | https://tachyonsneo.com */\n`
}

function buildCss (filename = entryFile) {
  const bundled = bundle({ filename, customAtRules }).code
  const banner = readBanner()
  const { code } = transform({ filename, code: expandResponsive(bundled), targets })
  const minified = transform({ filename, code, targets, minify: true }).code
  return {
    'tachyons.css': Buffer.from(banner + Buffer.from(code).toString('utf8')),
    'tachyons.min.css': Buffer.from(banner + Buffer.from(minified).toString('utf8'))
  }
}

function build (check) {
  const save = (name, code) => {
    const file = path.join(root, name)
    if (check) {
      if (!fs.existsSync(file) || !fs.readFileSync(file).equals(code)) {
        throw new Error(`${name} is out of date. Run npm run build.`)
      }
    } else {
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, code)
    }
  }
  const config = loadPaletteConfig()
  const palette = createPalette(config)
  for (const [name, css] of Object.entries({ '_colors.css': colorCss(palette), ...skinCss(palette, config) })) {
    save(`src/${name}`, Buffer.from(css))
  }
  save('_data/palette.json', Buffer.from(paletteData(palette, config)))
  const outputs = buildCss()
  for (const [name, code] of Object.entries(outputs)) {
    save(name, code)
  }
  if (check) {
    console.log('Generated colors and both CSS bundles are up to date')
  } else {
    const readable = outputs['tachyons.css']
    const minified = outputs['tachyons.min.css']
    console.log(`Built tachyons.css (${gzipSync(readable).length} B gzip) & tachyons.min.css (${gzipSync(minified).length} B gzip / ${brotliCompressSync(minified).length} B brotli)`)
  }
}

function main () {
  const { values } = parseArgs({ options: { check: { type: 'boolean' }, watch: { type: 'boolean' } } })
  if (values.check && values.watch) throw new Error('Use --check or --watch, not both.')
  if (!values.watch) return build(values.check)

  const rebuild = () => {
    try { build(false) } catch (error) { console.error(error.message) }
  }
  let timer
  const watcher = fs.watch(path.join(root, 'src'), { recursive: true }, (_event, file) => {
    if (generatedColors.has(file) || (file && !file.endsWith('.css') && file !== 'palette.json')) return
    clearTimeout(timer)
    timer = setTimeout(rebuild, 75)
  })
  watcher.on('error', error => { console.error(error.message); process.exitCode = 1 })
  rebuild()
  console.log('Watching src/ for CSS and palette changes (restart after editing build scripts)')
}

if (require.main === module) {
  try { main() } catch (error) { console.error(error); process.exitCode = 1 }
}

module.exports = { buildCss, readBanner }
