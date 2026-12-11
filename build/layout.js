const fs=require('fs'),postcss=require('postcss');
const css=fs.readFileSync('../port/hub.css','utf8');const pre=process.argv[2].split(',');
const keep=/^(display|grid|flex|width|height|min-|max-|position|top|left|right|bottom|inset|padding|margin|gap|column-gap|row-gap|align|justify|aspect|font-size|overflow|white-space|order|transform$)/;
postcss.parse(css).walkRules(r=>{ if(r.parent.type==='atrule'&&/keyframes/.test(r.parent.name))return;
 if(!pre.some(p=>r.selector.includes(p)))return; const d=[];r.walkDecls(x=>{if(keep.test(x.prop))d.push(x.prop+':'+x.value)});
 if(d.length){const mq=r.parent.type==='atrule'?'@'+r.parent.params+' ':'';console.log(mq+r.selector.slice(0,150)+'{'+d.join(';').slice(0,330)+'}')}});
