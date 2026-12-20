'use strict';
// Window positions are relative to the work area below the panel.
function createManager(host, taskbar, apps, render) {
  const records = new Map();
  let z = 0, current, gesture, cascade = 0, hiddenSet = [];
  const area = () => ({w:host.clientWidth,h:host.clientHeight});
  const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  function fit(rect) {
    const {w,h}=area();
    const width=clamp(rect.w,358,w), height=clamp(rect.h,228,h);
    return {w:width,h:height,x:clamp(rect.x,0,w-width),y:clamp(rect.y,0,h-height)};
  }
  function place(rec) {
    const {w,h}=area();
    if(!w || !h) return;
    if(!rec.max) rec.box=fit(rec.box);
    const b=rec.max ? {x:0,y:0,w,h} : rec.box;
    Object.assign(rec.el.style,{left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px'});
  }
  function focus(rec, keyboard=false) {
    if(!rec) {current=null;return}
    if(current!==rec){
      current?.el.classList.remove('focused');
      current?.task.classList.remove('active');
      current?.task.setAttribute('aria-pressed','false');
      current=rec;
      rec.el.style.zIndex=++z;
      rec.el.classList.add('focused');
      rec.task.classList.add('active');
      rec.task.setAttribute('aria-pressed','true');
    }
    rec.el.hidden=false;
    if(keyboard) (rec.el.querySelector('.command') || rec.body).focus({preventScroll:true});
  }
  function next(rec) {
    rec.el.classList.remove('focused');
    rec.task.classList.remove('active');
    rec.task.setAttribute('aria-pressed','false');
    if(current!==rec) return;
    current=null;
    const top=[...records.values()].filter(r=>!r.el.hidden).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex)[0];
    if(top) focus(top,true);
    else if(rec.opener?.isConnected && rec.opener.offsetWidth) rec.opener.focus({preventScroll:true});
    else document.getElementById('launch').focus();
  }
  function hide(rec) {rec.el.hidden=true;next(rec)}
  function close(rec){
    records.delete(rec.id);
    rec.cleanup?.();
    rec.el.remove();rec.task.remove();
    document.querySelectorAll('#dock [data-app="'+rec.id+'"]').forEach(node=>node.classList.remove('running'));
    next(rec);
  }
  function maximize(rec){
    rec.max=!rec.max;
    rec.el.classList.toggle('maximized',rec.max);
    const b=rec.el.querySelector('[data-win=max]');
    b.title=rec.max?'Restore':'Maximize';b.setAttribute('aria-label',b.title);
    b.replaceChildren(icon(rec.max?'restore':'max'));place(rec);
  }
  function begin(e,rec,dir) {
    if(rec.max || e.button!==0 || e.target.closest('button') || gesture) return;
    e.preventDefault();focus(rec);
    gesture={rec,dir,x:e.clientX,y:e.clientY,box:{...rec.box},pid:e.pointerId};
    rec.el.setPointerCapture(e.pointerId);
    host.classList.add('moving');
  }
  host.addEventListener('pointermove',e=>{
    if(!gesture || gesture.pid!==e.pointerId)return;
    const {rec,box:b,dir}=gesture;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    const {w,h}=area();
    if(dir==='move')rec.box={...b,x:b.x+dx,y:b.y+dy};
    else {
      let left=b.x,right=b.x+b.w,top=b.y,bottom=b.y+b.h;
      if(dir.includes('e'))right=clamp(right+dx,left+358,w);
      if(dir.includes('s'))bottom=clamp(bottom+dy,top+228,h);
      if(dir.includes('w'))left=clamp(left+dx,0,right-358);
      if(dir.includes('n'))top=clamp(top+dy,0,bottom-228);
      rec.box={x:left,y:top,w:right-left,h:bottom-top};
    }
    place(rec);
  });
  function end(){gesture=null;host.classList.remove('moving')}
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>host.addEventListener(name,end));
  function open(id,opener=document.activeElement) {
    if(!Object.hasOwn(apps,id))return;
    if(records.has(id)){focus(records.get(id),true);return records.get(id)}
    const spec=apps[id],{w,h}=area();
    const el=document.getElementById('windowTemplate').content.firstElementChild.cloneNode(true);
    const title=el.querySelector('.titlebar'),body=el.querySelector('.win-body');
    el.dataset.window=id;el.setAttribute('aria-label',spec.name);
    title.querySelector('.win-name').append(icon(id),document.createTextNode(spec.name));
    const task=document.createElement('button'),label=document.createElement('span');
    label.textContent=spec.name;task.title=spec.name;task.setAttribute('aria-label',spec.name);task.append(icon(id),label);taskbar.append(task);
    const offset=records.size?(++cascade%5)*24:0;
    const width=Math.min(spec.w,w-128),height=Math.min(spec.h,h-93);
    const box={x:Math.min(w-width-8,Math.round(Math.max(116,(w-width)*.44)+offset)),y:Math.min(h-height-80,Math.round((h-75-height)/2+offset)),w:width,h:height};
    const rec={el,body,task,id,opener,box,max:false};
    records.set(id,rec);host.append(el);
    el.addEventListener('pointerdown',()=>focus(rec),true);
    el.addEventListener('focusin',()=>focus(rec));
    title.addEventListener('pointerdown',e=>begin(e,rec,'move'));
    title.addEventListener('dblclick',e=>{if(!e.target.closest('button')) maximize(rec)});
    for(const dir of ['n','e','s','w','ne','se','nw','sw']){
      const handle=document.createElement('div');handle.className='handle '+dir;
      handle.addEventListener('pointerdown',e=>begin(e,rec,dir));el.append(handle);
    }
    title.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
      ({min:hide,max:maximize,close})[b.dataset.win](rec)
    }));
    task.addEventListener('click',()=>current===rec?hide(rec):focus(rec,true));
    document.querySelectorAll('#dock [data-app="'+id+'"]').forEach(node=>node.classList.add('running'));
    place(rec);rec.cleanup=render(id,body,()=>close(rec));focus(rec,true);return rec;
  }
  function showDesktop(){
    const all=[...records.values()].filter(r=>!r.el.hidden).sort((a,b)=>a.el.style.zIndex-b.el.style.zIndex);
    if(all.length){hiddenSet=all;all.forEach(hide)}
    else {hiddenSet.filter(r=>records.has(r.id)).forEach(r=>focus(r,true));hiddenSet=[]}
  }
  function key(e){
    if(!current || !e.altKey)return;
    if(e.key==='F4')return;
    else if(e.key==='F9')hide(current);
    else if(e.key==='F10')maximize(current);
    else if(e.key.startsWith('Arrow')&&!current.max){
      const horizontal=['ArrowLeft','ArrowRight'].includes(e.key);
      const delta=['ArrowLeft','ArrowUp'].includes(e.key)?-20:20;
      const prop=e.shiftKey?(horizontal?'w':'h'):(horizontal?'x':'y');
      current.box[prop]+=delta;place(current)
    }else return;
    e.preventDefault()
  }
  const fitAll=()=>records.forEach(place);
  new ResizeObserver(fitAll).observe(host);
  window.addEventListener('blur',()=>{
    const rec=[...records.values()].find(r=>r.el.contains(document.activeElement));
    if(rec)focus(rec)
  });
  return {open,showDesktop,key,fitAll,hasWindows:()=>records.size>0,active:()=>current,focus};
}
