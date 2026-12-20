Scenes.register('amber',({ctx:c,rnd,layer,wash})=>{
  let w,h,lines=[],back;
  const boot=['> POST ... OK','> MOUNT /HOME/KULJIT','> LOAD PORTFOLIO','> READY'];
  function resize(width,height,lite){
    w=width;h=height;
    back=layer(w,h,b=>{
      b.fillStyle='#090600';b.fillRect(0,0,w,h);wash(b,w*.64,h*.67,Math.max(w,h)*.67,'#69330480');
    });
    lines=Array.from({length:Math.ceil(h/(lite?36:24))},(_,i)=>{
      const stream=Array.from({length:8},()=>Math.floor(255*rnd()).toString(i%2?16:2).toUpperCase().padStart(i%2?2:8,'0')).join(' ');
      return [rnd()*(w+600),rnd()*25+12,rnd()*.29+.08,stream];
    });
  }
  function draw(t){
    c.drawImage(back,0,0);c.fillStyle='#ffba46';c.font='14px monospace';
    lines.forEach(([x,v,a,s],i)=>{
      c.globalAlpha=a;c.fillText(s,(x+t*v)%(w+620)-610,i*h/lines.length+9);
    });
    c.globalAlpha=.87;c.shadowColor='#ff8800';c.shadowBlur=7;
    c.font='bold '+Math.max(12,Math.min(w*.018,20))+'px monospace';
    boot.forEach((s,i)=>c.fillText(s.slice(0,Math.max(0,Math.floor(t*18)-i*21)),w*.065,h*.25+i*26));
  }
  return {init:()=>draw,resize,destroy(){lines=[];back=null}};
});
