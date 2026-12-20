'use strict';
// A closed, in-memory tree. No host file, process or network access.
function virtualDisk(){
  const home='/home/kuljit';
  const files=new Map([['/',null],['/home',null],[home,null]]);
  // Keep a pointer to the semantic source alongside each virtual text file.
  const sources=new Map();
  const extract=node=>node.textContent.trim().replace(/\s+/g,' ');
  function section(id){
    const root=document.getElementById(id);
    return all('h1,h2,h3,p,.location,.meta,li,dt,dd,summary,.contacts a',root).map(node=>{
      if(node.matches('summary'))return extract(node.querySelector('span'))+'  ('+extract(node.querySelector('time'))+')';
      if(node.matches('.contacts a'))return node.href.replace(/^mailto:/,'');
      if(node.matches('.location'))return node.textContent.trim().replace(/\s{2,}/g,' · ');
      if(node.matches('li'))return ' • '+extract(node);
      if(node.matches('dt,h3'))return '\n'+extract(node);
      return extract(node);
    }).join('\n').trim()
  }
  for(const id of ['about','experience','skills','education','projects','certs','contact']){
    const path=home+'/'+id+'.txt';
    files.set(path,section(id));sources.set(path,{id,node:document.getElementById(id)});
  }
  sources.set(home+'/achievements.txt',{id:'achievements'});
  files.set(home+'/achievements.txt',[extract($('#education .award')),extract($('#experience article:last-child li:nth-child(4)')),extract($('#projects details:nth-child(2) p:nth-child(2)'))].join('\n'));
  files.set(home+'/projects',null);
  const slugs=['usefulwindowsutils','quadcopter','sign-language','health-monitor','bluetooth-car'];
  all('#projects details').forEach((item,i)=>{
    const text=all('summary span, time, p, li',item).map(extract).join('\n');
    const path=home+'/projects/'+slugs[i]+'.txt';
    files.set(path,text);sources.set(path,{id:'project',node:item});
  });
  files.set(home+'/resume.pdf','PDF');
  files.set(home+'/.welcome','You found the hidden file. Try the commands coffee, penguin or sudo.');
  function normalize(path,cwd){
    if(path==='~'||path.startsWith('~/'))path=home+path.slice(1);
    const parts=path.startsWith('/')?[]:cwd.split('/').filter(Boolean);
    for(const bit of path.split('/')){
      if(!bit||bit==='.')continue;
      if(bit==='..')parts.pop();else parts.push(bit);
    }
    return '/'+parts.join('/');
  }
  function list(path,hidden=false){
    const prefix=path==='/'?'/':path+'/';
    return Array.from(files.keys()).filter(f=>f!==path&&f.startsWith(prefix)&&!f.slice(prefix.length).includes('/'))
      .map(f=>f.slice(prefix.length)+(files.get(f)===null?'/':''))
      .filter(n=>hidden||!n.startsWith('.')).sort();
  }
  return {home,files,normalize,list,sources};
}
