(() => {
  'use strict';
  const preview = new URLSearchParams(window.location.search).get('newyear-preview') === '1';
  const lagosDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());
  if (!preview && !/^\\d{4}-01-01$/.test(lagosDate)) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay = document.createElement('div');
  overlay.className = 'procon-newyear';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-label', 'Happy New Year from Procon Comprehensive Academy');
  Object.assign(overlay.style, {
    position: 'fixed', inset: '0', zIndex: '99999', overflow: 'hidden',
    pointerEvents: 'none', display: 'grid', placeItems: 'center',
    background: 'radial-gradient(ellipse at 50% 45%, rgba(8,20,48,.22), rgba(5,13,32,.08) 65%, transparent 100%)',
    opacity: '1', transition: 'opacity 1.8s ease'
  });

  const style = document.createElement('style');
  style.textContent = `
    .procon-newyear-message{position:relative;z-index:2;width:min(92vw,900px);padding:clamp(1.4rem,4vw,3rem);text-align:center;color:#fff;text-shadow:0 3px 18px rgba(4,18,43,.7);animation:proconNYEnter 1s cubic-bezier(.2,.8,.2,1) both}
    .procon-newyear-message:before{content:"";position:absolute;inset:0;z-index:-1;border:1px solid rgba(255,255,255,.28);border-radius:24px;background:linear-gradient(135deg,rgba(11,33,72,.72),rgba(22,50,79,.42));box-shadow:0 18px 70px rgba(5,18,42,.25);backdrop-filter:blur(5px)}
    .procon-newyear-kicker{display:block;margin-bottom:.8rem;color:#f8d879;font:700 clamp(.65rem,1.5vw,.9rem)/1.4 Arial,sans-serif;letter-spacing:.22em}
    .procon-newyear-message h2{margin:0;color:#fff;font:800 clamp(2.2rem,8vw,6.5rem)/1.02 'Manrope','Outfit',Arial,sans-serif;letter-spacing:-.055em}
    .procon-newyear-message p{margin:1rem 0 0;color:#f4f7ff;font:500 clamp(.85rem,2vw,1.2rem)/1.5 'DM Sans','Outfit',Arial,sans-serif}
    @keyframes proconNYEnter{from{opacity:0;transform:translateY(18px) scale(.94)}to{opacity:1;transform:none}}
    @media(prefers-reduced-motion:reduce){.procon-newyear-message{animation:none}}
  `;
  document.head.appendChild(style);
  const message = document.createElement('div');
  message.className = 'procon-newyear-message';
  message.innerHTML = '<span class="procon-newyear-kicker">PROCON COMPREHENSIVE ACADEMY</span><h2>HAPPY NEW YEAR!</h2><p>Wishing you a year of growth, joy and distinction.</p>';
  overlay.appendChild(message);
  document.body.appendChild(overlay);

  if (reducedMotion) {
    setTimeout(() => { overlay.style.opacity = '0'; }, 5500);
    setTimeout(() => { overlay.remove(); style.remove(); }, 7400);
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {position:'absolute',inset:'0',width:'100%',height:'100%',zIndex:'1',pointerEvents:'none'});
  overlay.prepend(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) { setTimeout(() => { overlay.style.opacity='0'; }, 5500); return; }

  let w=0,h=0,raf=0,stopped=false,lastLaunch=0,nextLaunch=0;
  const rockets=[], sparks=[];
  const palette=['#ffdf63','#ff5b83','#6ee7ff','#b18aff','#75f0ad','#ff9e55','#ffffff'];
  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,2);
    w=window.innerWidth; h=window.innerHeight;
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize();
  window.addEventListener('resize',resize,{passive:true});

  function launch(x=w*(.12+Math.random()*.76), y=h*(.12+Math.random()*.36)){
    const startX=x+(Math.random()-.5)*Math.min(140,w*.18);
    rockets.push({x:startX,y:h+12,tx:x,ty:y,v:6+Math.random()*2.5,
      color:palette[Math.floor(Math.random()*palette.length)],trail:[]});
  }
  function explode(r){
    const count=115+Math.floor(Math.random()*65);
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2,s=1.4+Math.random()*5.5;
      sparks.push({x:r.tx,y:r.ty,vx:Math.cos(a)*s,vy:Math.sin(a)*s,
        life:75+Math.random()*48,max:123,size:1.3+Math.random()*2.4,
        color:Math.random()<.16?'#fff':r.color});
    }
    for(let i=0;i<30;i++){
      const a=Math.random()*Math.PI*2,s=1+Math.random()*2.2;
      sparks.push({x:r.tx,y:r.ty,vx:Math.cos(a)*s,vy:Math.sin(a)*s,
        life:110+Math.random()*35,max:145,size:1.1,color:'#fff5c4'});
    }
  }

  function frame(now){
    if(stopped)return;
    // A translucent clear leaves luminous trails behind the sparks.
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='rgba(4,10,27,.13)';
    ctx.fillRect(0,0,w,h);

    if(now-lastLaunch>nextLaunch && now-started<15500){
      launch(); lastLaunch=now; nextLaunch=650+Math.random()*650;
    }

    for(let i=rockets.length-1;i>=0;i--){
      const r=rockets[i],dx=r.tx-r.x,dy=r.ty-r.y,dist=Math.hypot(dx,dy)||1;
      const step=Math.min(r.v,dist);
      r.x+=dx/dist*step; r.y+=dy/dist*step;
      r.trail.push({x:r.x,y:r.y});
      if(r.trail.length>9)r.trail.shift();
      for(let j=0;j<r.trail.length;j++){
        const t=r.trail[j],a=(j+1)/r.trail.length;
        ctx.globalAlpha=a*.8;ctx.fillStyle=r.color;ctx.shadowBlur=12;ctx.shadowColor=r.color;
        ctx.beginPath();ctx.arc(t.x,t.y,1.2+2*a,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
      ctx.fillStyle='#fff';ctx.shadowBlur=18;ctx.shadowColor=r.color;
      ctx.beginPath();ctx.arc(r.x,r.y,2.5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      if(dist<=r.v+1){explode(r);rockets.splice(i,1);}
    }

    ctx.globalCompositeOperation='lighter';
    for(let i=sparks.length-1;i>=0;i--){
      const s=sparks[i];
      s.vx*=.985;s.vy=s.vy*.985+.025;s.x+=s.vx;s.y+=s.vy;s.life--;
      const alpha=Math.max(0,s.life/s.max);
      ctx.globalAlpha=alpha;ctx.fillStyle=s.color;ctx.shadowBlur=12;ctx.shadowColor=s.color;
      ctx.beginPath();ctx.arc(s.x,s.y,s.size,0,Math.PI*2);ctx.fill();
      if(s.life<=0)sparks.splice(i,1);
    }
    ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';
    raf=requestAnimationFrame(frame);
  }
  const started=performance.now();
  // Start with several immediate rockets so the preview never opens on an empty sky.
  for(let i=0;i<5;i++)setTimeout(()=>launch(w*(.12+Math.random()*.76),h*(.12+Math.random()*.38)),i*320);
  nextLaunch=500;
  raf=requestAnimationFrame(frame);

  setTimeout(()=>{overlay.style.opacity='0';},16500);
  setTimeout(()=>{
    stopped=true;cancelAnimationFrame(raf);
    window.removeEventListener('resize',resize);
    overlay.remove();style.remove();
  },18500);
})();
