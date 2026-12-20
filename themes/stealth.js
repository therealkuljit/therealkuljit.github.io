// Contour ribbons over a blue-black sky. Cache the broad washes and pinpoints.
Scenes.register('stealth',({ctx:c,layer,wash,rnd})=>{
  let w,h,back,lines,step;
  function resize(width,height,lite){
    w=width;h=height;lines=lite?26:52;step=lite?10:7;
    back=layer(w,h,b=>{
      b.fillStyle='#050d1c';b.fillRect(0,0,w,h);
      const r=Math.max(w,h);
      wash(b,.18*w,.41*h,r*.62,'#103666bb');
      wash(b,.95*w,.48*h,r*.57,'#1d4b9dad');
      wash(b,.63*w,.9*h,r*.45,'#092a60ab');
      for(let i=0;i<w*h/4900;i++){
        b.fillStyle=i%5?'#a2d6ff55':'#dfedff9c';
        b.beginPath();b.arc(rnd()*w,rnd()*h,rnd()*.92+.2,0,7);b.fill();
      }
    });
  }
  function draw(t){
    c.drawImage(back,0,0);t*=.16;
    for(let band=0;band<2;band++){
      const g=c.createLinearGradient(0,0,w,0);
      g.addColorStop(0,band?'#5096ff':'#68e1ff');
      g.addColorStop(.48,'#194777');g.addColorStop(.86,band?'#43d6ff':'#5469ff');g.addColorStop(1,'#6991ff');
      c.strokeStyle=g;
      for(let i=0;i<=lines;i++){
        const a=i/lines;
        c.beginPath();
        for(let x=0;x<=w+step;x+=step){
          const u=x/w;
          const wave=Math.sin(u*5.3-1.35+t*.65+a*1.7+band*.8)*.16+
            Math.sin(u*9.6+.6+t*.9+a*1.35-band*2)*.074;
          const y=h*(.51+wave+.29*a+band*.102+Math.sin(t+a*3+u*8)*.027);
          c.lineTo(x,y);
        }
        c.globalAlpha=(1-a)*.44+.055;c.lineWidth=i%9?.85:1.35;c.stroke();
        if(i===0){c.globalAlpha=.14;c.lineWidth=6;c.stroke()}
      }
    }
  }
  return {init:()=>draw,resize,destroy(){back=null}};
});
