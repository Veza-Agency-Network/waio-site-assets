const fs=require('fs'),postcss=require('postcss');
function rules(f){const m=new Map();postcss.parse(fs.readFileSync(f,'utf8')).walkRules(r=>{let ctx='';let p=r.parent;while(p&&p.type==='atrule'){ctx='@'+p.name+' '+p.params+' | '+ctx;p=p.parent}const k=ctx+r.selector;const o=m.get(k)||{};r.walkDecls(d=>{o[d.prop]=d.value+(d.important?'!':'')});m.set(k,o)});return m}
const hub=rules('../boards/hub.clean.css');
for(const n of process.argv.slice(2)){const p=rules(`../boards/${n}.clean.css`);const out=[];
for(const [k,v] of p){if(!hub.has(k))continue;const h=hub.get(k);const props=new Set([...Object.keys(h),...Object.keys(v)]);const d=[];for(const q of props)if(h[q]!==v[q])d.push(`${q}: ${h[q]} -> ${v[q]}`);if(d.length)out.push(k+'\n    '+d.join('\n    '))}
console.log('==',n,out.length);console.log(out.join('\n').slice(0,6000))}
