'use strict';
// Keep app DOM (including terminal history) when returning to the launcher.
function phoneUI(){
  const phone=$('#phone'),home=$('#home'),screens=$('#screens'),menu=$('#contextMenu');
  const cache=new Map(),stack=[];
  let current='',chosen='',pressTimer,touch,consumed=false,leaveTimer;
  for(const [target,ids] of [['grid',['about','experience','projects','skills','certs','education']],['favorites',['terminal','resume','contact','settings']]]){
    const nav=document.getElementById(target);
    for(const id of ids){
      const b=appButton(id);b.setAttribute('aria-haspopup','dialog');
      b.setAttribute('aria-description','Hold or use Shift and F10 for more options.');
      if(id==='certs'){b.querySelector('span').textContent='Certs';b.setAttribute('aria-label','Certs · Certifications')}
      nav.append(b);
    }
  }
  function create(id){
    const page=make('section','screen'),bar=make('header','appbar'),back=make('button'),title=make('h1','',apps[id].name);
    page.dataset.window=id;
    page.setAttribute('aria-label',apps[id].name);
    back.setAttribute('aria-label','Back');back.append(icon('back'));back.addEventListener('click',goBack);
    const menuButton=make('button');menuButton.setAttribute('aria-label','App actions');menuButton.setAttribute('aria-haspopup','dialog');
    menuButton.append(icon('menu'));menuButton.addEventListener('click',()=>context(id));
    bar.append(back,title,menuButton);
    const body=make('div','win-body');body.tabIndex=0;page.append(bar,body);screens.append(page);
    const cleanup=renderApp(id,body,()=>{cleanup?.();cache.delete(id);page.remove();goBack()});
    if(id==='resume'){
      const view=make('button','secondary','Quick view');view.dataset.action='read';
      body.querySelector('.actions').append(view);
      const excerpt=make('div','resume-preview');
      for(const key of ['about','experience','skills','certs','education','contact']){
        const section=document.getElementById(key).cloneNode(true);section.removeAttribute('id');
        if(key==='about'){section.querySelector('.actions').remove();section.querySelector('.metrics').remove()}
        excerpt.append(section);
      }
      body.querySelector('.resume').append(excerpt);
    }
    cache.set(id,page);return page;
  }
  function open(id,push=true){
    if(!Object.hasOwn(apps,id)||phone.hidden)return;
    clearTimeout(leaveTimer);
    if(push&&id!==current){
      stack.push(current);history.pushState({mobileApp:id},'','#'+id);
    }
    current=id;
    screens.inert=false;home.hidden=true;$('#status').hidden=true;screens.hidden=false;screens.classList.remove('leaving');
    const page=cache.get(id)||create(id);
    for(const item of cache.values())item.hidden=item!==page;
    page.querySelector('.appbar button').focus({preventScroll:true});
  }
  function showHome(){
    const last=current;current='';stack.length=0;
    screens.inert=true;
    $('#status').hidden=false;home.hidden=false;
    function done(){screens.hidden=true;screens.classList.remove('leaving')}
    if(last&&!phone.hidden&&root.dataset.motion!=='off'){
      screens.classList.add('leaving');leaveTimer=setTimeout(done,185);
    }else done();
    if(last&&!phone.hidden)home.querySelector('[data-app="'+last+'"]')?.focus({preventScroll:true});
  }
  function goBack(){
    if(!current)return;
    if(history.state?.mobileApp===current&&stack.length){history.back();return}
    history.replaceState(null,'',location.pathname+location.search);showHome();
  }
  function restore(){
    if(phone.hidden)return;
    const key=location.hash.slice(1);
    if(stack.length&&stack[stack.length-1]===key)stack.pop();
    if(Object.hasOwn(apps,key))open(key,false);else showHome();
  }
  function context(id){
    chosen=id;$('#menuTitle').textContent=apps[id].name;
    $('#openChosen').textContent=id===current?'Home':'Open '+apps[id].name;
    menu.showModal();
  }
  $('#openChosen').addEventListener('click',()=>{
    menu.close();
    if(chosen===current){history.replaceState(null,'',location.pathname+location.search);showHome()}
    else open(chosen);
  });
  $('#copyChosen').addEventListener('click',async()=>{
    menu.close();
    const url=new URL(location.href);url.hash=chosen;
    try{await navigator.clipboard.writeText(url.href);notify('App link copied')}
    catch{notify('Link unavailable. Open the app and copy the address.')}
  });
  home.addEventListener('contextmenu',e=>{
    const b=e.target.closest('[data-app]');if(!b)return;
    e.preventDefault();clearTimeout(pressTimer);if(!menu.open)context(b.dataset.app);
  });
  home.addEventListener('click',e=>{
    if(consumed&&e.detail){e.stopPropagation();e.preventDefault()}consumed=false;
  },true);
  phone.addEventListener('pointerdown',e=>{
    consumed=false;clearTimeout(pressTimer);touch=null;
    if(!e.isPrimary||e.button!==0)return;
    const b=e.target.closest('#home [data-app]');
    if(b)pressTimer=setTimeout(()=>{consumed=true;context(b.dataset.app)},540);
    if(b||(current&&e.pointerType==='touch'&&e.clientX<50&&!e.target.closest('button,a,input,.term-bar'))){
      touch={x:e.clientX,y:e.clientY,b,id:e.pointerId};
    }
  });
  phone.addEventListener('pointermove',e=>{
    if(touch?.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>10)clearTimeout(pressTimer);
  });
  phone.addEventListener('pointerup',e=>{
    clearTimeout(pressTimer);
    if(touch?.id===e.pointerId&&!touch.b&&e.clientX-touch.x>78&&Math.abs(e.clientY-touch.y)<48)goBack();
    touch=null;
  });
  phone.addEventListener('pointercancel',()=>{clearTimeout(pressTimer);touch=null});
  phone.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.defaultPrevented)goBack();
    if(e.shiftKey&&e.key==='F10'&&e.target.closest('#home [data-app]')){
      e.preventDefault();context(e.target.closest('[data-app]').dataset.app);
    }
  });
  function fit(){
    const v=window.visualViewport;
    if(!v||phone.hidden)return;
    if(v.scale!==1){phone.style.height='';phone.style.top='';return}
    const log=screens.querySelector('.screen:not([hidden]) .transcript');
    const atEnd=log&&log.scrollHeight-log.scrollTop-log.clientHeight<35;
    phone.style.height=v.height+'px';phone.style.top=v.offsetTop+'px';
    if(atEnd)log.scrollTop=log.scrollHeight;
  }
  // Only subscribe while the status bar is visible. Readings stay in this tab.
  const power=$('#power'),meter=power.querySelector('.battery span');
  let battery=null,loadingBattery=false,unavailable=false;
  function updateBattery(){
    const {level,charging}=battery;
    if(!Number.isFinite(level)||level<0||level>1){power.hidden=true;return}
    const percent=Math.round(level*100);
    const state=charging?(level===1?'Fully charged':'Charging'):'On battery';
    power.dataset.state=charging?'charging':level<=.2?'low':'normal';
    power.querySelector('.power-value').textContent=percent+'%';
    power.querySelector('.ico').toggleAttribute('hidden',!charging);
    meter.style.width=percent+'%';
    power.title=state+' · '+percent+'%';
    power.setAttribute('aria-label',power.title);
    power.hidden=false;
  }
  async function syncBattery(){
    const visible=!document.hidden&&!phone.hidden&&!home.hidden;
    if(!visible){
      battery?.removeEventListener('levelchange',updateBattery);
      battery?.removeEventListener('chargingchange',updateBattery);
      power.hidden=true;return;
    }
    if(unavailable||loadingBattery||typeof navigator.getBattery!=='function')return;
    if(!battery){
      loadingBattery=true;
      try{battery=await navigator.getBattery();if(!battery)unavailable=true}
      catch{unavailable=true}
      finally{loadingBattery=false}
      return syncBattery();
    }
    battery.addEventListener('levelchange',updateBattery);
    battery.addEventListener('chargingchange',updateBattery);
    updateBattery();
  }
  document.addEventListener('visibilitychange',syncBattery);
  const observer=new MutationObserver(syncBattery);
  for(const el of [phone,home])observer.observe(el,{attributes:true,attributeFilter:['hidden']});
  window.visualViewport?.addEventListener('resize',fit);
  window.visualViewport?.addEventListener('scroll',fit);
  return {open,restore,fit,active:()=>current};
}
