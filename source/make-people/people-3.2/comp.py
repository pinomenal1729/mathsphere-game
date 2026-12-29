from mh import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
w=v0
for n in sys.argv[1:]:
    m,P,TT,uv,r,k,dl=proxy(f'proxies/{n}.pack',w);T3=np.array([t[0] for t in TT]).reshape(-1,3)
    n_=len(P);g=coo_matrix((np.ones(len(T3)*2),(np.r_[T3[:,0],T3[:,1]],np.r_[T3[:,1],T3[:,2]])),(n_,n_));c,l=connected_components(g,False)
    print(n,'verts',n_,'tris',len(T3),'del',len(dl))
    for i in range(c):
        q=P[l==i];t=(l[T3[:,0]]==i).sum()
        if t>20:print('   ',i,'tris',t,'x',q[:,0].min().round(1),q[:,0].max().round(1),'y',q[:,1].min().round(1),q[:,1].max().round(1),'z',q[:,2].min().round(1),q[:,2].max().round(1))
