'use strict'

const postcss = require('postcss')
const selectorParser = require('postcss-selector-parser')

// Open-ended container widths in rem; suffixes are part of the public utility API.
const breakpoints = { s: 30, m: 48, l: 64, xl: 80 }
const customAtRules = { responsive: { body: 'rule-list' } }

function expandResponsive (css) {
  const root = postcss.parse(css)
  const queries = Object.entries(breakpoints).map(([suffix, width]) => ({
    suffix,
    rule: postcss.atRule({ name: 'container', params: `(width >= ${width}rem)` })
  }))

  root.walkAtRules('responsive', wrapper => {
    if (wrapper.parent.type !== 'atrule' || wrapper.parent.name !== 'layer' || wrapper.parent.params !== 'utilities' || wrapper.parent.parent.type !== 'root') {
      throw wrapper.error('@responsive must be directly inside layer(utilities).')
    }
    for (const base of wrapper.nodes) {
      if (base.type === 'comment') continue
      if (base.type !== 'rule' || base.nodes.some(node => !['decl', 'comment'].includes(node.type))) {
        throw base.error('@responsive accepts flat utility rules; keep nested rules outside it.')
      }
      const selectors = selectorParser().astSync(base.selector)
      for (const selector of selectors.nodes) {
        if (selector.first.type !== 'class' || selector.nodes.slice(1).some(node => node.type !== 'pseudo')) {
          throw base.error('@responsive selectors must be a single class with optional pseudo-classes or pseudo-elements.')
        }
      }
      for (const { suffix, rule } of queries) {
        const suffixed = selectors.clone()
        for (const selector of suffixed.nodes) selector.first.value += '-' + suffix
        rule.append(base.clone({ selector: suffixed.toString() }))
      }
    }
    wrapper.replaceWith(...wrapper.nodes)
  })

  // All base utilities precede -s, -m, -l, -xl, including across module boundaries.
  const utilities = root.nodes.filter(node => node.type === 'atrule' && node.name === 'layer' && node.params === 'utilities')
  if (queries[0].rule.nodes?.length) {
    utilities.at(-1).after(postcss.atRule({ name: 'layer', params: 'utilities', nodes: queries.map(query => query.rule) }))
  }
  return Buffer.from(root.toString())
}

module.exports = { breakpoints, customAtRules, expandResponsive }
