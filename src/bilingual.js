import {personalStorage} from './visit.js';
import {icon} from './icons.js';
export function validPairs(pairs,en,zh){return(pairs||[]).filter(p=>en.slice(p.en_start,p.en_end)===p.en_quote&&zh.slice(p.zh_start,p.zh_end)===p.zh_quote);}

export function remapPairs(pairs,side,before,after){
  if(before===after)return pairs;let start=0;while(start<before.length&&start<after.length&&before[start]===after[start])start++;
  let suffix=0;while(suffix<before.length-start&&suffix<after.length-start&&before.at(-1-suffix)===after.at(-1-suffix))suffix++;
  const oldEnd=before.length-suffix,newEnd=after.length-suffix,delta=after.length-before.length;
  if(oldEnd-start>Math.max(150,before.length*.6))return[];
  return pairs.flatMap(p=>{let a=p[side+'_start'],b=p[side+'_end'];if(b<=start)return[p];if(a>=oldEnd){a+=delta;b+=delta;}else{a=a<start?a:start;b=b>oldEnd?b+delta:newEnd;}return a<b?[{...p,[side+'_start']:a,[side+'_end']:b,[side+'_quote']:after.slice(a,b)}]:[];});
}

export function counterpart(pairs,side,start,end,en,zh){
  const target=side==='en'?'zh':'en',valid=validPairs(pairs,en,zh);
  const covering=valid.filter(p=>p[side+'_start']<=start&&p[side+'_end']>=end).sort((a,b)=>(a[side+'_end']-a[side+'_start'])-(b[side+'_end']-b[side+'_start']));
  const found=covering.length?[covering[0]]:valid.filter(p=>p[side+'_end']>start&&p[side+'_start']<end);
  if(!found.length)return null;
  return{start:Math.min(...found.map(p=>p[target+'_start'])),end:Math.max(...found.map(p=>p[target+'_end'])),level:found.every(p=>p.level==='sentence')?'sentence':'passage'};
}

function rangeAt(root,start,end){const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),range=document.createRange();let pos=0,began=false,n;while((n=walk.nextNode())){const len=n.textContent.length;if(!began&&start<=pos+len){range.setStart(n,Math.max(0,start-pos));began=true;}if(began&&end<=pos+len){range.setEnd(n,Math.max(0,end-pos));return range;}pos+=len;}return null;}

export function translationDock(host,{placement='bottom',defaultOpen=false}={}){
  const side=placement==='right',key='sonder-translation-drawer';
  const dock=document.createElement('aside');dock.className='translation-dock translation-drawer'+(side?' translation-side':'');dock.setAttribute('aria-label','Translation drawer');
  const toggle=document.createElement('button'),handle=document.createElement('i'),chevron=document.createElement('span'),body=document.createElement('p'),control=side?document.createElement('button'):null;
  toggle.type='button';toggle.className='translation-drawer-toggle';handle.className='translation-drawer-handle';handle.setAttribute('aria-hidden','true');chevron.className='translation-drawer-chevron';chevron.setAttribute('aria-hidden','true');body.className='translation-dock-text';body.id='translation-'+crypto.randomUUID();body.lang='zh-CN';body.setAttribute('aria-live','polite');body.tabIndex=0;toggle.setAttribute('aria-controls',body.id);
  toggle.append(handle,chevron);dock.append(toggle,body);host.append(dock);
  if(side){host.classList.add('reader-with-translation');control.type='button';control.className='reader-translation-toggle';control.setAttribute('aria-controls',body.id);control.append(icon('translate',23));host.append(control);}
  // A side drawer belongs to this reading session. Only the bottom preview
  // remembers a manual collapse across visits.
  let preference=null,open=side&&defaultOpen,pinned=false,reading=null;
  if(!side){try{preference=personalStorage().getItem(key);}catch{}}
  function clear(){
    if(pinned)return;
    // Keep the last paragraph available to scroll after leaving the English.
    if(side&&open&&reading)write(reading.text,reading.level);
    else body.textContent='';
    if(globalThis.CSS?.highlights)CSS.highlights.delete('sonder-hover-sentence');
  }
  function sync(){dock.classList.toggle('is-open',open);body.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close translation drawer':'Open translation drawer');chevron.textContent=side?(open?'▸':'◂'):(open?'▾':'▴');if(side){host.classList.toggle('translation-side-open',open);control.setAttribute('aria-pressed',String(open));control.setAttribute('aria-label',open?'Turn translation off':'Turn translation on');control.title=open?'Translation on':'Translation off';}}
  function change(){
    open=!open;
    if(!side){
      preference=open?'open':'closed';
      try{personalStorage().setItem(key,preference);}catch{}
    }
    if(!open)pinned=false;
    if(side||!open)clear();
    sync();
    dock.dispatchEvent(new Event('translation-state'));
  }
  toggle.onclick=change;if(control)control.onclick=change;sync();
  function place(){if(side||!host.isConnected)return;const rect=host.getBoundingClientRect();const width=Math.min(760,Math.max(180,rect.width-40));dock.style.width=width+'px';dock.style.left=Math.max(12,rect.left+(rect.width-width)/2)+'px';}
  function write(text,level){
    body.setAttribute('aria-label',level==='paragraph'?'Translation of the corresponding paragraph':level==='passage'?'Translation of the corresponding passage':level==='pending'?'Translation awaiting alignment':'Translation');
    if(body.textContent===text)return;
    body.textContent=text;
    body.scrollTop=0;
  }
  function display(text,level){
    if(side)reading={text,level};
    write(text,level);
  }
  const observer=new ResizeObserver(place);if(!side)observer.observe(host);window.addEventListener('resize',place);place();
  return{
    element:dock,isEnabled:()=>!side||open,isPinned:()=>pinned,
    enable(){if(!open)change();},
    pin(text,level='sentence'){if(side&&!open)return;pinned=true;write(text,level);},
    // Blur precedes a Save or Cancel click. Wait for clear() or the next hover
    // before restoring the paragraph so the button stays under the pointer.
    unpin(){pinned=false;},
    seed(text,level='sentence'){
      if(side&&!open){if(text&&!reading)reading={text,level};return;}
      if(text&&!body.textContent)display(text,level);
    },
    show(text,level='sentence'){
      if(!text||pinned||(side&&!open))return;
      display(text,level);
      if(!side&&preference!=='closed')open=true;
      sync();
    },
    toggle:change,clear,
    hide(){open=false;pinned=false;clear();sync();dock.dispatchEvent(new Event('translation-state'));},
    destroy(){observer.disconnect();window.removeEventListener('resize',place);if(side)host.classList.remove('reader-with-translation','translation-side-open');dock.remove();control?.remove();if(globalThis.CSS?.highlights)CSS.highlights.delete('sonder-hover-sentence');}
  };
}

function unmarkedRanges(root,start,end){
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ranges=[];let at=0,n;
 while((n=walk.nextNode())){const next=at+n.length;
  if(next>start&&at<end&&!n.parentElement?.closest('.highlight')){const range=document.createRange();range.setStart(n,Math.max(0,start-at));range.setEnd(n,Math.min(n.length,end-at));ranges.push(range);}
  at=next;if(at>=end)break;
 }
 return ranges;
}

function paragraphsIn(text){
  const paragraphs=[];
  let start=0;
  for(const breakAt of text.matchAll(/\r?\n(?:[ \t]*\r?\n)+/g)){
    if(text.slice(start,breakAt.index).trim())paragraphs.push({start,end:breakAt.index});
    start=breakAt.index+breakAt[0].length;
  }
  if(text.slice(start).trim())paragraphs.push({start,end:text.length});
  return paragraphs;
}

function chineseBoundaries(text){
  const boundaries=new Set();
  for(const {start,end} of paragraphsIn(text)){boundaries.add(start);boundaries.add(end);}
  for(const {index,segment} of new Intl.Segmenter('zh-CN',{granularity:'sentence'}).segment(text)){
    boundaries.add(index+segment.trimEnd().length);
  }
  for(const match of text.matchAll(/[。！？!?]+[”’」』）》】]*|[（(](?:笑声|掌声|欢呼声|掌声结束)[）)]/g)){
    boundaries.add(match.index+match[0].length);
    if(/^[（(]/.test(match[0]))boundaries.add(match.index);
  }
  return [...boundaries];
}

const stageDirections=new Map([
  ['(laughter)','（笑声）'],
  ['(applause)','（掌声）'],
  ['(applause ends)','（掌声结束）'],
  ['(cheering)','（欢呼声）'],
  ['(laughter and applause)','（笑声和掌声）'],
  ['(applause and laughter)','（掌声和笑声）'],
]);

function alignedParagraph(paragraph,pairs,translation,boundaries){
  const matching=pairs.filter(pair=>pair.en_start<paragraph.end&&pair.en_end>paragraph.start);
  if(!matching.length)return '';
  function edge(pair,side){
    const offset=paragraph[side];
    const sourceWidth=pair.en_end-pair.en_start;
    if(offset<=pair.en_start)return pair.zh_start;
    if(offset>=pair.en_end)return pair.zh_end;
    // TED's timed spans can cross a paragraph break. Prefer a nearby break in
    // the Chinese text, with the verified span as a fallback.
    const estimated=pair.zh_start+(offset-pair.en_start)/sourceWidth*(pair.zh_end-pair.zh_start);
    let snapped=pair['zh_'+side],distance=9;
    for(const boundary of boundaries){
      const gap=Math.abs(estimated-boundary);
      if(boundary>pair.zh_start&&boundary<pair.zh_end&&gap<distance){
        snapped=boundary;
        distance=gap;
      }
    }
    return snapped;
  }
  const start=Math.min(...matching.map(pair=>edge(pair,'start')));
  const end=Math.max(...matching.map(pair=>edge(pair,'end')));
  // Very short paragraphs can have both estimated edges at the same break.
  if(start>=end)return translation.slice(Math.min(...matching.map(pair=>pair.zh_start)),Math.max(...matching.map(pair=>pair.zh_end))).trim();
  return translation.slice(start,end).trim();
}

export function attachHoverTranslation(root,{original,translation,pairs=[],dock,reviewed}){
  const paragraphs=paragraphsIn(original),checked=validPairs(pairs,original,translation);
  const boundaries=chineseBoundaries(translation);
  const translations=reviewed?.length===paragraphs.length?reviewed:paragraphs.map(paragraph=>{
    if(paragraphs.length===1)return translation.trim();
    const text=original.slice(paragraph.start,paragraph.end).trim().toLowerCase();
    // A standalone stage cue often has no separate caption in the Chinese edition.
    return stageDirections.get(text)||alignedParagraph(paragraph,checked,translation,boundaries);
  });
  const segmenter=new Intl.Segmenter('en',{granularity:'sentence'});
  const sentences=paragraphs.flatMap(({start,end},paragraph)=>Array.from(segmenter.segment(original.slice(start,end)))
    .filter(({segment})=>segment.trim())
    .map(({index,segment})=>({start:start+index+segment.length-segment.trimStart().length,end:start+index+segment.trimEnd().length,paragraph})));
  let active=-1,activeParagraph=-1,frame=null;
  if(translations[0])dock.seed?.(translations[0],'paragraph');
  const enabled=()=>(!dock.isEnabled||dock.isEnabled())&&(!dock.isPinned||!dock.isPinned());
  function leave(){active=-1;activeParagraph=-1;dock.clear?.();if(globalThis.CSS?.highlights)CSS.highlights.delete('sonder-hover-sentence');}
  function show(index){
    if(!enabled()){leave();return;}
    if(index<0||index===active)return;
    active=index;
    const sentence=sentences[index];
    if(sentence.paragraph!==activeParagraph){
      activeParagraph=sentence.paragraph;
      const text=translations[activeParagraph];
      dock.show(text||'Translation alignment is not ready for this paragraph.',text?'paragraph':'pending');
    }
    const ranges=unmarkedRanges(root,sentence.start,sentence.end);if(globalThis.CSS?.highlights&&globalThis.Highlight){if(ranges.length)CSS.highlights.set('sonder-hover-sentence',new Highlight(...ranges));else CSS.highlights.delete('sonder-hover-sentence');}
  }
  function point(e){if(!enabled()||!window.getSelection()?.isCollapsed){leave();return;}let node,offset;const caret=document.caretPositionFromPoint?.(e.clientX,e.clientY);if(caret){node=caret.offsetNode;offset=caret.offset;}else{const r=document.caretRangeFromPoint?.(e.clientX,e.clientY);node=r?.startContainer;offset=r?.startOffset;}if(!node||!root.contains(node)){leave();return;}const before=document.createRange();before.selectNodeContents(root);before.setEnd(node,offset);const at=before.toString().length;show(sentences.findIndex(s=>s.start<=at&&s.end>=at));}
  const move=e=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>point(e));},focus=()=>show(0);
  root.addEventListener('pointermove',move);root.addEventListener('click',point);root.addEventListener('selectstart',leave);root.tabIndex=0;root.addEventListener('focus',focus);root.addEventListener('blur',leave);root.addEventListener('pointerleave',leave);root.classList.add('hover-translation-text');dock.element?.addEventListener('translation-state',leave);
  const mutations=new MutationObserver(leave);mutations.observe(root,{childList:true,subtree:true,characterData:true});
  const dispose=()=>{cancelAnimationFrame(frame);mutations.disconnect();root.removeEventListener('pointermove',move);root.removeEventListener('click',point);root.removeEventListener('selectstart',leave);root.removeEventListener('focus',focus);root.removeEventListener('blur',leave);root.removeEventListener('pointerleave',leave);dock.element?.removeEventListener('translation-state',leave);};
  // Comments keep their exact English anchors while the drawer stays on the same edition.
  dispose.translationAt=(start,end)=>paragraphs.flatMap((p,i)=>
    p.start<end&&p.end>start&&translations[i]?[translations[i]]:[]).join('\n\n');
  return dispose;
}

export function readingPreview(title,original,translation,pairs=[]){
  const dialog=document.createElement('dialog');dialog.className='bilingual-reading-preview';dialog.setAttribute('aria-label','Reading preview');
  const header=document.createElement('header'),heading=document.createElement('h2'),close=document.createElement('button'),article=document.createElement('article');heading.textContent=title;close.textContent='Close';close.type='button';header.append(heading,close);article.className='preview-reading-prose';article.textContent=original;dialog.append(header,article);document.body.append(dialog);dialog.showModal();
  const dock=translationDock(dialog),cleanup=attachHoverTranslation(article,{original,translation,pairs,dock});
  close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>{cleanup();dock.destroy();dialog.remove();},{once:true});return dialog;
}
