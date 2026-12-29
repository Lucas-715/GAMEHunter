import { ESLint } from 'eslint';
import parser from '@typescript-eslint/parser';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

// Dependências de análise isoladas do bundle da aplicação.
const require = createRequire(resolve('cypress/screenshots/sonar-tools/package.json'));
const sonarjs = require('eslint-plugin-sonarjs');
const version = require('eslint-plugin-sonarjs/package.json').version;
const phase = process.argv[2];
if (!['antes', 'pagamento', 'depois', 'github'].includes(phase)) throw new Error('Use antes, pagamento, depois ou github');
// Versão da master pública no momento da consulta. Não altera a árvore de trabalho.
const revision = phase === 'github' ? '28dd70cddd49b9e01d97bc9645732c443288590f' : null;
const dir = resolve('cypress/screenshots/sonar-local', phase);
mkdirSync(dir, { recursive: true });
const gitPath = process.platform === 'win32' ? 'C:/Program Files/Git/cmd/git.exe' : '/usr/bin/git';
if (!existsSync(gitPath)) throw new Error('Instale o Git no caminho de sistema esperado: ' + gitPath);
const runGit = (...args) => execFileSync(gitPath, args, { encoding: 'utf8' });
const git = (...args) => runGit(...args).trim();
const tracked = revision
  ? git('ls-tree', '-r', '--name-only', revision).split('\n').filter(file =>
      /^(app|components|lib|tests|scripts|cypress\/(e2e|support)|prisma|scratch)\//.test(file)
      || /^[^/]+\.(ts|mjs)$/.test(file))
  : git('ls-files', '--cached', '--others', '--exclude-standard', '--',
  'app', 'components', 'lib', 'tests', 'scripts', 'cypress/e2e', 'cypress/support', 'prisma', 'scratch',
  ':(top,glob)*.ts', ':(top,glob)*.mjs').split('\n');
const files = tracked.filter(file => /\.(?:tsx?|m?js)$/.test(file));
const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [{
    ...sonarjs.configs.recommended, files: ['**/*.{ts,tsx,mjs,js}'], languageOptions: { parser },
  }],
});
const results = [];
if (revision) {
  for (const filePath of files) {
    const source = runGit('show', revision + ':' + filePath);
    results.push(...await eslint.lintText(source, { filePath }));
  }
} else {
  results.push(...await eslint.lintFiles(files));
}
const issues = results.flatMap(file => file.messages.map(m => ({
  file: relative(process.cwd(),file.filePath).replaceAll('\\','/'),
  line: m.line, column: m.column, rule: m.ruleId || 'parser', message: m.message, severity: m.severity,
}))).sort((a,b) => a.file.localeCompare(b.file) || a.line-b.line);
const report = { tool: 'eslint-plugin-sonarjs', version, phase, commit: git('rev-parse','--short',revision || 'HEAD'),
  dirty: !revision && Boolean(git('status','--short','--', ...files)), files: results.length, total: issues.length, issues };
writeFileSync(join(dir, 'analise.json'), JSON.stringify(report,null,2)+'\n');
const escape = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const perPage = 10;
const pages = Math.max(1, Math.ceil(issues.length / perPage));
for (let p=0; p<pages; p++) {
  const page = String(p+1).padStart(2,'0');
  const rows = issues.slice(p*perPage,(p+1)*perPage);
  const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>GameHunter · SonarJS</title>
<style>
body{font:18px/1.4 Segoe UI,sans-serif;background:#0b1117;color:#f1f6f9;margin:40px 52px}
header,article{display:grid;grid-template-columns:1fr auto;gap:6px 28px;align-items:center}
header{border-bottom:2px solid #53e8a0;padding-bottom:20px}h1{font-size:32px;margin:0}
article{padding:14px 0;border-bottom:1px solid #364452}
b{color:#53e8a0}code{font:16px Consolas,monospace;color:#ffca73}
p{grid-column:1/-1;margin:0;overflow-wrap:anywhere}small{color:#b7c8d9;font-size:16px}
</style><header><h1>GameHunter · SonarJS local</h1><b>${phase.toUpperCase()} · ${page}/${pages}</b>
<small>eslint-plugin-sonarjs ${version} · recommended · base ${report.commit}${report.dirty ? ' + alterações locais' : ''}</small>
<small>${results.length} arquivos · ${issues.length} ocorrências</small></header>
${rows.map((row,i)=>`<article><b>${p*perPage+i+1}. ${escape(row.file)} · ${row.line}:${row.column}</b><code>${escape(row.rule)}</code><p>${escape(row.message)}</p></article>`).join('')}
</html>`;
  writeFileSync(join(dir,page+'.html'),html);
}
console.log(phase,version,results.length,issues.length,pages);
console.log(Object.entries(Object.groupBy(issues,i=>i.rule)).map(([k,v])=>k+' '+v.length).join('\n'));
