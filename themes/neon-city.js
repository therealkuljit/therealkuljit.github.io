Scenes.register('neon-city',({ctx:c,rnd,layer,wash})=>{
  let w,h,sky,drops=[];
  function resize(width,height,lite){
    w=width;h=height;
    sky=layer(w,h,b=>{
      b.fillStyle='#080923';b.fillRect(0,0,w,h);
      wash(b,w*.73,h*.48,h*.77,'#c10586b8');wash(b,w*.15,h*.5,h*.59,'#006d98dd');
      for(let j=0;j<3;j++){
        for(let x=-30;x<w;){
          const width=Math.ceil(20+rnd()*h*.095),y=Math.round(h*(.22+.17*j+rnd()*.35));
          const neon=['#28ebff','#ff399b','#fee349'][Math.floor(rnd()*3)];
          b.fillStyle=['#1e1c46','#11142b','#070919'][j];
          b.fillRect(x,y,width,h);b.fillRect(x+width*.35,y-15,width*.32,15);
          if(rnd()<.4){b.fillRect(x+width/2,y-58,2,54);b.fillStyle=neon;b.fillRect(x+width/2,y-58,2,3)}
          b.fillStyle=neon;
          if(rnd()<.55){b.fillRect(x+2,y+1,width-4,1);b.fillRect(x+2,y,2,height*.13)}
          for(let a=x+7;a<x+width-5;a+=7)for(let d=y+8;d<h;d+=10){
            if(rnd()>.49)continue;b.globalAlpha=.14+rnd()*.48;b.fillRect(a,d,3,4);
          }
          b.globalAlpha=1;
          if(rnd()>.48){
            b.shadowBlur=14;b.shadowColor=neon;
            for(let k=0;k<5;k++)b.fillRect(x+width-12,y+15+k*6,8,3);
            b.shadowBlur=0;
          }
          x+=width+1;
        }
      }
      wash(b,w*.78,h*.88,h*.35,'#ff088048');wash(b,w*.12,h*.76,h*.36,'#00dbff38');
    });
    drops=Array.from({length:lite?65:226},()=>[rnd(),rnd(),rnd()*250+135]);
  }
  function draw(t){
    c.drawImage(sky,0,0);c.strokeStyle='#8edaff64';c.lineWidth=.8;c.beginPath();
    for(const [a,b,v] of drops){
      const y=(b*h+t*v)%(h+45)-42,x=(a*w+w-t*v*.19%w)%w;
      c.moveTo(x,y);c.lineTo(x-v*.012,y+v*.064);
    }
    c.stroke();c.globalAlpha=.31+.11*Math.sin(t*3);
    wash(c,.13*w,.67*h,.27*h,'#00cbff68');
  }
  return {init:()=>draw,resize,destroy(){drops=[];sky=null}};
});
