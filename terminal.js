'use strict';
function terminal(body,close){
  const disk=virtualDisk(),history=[],compact=!!body.closest('#phone');
  let cwd=disk.home,previous=cwd,cursor=0,draft='',lastTab='';
  const log=make('div','transcript'),line=make('form','input-line'),prefix=make('span','prompt'),input=make('input','command');
  log.tabIndex=0;log.setAttribute('role','log');log.setAttribute('aria-label','Command output');
  input.autocomplete='off';input.spellcheck=false;input.maxLength=1024;input.setAttribute('aria-label','Terminal command');
  input.setAttribute('autocapitalize','off');
  const toolbar=make('div','term-bar');
  const quick=['help','about','experience','skills','certs','projects','contact','theme','ls','history','clear'];
  toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','Quick commands');
  for(const [label,cmd] of compact?quick.map(k=>[k,k]):[['Help','help'],['Files','ls'],['History','history'],['Clear','clear']]){
    const b=make('button','',label);b.addEventListener('click',()=>{run(cmd);if(!compact)input.focus({preventScroll:true})});toolbar.append(b)
  }
  const area=make('div','shell-area');
  body.tabIndex=-1;line.append(prefix,input);
  if(compact){
    const send=make('button','submit-command');send.type='submit';send.append(icon('enter'));
    send.setAttribute('aria-label','Run command');line.append(send);
    input.enterKeyHint='send';input.placeholder='Type a command';
    area.append(log,toolbar,line);body.append(area);
  }else{area.append(log,line);body.append(toolbar,area)}
  area.addEventListener('click',e=>{
    if((!compact||e.target.closest('form'))&&!getSelection().toString()&&!e.target.closest('a,button'))input.focus({preventScroll:true});
  });
  // Only the transcript scrolls. Keep the start of long replies in view.
  function scroll(start){
    if(start?.parentElement===log){
      const offset=start.getBoundingClientRect().top-log.getBoundingClientRect().top;
      log.scrollTop+=offset-12;
    }else log.scrollTop=log.scrollHeight;
  }
  function appendOutput(node){
    log.append(node);
    while(log.children.length>180)log.firstChild.remove();
    return node;
  }
  function print(text='',cls=''){
    return appendOutput(make('div','out '+cls,text));
  }
  function prompt(node){
    const abbreviated=cwd===disk.home||cwd.startsWith(disk.home+'/')?'~'+cwd.slice(disk.home.length):cwd;
    const sign=catalog[pref.theme][1];
    if(compact||pref.theme!=='stealth'){
      node.replaceChildren(make('span','identity',compact?'':(pref.theme==='amber'?'KULJIT':'kuljit')+' '),make('span','where',abbreviated+' '),make('span','sign',sign+' '));
      return;
    }
    node.replaceChildren(make('span','branches','┌──('),make('span','identity','kuljit㉿portfolio'),make('span','branches',')─['),make('span','where',abbreviated),make('span','branches',']\n└─'),make('span','sign','$ '));
  }
  const help={
    help:'List commands, or use help <command>',man:'Show help for a command',welcome:'Show the greeting',
    whoami:'Show name and current role',about:'Read my profile',experience:'Show my roles and responsibilities',
    skills:'Show technical skills',certs:'Show certification plans and training',certifications:'Alias for certs',education:'Show education and languages',achievements:'Show selected achievements',
    projects:'Show the five projects',writeups:'Show publication details',contact:'Show email and profiles',socials:'List social links',email:'Show email address',resume:'Open the public résumé PDF',
    ls:'ls [-a] [path] — list files',tree:'tree [path] — list nested files',pwd:'Print the working directory',
    cd:'cd <folder> — change directory, ~ for home, - for previous',cat:'cat <file> — read text or open the PDF',
    echo:'echo <text> — display plain text',date:'Show your local date and time',history:'List this session’s commands',
    neofetch:'Show the simulated desktop and current viewport',open:'open <app> — launch a window',
    theme:'theme list | set <name> | random | auto [on|off] — change appearance',wallpaper:'Alias for theme',
    clear:'Clear the screen and keep history',exit:'Close Terminal'
  };
  const aliases={certifications:'certs',writeups:'projects',cv:'resume',settings:'settings'};
  const commands=Object.keys(help);
  const fail=message=>print(message,'err');
  const valueOf=node=>node.textContent.trim().replace(/\s+/g,' ');
  function result(title){
    const block=make('section','reply');
    block.append(make('h2','result-title',title));
    return block;
  }
  function entry(block,title,date){
    const item=make('div','entry'),head=make('div','entry-head');
    head.append(make('h3','entry-title',title));
    if(date)head.append(make('span','entry-date',date));
    item.append(head);block.append(item);return item;
  }
  function rows(parent,pairs){
    const list=make('dl','pairs');
    for(const [label,value] of pairs){
      const row=make('div'),definition=make('dd');
      if(typeof value==='string')definition.textContent=value;else definition.append(value);
      row.append(make('dt','',label),definition);list.append(row);
    }
    parent.append(list);
  }
  function points(parent,items){
    if(!items.length)return;
    const list=make('ul','points');
    for(const line of items)list.append(make('li','',line));
    parent.append(list);
  }
  function describe(parent,source){
    for(const el of all('p,ul',source)){
      if(el.matches('ul'))points(parent,all('li',el).map(valueOf));
      else parent.append(make('p',el.className,valueOf(el)));
    }
  }
  function project(block,source){
    const item=entry(block,valueOf(source.querySelector('summary span')),valueOf(source.querySelector('time')));
    describe(item,source);
  }
  function links(key){
    const pairs=[];
    for(const a of all('#contact a')){
      const email=a.href.startsWith('mailto:');
      if((key==='email'&&!email)||(key==='socials'&&email))continue;
      const link=a.cloneNode(false);link.textContent=a.href.replace(/^mailto:/,'');
      pairs.push([valueOf(a.querySelector('small')),link]);
    }
    const block=result(key==='socials'?'Social profiles':'Contact');
    rows(block,pairs);appendOutput(block);
  }
  // Commands and cat share this renderer. Only the original résumé DOM supplies markup.
  function readFile(path){
    const source=disk.sources.get(path);
    if(!source){print(disk.files.get(path));return}
    const {id,node}=source;
    if(id==='contact')return links('contact');
    const block=result(node?.querySelector('h2')?.textContent||
      ({about:'About me',project:'Project',achievements:'Achievements'})[id]);
    switch(id){
      case 'experience':case 'education':
        for(const article of all('article',node)){
          const item=entry(block,valueOf(article.querySelector('h3')),valueOf(article.querySelector('.meta')));
          describe(item,article);
        }
        if(id==='education'){
          const item=entry(block,valueOf(all('h3',node).at(-1)));
          item.append(make('p','',valueOf(all('p',node).at(-1))));
        }
        break;
      case 'projects':
        for(const details of all('details',node))project(block,details);
        break;
      case 'project':project(block,node);break;
      case 'skills':
        for(const group of all('.groups div',node)){
          entry(block,valueOf(group.querySelector('dt'))).append(make('p','',valueOf(group.querySelector('dd'))));
        }
        break;
      case 'certs':{
        const titles=all('h3',node);
        const plans=entry(block,valueOf(titles[0]));
        const planned=all('li span',node).map(label=>Array.from(label.childNodes)
          .map(part=>part.textContent??String(part)).join(' ').replace(/\s+/g,' ').trim());
        points(plans,planned);
        entry(block,valueOf(titles[1])).append(make('p','',valueOf(node.querySelector('p'))));
        break;
      }
      case 'achievements':points(block,disk.files.get(path).split('\n'));break;
      case 'about':{
        const item=entry(block,valueOf(node.querySelector('h1')));
        item.append(make('p','subtitle',valueOf(node.querySelector('.headline'))),
          make('p','detail',node.querySelector('.location').textContent.trim().replace(/\s{2,}/g,' · ')),
          make('p','',valueOf(node.querySelector('.bio'))));
        break;
      }
    }
    appendOutput(block);
  }
  const read=id=>readFile(disk.home+'/'+id+'.txt');
  function greeting(){
    const block=result('Kuljit Singh');
    block.append(make('p','subtitle','Security portfolio'),make('p','hint','Try help, experience or projects. Tab completes names. ↑ ↓ recall commands.'));
    appendOutput(block);
  }
  const groups=[
    ['Portfolio','whoami about experience projects skills certs education achievements writeups resume contact socials email'],
    ['Files and apps','ls tree pwd cd cat open'],
    ['Appearance and session','theme neofetch history date echo clear exit'],
    ['Help and aliases','help man welcome certifications wallpaper']
  ];
  function manual(arg){
    if(arg&&!Object.hasOwn(help,arg)){fail('No manual for '+arg+'. Try help.');return}
    const block=result(arg?'Command guide':'Available commands');
    if(arg)rows(block,[[arg,help[arg]]]);
    else{
      for(const [title,keys] of groups){
        const group=entry(block,title);
        rows(group,keys.split(' ').map(k=>[k,help[k]]));
      }
      block.append(make('p','hint','Tab completes names. Ctrl+L clears. Page Up and Page Down scroll. Esc leaves the prompt.'));
    }
    appendOutput(block);
  }
  function themeOutput(args){
    if(args.length&&args[0].toLowerCase()!=='list'){
      const message=Scenes.command(args);print(message,message.startsWith('Unknown')?'err':'identity');return;
    }
    const block=result('Themes');
    block.append(make('p','subtitle','Current theme · '+catalog[pref.theme][0]));
    rows(block,themeIds.map(id=>[id,catalog[id][0]]));
    block.append(make('p','hint','Try theme set <name>, theme random or theme auto.'));
    appendOutput(block);
  }
  function openApp(id){
    if(!Object.hasOwn(apps,id)){fail('Apps: '+Object.keys(apps).join(', '));return}
    print('Opening '+apps[id].name+'…','quiet');app(id,input);
  }
  function tree(path,level=0){
    for(const name of disk.list(path)){
      print('  '.repeat(level)+'· '+name,name.endsWith('/')?'identity':'');
      if(name.endsWith('/'))tree(disk.normalize(name,path),level+1);
    }
  }
  function evaluate(raw){
    const [name,...args]=raw.split(/\s+/),cmd=name.toLowerCase(),arg=args[0]||'';
    const resolve=p=>disk.normalize(p,cwd);
    switch(cmd){
      case 'help':case 'man':
        manual(arg);break;
      case 'welcome':greeting();break;
      case 'whoami':{
        const block=result($('#about h1').textContent);
        block.append(make('p','subtitle',$('#about .headline').textContent+' at Saint-Gobain'));
        appendOutput(block);break;
      }
      case 'experience':case 'about':case 'projects':case 'skills':case 'education':case 'certs':case 'achievements':read(cmd);break;
      case 'certifications':read('certs');break;
      case 'writeups':{
        const block=result('Writeups'),paper=$('#projects details:nth-child(2)');
        const item=entry(block,valueOf(paper.querySelector('summary span')),valueOf(paper.querySelector('time')));
        item.append(make('p','',valueOf(paper.querySelector('p:nth-child(2)'))));
        block.append(make('p','hint','Use projects to read all five project summaries.'));
        appendOutput(block);break;
      }
      case 'socials':case 'email':case 'contact':links(cmd);break;
      case 'resume':openApp('resume');break;
      case 'open':openApp(Object.hasOwn(aliases,arg)?aliases[arg]:arg);break;
      case 'pwd':print(cwd);break;
      case 'cd':{
        const path=arg==='-'?previous:resolve(arg||'~');
        if(disk.files.get(path)!==null){fail('No such directory: '+arg+'. Try ls.');break}
        previous=cwd;cwd=path;break;
      }
      case 'ls':case 'tree':{
        const target=args.find(p=>!p.startsWith('-'))||'.',path=resolve(target);
        if(!disk.files.has(path))fail('No such path: '+target);
        else if(disk.files.get(path)!==null)print(target);
        else if(cmd==='tree'){print(path,'identity');tree(path)}
        else{
          const list=make('div','file-list');
          for(const name of disk.list(path,args.some(p=>/^-[al]*a[al]*$/.test(p)))){
            list.append(make('span',name.endsWith('/')?'folder':name.endsWith('.pdf')?'pdf-file':'',name));
          }
          appendOutput(list);
        }
        break;
      }
      case 'cat':
        if(!arg)fail('Usage: cat <file>. Try cat ~/about.txt');
        for(const f of args){
          const path=resolve(f),value=disk.files.get(path);
          if(value===undefined)fail('File not found: '+f+'. Try ls.');
          else if(value===null)fail(f+' is a folder. Use cd '+f);
          else if(value==='PDF')openApp('resume');
          else readFile(path)
        }
        break;
      case 'echo':print(raw.slice(name.length).trimStart().replace(/^(["'])(.*)\1$/,'$2'));break;
      case 'date':print(new Date().toString());break;
      case 'history':{
        const block=result('Command history');
        rows(block,history.map((line,i)=>[String(i+1),line]));
        block.classList.add('history-list');appendOutput(block);break;
      }
      case 'theme':case 'wallpaper':themeOutput(args);break;
      case 'neofetch':{
        const block=result('kuljit@portfolio'),banner=make('div','fetch');
        banner.append(icon('ks'));
        rows(banner,[['OS','Kali-inspired web desktop'],['Shell','Portfolio simulator'],['Theme',catalog[pref.theme][0]],
          ['Display',innerWidth+' × '+innerHeight],['Location','Mumbai, India']]);
        block.append(banner);appendOutput(block);break;
      }
      case 'sudo':print('Nice try. This desktop runs on curiosity, with no root access.','identity');break;
      case 'coffee':print('☕  Brewing…  Permission granted to take a break.','identity');break;
      case 'penguin':print('A small penguin waves from the other side of the lake. 🐧','identity');break;
      case 'clear':log.replaceChildren();break;
      case 'exit':close();break;
      default:{
        const hint=commands.find(c=>c.startsWith(cmd.slice(0,3)));
        fail('Unknown command “'+name+'”. '+(hint?'Did you mean '+hint+'? ':'')+'Type help to see commands.');
      }
    }
  }
  function run(raw){
    input.value='';draft='';lastTab='';raw=raw.trim();
    let prev;
    if(raw){
      prev=prefix.cloneNode(true);prev.append(make('span','entered',raw));appendOutput(prev);
      history.push(raw);if(history.length>150)history.shift();cursor=history.length;
      evaluate(raw);
    }
    prompt(prefix);scroll(prev)
  }
  function complete(e){
    const head=input.value.slice(0,input.selectionStart),tail=input.value.slice(input.selectionEnd);
    if(!head||e.shiftKey)return;
    const split=head.lastIndexOf(' ')+1,token=head.slice(split),cmd=head.split(' ')[0];
    let choices=commands;
    if(split){
      if(cmd==='open')choices=Object.keys(apps);
      else if(['theme','wallpaper'].includes(cmd))choices=/^(theme|wallpaper) set /.test(head)?themeIds:['set','auto','list','random',...themeIds];
      else if(cmd==='man'||cmd==='help')choices=commands;
      else if(['ls','cat','cd','tree'].includes(cmd)){
        const dir=token.slice(0,token.lastIndexOf('/')+1);
        choices=disk.list(disk.normalize(dir||'.',cwd),token.split('/').pop().startsWith('.'))
          .filter(n=>cmd!=='cd'||n.endsWith('/')).map(n=>dir+n);
        if(token==='~')choices=['~/'];
      }else return;
    }
    const matches=choices.filter(c=>c.startsWith(token));
    if(!matches.length||lastTab===head)return;
    e.preventDefault();
    let part=matches[0];
    while(!matches.every(m=>m.startsWith(part)))part=part.slice(0,-1);
    if(matches.length>1){print(matches.join('   '),'quiet');scroll()}
    else if(!part.endsWith('/')&&!tail)part+=' ';
    const value=head.slice(0,split)+part;input.value=value+tail;input.setSelectionRange(value.length,value.length);
    lastTab=matches.length===1&&part.endsWith('/')?'':value;
  }
  line.addEventListener('submit',e=>{e.preventDefault();run(input.value)});
  input.addEventListener('input',()=>{lastTab='';cursor=history.length});
  input.addEventListener('keydown',e=>{
    if(e.key==='Tab')return complete(e);
    if(e.altKey)return;
    if(e.key==='PageUp'||e.key==='PageDown'){
      e.preventDefault();log.scrollTop+=(e.key==='PageUp'?-1:1)*log.clientHeight*.85;return;
    }
    if(e.key==='Escape'){e.preventDefault();toolbar.querySelector('button').focus();return}
    if(e.ctrlKey&&e.key.toLowerCase()==='l'){e.preventDefault();log.replaceChildren();return}
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();if(cursor===history.length)draft=input.value;
    cursor=Math.max(0,Math.min(history.length,cursor+(e.key==='ArrowUp'?-1:1)));
    input.value=history[cursor]??draft;input.setSelectionRange(input.value.length,input.value.length);lastTab=''
  });
  const refresh=()=>{prompt(prefix);line.classList.toggle('short-prompt',compact||pref.theme!=='stealth')};
  document.addEventListener('appearance',refresh);
  greeting();refresh();
  return ()=>document.removeEventListener('appearance',refresh);
}
