/* The light picture for phones. It is chosen before anything 3D is made.
   LITE replaces the costly surfaces (light worked out for every pixel) with simple ones (light worked out for every corner),
   uses fewer photo look-ups for each pixel and a cheap soft shadow. The lessons, the islands and the people stay the same. */
/* SLOWGL: a laptop whose graphics chip is too slow for the full picture, known by its name */
const SLOWGL=(()=>{try{if(matchMedia('(pointer:coarse)').matches)return false;const g=document.createElement('canvas').getContext('webgl'),x=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER));const l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();
 return/swiftshader|llvmpipe|basic render|software|intel.*(hd|uhd) graphics|mali|adreno|powervr/i.test(n)}catch(e){return false}})();
/* phones always use the light picture, at every setting; a setting there only changes how sharp it is */
const LITE=(()=>{let g=null,k=null;try{g=localStorage.getItem('ganit-gfx');k=localStorage.getItem('ganit-light')}catch(e){}
 return matchMedia('(pointer:coarse)').matches||g==='low'||g==='mid'||g!=='high'&&(SLOWGL||k==='1')})();
if(LITE&&window.THREE){
 const drop=['roughness','metalness','envMapIntensity','normalMap','normalScale','bumpMap','roughnessMap','metalnessMap','flatShading','bumpScale','clearcoat','clearcoatRoughness'];
 THREE.FullMaterial=THREE.MeshStandardMaterial;
 THREE.MeshStandardMaterial=function(p){const q={...p};for(const k of drop)delete q[k];
  /* metal and glass have no mirror here, so they get a little light of their own */
  const m=new THREE.MeshLambertMaterial(q);if(p&&p.metalness>.5)m.color.multiplyScalar(1.25);return m};
 /* four looks at the shadow picture for each pixel, in place of seventeen */
 const C=THREE.ShaderChunk,a=C.shadowmap_pars_fragment,i=a.indexOf('float getShadow('),j=a.indexOf('vec2 cubeToUV(');
 if(i>0&&j>i)C.shadowmap_pars_fragment=a.slice(0,i)+`float getShadow(sampler2D m,vec2 z,float bias,float radius,vec4 c){if(radius<0.)return 1.;c.xyz/=c.w;c.z+=bias;
  if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
  vec2 t=1./z,u=c.xy*z-.5,f=fract(u);vec2 b=(floor(u)+.5)*t;
  float s=mix(mix(texture2DCompare(m,b,c.z),texture2DCompare(m,b+vec2(t.x,0.),c.z),f.x),mix(texture2DCompare(m,b+vec2(0.,t.y),c.z),texture2DCompare(m,b+t,c.z),f.x),f.y);
  vec2 e=min(c.xy,1.-c.xy);return mix(1.,s,smoothstep(0.,.06,min(e.x,e.y)));}
 `+a.slice(j);
}
