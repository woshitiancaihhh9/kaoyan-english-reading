(function(){
  'use strict';
  if(window.ArticleNotes)return;
  var KEY='kyeng.article-notes.v1', popup=document.createElement('div'),pending=null;
  var css=document.createElement('link');css.rel='stylesheet';css.href='annotations.css?v=1';document.head.appendChild(css);
  popup.className='an-popup';popup.hidden=true;popup.setAttribute('role','dialog');popup.setAttribute('aria-label','划词高亮与批注');document.body.appendChild(popup);
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return {}}}
  function commit(scope,list){var data=read();if(list.length)data[scope]=list;else delete data[scope];try{localStorage.setItem(KEY,JSON.stringify(data));return true}catch(e){alert('无法保存批注，请检查浏览器存储空间或隐私设置。');return false}}
  function roots(){return Array.prototype.slice.call(document.querySelectorAll('#article, .ptext'))}
  function elem(node){return node&&node.nodeType===1?node:node&&node.parentElement}
  function info(node){var el=elem(node),root=el&&el.closest('#article, .ptext');if(!root)return null;var page=location.pathname.split('/').pop();if(root.id==='article'){var y=(document.getElementById('year')||{}).value;return {root:root,scope:(page==='cloze.html'?'cloze:':'translation:')+y}}var all=Array.prototype.slice.call(document.querySelectorAll('.ptext'));return {root:root,scope:'reading:'+page+':'+all.indexOf(root)}}
  function unwrap(p){p.querySelectorAll('.user-annotation').forEach(function(m){var parent=m.parentNode;while(m.firstChild)parent.insertBefore(m.firstChild,m);parent.removeChild(m)});p.normalize()}
  function wrap(p,seg,id,hasNote){
    if(p.textContent.slice(seg.start,seg.end)!==seg.text)return;
    var walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),node,offset=0,targets=[];
    while((node=walker.nextNode())){var start=offset,end=offset+node.data.length;offset=end;var a=Math.max(start,seg.start),b=Math.min(end,seg.end);if(a<b&&!node.parentElement.closest('button,textarea,input'))targets.push({node:node,a:a-start,b:b-start})}
    targets.reverse().forEach(function(t){var n=t.node;if(t.b<n.length)n.splitText(t.b);if(t.a>0)n=n.splitText(t.a);var mark=document.createElement('span');mark.className='user-annotation'+(hasNote?' has-note':'');mark.dataset.annotationId=id;mark.tabIndex=0;mark.setAttribute('role','button');mark.setAttribute('aria-label',hasNote?'查看批注':'查看高亮');n.parentNode.insertBefore(mark,n);mark.appendChild(n)});
  }
  function refresh(){var db=read();roots().forEach(function(root){var inf=info(root),pars=Array.prototype.slice.call(root.querySelectorAll('p'));pars.forEach(unwrap);(db[inf.scope]||[]).forEach(function(a){(a.segments||[]).forEach(function(s){if(pars[s.p])wrap(pars[s.p],s,a.id,!!a.note)})})})}
  function hide(){popup.hidden=true;popup.replaceChildren();pending=null}
  function place(rect){popup.hidden=false;popup.style.left='0px';popup.style.top='0px';var w=popup.offsetWidth,h=popup.offsetHeight,left=Math.max(12,Math.min(rect.left+(rect.width||0)/2-w/2,innerWidth-w-12));var top=rect.top-h-10;if(top<12)top=Math.min(innerHeight-h-12,rect.bottom+10);popup.style.left=Math.round(left)+'px';popup.style.top=Math.max(12,Math.min(innerHeight-h-12,Math.round(top)))+'px'}
  function button(label,cls,fn){var b=document.createElement('button');b.type='button';b.className='an-btn '+(cls||'');b.textContent=label;b.addEventListener('click',fn);return b}
  function title(text){var p=document.createElement('p');p.className='an-title';p.textContent=text;popup.appendChild(p)}
  function quote(text){var q=document.createElement('p');q.className='an-quote';q.textContent='“'+text.slice(0,180)+(text.length>180?'…':'')+'”';popup.appendChild(q)}
  function actions(){var row=document.createElement('div');row.className='an-actions';popup.appendChild(row);return row}
  function savedSelection(){var sel=window.getSelection();if(!sel||sel.rangeCount===0||sel.isCollapsed||!sel.toString().trim())return null;var r=sel.getRangeAt(0),a=info(r.startContainer),b=info(r.endContainer);if(!a||!b||a.root!==b.root)return null;var pars=Array.prototype.slice.call(a.root.querySelectorAll('p')),segments=[];
    pars.forEach(function(p,i){if(!r.intersectsNode(p))return;var start=0,end=p.textContent.length,tmp;if(p.contains(r.startContainer)){tmp=document.createRange();tmp.selectNodeContents(p);tmp.setEnd(r.startContainer,r.startOffset);start=tmp.toString().length}if(p.contains(r.endContainer)){tmp=document.createRange();tmp.selectNodeContents(p);tmp.setEnd(r.endContainer,r.endOffset);end=tmp.toString().length}if(start<end)segments.push({p:i,start:start,end:end,text:p.textContent.slice(start,end)})});
    if(!segments.length)return null;var annotatable=segments.some(function(s){var p=pars[s.p],w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),node,o=0;while((node=w.nextNode())){var n=o+node.length;if(Math.max(o,s.start)<Math.min(n,s.end)&&!node.parentElement.closest('button,textarea,input'))return true;o=n}return false});if(!annotatable)return null;
    var existing=read()[a.scope]||[],overlap=segments.some(function(s){return existing.some(function(x){return (x.segments||[]).some(function(t){return s.p===t.p&&s.start<t.end&&s.end>t.start})})});
    return {scope:a.scope,segments:segments,quote:sel.toString().trim(),rect:r.getBoundingClientRect(),overlap:overlap};
  }
  function toolbar(p){pending=p;popup.replaceChildren();var row=actions();if(p.overlap){var msg=document.createElement('span');msg.textContent='已包含高亮，请先删除原高亮再重新选择。';row.appendChild(msg)}else{row.appendChild(button('高亮','',function(){create(p,'')}));row.appendChild(button('写批注','primary',function(){editor(p,null)}))}place(p.rect)}
  function create(p,note){var list=read()[p.scope]||[];list.push({id:'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),segments:p.segments,quote:p.quote,note:note});if(commit(p.scope,list)){var sel=window.getSelection();if(sel)sel.removeAllRanges();hide();refresh()}}
  function editor(p,existing){popup.replaceChildren();title(existing?'编辑批注':'添加批注');quote(existing?existing.quote:p.quote);var box=document.createElement('textarea');box.className='an-text';box.placeholder='输入批注';box.setAttribute('aria-label','批注内容');box.value=existing?existing.note||'':'';popup.appendChild(box);var row=actions();row.appendChild(button('保存','primary',function(){var note=box.value.trim();if(!note){box.focus();var err=popup.querySelector('.an-error');if(!err){err=document.createElement('p');err.className='an-error';err.textContent='请输入批注内容，或选择“高亮”。';popup.appendChild(err)}return}if(existing){var list=read()[p.scope]||[],a=list.find(function(x){return x.id===existing.id});if(a){a.note=note;if(commit(p.scope,list)){hide();refresh()}}}else create(p,note)}));row.appendChild(button('取消','',function(){hide()}));place(p.rect);box.focus()}
  function view(mark){var inf=info(mark);if(!inf)return;var id=mark.dataset.annotationId,list=read()[inf.scope]||[],a=list.find(function(x){return x.id===id});if(!a)return;var p={scope:inf.scope,rect:mark.getBoundingClientRect()};popup.replaceChildren();title(a.note?'批注':'高亮');quote(a.quote||'');if(a.note){var text=document.createElement('p');text.className='an-note';text.textContent=a.note;popup.appendChild(text)}var row=actions();row.appendChild(button(a.note?'编辑批注':'添加批注','primary',function(){editor(p,a)}));row.appendChild(button('删除','danger',function(){if(commit(inf.scope,list.filter(function(x){return x.id!==id}))){hide();refresh()}}));row.appendChild(button('关闭','',hide));place(p.rect)}
  popup.addEventListener('mousedown',function(e){if(e.target.closest('.an-btn'))e.preventDefault()});
  document.addEventListener('mouseup',function(e){if(popup.contains(e.target)||popup.querySelector('.an-text'))return;var s=savedSelection();if(s)toolbar(s);else if(!e.target.closest('.user-annotation'))hide()});
  document.addEventListener('keyup',function(e){if(e.key==='Escape'){hide();return}if(e.shiftKey){var s=savedSelection();if(s)toolbar(s)}});
  document.addEventListener('touchend',function(e){if(popup.contains(e.target))return;setTimeout(function(){var s=savedSelection();if(s)toolbar(s)},150)},{passive:true});
  document.addEventListener('click',function(e){var mark=e.target.closest&&e.target.closest('.user-annotation');if(!mark)return;var sel=window.getSelection();if(sel&&!sel.isCollapsed)return;e.preventDefault();e.stopPropagation();view(mark)},true);
  document.addEventListener('keydown',function(e){var mark=e.target.closest&&e.target.closest('.user-annotation');if(mark&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();view(mark)}});
  document.addEventListener('scroll',function(e){if(!popup.hidden&&!popup.contains(e.target)&&!popup.querySelector('.an-text'))hide()},true);
  window.addEventListener('storage',function(e){if(e.key===KEY)refresh()});
  window.ArticleNotes={refresh:refresh};refresh();
})();
