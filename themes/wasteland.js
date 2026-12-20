Scenes.register('wasteland',({ctx:c,wash,layer})=>{
  let w,h,plate;
  const boot=['POWER BUS   OK','MEMORY      OK','DISPLAY     OK','SYSTEM READY'];
  function resize(width,height){
    w=width;h=height;plate=layer(w,h,b=>{
      b.fillStyle='#020b07';b.fillRect(0,0,w,h);wash(b,w*.5,h*.52,w*.8,'#175832ba');
      b.strokeStyle='#83ff9836';b.lineWidth=2;b.beginPath();b.roundRect(w*.028,h*.045,w*.944,h*.91,Math.min(w,h)*.06);b.stroke();
      b.fillStyle='#91ffae6e';
      for(let i=0;i<32;i++)b.fillRect(w*.055+i*w*.005,h*.105,w*.003,8);
      for(let i=0;i<21;i++){
        b.fillRect(w*.94,h*(.22+i*.025),i%5===0?-16:-7,2);
        b.fillRect(w*.06,h*(.22+i*.025),i%5===0?16:7,2);
      }
    });
  }
  function draw(t,still){
    c.drawImage(plate,0,0);
    c.fillStyle='#92ffad';c.shadowColor='#45fd7f';c.shadowBlur=8;
    c.font='bold '+Math.max(11,Math.min(w*.017,19))+'px monospace';
    c.globalAlpha=t<3?.81:.4;
    boot.forEach((s,j)=>{if(t>=j*.55)c.fillText(s,w*.057,h*.16+j*21)});
    c.globalAlpha=.6;c.lineWidth=2;c.strokeStyle='#67ff92';c.beginPath();
    for(let i=0;i<w*.88;i+=2){
      const x=i/w*12,amp=Math.pow(Math.max(0,Math.cos(x*1.8-t*.6)),8);
      c.lineTo(w*.06+i,h*.84+h*.067*amp*Math.sin(x*9-t*3));
    }
    c.stroke();c.shadowBlur=0;
    if(!still){c.globalAlpha=.055+.022*Math.sin(t*5);c.fillRect(0,0,w,h);c.globalAlpha=.06;c.fillRect(0,t*55%h,w,16)}
  }
  return {init:()=>draw,resize,destroy(){plate=null}};
});
