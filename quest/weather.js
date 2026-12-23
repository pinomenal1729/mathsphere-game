/* Rain: short lines that fall around the camera. The graphics card moves them, so they cost almost nothing on the processor. */
const Weather=(()=>{
 const N=[1400,900,420,240];
 function rain(scene){const n=N[0],p=new Float32Array(n*6),e=new Float32Array(n*2),R=Nature.rng(91);
  for(let i=0;i<n;i++){const a=[R(),R(),R()];p.set(a,i*6);p.set(a,i*6+3);e[i*2+1]=1}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('end',new THREE.BufferAttribute(e,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},k:{value:0},c:{value:new THREE.Vector3}},
   vertexShader:'attribute float end;uniform float t;uniform vec3 c;varying float a;void main(){vec3 b=vec3(26.,16.,26.),o=position*b;o.y-=t*(15.+5.*position.x);o.x+=t*1.2;vec3 q=mod(o-c,b)-b*.5+c;a=1.-smoothstep(6.,13.,distance(q.xz,c.xz));q.y+=end*.46;q.x-=end*.036;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',
   fragmentShader:'uniform float k;varying float a;void main(){gl_FragColor=vec4(.80,.88,.95,5.0e-1*k*a);}'});
  const o=new THREE.LineSegments(g,m);o.frustumCulled=false;o.visible=false;scene.add(o);
  return{o,tick(t,eye,k,q){o.visible=k>.03;if(!o.visible)return;m.uniforms.t.value=t%1000;m.uniforms.k.value=k;m.uniforms.c.value.copy(eye);g.setDrawRange(0,N[q]*2)}}}
 return{rain}})();
