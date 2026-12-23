/* Small maths drawings (SVG). plot() draws a graph from a list of things; every question and lesson uses it. */
const Fig=(()=>{
  const C={a:'#0a6f86',u:'#c8321f',y:'#e09a00',k:'#3a1420',g:'#2e8b57',v:'#6a4a9c'},f=n=>+n.toFixed(2),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  function plot(o){
    const[x0,x1]=o.x,[y0,y1]=o.y,W=o.w||300,H=o.h||(o.eq?Math.min(230,W*(y1-y0)/(x1-x0)):180),p=o.bare?6:20;
    let kx=(W-2*p)/(x1-x0),ky=(H-2*p)/(y1-y0);if(o.eq)kx=ky=Math.min(kx,ky);
    const ox=(W-kx*(x1-x0))/2,oy=(H-ky*(y1-y0))/2,X=x=>f(ox+(x-x0)*kx),Y=y=>f(H-oy-(y-y0)*ky);
    let s=`<svg class="fig" viewBox="0 0 ${W} ${f(H)}" role="img" aria-label="${esc(o.alt||'')}">`;
    if(!o.bare){const st=(a,b)=>{const d=(b-a)/7;for(const q of[1,2,5,10,15,20,25,30,45,50,60,90,100,180])if(q>=d)return q;return Math.ceil(d/100)*100},dx=o.dx||st(x0,x1),dy=o.dy||st(y0,y1);
      s+='<g class="gr">';for(let x=Math.ceil(x0/dx)*dx;x<=x1+1e-9;x+=dx)s+=`<path d="M${X(x)} ${Y(y0)}V${Y(y1)}"/>`;for(let y=Math.ceil(y0/dy)*dy;y<=y1+1e-9;y+=dy)s+=`<path d="M${X(x0)} ${Y(y)}H${X(x1)}"/>`;s+='</g><g class="ax">';
      const ay=Math.min(y1,Math.max(y0,0)),ax=Math.min(x1,Math.max(x0,0));s+=`<path d="M${X(x0)} ${Y(ay)}H${X(x1)}M${X(ax)} ${Y(y0)}V${Y(y1)}"/>`;
      for(let x=Math.ceil(x0/dx)*dx;x<=x1+1e-9;x+=dx)if(Math.abs(x)>1e-9)s+=`<text x="${X(x)}" y="${Y(ay)+12}" text-anchor="middle">${String(f(x)).replace('-','−')}${o.ux||''}</text>`;
      for(let y=Math.ceil(y0/dy)*dy;y<=y1+1e-9;y+=dy)if(Math.abs(y)>1e-9)s+=`<text x="${X(ax)-4}" y="${Y(y)+4}" text-anchor="end">${String(f(y)).replace('-','−')}</text>`;s+='</g>'}
    for(const d of o.d){const c=C[d.c]||d.c||C.k,w=d.w||3,da=d.dash?` stroke-dasharray="6 5"`:'';
      if(d.t==='line')s+=`<path d="M${X(d.p[0])} ${Y(d.p[1])}L${X(d.p[2])} ${Y(d.p[3])}" stroke="${c}" stroke-width="${w}"${da} fill="none" stroke-linecap="round"/>`;
      else if(d.t==='poly')s+=`<path d="M${d.p.map(q=>X(q[0])+' '+Y(q[1])).join('L')}Z" fill="${c}" fill-opacity="${d.o===undefined?.22:d.o}" stroke="${c}" stroke-width="${d.w===undefined?2:d.w}" stroke-linejoin="round"/>`;
      else if(d.t==='f'){const a=d.x||[x0,x1],n=90;let q='',on=0;for(let i=0;i<=n;i++){const x=a[0]+(a[1]-a[0])*i/n,y=d.f(x);if(!isFinite(y)||y>y1+(y1-y0)*.02||y<y0-(y1-y0)*.02){on=0;continue}q+=(on?'L':'M')+X(x)+' '+Y(y);on=1}s+=`<path d="${q}" stroke="${c}" stroke-width="${w}"${da} fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}
      else if(d.t==='pt')s+=`<circle cx="${X(d.p[0])}" cy="${Y(d.p[1])}" r="${d.r||5}" fill="${d.open?'#fff':c}" stroke="${c}" stroke-width="2"/>`;
      else if(d.t==='vec'){const[a,b,e,g]=d.p,l=Math.hypot(X(e)-X(a),Y(g)-Y(b))||1,ux=(X(e)-X(a))/l,uy=(Y(g)-Y(b))/l,h=Math.min(10,l*.45);s+=`<path d="M${X(a)} ${Y(b)}L${f(X(e)-ux*h*.8)} ${f(Y(g)-uy*h*.8)}" stroke="${c}" stroke-width="${w}"${da} fill="none"/><path d="M${X(e)} ${Y(g)}L${f(X(e)-ux*h-uy*h*.5)} ${f(Y(g)-uy*h+ux*h*.5)}L${f(X(e)-ux*h+uy*h*.5)} ${f(Y(g)-uy*h-ux*h*.5)}Z" fill="${c}"/>`}
      else if(d.t==='arc'){const n=24;let q='';for(let i=0;i<=n;i++){const a=(d.a[0]+(d.a[1]-d.a[0])*i/n)*Math.PI/180;q+=(i?'L':'M')+X(d.p[0]+d.r*Math.cos(a))+' '+Y(d.p[1]+d.r*Math.sin(a))}s+=`<path d="${q}" stroke="${c}" stroke-width="${w}"${da} fill="${d.fill?c:'none'}" fill-opacity=".25"/>`}
      else if(d.t==='txt')s+=`<text class="lb_" x="${X(d.p[0])+(d.dx||0)}" y="${Y(d.p[1])+(d.dy||0)}" text-anchor="${d.an||'middle'}" fill="${c}"${d.s?` font-size="${d.s}"`:''}>${esc(d.s_)}</text>`;
      else if(d.t==='raw')s+=d.f(X,Y)}
    return s+'</svg>'}
  const line=(a,b,c,d,col,o={})=>({t:'line',p:[a,b,c,d],c:col,...o}),txt=(x,y,s,c='k',o={})=>({t:'txt',p:[x,y],s_:s,c,...o}),pt=(x,y,c,o={})=>({t:'pt',p:[x,y],c,...o}),vec=(a,b,c,d,col,o={})=>({t:'vec',p:[a,b,c,d],c:col,...o}),fn=(f,c,o={})=>({t:'f',f,c,...o}),poly=(p,c,o={})=>({t:'poly',p,c,...o});
  /* a right triangle: b along the ground, h up; names for the three sides, and an angle at the left */
  const tri=(b,h,lb,lh,lc,an,alt)=>{const m=Math.max(b,h*1.3),pad=m*.16;return plot({x:[-pad,b+pad*1.6],y:[-pad,h+pad*.5],eq:1,bare:1,h:170,alt,d:[poly([[0,0],[b,0],[b,h]],'y',{o:.18,w:0}),line(0,0,b,0,'a'),line(b,0,b,h,'u'),line(0,0,b,h,'k'),poly([[b,0],[b-m*.06,0],[b-m*.06,m*.06],[b,m*.06]],'k',{o:0,w:1.5}),txt(b/2,0,lb,'a',{dy:17}),txt(b,h/2,lh,'u',{dx:8,an:'start',dy:4}),txt(b/2,h/2,lc,'k',{dx:-8,dy:-6,an:'end'}),...(an?[{t:'arc',p:[0,0],r:m*.17,a:[0,Math.atan2(h,b)*180/Math.PI],c:'k',w:2},txt(m*.27,m*.27*Math.tan(Math.atan2(h,b)/2),an,'k',{dy:5})]:[])]})};
  /* a wheel with n parts, k of them red */
  const wheel=(n,k)=>plot({x:[-1.15,1.15],y:[-1.15,1.15],eq:1,bare:1,h:150,alt:k+' / '+n,d:Array.from({length:n},(_,i)=>{const a=i/n*6.28318,b=(i+1)/n*6.28318,q=[[0,0]];for(let j=0;j<=10;j++){const t=a+(b-a)*j/10+1.5708;q.push([Math.cos(t),Math.sin(t)])}return poly(q,i<k?'u':'#e9dcc0',{o:1,w:1.5})})});
  const grid36=s=>plot({x:[-.6,6.1],y:[-.1,6.6],eq:1,bare:1,h:200,alt:'36',d:[].concat(...Array.from({length:36},(_,i)=>{const a=i%6,b=5-(i/6|0),on=a+1+b+1===s;return[poly([[a+.05,b+.05],[a+.95,b+.05],[a+.95,b+.95],[a+.05,b+.95]],on?'u':'#e9dcc0',{o:on?.9:.9,w:0}),txt(a+.5,b+.5,String(a+b+2),on?'#fff':'k',{dy:4})]}),...Array.from({length:6},(_,i)=>[txt(i+.5,6.05,String(i+1),'a',{dy:0}),txt(-.3,i+.5,String(i+1),'a',{dy:4})]))});
  return{plot,line,txt,pt,vec,fn,poly,tri,wheel,grid36,C}
})();
if(typeof module!=='undefined')module.exports=Fig;
