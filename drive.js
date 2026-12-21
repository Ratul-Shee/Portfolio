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
  c=sky.getContext('2d');c.scale(1.5,1.5);
  rect(gradient(0,324,'#031a25','#126161','#71edbb','#ffeab2'),0,0,800,330);
  let seed=31;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<130;i++)rect('#ffffff99',random()*800,random()*180,2,2);
  c.shadowColor='#fff695';c.shadowBlur=70;
  c.fillStyle='#fffacb';c.beginPath();c.arc(457,214,82,0,7);c.fill();c.shadowBlur=0;
  for(let i=0;i<6;i++)rect('#59d6ae',370,218+i*11,175,i+1);
  for(const [x,y,w] of [[420,235,240],[270,190,225],[565,164,227],[164,128,201],[712,105,204],[5,174,201]]){
    poly('#287975',x-w,330,x,y,x+w,330);
    poly('#114951',x-70,330,x+12,y+48,x,y,x+w,330);
    poly('#b7ffe0',x-w*.36,y+(330-y)*.36,x,y,x+w*.32,y+(330-y)*.32,x+18,y+26,x+25,y+50,x-6,y+28,x-33,y+54,x-22,y+33);
    poly('#1b5e61',x,y+55,x+92,330,x+18,330);
  }
  rect(gradient(307,600,'#358174','#092b2b','#03191b'),0,307,800,300);
  function pine(x,y,h){
    rect('#092023',x-h*.025,y-h*.4,h*.05,h*.4);
    for(let i=0;i<3;i++){
      const top=y-h+i*h*.21,w=h*(.13+i*.04);
      poly('#05252a',x,top,x-w,top+h*.48,x+w,top+h*.48);
      poly('#105048',x,top,x+(x<400?w:-w),top+h*.48,x,top+h*.39);
    }
  }
  for(let i=0;i<180;i++){
    const x=random()*800;
    pine(x,318+random()*17,10+random()*Math.abs(400-x)*.42);
  }
  c=ctx;
  let state='ready',distance=0,lane=0,position=0,last=0,best=0,raf;
  try{best=Number(localStorage.alpineBest)||0}catch{}
  const obstacles=[];
  function spawn(z){obstacles.push({z,lane:Math.floor(Math.random()*3)-1})}
  // Perspective depth in metres. The rear wheels sit at z = 6.
  function draw(){
    c.drawImage(sky,0,0,800,600);
    poly(gradient(310,600,'#648481','#243d45','#12212c'),388,310,412,310,864,600,-64,600);
    for(const sign of [-1,1]){
      const at=(z,n)=>400+sign*n/z;
      function stripe(z,end,n,width,color){
        poly(color,at(z,n),302+1200/z,at(end,n),302+1200/end,
          at(end,n+width),302+1200/end,at(z,n+width),302+1200/z);
      }
      stripe(160,3,1790,52,'#a9ffdf');
      for(let i=26;i>=0;i--){
        const z=i*6-distance%6;
        if(z<1)continue;
        stripe(z,z+3,592,30,'#d7fff2');
        stripe(z,z+3,1842,100,'#23da88');
        if(z<105){
          pine(at(z,2750),302+1200/z,1430/z);
          rect('#dcffe5',at(z,2050)-28/z,302+790/z,56/z,410/z);
          rect('#11fa94',at(z,2050)-28/z,302+840/z,56/z,95/z);
        }
      }
    }
    for(const o of obstacles){
      if(o.z<4)continue;
      c.save();c.translate(400+o.lane*1200/o.z,302+1200/o.z);c.scale(6/o.z,6/o.z);
      rect('#191e28',-75,-65,150,65);
      rect('#ff643c',-75,-65,150,46);
      for(let i=-70;i<60;i+=36)poly('#fff3cc',i,-24,i+14,-60,i+30,-60,i+16,-24);
      c.restore();
    }
    c.save();c.translate(400+position*200,502);
    c.rotate((lane-position)*.065);
    c.fillStyle='#0009';c.beginPath();c.ellipse(0,5,116,13,0,0,7);c.fill();
    for(const x of [-88,61])rect('#020d12',x,-36,27,42);
    poly(gradient(-98,0,'#c6ffb6','#26ee93','#009763'),-94,-52,-58,-93,-43,-98,43,-98,58,-93,94,-52,88,-9,56,-2,-56,-2,-88,-9);
    poly('#06252d',-65,-60,-46,-90,46,-90,65,-60);
    poly('#20515a',-55,-65,-43,-86,40,-86);
    rect('#05181e',-96,-63,192,7);
    rect('#afffd1',-96,-65,192,2);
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
    cancelAnimationFrame(raf);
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
    const step=dt*Math.min(39,16+distance/70);
    distance+=step;
    position+=(lane-position)*(1-Math.exp(-14*dt));
    for(const o of obstacles){
      o.z-=step;
      if(o.z<=9 && o.z>=5 && Math.abs(position-o.lane)<.77)stop(true);
    }
    if(obstacles[0].z<4){
      obstacles.shift();spawn(obstacles.at(-1).z+44);
    }
    draw();
    if(state==='running')raf=requestAnimationFrame(frame);
  }
  go.onclick=()=>{
    if(state==='running')return stop(false);
    if(state!=='paused'){
      obstacles.length=0;distance=lane=position=0;
      [62,106,150].forEach(spawn);
    }
    state='running';go.textContent='Ⅱ  Pause';$('result').textContent='';
    $('hint').textContent='← → or A / D';
    last=performance.now();raf=requestAnimationFrame(frame);
  };
  function steer(dir){
    if(state==='running')lane=Math.max(-1,Math.min(1,lane+dir));
  }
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
  draw();
})();
