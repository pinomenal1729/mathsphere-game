import gzip,json,struct,numpy as np
A='/tmp/npmx/ara3d-data/package/assets/'
def pack(f):
    b=gzip.decompress(open(A+f,'rb').read());n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=8+n
    if o%4 and False:o+=4-o%4
    T=dict(Uint32Array='<u4',Float32Array='<f4',Uint8Array='u1',Uint16Array='<u2',Int16Array='<i2',Int32Array='<i4')
    return h['meta'],{a['name']:np.frombuffer(b,T[a['type']],a['length'],o+a['offset']) for a in h['arrays']}
def fit(f,w):
    'fit a hair or cloth mesh to the body w (19158 points); gives points, triangles of (vertex,uv), uv, refs, weights'
    m,a=pack(f);r=a['refs'].reshape(-1,3);k=a['weights'].reshape(-1,3);of=a['offsets'].reshape(-1,3)
    s=np.array([1. if q is None else abs(w[int(q[0]),x]-w[int(q[1]),x])/q[2] for x,q in enumerate(m.get('scale') or [None]*3)])
    P=(w[r]*k[...,None]).sum(1)+of*s
    fs=a['faceSizes'];q=0;T=[]
    for n in map(int,fs):
        v=a['faceVerts'][q:q+n];u=a['faceUVs'][q:q+n] if len(a['faceUVs']) else v;q+=n
        T+=[(v[0],u[0]),(v[1],u[1]),(v[2],u[2])]
        if n==4 and v[3]!=v[0]:T+=[(v[0],u[0]),(v[2],u[2]),(v[3],u[3])]
    return m,P,T,a['uvs'].reshape(-1,2),r,k,a.get('deleteVerts')
