# nature.js for version 6: runs nat4.py, then adds the quiet and the awake look of the islands. An island is grey until its puzzle is solved.
import subprocess
print(subprocess.run(['python3','nat4.py'],capture_output=True,text=True).stdout)
s=open('nature.js').read()
def r(a,b,c=1):
    global s
    if s.count(a)!=c:print('MISSN',s.count(a),a[:90]);return
    s=s.replace(a,b)
r("const PHEAD=`","""/* How awake every island is. uI: [middle, radius, 0 asleep .. 1 awake, how far the wave of colour has come]; uP: the same for the tall islands far away */
const AL={I:{value:Array.from({length:9},()=>new THREE.Vector4(9999,1,1,0))},P:{value:1}};
const WAKE=`uniform vec4 uI[9];uniform float uP;
float awake(vec3 w){if(abs(w.x)>26.)return uP;float a=-1.;for(int i=0;i<9;i++){vec4 q=uI[i];if(abs(-w.z-q.x)<q.y+3.5)a=max(q.z,1.-smoothstep(q.w-1.6,q.w+.4,distance(vec2(w.x,-w.z),vec2(0.,q.x+q.y))));}return a<0.?uP:a;}
vec3 quiet(vec3 c,float a){float l=dot(c,vec3(.3,.59,.11));return mix(mix(vec3(l)*vec3(.84,.87,.88),c,.44),c,a);}
`,wakeU=s=>{s.uniforms.uI=AL.I;s.uniforms.uP=AL.P};
const PHEAD=WAKE+`""")
r("usePhotos=s=>Object.assign(s.uniforms,PH);","usePhotos=s=>{Object.assign(s.uniforms,PH);wakeU(s)};")
r("diffuseColor.rgb*=ao;`","diffuseColor.rgb*=ao;diffuseColor.rgb=quiet(diffuseColor.rgb,awake(vW));`")
i=s.index("rockM=surf(");j=s.index("`",s.index("col:`",i)+5);s=s[:j]+"diffuseColor.rgb=quiet(diffuseColor.rgb,awake(vW));"+s[j:]
r("s.uniforms.uT=wind;s.vertexShader='uniform float uT;\\n'+","s.uniforms.uT=wind;wakeU(s);s.vertexShader='uniform float uT;varying float vAw;\\n'+WAKE+")
r(" float w=${sway};"," vAw=awake((modelMatrix*vec4(ip,1.)).xyz);${o.bloom?'transformed*=vAw*(1.+.35*sin(vAw*3.1416));':o.grass?'transformed.y*=.6+.4*vAw;':''}\n float w=${sway};")
r(" if(o.grass){s.vertexShader="," s.fragmentShader='varying float vAw;\\n'+WAKE+s.fragmentShader;\n if(o.grass){s.vertexShader=")
r("s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','')","s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','').replace('#include <alphatest_fragment>','diffuseColor.rgb=quiet(diffuseColor.rgb,vAw);\\n#include <alphatest_fragment>')")
r("+(o.grass||'')","+(o.grass||'')+(o.bloom||'')")
r("return{ready:","return{AL,WAKE,ready:")
open('nature.js','w').write(s)
