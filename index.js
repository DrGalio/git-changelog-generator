const { execSync } = require('child_process');
const fs = require('fs');
const core = require('@actions/core');

try {
  const from = core.getInput('from') || execSync('git describe --tags --abbrev=0 2>/dev/null || echo ""').toString().trim();
  const to = core.getInput('to') || 'HEAD';
  const output = core.getInput('output') || 'CHANGELOG.md';
  
  const range = from ? `${from}..${to}` : to;
  const log = execSync(`git log ${range} --pretty=format:"%H|%s|%an|%ad" --date=short`).toString().trim();
  
  if (!log) { core.info('No commits found'); process.exit(0); }
  
  const categories = { feat: [], fix: [], docs: [], refactor: [], perf: [], chore: [], other: [] };
  
  log.split('\n').forEach(line => {
    const [hash, msg, author, date] = line.split('|');
    const match = msg.match(/^(\w+)(?:\(.*?\))?!?:\s*(.+)/);
    const cat = match && categories[match[1]] !== undefined ? match[1] : 'other';
    categories[cat].push({ msg: match ? match[2] : msg, hash: hash.slice(0, 7), author, date });
  });
  
  const labels = { feat: '🚀 Features', fix: '🐛 Bug Fixes', docs: '📝 Documentation', refactor: '♻️ Refactoring', perf: '⚡ Performance', chore: '🔧 Chores', other: '📦 Other' };
  const today = new Date().toISOString().split('T')[0];
  
  let md = `# Changelog\n\n## ${to === 'HEAD' ? 'Unreleased' : to} (${today})\n\n`;
  for (const [cat, items] of Object.entries(categories)) {
    if (items.length === 0) continue;
    md += `### ${labels[cat]}\n\n`;
    items.forEach(i => { md += `- ${i.msg} (\`${i.hash}\`)\n`; });
    md += '\n';
  }
  
  if (fs.existsSync(output)) {
    const existing = fs.readFileSync(output, 'utf8');
    const header = existing.match(/^# Changelog\n*/)?.[0] || '';
    fs.writeFileSync(output, header + md.replace('# Changelog\n\n', '') + existing.replace(header, ''));
  } else {
    fs.writeFileSync(output, md);
  }
  
  core.setOutput('changelog', md);
  core.info(`Changelog written to ${output}`);
} catch (e) { core.setFailed(e.message); }
