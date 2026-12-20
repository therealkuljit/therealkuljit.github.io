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
const phone=$('#phone'),mobile=phoneUI();
let readMode=location.hash==='#quick',unlocked=false;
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
  const use=media.matches&&!readMode,small=!media.matches&&!readMode;
  desktop.hidden=!use;reader.hidden=!readMode;phone.hidden=!small;$('#sky').hidden=readMode;
  document.body.classList.toggle('desktop-on',use);
  root.classList.toggle('phone-on',small);
  root.classList.toggle('reading',readMode);
  $('[data-action=desktop]').hidden=false;
  if(use){
    manager.fitAll();
    const key=location.hash.slice(1);
    const direct=Object.hasOwn(apps,key);
    if(direct)unlocked=true;
    setLock(!unlocked);
    if(direct)manager.open(key,launch);
  }else hideMenus();
  if(small){mobile.fit();mobile.restore()}
  Scenes.resume(true);
}
function app(id,opener){
  hideMenus();
  return phone.hidden?manager.open(id,opener):mobile.open(id);
}
function viaReader(){
  const key=media.matches?manager.active()?.id:mobile.active();
  readMode=true;history.pushState({quick:true},'','#quick');displayMode();
  const section=Object.hasOwn(apps,key)&&reader.querySelector('#'+key)||$('#about');
  section.setAttribute('tabindex','-1');section.focus({preventScroll:true});
  if(section.id==='about')window.scrollTo(0,0);else section.scrollIntoView();
}
function route(){
  if(history.state?.quick||location.hash==='#quick'){
    readMode=true;displayMode();
    const dest=document.getElementById(location.hash.slice(1));
    if(dest&&reader.contains(dest))dest.scrollIntoView();else window.scrollTo(0,0);
    return;
  }
  if(readMode){
    readMode=false;displayMode();return;
  }
  if(!phone.hidden){mobile.restore();return}
  const key=location.hash.slice(1);
  if(Object.hasOwn(apps,key)){unlocked=true;setLock(false);app(key)}
}
window.addEventListener('hashchange',route);
media.addEventListener('change',()=>{
  if($('#contextMenu').open)$('#contextMenu').close();
  displayMode();
});
$('#unlock').addEventListener('click',()=>setLock(false));
$('#lockBtn').addEventListener('click',()=>{history.replaceState(null,'',location.pathname+location.search);unlocked=false;setLock(true)});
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
  const anchor=e.target.closest('#reader a[href^="#"]');
  if(anchor&&readMode&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
    const section=document.getElementById(anchor.hash.slice(1));
    if(section){
      e.preventDefault();
      history.pushState({quick:true},'',anchor.hash);
      section.setAttribute('tabindex','-1');section.focus({preventScroll:true});section.scrollIntoView();
      return;
    }
  }
  const b=e.target.closest('[data-app],[data-action]');if(!b)return;
  if(b.dataset.app&&!readMode&&!e.ctrlKey&&!e.metaKey){e.preventDefault();app(b.dataset.app,b)}
  if(b.dataset.action==='read')viaReader();
  if(b.dataset.action==='desktop'){
    history.replaceState(null,'',location.pathname+location.search);
    readMode=false;unlocked=true;displayMode();
    if(media.matches&&!manager.hasWindows())app('about',launch);
    else if(!media.matches)$('#home .quick').focus({preventScroll:true});
  }
  if(b.dataset.action==='copy'){
    const email=$('#contact [href^=mailto]').href.slice(7);
    try{await navigator.clipboard.writeText(email);notify('Email address copied')}
    catch{const range=new Range();range.selectNodeContents(b.previousElementSibling.querySelector('span').lastChild);getSelection().removeAllRanges();getSelection().addRange(range);notify('Email selected. Use Ctrl+C or Copy.')}
  }
});
$('[data-action=copy]').hidden=false;
document.addEventListener('keydown',e=>{
  if(desktop.hidden||e.defaultPrevented||document.querySelector('dialog[open]'))return;
  if(!lock.hidden){
    if(e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();setLock(false)}
    if(e.key==='Tab'){
      e.preventDefault();const btns=all('#lock button');
      btns[(btns.indexOf(document.activeElement)+(e.shiftKey?-1:1)+btns.length)%btns.length].focus()
    }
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
  $('[data-time=mobile]').textContent=clock;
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
tick();displayMode();
