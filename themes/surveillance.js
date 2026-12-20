Scenes.register('surveillance',({ctx:c,rnd,layer,wash})=>{
  let w,h,city,nodes=[];
  function resize(width,height,lite){
    w=width;h=height;
    nodes=Array.from({length:lite?24:62},()=>[Math.floor(rnd()*w/36)*36,Math.floor(rnd()*h/36)*36]);
    city=layer(w,h,b=>{
      b.fillStyle='#060e1b';b.fillRect(0,0,w,h);wash(b,w*.3,h*.6,w*.65,'#0b3d6fcc');
      b.strokeStyle='#45769837';b.lineWidth=1;
      for(let x=0;x<w;x+=36)for(let y=0;y<h;y+=36){
        b.strokeRect(x+2,y+2,32,32);b.fillStyle=rnd()<.32?'#347bb421':'#030f201a';b.fillRect(x+5,y+5,26,26);
      }
      b.strokeStyle='#439bfa73';
      for(const [x,y] of nodes){
        b.beginPath();b.moveTo(x,y);b.lineTo(x+72,y);b.lineTo(x+144,y-72);b.lineTo(x+144,y-180);b.stroke();
        b.fillStyle='#8cdfff';b.fillRect(x-2,y-2,4,4);
      }
    });
  }
  function draw(t){
    c.drawImage(city,0,0);
    const pos=(t*57+w*.32)%(w+140);
    const g=c.createLinearGradient(pos-140,0,pos,0);g.addColorStop(0,'#32bfff00');g.addColorStop(1,'#32bfff30');
    c.fillStyle=g;c.fillRect(pos-140,0,140,h);c.fillStyle='#c0f5ff8a';c.fillRect(pos,0,1,h);
    c.font='12px monospace';
    nodes.forEach(([x,y],i)=>{
      if(Math.abs(pos-x)<80||i%6===0){c.strokeStyle='#a6ebfcaa';c.beginPath();c.arc(x,y,10+4*Math.sin(i+t*1.7),0,7);c.stroke()}
      if(i%9===0){const top=y+Math.sin(t+i)*5;c.fillStyle='#031123';c.fillRect(x+12,top-17,87,22);c.fillStyle='#91d3ff';c.fillText('NODE / '+String(i).padStart(3,'0'),x+17,top-2)}
    });
    const x=w*.81,y=h*.37;c.strokeStyle='#c3e9ff';c.lineWidth=2;
    for(const a of [-1,1])for(const b of [-1,1]){
      c.beginPath();c.moveTo(x+a*36,y+b*50);c.lineTo(x+a*50,y+b*50);c.lineTo(x+a*50,y+b*36);c.stroke();
    }
    c.fillStyle='#c3e9ff';c.fillText('PROFILE / SIM',x-48,y+70);
  }
  return {init:()=>draw,resize,destroy(){city=null;nodes=[]}};
});
