const fs=require('fs'),postcss=require('postcss'),sp=require('postcss-selector-parser');
const css=fs.readFileSync(process.argv[2],'utf8');const want=new Set(process.argv[3].split(','));
const root=postcss.parse(css);const hits={};
root.walkRules(r=>{sp(s=>{s.walkClasses(c=>{if(want.has(c.value)){(hits[c.value]=hits[c.value]||[]).push(r.selector.slice(0,110))}})}).processSync(r.selector)});
for(const k in hits){console.log('##',k,hits[k].length);console.log([...new Set(hits[k])].slice(0,8).join('\n'))}
