(function(){
  'use strict';
  var article=document.getElementById('article'),wrap=document.querySelector('.wrap'),hint=document.querySelector('.hint');if(!article||!wrap||!hint)return;
  var css=document.createElement('link');css.rel='stylesheet';css.href='reading-mode.css?v=1';document.head.appendChild(css);
  var controls=document.createElement('div');controls.className='read-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label','文章显示方式');
  var reader=document.createElement('button');reader.type='button';reader.className='subtle';reader.setAttribute('aria-pressed','false');reader.textContent='只看文章';
  var highlights=document.createElement('button');highlights.type='button';highlights.className='subtle';highlights.setAttribute('aria-pressed','false');highlights.textContent='只看高亮处';highlights.hidden=true;
  controls.appendChild(reader);controls.appendChild(highlights);hint.insertAdjacentElement('afterend',controls);
  var list=document.createElement('div');list.id='highlight-list';list.className='highlight-list';list.hidden=true;article.insertAdjacentElement('afterend',list);
  var onlyArticle=false,onlyHighlights=false,meta=article.parentElement.querySelector('.panel-head .meta'),originalMeta=meta?meta.textContent:'';
  function build(){list.replaceChildren();if(!onlyHighlights)return;var data=window.ArticleNotes?window.ArticleNotes.current():{scope:'',notes:[]};var notes=data.notes.slice().sort(function(a,b){var x=a.segments[0],y=b.segments[0];return x.p-y.p||x.start-y.start});if(!notes.length){var empty=document.createElement('p');empty.className='highlight-empty';empty.textContent='本年还没有高亮。返回文章后选中文字，即可添加高亮或批注。';list.appendChild(empty);return}notes.forEach(function(n){var item=document.createElement('button');item.type='button';item.className='user-annotation highlight-record'+(n.note?' has-note':'');item.dataset.annotationId=n.id;item.dataset.annotationScope=data.scope;item.textContent=n.quote;item.setAttribute('aria-label',(n.note?'查看批注：':'查看高亮：')+n.quote);list.appendChild(item)})}
  function render(){wrap.classList.toggle('article-mode',onlyArticle);reader.textContent=onlyArticle?'返回题目':'只看文章';reader.setAttribute('aria-pressed',String(onlyArticle));highlights.hidden=!onlyArticle;highlights.textContent=onlyHighlights?'显示全文':'只看高亮处';highlights.setAttribute('aria-pressed',String(onlyHighlights));article.hidden=onlyHighlights;list.hidden=!onlyHighlights;if(meta)meta.textContent=onlyHighlights?'点击高亮查看批注':originalMeta;build()}
  reader.addEventListener('click',function(){onlyArticle=!onlyArticle;if(!onlyArticle)onlyHighlights=false;render()});
  highlights.addEventListener('click',function(){onlyHighlights=!onlyHighlights;render()});
  document.addEventListener('article-notes-updated',function(){if(onlyHighlights)build()});
  window.ReadingMode={showQuestions:function(){if(onlyArticle||onlyHighlights){onlyArticle=false;onlyHighlights=false;render()}}};render();
})();
