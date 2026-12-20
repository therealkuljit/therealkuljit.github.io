Scenes.register('red-static',({ctx:c,rnd,layer,wash})=>{
  let w,h,plate,grain;
  function resize(width,height){
    w=width;h=height;
    plate=layer(w,h,b=>{
      b.fillStyle='#080708';b.fillRect(0,0,w,h);wash(b,w*.18,h*.6,h*.88,'#6c041f70');
      b.translate(w*.78,h*.5);b.rotate(.22);b.fillStyle='#bd1038';
      for(let i=0;i<3;i++)b.fillRect(i*w*.053,-h,w*.031,2*h);
      b.fillStyle='#ef3d4955';b.fillRect(-.047*w,-h,3,2*h);
    });
    const tile=layer(160,160,b=>{
      for(let i=0;i<5000;i++){b.fillStyle=i%2?'#ffffff25':'#00000070';b.fillRect(rnd()*160,rnd()*160,1,1)}
    });
    grain=c.createPattern(tile,'repeat');
  }
  function draw(t,paused){
    c.drawImage(plate,0,0);
    if(!paused){
      const delta=Math.pow(Math.max(0,Math.sin(t*1.36)),10);
      for(let i=0;i<5;i++){
        const y=h*(.2+.14*i)+Math.sin(t+i)*10;
        c.drawImage(plate,0,y,w,6+i,Math.sin(i+t)*delta*49,y,w,6+i);
      }
    }
    c.globalAlpha=.34;c.translate(-Math.floor(t*2)%16*9,-Math.floor(t*2)%8*13);c.fillStyle=grain;c.fillRect(0,0,w+170,h+170);
  }
  return {init:()=>draw,resize,destroy(){plate=grain=null}};
});
