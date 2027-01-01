// Adapted from Storta's NotesCollection ReadRing: topic arcs and direct filters.
const groups=[['talks','Talks'],['literature','Literature'],['other','Other']];
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
export function readingGroup(item){
 const topics=item.topic_ids||[],tags=(item.tags||[]).map(x=>String(x).toLowerCase());

 if(topics.includes('talks')||item.content_type==='speech')return 'talks';
 if(topics.includes('literature')||item.content_type==='book')return 'literature';
 return 'other';
}
export function readingDistribution(library,{selected='',select=()=>{}}={}){
 const items=library.filter(item=>['reading','finished'].includes(item.status));
 const total=items.length,done=items.filter(item=>item.status==='finished').length;
 const root=node('section','reader-distribution');root.setAttribute('aria-label','Your reading distribution');
 const svgNode=(tag,attrs={})=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [key,value]of Object.entries(attrs))n.setAttribute(key,value);return n;};
 const svg=svgNode('svg',{viewBox:'0 0 144 144',width:144,height:144,role:'group','aria-label':`${done} read, ${total} started`});
 const centre=svgNode('text',{x:72,y:68,'text-anchor':'middle',class:'reader-ring-number'}),caption=svgNode('text',{x:72,y:89,'text-anchor':'middle',class:'reader-ring-caption'});
 function focus(group){centre.textContent=group?String(group.done):String(done);caption.textContent=group?`${group.label} · ${group.total}`:`read / ${total}`;}
 focus();svg.append(svgNode('circle',{cx:72,cy:72,r:57,fill:'none',stroke:'currentColor','stroke-width':12,class:'reader-ring-empty'}));
 const visible=groups.map(([key,label])=>({key,label,items:items.filter(item=>readingGroup(item)===key)})).filter(g=>g.items.length);
 const legend=node('div','reader-ring-legend');let offset=0;const circumference=2*Math.PI*57;
 for(const group of visible){
  group.total=group.items.length;group.done=group.items.filter(item=>item.status==='finished').length;
  const length=circumference*group.total/Math.max(total,1),arc=Math.max(0,length-(visible.length>1?4:0)),completed=arc*group.done/group.total;
  const g=svgNode('g',{'data-topic':group.key,class:'reader-ring-topic',role:'button',tabindex:0,'aria-label':`${group.label}: ${group.done} read, ${group.total-group.done} in progress`,'aria-pressed':String(selected===group.key),transform:'rotate(-90 72 72)'});
  const circle=(length,at,opacity)=>svgNode('circle',{cx:72,cy:72,r:57,fill:'none',stroke:'currentColor','stroke-width':12,'stroke-dasharray':`${length} ${circumference-length}`,'stroke-dashoffset':-at,opacity});
  g.append(circle(arc,offset,.24));if(completed>0)g.append(circle(completed,offset,1));
  g.append(svgNode('circle',{cx:72,cy:72,r:57,fill:'none',stroke:'transparent','stroke-width':25,'stroke-dasharray':`${arc} ${circumference-arc}`,'stroke-dashoffset':-offset}));offset+=length;
  const choose=()=>select(selected===group.key?'':group.key);
  g.onclick=choose;g.onkeydown=event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();choose();}};
  g.onpointerenter=g.onfocus=()=>focus(group);g.onpointerleave=g.onblur=()=>focus();svg.append(g);
  const button=node('button','reader-ring-key');button.type='button';button.dataset.topic=group.key;button.setAttribute('aria-pressed',String(selected===group.key));
  button.append(node('i'),node('span','',group.label),node('small','',`${group.done} / ${group.total}`));button.onclick=choose;button.onpointerenter=button.onfocus=()=>focus(group);button.onpointerleave=button.onblur=()=>focus();legend.append(button);
 }
 svg.append(centre,caption);root.append(svg,legend);
 if(!total)legend.append(node('p','reader-ring-start','Your reading takes shape here.'));
 return root;
}
