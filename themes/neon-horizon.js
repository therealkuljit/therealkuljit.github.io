Scenes.register('neon-horizon',({ctx:c,rnd,layer,wash})=>{
  let w,h,sky;
  function resize(width,height){
    w=width;h=height;sky=layer(w,h,b=>{
      const g=b.createLinearGradient(0,0,0,h);
      for(const [p,color] of [[0,'#0c0826'],[.37,'#381055'],[.57,'#ca3688'],[.571,'#351557'],[1,'#080720']])g.addColorStop(p,color);
      b.fillStyle=g;b.fillRect(0,0,w,h);
      b.fillStyle='#ffecfe88';for(let i=0;i<w*h/4100;i++)b.fillRect(rnd()*w,rnd()*h*.45,1.5,1.5);
      b.strokeStyle='#9940ffbb';b.lineWidth=1.4;
      for(let i=-26;i<=26;i++){b.beginPath();b.moveTo(w*(.5+i*.012),h*.57);b.lineTo(w*(.5+i*.11),h);b.stroke()}
    });
  }
  function draw(t){
    c.drawImage(sky,0,0);
    const x=w*.72,y=h*.408,r=Math.min(h*.16,w*.22)*(1+.024*Math.sin(t*.85));
    wash(c,x,y,r*1.92,'#ff477b9e');
    c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();
    const g=c.createLinearGradient(0,y-r,0,y+r);
    g.addColorStop(0,'#ffe598');g.addColorStop(.55,'#ff687a');g.addColorStop(1,'#fa21a4');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,r*.88);
    for(let i=0;i<11;i++)c.fillRect(x-r,y-r*.1+i*.105*r,2*r,(.094-i*.006)*r);
    c.restore();c.strokeStyle='#f753ffb0';c.lineWidth=1;
    for(let i=0;i<18;i++){
      const u=(i+t*.7)%18/18;c.globalAlpha=.22+u*.68;
      c.beginPath();c.moveTo(0,h*(.57+.43*u**2.5));c.lineTo(w,h*(.57+.43*u**2.5));c.stroke();
    }
  }
  return {init:()=>draw,resize,destroy(){sky=null}};
});
