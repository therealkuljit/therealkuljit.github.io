'use strict';
const desktop=$('#desktop'),lock=$('#lock'),reader=$('#reader'),launch=$('#launch'),launcher=$('#launcher'),search=$('#search'),cal=$('#calendar'),dateButton=$('#dateBtn');
const media=matchMedia('(min-width: 900px) and (min-height: 580px) and (any-pointer: fine)');
const manager=createManager($('#windows'),$('#tasks'),apps,renderApp);
const appButton=(id,showLabel=true)=>{
  const button=make('button');button.dataset.app=id;button.setAttribute('aria-label',apps[id].name);
  button.append(icon(id));if(showLabel)button.append(make('span','',apps[id].name));return button;
};
for(const id of Object.keys(apps))$('#appList').append(appButton(id));
for(const id of ['about','experience','projects','skills','certs','resume'])$('#shortcuts').append(appButton(id));
const dock=$('#dock');
for(const id of ['terminal','projects','contact','resume'])dock.append(appButton(id,false));
dock.append(make('span','divider'));
for(const network of ['github','linkedin']){
  const source=$('#contact a[href*="'+network+'"]');
  const link=source.cloneNode(false);link.setAttribute('aria-label',source.querySelector('small').textContent);link.append(icon(network));dock.append(link);
}
dock.append(make('span','divider'),appButton('settings',false));
let readMode=false,unlocked=false;
function hideMenus(){
  launcher.hidden=true;cal.hidden=true;launch.setAttribute('aria-expanded','false');dateButton.setAttribute('aria-expanded','false');
}
function setLock(locked){
  hideMenus();lock.hidden=!locked;
  for(const node of desktop.children) if(node!==lock&&node.id!=='sky')node.inert=locked;
  if(locked)$('#unlock').focus({preventScroll:true});
  else{
    if(!unlocked&&!manager.hasWindows())manager.open('about',launch);
    else if(manager.active())manager.focus(manager.active(),true);
    else launch.focus();
    unlocked=true;
  }
}
function displayMode(){
  const use=media.matches&&!readMode;
  desktop.hidden=!use;reader.hidden=use;document.body.classList.toggle('desktop-on',use);
  $('[data-action=desktop]').hidden=!media.matches;
  if(use){
    manager.fitAll();
    if(!unlocked&&location.hash&&Object.hasOwn(apps,location.hash.slice(1))){
      unlocked=true;manager.open(location.hash.slice(1),launch)
    }
    setLock(!unlocked);
  }else hideMenus();
  effects();
}
function app(id,opener){hideMenus();return manager.open(id,opener)}
function viaReader(){
  const active=manager.active()?.id;readMode=true;displayMode();
  const target=reader.querySelector('#'+(active||'about'))||$('#about');
  target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView();
}
media.addEventListener('change',displayMode);
$('#unlock').addEventListener('click',()=>setLock(false));
$('#lockBtn').addEventListener('click',()=>{unlocked=false;setLock(true)});
$('#showDesktop').addEventListener('click',()=>manager.showDesktop());
launch.addEventListener('click',()=>{
  const showing=!launcher.hidden;hideMenus();if(showing)return;
  launcher.hidden=false;launch.setAttribute('aria-expanded','true');search.value='';filterApps();search.focus();
});
function filterApps(){
  const value=search.value.toLowerCase().trim();let count=0;
  for(const b of all('#appList button')){
    const name=b.textContent.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    b.hidden=!(name+' '+b.dataset.app).includes(value.normalize('NFD').replace(/[\u0300-\u036f]/g,''));
    if(!b.hidden)count++;
  }
  $('#noApps').hidden=count!==0;
}
search.addEventListener('input',filterApps);
search.addEventListener('keydown',e=>{
  const b=$('#appList button:not([hidden])');
  if(e.key==='Enter')b?.click();
  if(e.key==='ArrowDown'){e.preventDefault();b?.focus()}
});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.popover,#launch,#dateBtn'))hideMenus()},true);
document.addEventListener('focusin',e=>{if(!e.target.closest('.popover,#launch,#dateBtn'))hideMenus()});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-app],[data-action]');if(!b)return;
  if(b.dataset.app&&!desktop.hidden&&!e.ctrlKey&&!e.metaKey){e.preventDefault();app(b.dataset.app,b)}
  if(b.dataset.action==='read')viaReader();
  if(b.dataset.action==='desktop'){readMode=false;unlocked=true;displayMode();app('about',launch)}
  if(b.dataset.action==='copy'){
    const email=$('#contact [href^=mailto]').href.slice(7);
    try{await navigator.clipboard.writeText(email);notify('Email address copied')}
    catch{const range=new Range();range.selectNodeContents(b.previousElementSibling.querySelector('span').lastChild);getSelection().removeAllRanges();getSelection().addRange(range);notify('Email selected. Use Ctrl+C or Copy.')}
  }
});
$('[data-action=copy]').hidden=false;
document.addEventListener('keydown',e=>{
  if(desktop.hidden||e.defaultPrevented)return;
  if(!lock.hidden){
    if(e.key==='Enter'&&!e.target.closest('[data-action=read]')){e.preventDefault();setLock(false)}
    if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('#unlock')?$('#lock [data-action=read]'):$('#unlock')).focus()}
    return;
  }
  if(e.key==='Escape'){
    if(!launcher.hidden){hideMenus();launch.focus()}
    else if(!cal.hidden){hideMenus();dateButton.focus()}
    return;
  }
  manager.key(e);
  if(e.ctrlKey&&e.altKey&&e.key.toLowerCase()==='t'){e.preventDefault();app('terminal')}
});
const full=$('#full');
full.hidden=!document.fullscreenEnabled;
full.addEventListener('click',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{notify('Fullscreen is unavailable in this browser.')}
});
document.addEventListener('fullscreenchange',()=>{
  const on=!!document.fullscreenElement;
  full.title=on?'Exit fullscreen':'Enter fullscreen';full.setAttribute('aria-label',full.title);full.replaceChildren(icon(on?'unfull':'screen'));
});
function tick(){
  const now=new Date(),clock=now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  const calendarDay=now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  $('[data-time=large]').textContent=clock;
  $('[data-time=day]').textContent=calendarDay;
  $('[data-time=panel]').textContent=now.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'   '+clock;
  if(!cal.hidden)calendar();
  setTimeout(tick,60020-Date.now()%60000);
}
function calendar(){
  const today=new Date(),y=today.getFullYear(),m=today.getMonth();
  const box=make('div');cal.replaceChildren(make('strong','',today.toLocaleDateString('en-GB',{month:'long',year:'numeric'})),box);
  for(const day of ['M','T','W','T','F','S','S'])box.append(make('b','',day));
  for(let j=0;j<(new Date(y,m,1).getDay()+6)%7;j++)box.append(make('span'));
  for(let i=1;i<=new Date(y,m+1,0).getDate();i++)box.append(make('span',i===today.getDate()?'today':'',i));
}
dateButton.addEventListener('click',()=>{
  const was=cal.hidden;hideMenus();
  if(was){calendar();dateButton.setAttribute('aria-expanded','true');cal.hidden=false}
});
const stars=$('#stars'),rain=$('#rain');
let timer;
function effects(){
  clearInterval(timer);rain.hidden=true;stars.hidden=true;
  if(desktop.hidden||document.hidden||reduced.matches||pref.motion==='off')return;
  if(pref.theme!=='matrix'){
    stars.hidden=false;if(stars.childNodes.length)return;
    for(let i=0;i<54;i++){
      const dot=make('i');Object.assign(dot.style,{left:Math.random()*100+'%',top:Math.random()*47+'%',animationDelay:-Math.random()*8+'s'});
      stars.append(dot);
    }
    return;
  }
  rain.hidden=false;rain.width=innerWidth;rain.height=innerHeight;
  const ctx=rain.getContext('2d'),drops=Array.from({length:Math.ceil(innerWidth/23)},()=>Math.random()*innerHeight);
  timer=setInterval(()=>{
    ctx.clearRect(0,0,rain.width,rain.height);ctx.font='14px monospace';
    drops.forEach((y,i)=>{
      const x=i*23;
      for(let j=0;j<10;j++){
        ctx.fillStyle='rgba(88,245,153,'+(.38-j*.036)+')';ctx.fillText((i+j+Math.floor(y/100))%2,x,y-j*18);
      }
      drops[i]=y>rain.height+200?Math.random()*-200:y+6;
    });
  },95);
}
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(!desktop.hidden && Object.hasOwn(apps,id)){if(!lock.hidden){unlocked=true;setLock(false)}app(id)}});
document.addEventListener('appearance',effects);document.addEventListener('visibilitychange',effects);
reduced.addEventListener('change',syncPrefs);
window.addEventListener('resize',()=>{if(pref.theme==='matrix')effects()});
syncPrefs();tick();displayMode();
