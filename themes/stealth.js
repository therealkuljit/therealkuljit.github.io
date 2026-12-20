// Draw both ribbons once at each size. CSS moves the foreground independently.
Scenes.register('stealth',({ctx:c,layer,wash,rnd})=>{
  let w,h,back,lines,step;
  function resize(width,height,lite){
    w=width;h=height;lines=lite?18:34;step=lite?14:10;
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
  function draw(t,paused,overlay=c){
    c.drawImage(back,0,0);t=.75;
    for(let band=0;band<2;band++){
      const pen=band?overlay:c;
      const g=pen.createLinearGradient(0,0,w,0);
      g.addColorStop(0,band?'#5096ff':'#68e1ff');
      g.addColorStop(.48,'#194777');g.addColorStop(.86,band?'#43d6ff':'#5469ff');g.addColorStop(1,'#6991ff');
      pen.strokeStyle=g;
      for(let i=0;i<=lines;i++){
        const a=i/lines;
        pen.beginPath();
        for(let x=0;x<=w+step;x+=step){
          const u=x/w;
          const wave=Math.sin(u*5.3-1.35+t*.65+a*1.7+band*.8)*.16+
            Math.sin(u*9.6+.6+t*.9+a*1.35-band*2)*.074;
          const y=h*(.51+wave+.29*a+band*.102+Math.sin(t+a*3+u*8)*.027);
          pen.lineTo(x,y);
        }
        pen.globalAlpha=(1-a)*.51+.065;pen.lineWidth=i%9?.85:1.35;pen.stroke();
        if(i===0){pen.globalAlpha=.14;pen.lineWidth=6;pen.stroke()}
      }
    }
  }
  return {composite:1,init:()=>draw,resize,destroy(){back=null}};
});
