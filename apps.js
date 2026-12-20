'use strict';
const $ = s=>document.querySelector(s);
const all=(s,node=document)=>Array.from(node.querySelectorAll(s));
const apps={
  about:{name:'About Me',w:676,h:535},
  experience:{name:'Experience',w:702,h:630},
  projects:{name:'Projects',w:740,h:626},
  skills:{name:'Skills',w:726,h:590},
  certs:{name:'Certifications',w:582,h:418},
  education:{name:'Education',w:620,h:506},
  contact:{name:'Contact',w:500,h:423},
  resume:{name:'Résumé',w:810,h:860},
  terminal:{name:'Terminal',w:780,h:504},
  settings:{name:'Settings',w:520,h:530}
};
function make(tag,cls,text){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!==undefined)el.textContent=text;
  return el;
}
function icon(name) {
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');
  svg.classList.add('ico');svg.setAttribute('aria-hidden','true');use.setAttribute('href','#i-'+name);
  svg.append(use);return svg;
}
let messageTimer;
function notify(message){
  clearTimeout(messageTimer);$('#notice').textContent=message;
  messageTimer=setTimeout(()=>$('#notice').textContent='',2600);
}
const options={theme:{blue:'Kali Blue',matrix:'Matrix',red:'Red Team'},wall:{alpine:'Alpine',contour:'Contours',plain:'Midnight'},motion:{on:'On',off:'Off'}};
const defaults={theme:'blue',wall:'alpine',motion:'on'};
const pref={...defaults};
try {
  const saved=JSON.parse(localStorage.getItem('kuljit.settings')||'{}');
  for(const k of Object.keys(pref)) if(Object.hasOwn(options[k],saved[k])) pref[k]=saved[k];
} catch {}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function syncPrefs(){
  Object.assign(document.documentElement.dataset,pref);
  for(const box of all('[data-option]')){
    for(const b of all('button',box)) b.setAttribute('aria-pressed',String(b.dataset.value===pref[box.dataset.option]));
  }
  for(const box of all('.settings input')) {box.checked=pref.motion==='on'&&!reduced.matches;box.disabled=reduced.matches}
  try {localStorage.setItem('kuljit.settings',JSON.stringify(pref))}catch{}
  document.dispatchEvent(new Event('appearance'));
}
function setOption(key,val){
  if(!Object.hasOwn(options,key)||!Object.hasOwn(options[key],val))return false;
  pref[key]=val;syncPrefs();return true;
}
function settings(body){
  const root=make('section','settings');body.append(root);
  for(const [key,title] of [['theme','Colour theme'],['wall','Wallpaper']]){
    const field=make('fieldset'),row=make('div','choices');row.dataset.option=key;
    field.append(make('legend','',title),row);root.append(field);
    for(const [value,label] of Object.entries(options[key])){
      const b=make('button');b.dataset.value=value;b.append(make('i'),document.createTextNode(label));
      b.addEventListener('click',()=>setOption(key,value));row.append(b);
    }
  }
  const motion=make('label'),input=make('input');input.type='checkbox';
  input.addEventListener('change',()=>setOption('motion',input.checked?'on':'off'));
  motion.append(input,'Wallpaper motion and transitions');root.append(motion);
  if(reduced.matches)root.append(make('p','', 'Reduced motion is enabled on this device.'));
  const tips=make('details');tips.append(make('summary','','Keyboard shortcuts'),
    make('p','','Alt + arrows move a window. Hold Shift as well to resize it. Alt + F9 minimizes and Alt + F10 maximizes or restores.'),
    make('p','','Press Esc to dismiss menus. Use Tab to reach controls and Enter to activate them. In the terminal, use Ctrl + L to clear and Esc to leave the prompt.'));
  const actions=make('div','actions'),reset=make('button','secondary','Reset appearance');
  reset.addEventListener('click',()=>{Object.assign(pref,defaults);syncPrefs();notify('Default appearance restored')});
  actions.append(reset);root.append(tips,actions);syncPrefs();
}
function renderApp(id,body,close){
  body.setAttribute('aria-label',apps[id].name+' content');
  if(id==='settings')return settings(body);
  if(id==='terminal')return terminal(body,close);
  const section=document.getElementById(id).cloneNode(true);
  section.removeAttribute('id');section.classList.add(id);
  if(id==='resume'){
    const pdf=make('iframe');pdf.title='Public résumé of Kuljit Singh';pdf.src=section.querySelector('a').getAttribute('href')+'#view=FitH';
    section.append(pdf);
  }
  body.append(section);
}
