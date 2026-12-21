'use strict';
// Two canvases, painted once per size. Only the light and dust layers move.
Scenes.register('blue-dragon',({ctx:c,wash,rnd})=>{
  let w,h,lite;
  function resize(width,height,light){w=width;h=height;lite=light}
  function gradient(x,y,u,v,...colors){
    const g=c.createLinearGradient(x*w,y*h,u*w,v*h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function polygon(points,fill,edge){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x*w,y*h);
    c.closePath();c.fillStyle=fill;c.fill();
    if(edge){c.lineWidth=.85;c.strokeStyle=edge;c.stroke()}
  }
  // Glass faces with separate side and bottom bevels.
  function plate(x,y,u,v,dx,dy,depth,colors){
    const a=[x+dx,y+dy],b=[u+dx,v+dy],d=[x,y],e=[u,v];
    const sides=[x-depth*.23,y+depth],end=[u-depth*.23,v+depth];
    c.save();
    c.shadowColor='#010a2bd9';c.shadowBlur=Math.min(w,h)*.045;
    c.shadowOffsetY=h*.022;
    polygon([a,b,e,end,sides,[a[0]-depth*.23,a[1]+depth]],'#031a48');
    c.restore();
    polygon([a,d,sides,[a[0]-depth*.23,a[1]+depth]],gradient(...a,x,y,'#0c2352','#317af5','#183f90'));
    polygon([d,e,end,sides],gradient(x,y,u,v,'#285dc7','#438bfb','#67daff'),'#70bfff48');
    polygon([a,b,e,d],gradient(...a,x,y,...colors),'#85cfff73');
    c.beginPath();c.moveTo(x*w,y*h);c.lineTo(u*w,v*h);
    c.strokeStyle=gradient(x,y,u,v,'#7aeaff9c','#abf3ff26','#ccffffbc');c.lineWidth=1.4;c.stroke();
  }
  // Swept horns, crested brow and a split, tapering tail.
  function dragon(x,y,width){
    c.save();c.translate(x-width/2,y-width*.35);c.scale(width/320,width/320);
    const ice=c.createLinearGradient(25,0,250,222);
    ice.addColorStop(0,'#77c7ff');ice.addColorStop(.37,'#f8ffff');
    ice.addColorStop(.66,'#daf6ff');ice.addColorStop(1,'#70bdff');
    const shape=new Path2D(`
      M 1 11 Q 95 0 174 30 Q 177 61 196 65
      Q 218 66 239 74 L 230 64 L 250 78 L 244 67 L 263 84
      L 257 72 L 279 91 L 275 82 L 289 99 L 298 115 L 311 120
      L 302 127 L 290 117 L 273 111 L 271 102
      C 219 77 191 64 176 98 C 164 128 194 147 221 147
      C 269 147 306 158 319 201 Q 297 165 264 164
      Q 301 182 304 224 C 290 181 268 159 218 158
      C 149 158 145 91 182 70 Q 172 57 169 35 Q 103 10 1 11 Z
      M 0 57 Q 88 25 166 39 L 168 45 Q 91 36 0 57 Z
      M 26 99 Q 97 53 169 49 L 172 57 Q 100 60 26 99 Z
      M 218 48 Q 261 59 282 85 Q 254 62 218 48 Z
      M 280 101 L 287 104 L 290 110 L 283 107 Z`);
    c.fillStyle=ice;c.shadowColor='#020c32';c.shadowBlur=width*.044;
    c.shadowOffsetY=width*.014;c.fill(shape,'evenodd');
    c.restore();
  }
  function draw(time,paused,overlay=c){
    const portrait=w<=h,preview=overlay===c;
    c.fillStyle=gradient(.2,0,.62,1,'#285cdc','#133977','#020a20');
    c.fillRect(0,0,w,h);
    wash(c,.19*w,.24*h,w*.48,'#34bfffab');
    wash(c,.96*w,.92*h,w*.48,'#7854ed85');
    polygon([[0,.17],[.57,.66],[.45,1],[0,1]],gradient(0,.18,0,1,'#0862a8','#061d52','#020c20'));
    // Irregular crystals in the shadow behind the panels.
    c.save();c.clip();
    for(let i=0;i<(lite?180:540);i++){
      const x=rnd()*.56,y=rnd()*.88+.15,s=(.008+rnd()*.075)*(lite?1.45:1);
      polygon([[x,y],[x+s,y-s*rnd()],[x+s*rnd(),y+s*rnd()]],i%3?'#030e321f':'#449dff1c');
    }
    c.restore();
    if(portrait){
      plate(.66,1.14,1.25,.79,-.215,-.16,.024,['#3aa5f5','#2254b3','#102864']);
      plate(.128,.80,.47,.728,-.21,-.292,.024,['#398efa','#2054bb','#102965']);
    }else{
      plate(.52,1.14,.75,.6,-.12,-.21,.024,['#57cafa','#3672e0','#112864']);
      plate(.28,.48,.425,.63,.054,-.155,.017,['#3b81ef','#122f72']);
      plate(.128,.80,.315,.678,-.102,-.446,.031,['#398efa','#2054bb','#102965']);
    }
    // Bottom corners line up with the two travelling highlights in themes.css.
    if(portrait)plate(.61,.38,1.03,.29,-.185,-.49,.025,['#367afa','#2259bb','#092356']);
    else plate(.63,.76,.99,.52,-.205,-.9,.059,['#427aff','#2151ab','#0b2359']);
    wash(c,.48*w,.48*h,Math.min(w*.55,h*.84),'#030e30c9');
    wash(c,.8*w,.31*h,w*.245,'#3481ff78');
    if(portrait)dragon(.793*w,.176*h,Math.min(w*.316,h*.255));
    else dragon(.797*w,.356*h,Math.min(w*(preview?.344:.289),h*.52));
    overlay.save();
    for(let i=0;i<(lite?40:102);i++){
      const x=rnd()*w,y=rnd()*h,r=.4+rnd()*(lite?1:1.45);
      if(i%5===0)wash(overlay,x,y,r*8,'#63ceff66');
      overlay.fillStyle=i%4?'#97d9ff85':'#e0faffda';
      overlay.beginPath();overlay.arc(x,y,r,0,Math.PI*2);overlay.fill();
    }
    overlay.restore();
  }
  return {composite:1,init:()=>draw,resize,destroy(){}};
});
