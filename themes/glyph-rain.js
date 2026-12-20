Scenes.register('glyph-rain',({ctx:c,rnd,layer,wash})=>{
  let streams=[],w,h,sky,atlas;
  const alphabet='01πΞΨΩΣΔ{}[]+*#%<>≡アイウエオカキクケコ';
  function resize(width,height,lite){
    w=width;h=height;streams=[];
    sky=layer(w,h,b=>{
      b.fillStyle='#010b08';b.fillRect(0,0,w,h);wash(b,w*.7,h*.4,w*.6,'#0d542f44');
    });
    atlas=layer(alphabet.length*24,56,b=>{
      b.font='bold 21px monospace';b.textAlign='center';
      for(let j=0;j<2;j++){
        b.fillStyle=j?'#d0ffe0':'#35fa91';
        for(let i=0;i<alphabet.length;i++)b.fillText(alphabet[i],i*24+12,j*28+22);
      }
    });
    for(let z=0;z<(lite?2:3);z++){
      const px=11+z*5;
      for(let x=rnd()*10;x<w;x+=px*(1.25+rnd())){
        streams.push({x,y:rnd()*(h+px*24),px,v:36+z*34+rnd()*24,n:9+Math.floor(rnd()*16),a:.28+z*.22});
      }
    }
  }
  function draw(t){
    c.drawImage(sky,0,0);
    for(const s of streams){
      const {x,y,px,v,n,a}=s,dy=y+t*v,head=dy%(h+px*n);
      for(let j=0;j<n;j++){
        const yy=head-j*px;if(yy<-px||yy>h)continue;
        const k=Math.floor(x*27+j*13+Math.floor(t*.85+x)*7)%alphabet.length;
        c.globalAlpha=a*(1-j/n);
        c.drawImage(atlas,24*k,j?0:28,24,28,x,yy,px,px*1.16);
      }
    }
  }
  return {init:()=>draw,resize,destroy(){streams=[];sky=atlas=null}};
});
