const fs=require('fs'),postcss=require('postcss');
function rules(f){const m=new Map();postcss.parse(fs.readFileSync(f,'utf8')).walkRules(r=>{let ctx='';let p=r.parent;while(p&&p.type==='atrule'){ctx='@'+p.name+' '+p.params+' | '+ctx;p=p.parent}const k=ctx+r.selector;m.set(k,(m.get(k)||'')+r.nodes.map(d=>d.toString()).join(';'))});return m}
const hub=rules('../boards/hub.clean.css');
for(const n of process.argv.slice(2)){const p=rules(`../boards/${n}.clean.css`);let add=[],chg=[],miss=0;
 for(const [k,v] of p){if(!hub.has(k))add.push(k);else if(hub.get(k)!==v)chg.push(k)}
 for(const k of hub.keys())if(!p.has(k))miss++;
 console.log(`== ${n}: rules ${p.size}, new ${add.length}, changed ${chg.length}, hub-only ${miss}`);
 fs.writeFileSync(`../boards/${n}.cssdiff.json`,JSON.stringify({add,chg},null,1));
 console.log(' new sample:',add.slice(0,60).join('  ||  ').slice(0,2500));
 console.log(' changed:',chg.join('  ||  ').slice(0,1500));
}
