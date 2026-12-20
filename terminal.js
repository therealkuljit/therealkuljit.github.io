'use strict';
function terminal(body,close){
  const disk=virtualDisk(),history=[],compact=!!body.closest('#phone');
  let cwd=disk.home,previous=cwd,cursor=0,draft='',lastTab='';
  const log=make('div','transcript'),line=make('form','input-line'),prefix=make('span','prompt'),input=make('input','command');
  log.setAttribute('role','log');log.setAttribute('aria-label','Command output');
  input.autocomplete='off';input.spellcheck=false;input.maxLength=1024;input.setAttribute('aria-label','Terminal command');
  input.setAttribute('autocapitalize','off');
  const toolbar=make('div','term-bar');
  const quick=['help','about','skills','certs','projects','contact','theme','ls','history','clear'];
  toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','Quick commands');
  for(const [label,cmd] of compact?quick.map(k=>[k,k]):[['Help','help'],['Files','ls'],['History','history'],['Clear','clear']]){
    const b=make('button','',label);b.addEventListener('click',()=>{run(cmd);if(!compact)input.focus()});toolbar.append(b)
  }
  const area=make('div','shell-area');
  body.tabIndex=-1;line.append(prefix,input);
  if(compact){
    const send=make('button','submit-command');send.type='submit';send.append(icon('enter'));
    send.setAttribute('aria-label','Run command');line.append(send);
    input.enterKeyHint='send';input.placeholder='Type a command';
    area.append(log,toolbar,line);body.append(area);
  }else{area.append(log,line);body.append(toolbar,area)}
  area.addEventListener('click',e=>{if(!getSelection().toString()&&!e.target.closest('a,button'))input.focus()});
  const scroll=()=>{const box=compact?log:area;box.scrollTop=box.scrollHeight};
  function print(text='',cls=''){
    log.append(make('div','out '+cls,text));
    while(log.children.length>320)log.firstChild.remove();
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
  const read=id=>print(disk.files.get(disk.home+'/'+id+'.txt'));
  const greeting=()=>{
    print('Kuljit Singh  /  Security portfolio','term-head');
    print('Try help, ls or cat about.txt. Tab completes names. ↑ ↓ recall commands.','quiet');
  };
  const links=(key)=>{
    all('#contact a').forEach(a=>{
      const email=a.href.startsWith('mailto:');
      if((key==='email'&&!email)||(key==='socials'&&email))return;
      const link=a.cloneNode(false);link.textContent=a.href.replace(/^mailto:/,'');log.append(link);
    })
  };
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
        if(arg){print(Object.hasOwn(help,arg)?arg+' — '+help[arg]:'No manual for '+arg+'. Try help.');break}
        print('Available commands','term-head');
        for(const c of commands)print(c.padEnd(16)+help[c]);
        print('Tab completes commands and paths. Ctrl+L clears. Esc leaves the prompt.','quiet');break;
      case 'welcome':greeting();break;
      case 'whoami':print($('#about h1').textContent+' • '+$('#about .headline').textContent+' at Saint-Gobain');break;
      case 'experience':case 'about':case 'projects':case 'skills':case 'education':case 'certs':case 'achievements':read(cmd);break;
      case 'certifications':read('certs');break;
      case 'writeups':print('Traffic Monitoring Quadcopter (2024)\n'+$('#projects details:nth-child(2) p:nth-child(2)').textContent+'\nUse projects to read all five project summaries.');break;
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
        else print(disk.list(path,args.some(p=>/^-[al]*a[al]*$/.test(p))).join('   '));
        break;
      }
      case 'cat':
        if(!arg)fail('Usage: cat <file>. Try cat ~/about.txt');
        for(const f of args){
          const path=resolve(f),value=disk.files.get(path);
          if(value===undefined)fail('File not found: '+f+'. Try ls.');
          else if(value===null)fail(f+' is a folder. Use cd '+f);
          else if(value==='PDF')openApp('resume');
          else print(value)
        }
        break;
      case 'echo':print(raw.slice(name.length).trimStart().replace(/^(["'])(.*)\1$/,'$2'));break;
      case 'date':print(new Date().toString());break;
      case 'history':print(history.map((h,i)=>String(i+1).padStart(3)+'  '+h).join('\n'));break;
      case 'theme':case 'wallpaper':{
        print(Scenes.command(args),'identity');break;
      }
      case 'neofetch':{
        const banner=make('div','fetch');
        const mark=icon('ks'),info=make('div');
        info.textContent=['kuljit@portfolio','OS       Kali-inspired web desktop','Shell    Portfolio simulator','Theme    '+catalog[pref.theme][0],'Display  '+innerWidth+' × '+innerHeight,'Location Mumbai, India'].join('\n');
        banner.append(mark,info);log.append(banner);break;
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
    if(raw){
      const prev=prefix.cloneNode(true);prev.append(document.createTextNode(raw));log.append(prev);
      history.push(raw);if(history.length>150)history.shift();cursor=history.length;
      evaluate(raw);
    }
    prompt(prefix);scroll()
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
