'use strict';
// Only these local scripts can be loaded, regardless of stored or typed values.
const catalog={
  'blue-dragon':['Blue Dragon','❯'],
  stealth:['Stealth','❯'], 'glyph-rain':['Glyph Rain','λ'], 'neon-city':['Neon City','»'],
  wasteland:['Wasteland Terminal','>'], surveillance:['Surveillance Grid','⌖'],
  'red-static':['Red Static','#'], 'neon-horizon':['Neon Horizon','⟫'],
  'rain-glass':['Rain Glass','∿'], amber:['Amber Console','>_']
};
const themeIds=Object.keys(catalog);
const legacy={kali:'blue-dragon',blue:'stealth',matrix:'glyph-rain',red:'red-static',alpine:'stealth',plain:'stealth',contour:'surveillance'};
const defaults={theme:'blue-dragon',low:false,auto:false,version:4};
const pref={...defaults};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const root=document.documentElement;
const storeKey='kuljit.settings';
try{
  const p=JSON.parse(localStorage.getItem(storeKey)||'{}');
  // Earlier builds saved their defaults even if the visitor never picked a theme.
  const oldDefault=p.version===3?p.theme==='rain-glass':
    (p.version??0)<3&&['stealth','blue'].includes(p.theme);
  if(oldDefault&&!p.auto)pref.theme=defaults.theme;
  else if(Object.hasOwn(catalog,p.theme))pref.theme=p.theme;
  else if(Object.hasOwn(legacy,p.theme))pref.theme=legacy[p.theme];
  pref.low=p.low===true||p.motion==='off';
  pref.auto=p.auto===true;
}catch{}
const Scenes=(()=>{
  const modules=new Map(),loading=new Map();
  const art=$('#art'),drift=$('#drift'),fade=$('#fade'),sky=$('#sky');
  let current=null,frameId=0,last=0,elapsed=0,cycle=0,fadeTimer=0,version=0,pageHidden=false;
  const still=()=>pref.low||reduced.matches;
  const lite=()=>still()||innerWidth<760||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;
  const asleep=()=>document.hidden||pageHidden||sky.hidden;
  function load(id){
    if(!Object.hasOwn(catalog,id))return Promise.reject(Error('Unknown theme'));
    if(modules.has(id))return Promise.resolve(modules.get(id));
    if(!loading.has(id)){
      const promise=new Promise((resolve,reject)=>{
        const s=make('script');
        s.src='themes/'+id+'.js?v=2.3';
        s.onload=s.onerror=()=>{
          s.remove();loading.delete(id);
          if(modules.has(id))resolve(modules.get(id));else reject(Error(id));
        };
        document.head.append(s);
      });
      loading.set(id,promise);
    }
    return loading.get(id);
  }
  // Size-independent helpers shared with the thumbnail renderer.
  function kit(ctx){
    let seed=41;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function wash(c,x,y,r,color){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
    }
    function layer(w,h,draw){
      const el=make('canvas');el.width=w;el.height=h;draw(el.getContext('2d'));return el;
    }
    return {ctx,rnd,wash,layer,reset(){seed=41}};
  }
  function create(factory,canvas,preview=false){
    const ctx=canvas.getContext('2d',{alpha:false}),tools=kit(ctx),effect=factory(tools);
    const render=effect.init();
    const composited=!!effect.composite&&!preview;
    const overlay=composited?drift.getContext('2d'):ctx;
    let w,h,key='',painted=false;
    function size(){
      const d=preview?1:Math.min(devicePixelRatio||1,lite()?1:1.35,Math.sqrt((composited?2000000:2700000)/(innerWidth*innerHeight)));
      w=preview?480:Math.max(1,sky.clientWidth);h=preview?240:Math.max(1,sky.clientHeight);
      const next=[w,h,d,lite()].join(':');
      if(next===key)return;
      key=next;painted=false;
      canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d));
      if(composited){
        drift.width=canvas.width;drift.height=canvas.height*effect.composite;
        overlay.setTransform(d,0,0,d,0,0);
        drift.hidden=false;
      }
      ctx.setTransform(d,0,0,d,0,0);
      tools.reset();effect.resize(w,h,preview||lite());
    }
    function draw(t,paused){
      if(composited&&painted)return;
      ctx.save();render(t,paused,overlay);ctx.restore();
      painted=true;
    }
    size();
    return {size,draw,composited,destroy(){
      effect.destroy();
      if(composited){drift.hidden=true;drift.width=drift.height=1}
    }};
  }
  function stop(){
    cancelAnimationFrame(frameId);frameId=0;last=0;
    clearTimeout(cycle);sky.dataset.play='off';
  }
  function tick(now){
    if(!current||asleep()||still())return;
    const interval=1000/(lite()?30:45);
    if(!last||now-last>=interval-.5){
      if(last)elapsed+=Math.min(.12,(now-last)/1000);
      last=now;current.draw(elapsed,false);
    }
    frameId=requestAnimationFrame(tick);
  }
  function resume(resize=false){
    stop();
    if(!current||asleep())return;
    if(resize)current.size();
    current.draw(still()?6:elapsed,still());
    if(!still()){
      sky.dataset.play='on';
      if(!current.composited)frameId=requestAnimationFrame(tick);
      if(pref.auto)cycle=setTimeout(()=>select(themeIds[(themeIds.indexOf(pref.theme)+1)%themeIds.length],true),60000);
    }
  }
  async function select(id,auto=false){
    const ticket=++version;
    let factory;
    try{factory=await load(id)}
    catch{
      if(ticket===version){
        notify('Could not load that theme. Please try again.');
        if(!current&&id!=='stealth')select('stealth');
      }
      return false;
    }
    if(ticket!==version)return false;
    const transition=!!current&&!still()&&!asleep()&&id!==pref.theme;
    stop();clearTimeout(fadeTimer);fade.hidden=true;
    if(transition){
      fade.width=art.width;fade.height=art.height;
      const copy=fade.getContext('2d');
      copy.drawImage(art,0,0);
      if(!drift.hidden)copy.drawImage(drift,0,0);
      fade.hidden=false;
      fadeTimer=setTimeout(()=>{fade.hidden=true;fade.width=fade.height=1},620);
    }
    current?.destroy();
    pref.theme=id;pref.auto=auto;sync();
    elapsed=0;current=create(factory,art);resume();
    return true;
  }
  function sync(){
    root.dataset.theme=pref.theme;
    root.dataset.motion=still()?'off':'on';
    document.querySelector('meta[name="theme-color"]').content=getComputedStyle(root).getPropertyValue('--bg').trim();
    all('[data-theme-name]').forEach(el=>el.textContent=catalog[pref.theme][0]);
    all('[data-scene]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.scene===pref.theme)));
    all('[data-mode]').forEach(el=>{
      const low=el.dataset.mode==='low';
      el.checked=low?still():pref.auto;
      el.disabled=low?reduced.matches:still();
    });
    all('.effect-note').forEach(el=>el.textContent=reduced.matches?
      'Your device requests reduced motion. Animations and cycling are paused.':
      'Some themes include slow flicker and glitch effects. Reduce effects to pause animations and cycling.');
    try{localStorage.setItem(storeKey,JSON.stringify(pref))}catch{}
    document.dispatchEvent(new Event('appearance'));
  }
  function mode(k,value){pref[k]=value;sync();resume(k==='low')}
  function preview(id,canvas){
    load(id).then(factory=>{
      if(!canvas.isConnected)return;
      const p=create(factory,canvas,true);
      try{p.draw(5,true)}finally{p.destroy()}
    }).catch(()=>{canvas.hidden=true});
  }
  function command(args){
    const [cmd,...rest]=args.map(v=>v.toLowerCase());
    const list=themeIds.map(k=>k.padEnd(16)+catalog[k][0]).join('\n');
    if(cmd==='list')return list;
    if(!cmd)return 'Current theme: '+catalog[pref.theme][0]+'\nUse theme set <name>, theme random or theme auto.\n'+list;
    if(cmd==='auto'){
      if(still()&&rest[0]!=='off')return 'Cycling is paused while reduced motion or performance mode is active.';
      mode('auto',rest[0]==='off'?false:rest[0]==='on'?true:!pref.auto);
      return pref.auto?'Cycling every 60 seconds. Type theme auto off to stop.':'Cycling off.';
    }
    const value=(cmd==='set'?rest:args).join('-').toLowerCase();
    const choices=themeIds.filter(k=>k!==pref.theme);
    const id=cmd==='random'?choices[Math.floor(Math.random()*choices.length)]:
      themeIds.find(k=>[k,catalog[k][0].toLowerCase().replaceAll(' ','-')].includes(value))||
      (Object.hasOwn(legacy,value)?legacy[value]:null);
    if(!id)return 'Unknown theme. Try theme list.';
    select(id);return 'Switching to '+catalog[id][0]+'.';
  }
  reduced.addEventListener('change',()=>{sync();resume(true)});
  document.addEventListener('visibilitychange',()=>resume(true));
  window.addEventListener('pagehide',()=>{pageHidden=true;stop()});
  window.addEventListener('pageshow',()=>{if(pageHidden){pageHidden=false;resume(true)}});
  let resizeTimer;
  new ResizeObserver(()=>{
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(()=>resume(true),110);
  }).observe(sky);
  return {register:(id,f)=>modules.set(id,f),select,preview,mode,command,resume,sync};
})();

function settings(body,compact=false){
  const section=make('section','settings'),grid=make('div','choices');
  body.append(section);
  if(!compact)section.append(make('h2','','Appearance'));
  const note=make('p','effect-note');
  const opts=make('div','modes');
  for(const [key,label] of [['low','Reduce effects'],['auto','Cycle every minute']]){
    const control=make('label'),input=make('input');input.type='checkbox';input.dataset.mode=key;
    input.addEventListener('change',()=>Scenes.mode(key,input.checked));
    control.append(input,label);opts.append(control);
  }
  section.append(note,opts,grid);
  for(const id of themeIds){
    const b=make('button'),canvas=make('canvas');b.dataset.scene=id;b.setAttribute('aria-label',catalog[id][0]);canvas.setAttribute('aria-hidden','true');
    b.append(canvas,make('span','',catalog[id][0]));
    b.addEventListener('click',()=>{Scenes.select(id);if(compact)body.close()});
    grid.append(b);Scenes.preview(id,canvas);
  }
  if(!compact){
    const reset=make('button','reset','Reset appearance');
    reset.addEventListener('click',()=>{Scenes.mode('low',false);Scenes.select(defaults.theme)});
    section.append(reset);
    if(!body.closest('#phone')){
      const tips=make('details');tips.append(make('summary','','Keyboard shortcuts'),
        make('p','','Alt + arrows move a window. Hold Shift as well to resize. Alt + F9 minimizes and Alt + F10 maximizes or restores. Ctrl + Alt + T opens Terminal.'));
      section.append(tips);
    }
  }
  Scenes.sync();
}
for(const btn of all('[data-choose]'))btn.addEventListener('click',()=>{
  const picker=$('#chooser');
  if(!picker.querySelector('.settings'))settings(picker,true);
  picker.showModal();picker.querySelector('[aria-pressed=true]').focus({preventScroll:true});
});
for(const dialog of all('dialog')){
  dialog.querySelector('[data-dismiss]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
}
Scenes.sync();
Scenes.select(pref.theme,pref.auto);
