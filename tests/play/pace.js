const P=(a,n)=>p.evaluate(([a,n])=>ganit.pace(a,n),[a,n]);
console.log('start',await P(.016,1),'| slow 50ms each →',await P(.05,45*1+40),await P(.05,85),'(no help: back up)',await P(.05,400));
await p.evaluate(()=>{localStorage.removeItem('ganit-step')});await p.reload();await p.waitForFunction(()=>window.ganit&&ganit.LV.length);
console.log('start',await P(.016,1),'smooth for long',await P(.0167,45*12),await P(.0167,45*12),'then slow',await P(.03,46),'faster',await P(.024,200),'smooth: must not go back to the slow step',await P(.0167,2000),'dpr',await p.evaluate(()=>ganit.ren.getPixelRatio()));
