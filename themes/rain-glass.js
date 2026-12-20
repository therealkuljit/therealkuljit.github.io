Scenes.register('rain-glass',({ctx:c,rnd,layer,wash})=>{
  let w,h,glass,drops=[];
  function resize(width,height,lite){
    w=width;h=height;
    glass=layer(w,h,b=>{
      b.fillStyle='#051423';b.fillRect(0,0,w,h);
      const r=Math.max(w,h);
      wash(b,.14*w,.36*h,r*.69,'#008897cb');wash(b,.88*w,.58*h,r*.55,'#f6772b9a');
      for(let i=0;i<65;i++){
        const x=rnd()*w,y=h*(.36+rnd()*.62);
        const color=x<w*.52?'#7bffff':'#ff9a56';
        b.globalAlpha=rnd()*.43;
        wash(b,x,y,rnd()*55+15,color+'b6');
        b.beginPath();b.arc(x,y,4+rnd()*19,0,7);b.fillStyle=color+'55';b.fill();
      }
      b.globalAlpha=1;
      for(let i=0;i<w*h/(lite?1150:865);i++){
        const x=rnd()*w,y=rnd()*h,a=rnd()*2+.2;
        b.beginPath();b.ellipse(x,y,a,a*1.35,0,0,7);b.fillStyle='#0018274f';b.fill();
        b.beginPath();b.arc(x,y,a,.9,2.4);b.strokeStyle='#d4ffff80';b.stroke();
      }
    });
    drops=Array.from({length:lite?44:125},()=>[rnd()*w,rnd()*h,20+rnd()*85,1+rnd()*2.3]);
  }
  function draw(t,paused,overlay=c){
    c.drawImage(glass,0,0);
    for(const [x,start,v,a] of drops){
      const y=start;
      overlay.strokeStyle='#c3f3ff38';overlay.lineWidth=a*.4;
      overlay.beginPath();overlay.moveTo(x+1,y-v*.74);overlay.lineTo(x,y);overlay.stroke();
      overlay.beginPath();overlay.ellipse(x,y,a,a*1.7,.04,0,7);overlay.fillStyle='#051b2a80';overlay.fill();
      overlay.beginPath();overlay.arc(x,y+a*.55,a,.4,2.6);overlay.strokeStyle='#e0faffbf';overlay.stroke();
    }
    // Repeat the rain field seamlessly without scheduling per-drop work.
    if(overlay!==c){
      overlay.save();overlay.resetTransform();
      overlay.drawImage(overlay.canvas,0,overlay.canvas.height/2);
      overlay.restore();
    }
  }
  return {composite:2,init:()=>draw,resize,destroy(){glass=null;drops=[]}};
});
