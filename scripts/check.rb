#!/usr/bin/env ruby
# Repository contracts, using only Ruby's standard library.
require "yaml"
require "json"
require "set"
require "open3"
require "zlib"
require "stringio"

Dir.chdir(File.expand_path("..", __dir__))
errors = []
check = ->(condition, message) { errors << message unless condition }

# Read nested layer/query blocks without flattening conditional declarations into
# the defaults. This is a contract reader for our CSS, not a general CSS validator.
def rules(css, context = [])
  css = css.gsub(%r{/\*.*?\*/}m, "")
  result = []
  offset = 0
  while (match = /([^{}]+)\{/.match(css, offset))
    header = match[1].split(";").last.strip
    start = match.end(0)
    depth = 1
    cursor = start
    while cursor < css.length && depth.positive?
      depth += 1 if css[cursor] == "{"
      depth -= 1 if css[cursor] == "}"
      cursor += 1
    end
    raise "Unclosed CSS block: #{header}" unless depth.zero?
    body = css[start...cursor - 1]
    if header.start_with?("@")
      result.concat(rules(body, context + [header]))
    else
      declarations = body.split(";").filter_map do |entry|
        name, value = entry.strip.split(":", 2)
        [name, value.strip.gsub(/\s+/, " ")] if value
      end
      header.split(",").each { |selector| result << [selector.strip, declarations, context] }
    end
    offset = cursor
  end
  result
end

def classes(css)
  rules(css).flat_map { |selector, _, _| selector.scan(/\.([a-zA-Z_][\w-]*)/).flatten }.to_set
end

def variables(css)
  rules(css).flat_map { |_, declarations, _| declarations.map(&:first).grep(/^--/) }.to_set
end

def normalize(value)
  value.delete('"').gsub(/\s+/, " ").gsub(/(\d)\.0+(?=[a-z%]|\b)/, '\1').gsub(/(?<=^|\s|\()0(\.\d+)/, '\1').strip
end

core = File.read("neo.css")
vars_src = File.read("src/_variables.css")
core_rules = rules(core)
core_classes = classes(core)
known = core_classes | classes(File.read("site.css"))
all_variables = variables(core)

scale_tokens = rules(vars_src).select { |s, _, _| s == ":root" }.flat_map { |_, d, _| d }.to_h
groups = YAML.load_file("_data/token_groups.yml")
documented = groups.flat_map { |g| g.fetch("tokens") }.to_h
check.call(scale_tokens.keys.to_set == documented.keys.to_set, "Scale token inventory differs from _data/token_groups.yml")
documented.each do |name, value|
  check.call(scale_tokens[name] && normalize(scale_tokens[name]) == normalize(value), "Token value differs: #{name}")
  check.call(all_variables.include?(name), "Built CSS missing token: #{name}")
end

palette_data = JSON.parse(File.read("_data/palette.json"))
utility_families = palette_data.fetch("utilityFamilies").to_set
palette_data.fetch("families").each do |family|
  family_name = family.fetch("name")
  family.fetch("steps").each do |step|
    name = step.fetch("name")
    check.call(all_variables.include?(step.fetch("token")), "Built CSS missing palette token: #{step.fetch('token')}")
    next unless utility_families.include?(family_name)
    [name, "bg-#{name}", "hover-#{name}", "hover-bg-#{name}", step.fetch("text")].each do |utility|
      check.call(core_classes.include?(utility), "Palette documents missing class: #{utility}")
    end
  end
end

readme = File.read("README.md")
llms = File.read("llms.txt")
check.call(File.file?("neo.min.css"), "Missing minified bundle neo.min.css")
check.call(!File.file?("app.css"), "Standalone app.css should not exist in single-file v5")
check.call(!File.file?("tachyons.css") && !File.file?("tachyons.min.css"), "Legacy tachyons*.css bundles should not exist in v5 (renamed to neo.css / neo.min.css)")
check.call(readme.include?("**#{palette_data.fetch('families').size} native OKLCH color families**"), "README OKLCH family count is stale")
check.call(llms.include?("#{palette_data.fetch('families').size} native OKLCH color families"), "llms.txt OKLCH family count is stale")

gzip_kb = ->(path) {
  io = StringIO.new
  Zlib::GzipWriter.wrap(io) { |w| w.write(File.read(path)) }
  format("%.1f KB", io.string.bytesize / 1000.0)
}
core_kb = gzip_kb.call("neo.min.css")
%w[README.md llms.txt index.html demos/card.html].each do |path|
  check.call(File.read(path).include?(core_kb), "#{path}: payload figure missing or stale (expected #{core_kb})")
end

# Every existing responsive utility must agree with its base and other query steps.
base = Hash.new { |h, k| h[k] = [] }
variants = %w[s m l xl].to_h { |suffix| [suffix, Hash.new { |h, k| h[k] = [] }] }
queries = {
  "s" => "@container (width >= 30rem)",
  "m" => "@container (width >= 48rem)",
  "l" => "@container (width >= 64rem)",
  "xl" => "@container (width >= 80rem)"
}
container_order = []
core_rules.each do |selector, declarations, context|
  next unless selector.match?(/\A\.[\w-]+\z/)
  if (query = context.find { |a| a.start_with?("@container ") })
    container_order << query unless container_order.last == query
    suffix = selector[/-(s|m|l|xl)\z/, 1]
    check.call(suffix && query == queries[suffix], "Wrong responsive query: #{selector}")
    variants[suffix][selector.sub(/-(s|m|l|xl)\z/, "")].concat(declarations) if suffix
  elsif context.all? { |a| a.start_with?("@layer ") }
    base[selector].concat(declarations)
  end
end
check.call(container_order == queries.values, "Responsive query blocks out of order: #{container_order.inspect}")
%w[docs/responsive.md llms.txt].each do |path|
  text = File.read(path)
  queries.each_value { |q| check.call(text.include?(q), "#{path}: missing responsive query #{q}") }
end
variants.each do |suffix, utilities|
  check.call(utilities.keys.to_set == variants.fetch("s").keys.to_set, "Responsive inventory differs: -#{suffix}")
  utilities.each { |selector, declarations| check.call(base[selector] == declarations, "Responsive declaration differs: #{selector}-#{suffix}") }
end

YAML.load_file("_data/app_utility_groups.yml").each do |group|
  group.fetch("tokens").each { |token| check.call(all_variables.include?(token), "Semantic UI docs reference missing token: #{token}") }
  group.fetch("utilities").each do |pattern|
    check.call(core_classes.any? { |name| File.fnmatch?(pattern, name) }, "Semantic UI docs reference missing utility: #{pattern}")
  end
  next if ["Current state", "Popover placement", "Focus and motion"].include?(group.fetch("name"))
  group.fetch("tokens").reject { |token| token.start_with?("--on-") }.each do |token|
    name = token.delete_prefix("--")
    prefixes = ["", "bg-", "b--", "hover-", "hover-bg-", "hover-b--"]
    prefixes << "on-" if %w[Accent State].include?(group.fetch("name"))
    prefixes.each { |prefix| check.call(core_classes.include?(prefix + name), "Incomplete semantic family: #{prefix + name}") }
  end
end

# Check runnable examples, including class attributes inside Markdown code fences.
sources = ["README.md", "llms.txt", "index.html", "_data/patches.yml"] + Dir["docs/*.md", "demos/*.html", "_layouts/*.html", "_includes/*.html"]
sources.each do |path|
  source = File.read(path).gsub(/<!--.*?-->/m, "")
  available = known
  if path.start_with?("demos/")
    styles = source.scan(/<style\b[^>]*>(.*?)<\/style>/m).flatten.join("\n")
    source.scan(/<link\b[^>]*>/m).each do |link|
      next unless link.match?(/rel=["']stylesheet["']/)
      href = link[/href=["']([^"']+)["']/, 1]
      next unless href && !href.match?(/\A(?:[a-z]+:|\/\/)/i)
      css_path = File.expand_path(href, File.dirname(path))
      check.call(File.file?(css_path), "#{path}: missing stylesheet #{href}")
      styles << File.read(css_path) if File.file?(css_path)
    end
    available = classes(styles)
  end
  source.scan(/\bclass=["']([^"']*)["']/).flatten.each do |attribute|
    next if attribute.include?("{{")
    attribute.gsub(/{%.*?%}/m, "").split.each do |name|
      check.call(available.include?(name), "#{path}: unknown example class #{name}")
    end
  end
  # Tables can promise classes even when there is no runnable HTML example.
  scan_source = source
    .sub(/^## Removed in v\d+.*?(?=^## |\z)/m, "")
    .sub(/^## Migrating to v\d+.*?(?=^## |\z)/m, "")
  scan_source = scan_source.sub(/^## Tailwind.*?(?=^## |\z)/m) { |section| section.gsub(/^\|[^|]+\|/, "| |") } if path == "llms.txt"
  scan_source.scan(/`\.?([a-zA-Z][\w-]*-(?:s|m|l|xl))`/).flatten.each do |name|
    check.call(known.include?(name), "#{path}: unknown responsive class #{name}")
  end
end

config = YAML.load_file("_config.yml")
version = config.fetch("version")
ref = config.fetch("cdn_ref")
release = ARGV[1] if ARGV[0] == "--release"
semver_tag = /\Av\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?\z/
check.call(ARGV.empty? || (ARGV.length == 2 && release&.match?(semver_tag)), "Usage: scripts/check.rb [--release vX.Y.Z[-prerelease]]")
check.call(["main", "v#{version}"].include?(ref), "cdn_ref must be main or v#{version}")
banner = "v#{version}#{ref == 'main' ? '+dev' : ''}"
check.call(core.lines.first.include?("TACHYONS NEO #{banner} |"), "CSS version banner must be #{banner}")
check.call(File.read("neo.min.css").lines.first.include?("TACHYONS NEO #{banner} |"), "Minified CSS version banner must be #{banner}")
check.call(YAML.load_file("_data/releases.yml").first.fetch("version") == "v#{version}", "Site version differs from latest changelog entry")
readme_downloads = readme.scan(%r{tachyons-neo@([^/]+)/(neo(?:\.min)?\.css)})
check.call(readme_downloads.any? && readme_downloads.map(&:first).uniq == [ref] && readme_downloads.map(&:last).uniq == ["neo.min.css"], "README downloads must point to neo.min.css at #{ref}")
status = readme[/<!-- RELEASE:STATUS -->(.*?)<!-- \/RELEASE:STATUS -->/m, 1].to_s
check.call(ref == "main" ? status.include?("Development documentation: main") : status.include?("Released documentation: v#{version}"), "README release status differs from site")
%w[index.html docs/index.md].each do |path|
  check.call(File.read(path).scan("@{{ site.cdn_ref }}").size >= 1, "#{path}: CDN links must use site.cdn_ref")
end

if release&.match?(semver_tag)
  tags, tag_status = Open3.capture2("git", "tag", "--list", "v*")
  latest = tags.lines.map(&:strip).grep(/\Av\d+\.\d+\.\d+\z/).max_by { |tag| tag.delete_prefix("v").split(".").map(&:to_i) }
  check.call(tag_status.success? && latest, "Release check needs fetched version tags")
  if latest
    previous = latest.delete_prefix("v").split(".").map(&:to_i)
    proposed = release.delete_prefix("v").split("-", 2).first.split(".").map(&:to_i)
    check.call((proposed <=> previous) == 1, "Release #{release} must be newer than #{latest}")
    old_css = %w[neo.css tachyons.css app.css].filter_map do |path|
      text, result = Open3.capture2e("git", "show", "#{latest}:#{path}")
      text if result.success?
    end.join("\n")
    removed = (classes(old_css) - core_classes) | (variables(old_css) - all_variables)
    check.call(removed.empty? || proposed[0] > previous[0], "Public API removed since #{latest}; use a major release: #{removed.to_a.sort.join(', ')}")
  end
elsif ref != "main"
  %w[neo.css neo.min.css].each do |path|
    tagged, result = Open3.capture2e("git", "show", "#{ref}:#{path}")
    check.call(result.success? && tagged == File.read(path), "#{path} differs from #{ref}; mark this checkout as development or prepare a release")
  end
end

if errors.any?
  warn errors.map { |message| "FAIL #{message}" }.join("\n")
  exit 1
end
puts "Consistency OK: #{scale_tokens.size} scale tokens + #{palette_data.fetch('families').size} OKLCH color families, #{variants.fetch('s').size} responsive utilities per step, #{sources.size} example sources, #{core_kb} gzipped, #{ref} documentation."
