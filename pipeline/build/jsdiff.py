import re,sys,hashlib
def funcs(path):
    s=open(path).read()
    # top-level declarations at col 0
    marks=[(m.start(),m.group(1)) for m in re.finditer(r'^(?:function\s+(\w+)|class\s+(\w+)|var\s+(\w+))',s,re.M)]
    out={}
    ms=list(re.finditer(r'^(?:function\s+(\w+)|class\s+(\w+)|var\s+(\w+))',s,re.M))
    for i,m in enumerate(ms):
        name=m.group(1) or m.group(2) or m.group(3)
        end=ms[i+1].start() if i+1<len(ms) else len(s)
        body=s[m.start():end]
        out.setdefault(name,[]).append(body)
    return {k:'\n'.join(v) for k,v in out.items()}
hub=funcs('hub.js')
for p in sys.argv[1:]:
    f=funcs(p+'.js')
    print('==',p)
    new=[k for k in f if k not in hub]; same=[k for k in f if k in hub and re.sub(r'\s+','',f[k])==re.sub(r'\s+','',hub[k])]
    diff=[k for k in f if k in hub and k not in same]; gone=[k for k in hub if k not in f]
    print(' new :',[(k,len(f[k])) for k in new])
    print(' diff:',[(k,len(f[k]),len(hub[k])) for k in diff])
    print(' same:',len(same)); print(' hub-only:',gone)
