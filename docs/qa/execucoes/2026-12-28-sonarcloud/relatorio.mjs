// Reconstrói a lista a partir das respostas da Web API, sem usuário, token ou código-fonte.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const folder = 'cypress/screenshots/cloud-audit';
const read = name => JSON.parse(readFileSync(join(folder, name + '.json'), 'utf8'));
const out = join(folder, 'relatorio');
mkdirSync(out, {recursive:true});
function fromApi() {
  const source = read('issues');
  const analysis = read('project_analyses').analyses[0];
  const project = read('measures').component;
  const metrics = Object.fromEntries(project.measures.map(m => [m.metric, m.value]));
  const gate = read('qualitygates').projectStatus;
  const hotspots = read('hotspots');
  const order = ['VULNERABILITY', 'BUG', 'CODE_SMELL'];
  const issues = source.issues.map(i => {
    assert.equal(i.project, project.key);
    assert.equal(i.lastChangeAnalysisUuid, analysis.key);
    const {key, type, impacts, severity, rule, line, message, effort, issueStatus} = i;
    const file = i.component.slice(project.key.length+1);
    return {key,type,impacts,severity,rule,file,line,message,effort,issueStatus};
  }).sort((a,b) => order.indexOf(a.type)-order.indexOf(b.type) ||
    a.rule.localeCompare(b.rule) || a.file.localeCompare(b.file) || a.line-b.line);
  assert.equal(issues.length, source.paging.total);
  assert.equal(new Set(issues.map(i => i.key)).size, Number(metrics.violations));
  assert.equal(hotspots.paging.total, hotspots.hotspots.length);
  return {project:project.key, branch:'master', revision:analysis.revision,
    analysis:analysis.key, date:analysis.date, metrics, gate, hotspots:hotspots.hotspots, issues};
}
const report = process.argv.includes('--api')
  ? fromApi()
  : JSON.parse(readFileSync(fileURLToPath(new URL('./antes/analise.json', import.meta.url)), 'utf8'));
const {issues, date, revision} = report;
const analysis = {date, revision};
const project = {key:report.project};
assert.equal(issues.length, Number(report.metrics.violations));
writeFileSync(join(out,'analise.json'), JSON.stringify(report,null,2)+'\n');
const md = ['# Apontamentos da primeira análise', '',
  'SonarQube Cloud · ' + project.key + ' · master · ' + analysis.revision + ' · ' + analysis.date,'',
  'Cada número leva ao item no SonarCloud. O arquivo leva à linha no commit analisado. As mensagens originais foram preservadas.', '',
  '| Nº | Tipo | Regra | Arquivo | Mensagem |','| ---: | --- | --- | --- | --- |'];
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const types = {VULNERABILITY:'Segurança', BUG:'Bug', CODE_SMELL:'Manutenção'};
const pages = Math.ceil(issues.length/10);
for(let page=0; page<pages; page++) {
  const rows = issues.slice(10*page,10*page+10).map((i,index)=>{
    const n = 10*page+index+1;
    const file = i.file + '#' + i.line;
    const href = 'https://sonarcloud.io/project/issues?id='+project.key+'&open='+i.key+'&issues='+i.key;
    const code = 'https://github.com/Lucas-715/GAMEHunter/blob/'+analysis.revision+'/'+i.file.split('/').map(encodeURIComponent).join('/')+'#L'+i.line;
    md.push('| ['+n+']('+href+') | '+i.type+' | '+i.rule+' | ['+file.replaceAll('[','%5B').replaceAll(']','%5D')+']('+code+') | '+i.message.replaceAll('|','&#124;')+' |');
    return '<article><div><b>'+n+' · '+escape(file)+'</b><code>'+types[i.type]+' · '+i.rule+' · '+i.severity+'</code></div><p>'+escape(i.message)+'</p></article>';
  });
  const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>GameHunter · SonarQube Cloud</title>
  <style>body{background:#101828;color:#f2f6ff;font:18px/1.38 "Segoe UI",sans-serif;margin:38px 48px}
  header,div{display:flex;align-items:baseline;justify-content:space-between}
  header{font-size:26px;font-weight:600}section{padding:10px 0 20px;color:#b4c6de;border-bottom:2px solid #71dcb6}
  article{padding:16px 0;border-bottom:1px solid #38465a}
  b{color:#71dcb6}code{color:#ffdf9a;font:17px Consolas,monospace}p{margin:5px 0 0}</style>
  <header>GameHunter · SonarQube Cloud<span>Apontamentos · ${page+1}/${pages}</span></header>
  <section>Relatório gerado da Web API · ${project.key} · master · ${analysis.revision.slice(0,8)} · ${analysis.date} · ${issues.length} itens</section>${rows.join('')}</html>`;
  writeFileSync(join(out,String(page+1).padStart(2,'0')+'.html'),html);
}
writeFileSync(join(out,'apontamentos.md'),md.join('\n')+'\n');
console.log(analysis.revision, issues.length, pages);
