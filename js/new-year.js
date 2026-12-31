(() => {
  'use strict';
  const preview = new URLSearchParams(window.location.search).get('newyear-preview') === '1';
  const lagosDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());
  if (!preview && !/^\d{4}-01-01$/.test(lagosDate)) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay = document.createElement('div');
  overlay.className = 'procon-newyear';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-label', 'Happy New Year from Procon Comprehensive Academy');
  overlay.innerHTML = '<div class="procon-newyear-message"><span class="procon-newyear-kicker">PROCON COMPREHENSIVE ACADEMY</span><h2>HAPPY NEW YEAR!</h2><p>Wishing you a year of growth, joy and distinction.</p></div>';
  Object.assign(overlay.style, {
    position: 'fixed', inset: '0', zIndex: '9999', overflow: 'hidden',
    pointerEvents: 'none', display: 'grid', placeItems: 'center',
    background: 'radial-gradient(ellipse at center, rgba(11,33,72,.18), rgba(11,33,72,.05) 55%, transparent 100%)',
    opacity: '1', transition: 'opacity 1.8s ease'
  });
  const style = document.createElement('style');
  style.textContent = `
    .procon-newyear-message{position:relative;z-index:2;width:min(92vw,900px);padding:clamp(1.4rem,4vw,3rem);text-align:center;color:#fff;text-shadow:0 3px 18px rgba(4,18,43,.65);animation:proconNYEnter 1s cubic-bezier(.2,.8,.2,1) both}
    .procon-newyear-message:before{content:"";position:absolute;inset:0;z-index:-1;border:1px solid rgba(255,255,255,.28);border-radius:24px;background:linear-gradient(135deg,rgba(11,33,72,.62),rgba(22,50,79,.34));box-shadow:0 18px 70px rgba(5,18,42,.22);backdrop-filter:blur(5px)}
    .procon-newyear-kicker{display:block;margin-bottom:.8rem;color:#f8d879;font:700 clamp(.65rem,1.5vw,.9rem)/1.4 Arial,sans-serif;letter-spacing:.22em}
    .procon-newyear-message h2{margin:0;color:#fff;font:800 clamp(2.2rem,8vw,6.5rem)/1.02 'Manrope','Outfit',Arial,sans-serif;letter-spacing:-.055em}
    .procon-newyear-message p{margin:1rem 0 0;color:#f4f7ff;font:500 clamp(.85rem,2vw,1.2rem)/1.5 'DM Sans','Outfit',Arial,sans-serif}
    @keyframes proconNYEnter{from{opacity:0;transform:translateY(18px) scale(.94)}to{opacity:1;transform:none}}
    @media(prefers-reduced-motion:reduce){.procon-newyear-message{animation:none}}
  `;
  document.head.appendChild(style);
  document.body.appendChild(overlay);

  if (reducedMotion) {
    window.setTimeout(() => { overlay.style.opacity = '0'; }, 5500);
    window.setTimeout(() => { overlay.remove(); style.remove(); }, 7400);
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {position:'absolute',inset:'0',width:'100%',height:'100%'});
  overlay.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, raf = 0, stopped = false;
  const particles = [];
  const colors = ['#ffd166','#ffffff','#63d5ff','#ff668a','#a78bfa','#7cf2b5','#ff9f43'];
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  };
  resize();
  window.addEventListener('resize', resize, {passive:true});

  function burst(x, y) {
    const color = colors[Math.floor(Math.random()*colors.length)];
    const count = 65 + Math.floor(Math.random()*45);
    const power = 2.1 + Math.random()*3.1;
    for (let i=0;i<count;i++) {
      const angle = Math.PI*2*i/count + Math.random()*.08;
      const speed = power*(.55+Math.random()*.7);
      particles.push({x,y,px:x,py:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
        life:65+Math.random()*45,max:110,size:1+Math.random()*2.2,color, sparkle:Math.random()>.72});
    }
  }
  function launch() {
    const x = width*(.12+Math.random()*.76);
    const y = height*(.12+Math.random()*.48);
    burst(x,y);
  }
  let lastLaunch = 0, nextLaunch = 250;
  const started = performance.now();
  function frame(now) {
    if (stopped) return;
    const elapsed = now-started;
    ctx.clearRect(0,0,width,height);
    if (elapsed-lastLaunch > nextLaunch && elapsed < 15500) {
      launch(); lastLaunch=elapsed; nextLaunch=420+Math.random()*780;
    }
    for(let i=particles.length-1;i>=0;i--) {
      const p=particles[i]; p.px=p.x; p.py=p.y;
      p.x+=p.vx; p.y+=p.vy; p.vy+=.018; p.vx*=.992; p.vy*=.992; p.life--;
      const alpha=Math.max(0,p.life/p.max);
      ctx.globalAlpha=alpha;
      ctx.strokeStyle=p.color; ctx.lineWidth=p.sparkle?1.7:1.15;
      ctx.beginPath(); ctx.moveTo(p.px,p.py); ctx.lineTo(p.x,p.y); ctx.stroke();
      ctx.fillStyle='#fff'; ctx.globalAlpha=alpha*.85;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size*(p.sparkle?1.15:1),0,Math.PI*2); ctx.fill();
      if(p.life<=0) particles.splice(i,1);
    }
    ctx.globalAlpha=1;
    if(elapsed<18000 || particles.length) raf=requestAnimationFrame(frame);
  }
  for(let i=0;i<3;i++) window.setTimeout(launch, 250+i*650);
  raf=requestAnimationFrame(frame);
  window.setTimeout(() => { overlay.style.opacity='0'; }, 16500);
  window.setTimeout(() => {
    stopped=true; cancelAnimationFrame(raf); window.removeEventListener('resize',resize);
    overlay.remove(); style.remove();
  }, 18500);
})();