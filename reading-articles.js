(function(){
  'use strict';
  var toolbar=document.querySelector('.toolbar'),blocks=Array.prototype.slice.call(document.querySelectorAll('.reading-block'));
  if(!toolbar||!blocks.length)return;
  var css=document.createElement('link');css.rel='stylesheet';css.href='reading-articles.css?v=1';document.head.appendChild(css);
  var controls=document.createElement('div');controls.className='reading-mode-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label','文章显示方式');
  var reader=document.createElement('button');reader.type='button';reader.textContent='只看文章';reader.setAttribute('aria-pressed','false');
  var highlights=document.createElement('button');highlights.type='button';highlights.textContent='只看高亮处';highlights.setAttribute('aria-pressed','false');highlights.hidden=true;
  controls.append(reader,highlights);toolbar.insertAdjacentElement('afterend',controls);
  var onlyArticle=false,onlyHighlights=false,previousOpen=[];
  blocks.forEach(function(block){var passage=block.querySelector('.passage'),root=passage.querySelector('.ptext');if(!root)return;var list=document.createElement('div');list.className='reading-highlights';list.hidden=true;root.insertAdjacentElement('afterend',list)});
  function build(){
    blocks.forEach(function(block){var root=block.querySelector('.ptext'),list=block.querySelector('.reading-highlights');if(!root||!list)return;list.replaceChildren();if(!onlyHighlights)return;
      var data=window.ArticleNotes?window.ArticleNotes.current(root):{scope:'',notes:[]};
      var notes=data.notes.slice().sort(function(a,b){var x=a.segments[0],y=b.segments[0];return x.p-y.p||x.start-y.start});
      if(!notes.length){var empty=document.createElement('p');empty.className='reading-highlights-empty';empty.textContent='这篇文章还没有高亮。返回全文后选中文字，即可添加高亮或批注。';list.appendChild(empty);return}
      notes.forEach(function(n){var item=document.createElement('button');item.type='button';item.className='user-annotation reading-highlight'+(n.note?' has-note':'');item.dataset.annotationId=n.id;item.dataset.annotationScope=data.scope;item.textContent=n.quote;item.setAttribute('aria-label',(n.note?'查看批注：':'查看高亮：')+n.quote);list.appendChild(item)});
    });
  }
  function render(){document.body.classList.toggle('reading-only',onlyArticle);reader.textContent=onlyArticle?'返回题目':'只看文章';reader.setAttribute('aria-pressed',String(onlyArticle));highlights.hidden=!onlyArticle;highlights.textContent=onlyHighlights?'显示全文':'只看高亮处';highlights.setAttribute('aria-pressed',String(onlyHighlights));blocks.forEach(function(block){var root=block.querySelector('.ptext'),list=block.querySelector('.reading-highlights');if(root)root.hidden=onlyHighlights;if(list)list.hidden=!onlyHighlights});build()}
  reader.addEventListener('click',function(){onlyArticle=!onlyArticle;if(onlyArticle){previousOpen=blocks.map(function(block){var p=block.querySelector('.passage');var was=p.open;p.open=true;return was})}else{onlyHighlights=false;blocks.forEach(function(block,i){block.querySelector('.passage').open=previousOpen[i]})}render()});
  highlights.addEventListener('click',function(){onlyHighlights=!onlyHighlights;render()});
  document.addEventListener('article-notes-updated',function(){if(onlyHighlights)build()});
})();
