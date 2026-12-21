(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('road'), go = $('go'), record = $('record');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = 1200;
  canvas.height = 900;
  ctx.scale(1.5,1.5);
  let c = ctx;
  function rect(color,...args){c.fillStyle=color;c.fillRect(...args)}
  function poly(color,...points){
    c.fillStyle=color;c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fill();
  }
  function gradient(y,end,...colors){
    const g=c.createLinearGradient(0,y,0,end);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  // Cache the sky and triangulated ridges once.
  const sky=document.createElement('canvas');
  sky.width=1200;sky.height=900;
  // Sky, ridges, forest, road, paint and light strips, from dark to light.
  const palettes={
    emerald:'031a25 126161 71edbb ffeab2 fffacb 287975 114951 1b5e61 05252a 105048 358174 092b2b 03191b 243d45 12212c 009763 26ee93 c6ffb6',
    violet:'120d36 52369a e599ff ffbfa5 fff0eb 7756ab 3e3477 51428a 170e38 372261 574189 221742 10092c 322852 18122c 742adb c084fc f3dcff',
    cyan:'021231 105087 52eaff bbfdff f1ffff 2879a7 144568 245e92 051e38 0c416b 28799a 092a47 02132a 1e3852 101931 0089bc 00f0ff cbffff',
    amber:'24122d 9e4235 ffab39 ffe199 fff5cb a95d38 663339 85433c 2c1622 572b2a 995331 382029 190e1a 473539 221922 b75605 ffaf21 ffe6ae',
    red:'21091c 881930 ff5365 ffab71 fff2bc a33950 661f38 852737 300d20 58172c 8e2339 400e22 210818 502431 220e1c b20d31 ff3952 ffb6ab'
  };
  function pine(x,y,h){
    rect(paint[8],x-h*.025,y-h*.4,h*.05,h*.4);
    for(let i=0;i<3;i++){
      const top=y-h+i*h*.21,w=h*(.13+i*.04);
      poly(paint[8],x,top,x-w,top+h*.48,x+w,top+h*.48);
      poly(paint[9],x,top,x+(x<400?w:-w),top+h*.48,x,top+h*.39);
    }
  }
  let paint;
  function renderSky(){
    const theme=Object.keys(palettes).find(key=>document.body.classList.contains('theme-'+key));
    paint=(palettes[theme]||palettes.emerald).split(' ').map(hex=>'#'+hex);
    c=sky.getContext('2d');c.setTransform(1.5,0,0,1.5,0,0);
    rect(gradient(0,324,paint[0],paint[1],paint[2],paint[3]),0,0,800,330);
    let seed=31;
    function random(){seed=seed*16807%2147483647;return seed/2147483647}
    for(let i=0;i<130;i++)rect('#ffffff99',random()*800,random()*180,2,2);
    c.shadowColor=paint[4];c.shadowBlur=70;
    c.fillStyle=paint[4];c.beginPath();c.arc(457,214,82,0,7);c.fill();c.shadowBlur=0;
    for(let i=0;i<6;i++)rect(paint[2],370,218+i*11,175,i+1);
    for(const [x,y,w] of [[420,235,240],[270,190,225],[565,164,227],[164,128,201],[712,105,204],[5,174,201]]){
      poly(paint[5],x-w,330,x,y,x+w,330);
      poly(paint[6],x-70,330,x+12,y+48,x,y,x+w,330);
      poly(paint[17],x-w*.36,y+(330-y)*.36,x,y,x+w*.32,y+(330-y)*.32,x+18,y+26,x+25,y+50,x-6,y+28,x-33,y+54,x-22,y+33);
      poly(paint[7],x,y+55,x+92,330,x+18,330);
    }
    rect(gradient(307,600,paint[10],paint[11],paint[12]),0,307,800,300);
    for(let i=0;i<180;i++){
      const x=random()*800;
      pine(x,318+random()*17,10+random()*Math.abs(400-x)*.42);
    }
    c=ctx;
  }
  renderSky();
  let state='ready',distance=0,lane=0,position=0,last=0,best=0,raf;
  try{best=Number(localStorage.alpineBest)||0}catch{}
  // Share the portfolio's audio context and mute setting.
  let audio, bus, engine;
  function tone(from,to,duration,level,type='sine',delay=0){
    if(!bus)return;
    const t=audio.currentTime+delay;
    const osc=audio.createOscillator(), volume=audio.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(from,t);
    osc.frequency.exponentialRampToValueAtTime(to,t+duration);
    volume.gain.setValueAtTime(0,t);
    volume.gain.linearRampToValueAtTime(level,t+.012);
    volume.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(volume).connect(bus);
    osc.start(t);osc.stop(t+duration+.01);
  }
  function startEngine(){
    if(!bus || engine)return;
    const osc=audio.createOscillator(), gain=audio.createGain();
    osc.type='triangle';
    osc.frequency.value=62;
    gain.gain.value=0;
    gain.gain.setTargetAtTime(.045,audio.currentTime,.08);
    osc.connect(gain).connect(bus);osc.start();
    engine={osc,gain};
  }
  function silence(){
    if(!engine)return;
    engine.gain.gain.setTargetAtTime(0,audio.currentTime,.018);
    engine.osc.stop(audio.currentTime+.12);
    engine=null;
  }
  window.addEventListener('arcade-audio',({detail})=>{
    silence();
    if(bus)bus.disconnect();
    audio=detail.enabled ? detail.context : null;bus=null;
    if(!audio)return;
    bus=audio.createGain();bus.gain.value=.7;
    bus.connect(audio.destination);
    if(state==='running')startEngine();
  });

  const obstacles=[];
  // A row always leaves at least one lane open. Allow extra time before a double.
  function spawnRow(){
    const previous=obstacles.at(-1);
    const difficulty=Math.min(1,distance/1100);
    const double=distance>=160 && Math.random()<.18+.32*difficulty;
    const choices=[-1,0,1].filter(n=>n!==previous?.lanes[0]);
    const first=choices[Math.floor(Math.random()*choices.length)];
    const lanes=[first];
    if(double){
      const remaining=[-1,0,1].filter(n=>n!==first && (previous.lanes.length===1 || n!==previous.lanes[0]));
      lanes.push(remaining[Math.floor(Math.random()*remaining.length)]);
    }
    const gap=42-9*difficulty+Math.random()*6+(double?7:0);
    obstacles.push({z:previous ? previous.z+gap : 55+Math.random()*7, lanes});
  }
  // Perspective depth in metres. The rear wheels sit at z = 6.
  // The opening camera move has its own clock and never adds to the score.
  let approach=0;
  function draw(){
    c.drawImage(sky,0,0,800,600);
    poly(gradient(310,600,paint[10],paint[13],paint[14]),388,310,412,310,864,600,-64,600);
    for(const sign of [-1,1]){
      const at=(z,n)=>400+sign*n/z;
      function stripe(z,end,n,width,color){
        poly(color,at(z,n),302+1200/z,at(end,n),302+1200/end,
          at(end,n+width),302+1200/end,at(z,n+width),302+1200/z);
      }
      stripe(160,3,1790,52,paint[17]);
      for(let i=26;i>=0;i--){
        const z=i*6-((distance+18-18*approach)%6);
        if(z<1)continue;
        stripe(z,z+3,592,30,paint[17]);
        stripe(z,z+3,1842,100,paint[16]);
        if(z<105){
          pine(at(z,2750),302+1200/z,1430/z);
          rect(paint[17],at(z,2050)-28/z,302+790/z,56/z,410/z);
          rect(paint[16],at(z,2050)-28/z,302+840/z,56/z,95/z);
        }
      }
    }
    // Draw distant rows first so closer barriers remain visible.
    for(let i=obstacles.length-1;i>=0;i--){
      const o=obstacles[i];
      if(o.z<4)continue;
      for(const blocked of o.lanes){
        c.save();c.translate(400+blocked*1200/o.z,302+1200/o.z);c.scale(6/o.z,6/o.z);
        rect('#191e28',-75,-65,150,65);
        rect(document.body.classList.contains('theme-red')?'#ffb200':'#ff643c',-75,-65,150,46);
        for(let i=-70;i<60;i+=36)poly('#fff3cc',i,-24,i+14,-60,i+30,-60,i+16,-24);
        c.restore();
      }
    }
    c.save();
    const carScale=1+approach*.95;
    c.translate(400+position*200,302+200*carScale);
    c.scale(carScale,carScale);
    c.rotate((lane-position)*.065);
    c.fillStyle='#0009';c.beginPath();c.ellipse(0,5,116,13,0,0,7);c.fill();
    for(const x of [-88,61])rect('#020d12',x,-36,27,42);
    poly(gradient(-98,0,paint[17],paint[16],paint[15]),-94,-52,-58,-93,-43,-98,43,-98,58,-93,94,-52,88,-9,56,-2,-56,-2,-88,-9);
    poly(paint[8],-65,-60,-46,-90,46,-90,65,-60);
    poly(paint[7],-55,-65,-43,-86,40,-86);
    rect('#05181e',-96,-63,192,7);
    rect(paint[17],-96,-65,192,2);
    poly('#071a21',-92,-48,92,-48,79,-23,-79,-23);
    poly('#0a1920',-81,-13,81,-13,60,0,-60,0);
    c.shadowColor='#ff2244';c.shadowBlur=14;
    for(const x of [-83,28])rect('#ff3851',x,-44,55,8);
    c.shadowBlur=0;rect('#edfff3',-18,-37,36,15);
    c.fillStyle='#07151a';c.font='bold 12px monospace';c.fillText('RS',-7,-25);
    c.restore();
    record.textContent=state==='ready'?'BEST  '+best+' M':Math.floor(distance)+' M';
  }
  function stop(crash){
    drag=null;
    cancelAnimationFrame(raf);
    silence();
    if(crash){
      tone(172,32,.46,.28,'triangle');
      tone(94,23,.32,.19);
    }else tone(440,294,.15,.09);
    state=crash?'over':'paused';
    if(crash){
      best=Math.max(best,Math.floor(distance));
      try{localStorage.alpineBest=best}catch{}
    }
    $('result').textContent=crash?'Run over · Best '+best+' m':'Paused';
    go.textContent=crash?'↻  Retry':'▶︎  Resume';
  }
  function frame(now){
    if(state!=='running')return;
    const dt=Math.min(.06,(now-last)/1000);
    last=now;
    const step=dt*Math.min(43,18+distance/55);
    if(engine)engine.osc.frequency.setTargetAtTime(60+Math.min(60,distance/24)+distance%100*.14,audio.currentTime,.09);
    if(Math.floor(distance/100)<Math.floor((distance+step)/100)){
      [523,659,784,1047].forEach((hz,i)=>tone(hz,hz,.28,.11,'sine',i*.065));
    }
    distance+=step;
    position+=(lane-position)*(1-Math.exp(-14*dt));
    for(const row of obstacles)row.z-=step;
    const nearest=obstacles[0];
    if(nearest.z<=9 && nearest.z>=5 && nearest.lanes.some(n=>Math.abs(position-n)<.77)){
      stop(true);
    }
    if(obstacles[0].z<4){
      if(state==='running')tone(740,990,.16,.08);
      obstacles.shift();spawnRow();
    }
    draw();
    if(state==='running')raf=requestAnimationFrame(frame);
  }
  go.onclick=()=>{
    if(state==='running')return stop(false);
    approach=0;
    const bounds=$('arcade').getBoundingClientRect();
    if(bounds.top<0||bounds.bottom>innerHeight){
      $('arcade').scrollIntoView({block:'center',behavior:'instant'});
    }
    if(state!=='paused'){
      obstacles.length=0;distance=lane=position=0;
      for(let i=0;i<3;i++)spawnRow();
    }
    window.dispatchEvent(new Event('arcade-start'));
    state='running';go.textContent='Ⅱ  Pause';$('result').textContent='';
    startEngine();
    tone(262,523,.22,.14,'triangle');
    tone(784,784,.24,.09,'sine',.11);
    last=performance.now();raf=requestAnimationFrame(frame);
  };
  function steer(dir){
    if(state!=='running'||Math.abs(lane+dir)>1)return;
    lane+=dir;
    tone(340,dir>0?620:180,.105,.085,'triangle');
  }
  // Lock horizontal intent after a short slide. Vertical gestures scroll the page.
  let drag=null;
  canvas.addEventListener('pointerdown',e=>{
    if(state!=='running'||!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,locked:false,direction:0,
      stride:Math.max(36,Math.min(74,canvas.clientWidth*.15))};
    canvas.setPointerCapture(e.pointerId);
  });
  function slide(e){
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    if(!drag.locked){
      if(Math.abs(dx)<14)return;
      if(Math.abs(dx)<=Math.abs(e.clientY-drag.y)){drag=null;return}
      drag.locked=true;
    }
    // A short swipe moves once. A longer slide can cross both lanes.
    const direction=Math.sign(dx);
    const threshold=drag.direction===direction ? drag.stride : drag.stride*.45;
    if(Math.abs(dx)<threshold)return;
    const steps=Math.min(2,1+Math.floor((Math.abs(dx)-threshold)/drag.stride));
    for(let i=0;i<steps;i++)steer(direction);
    drag.direction=direction;
    drag.x+=direction*(threshold+(steps-1)*drag.stride);
    if(lane===direction)drag.x=e.clientX;
  }
  function release(e){
    if(drag?.id===e.pointerId)drag=null;
  }
  canvas.addEventListener('pointermove',slide);
  canvas.addEventListener('pointerup',e=>{slide(e);release(e)});
  canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('lostpointercapture',release);
  document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>steer(+b.dataset.dir));
  window.addEventListener('keydown',e=>{
    if(state!=='running'||e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey)return;
    const dir={ArrowLeft:-1,ArrowRight:1,a:-1,d:1}[e.key];
    if(dir){e.preventDefault();if(!e.repeat)steer(dir)}
    if(e.key==='Escape')stop(false);
  });
  function pause(){if(state==='running')stop(false)}
  window.addEventListener('blur',pause);
  new IntersectionObserver(([entry])=>{if(entry.intersectionRatio<.45)pause()},{threshold:.45}).observe(canvas);
  window.addEventListener('portfolio-theme',()=>{
    renderSky();
    draw();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      canvas.animate([{opacity:.65},{opacity:1}],{duration:260});
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('portfolio-overlay',pause);
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const opening=performance.getEntriesByType('navigation')[0]?.type;
  if(!reducedMotion.matches && (!opening||opening==='navigate') && (!location.hash||location.hash==='#hero')){
    const start=performance.now();
    function arrive(now){
      if(state!=='ready')return;
      const progress=Math.max(0,Math.min(1,(now-start)/1250));
      approach=(document.hidden||reducedMotion.matches||canvas.getBoundingClientRect().bottom<0)
        ? 0 : (1-progress)**2;
      draw();
      if(approach>0)requestAnimationFrame(arrive);
    }
    arrive(start);
  }else draw();
})();
