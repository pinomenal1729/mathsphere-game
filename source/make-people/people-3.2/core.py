import numpy as np, json, os
M='/tmp/mh/';TD=M+'repo/makehuman/data/targets/'
def load():
    v=[];vt=[];F={};g=None
    for l in open(M+'base.obj'):
        if l[:2]=='v ':v.append([float(x) for x in l.split()[1:4]])
        elif l[:3]=='vt ':vt.append([float(x) for x in l.split()[1:3]])
        elif l[:2]=='g ':g=l.split()[1]
        elif l[:2]=='f ':
            F.setdefault(g,[]).append([[int(y)-1 for y in t.split('/')[:2]] for t in l.split()[1:]])
    return np.array(v),np.array(vt),F
def tgt(name,_c={}):
    if name in _c:return _c[name]
    d=np.zeros((19158,3))
    for l in open(TD+name+'.target'):
        if l[0]=='#' or not l.strip():continue
        a=l.split();d[int(a[0])]=[float(x) for x in a[1:4]]
    _c[name]=d;return d
