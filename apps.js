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
  settings:{name:'Settings',w:610,h:668}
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
function renderApp(id,body,close){
  body.setAttribute('aria-label',apps[id].name+' content');
  if(id==='settings')return settings(body);
  if(id==='terminal')return terminal(body,close);
  const section=document.getElementById(id).cloneNode(true);
  section.removeAttribute('id');section.classList.add(id);
  if(id==='resume'&&!body.closest('#phone')){
    const pdf=make('iframe');pdf.title='Public résumé of Kuljit Singh';pdf.src=section.querySelector('a').getAttribute('href')+'#view=FitH';
    section.append(pdf);
  }
  body.append(section);
}
