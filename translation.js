(function(){
  'use strict';
  var data=window.TRANSLATION_DATA,key='kyeng.translation.v1',store={},filter='all',hideMaster=false;
  try{store=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch(e){}
  var year=document.getElementById('year'),article=document.getElementById('article'),questions=document.getElementById('questions');
  var causes=['长难句结构没读懂','词汇或短语不认识','语法关系判断有误','逻辑关系理解有误','中文表达不准确','时间不够'];
  function save(){try{localStorage.setItem(key,JSON.stringify(store))}catch(e){}}
  function escape(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function record(y,n){return (store[y]||{})[n]||{}}
  function edit(y,n){store[y]=store[y]||{};store[y][n]=store[y][n]||{};return store[y][n]}
  function current(){return data.find(function(x){return x.year===+year.value})}
  function sentences(d){return d.paragraphs.flat().filter(function(x){return typeof x==='object'})}
  function counts(){var qs=sentences(current()),y=year.value;document.getElementById('progress').textContent='已填写 '+qs.filter(function(q){return !!(record(y,q.n).text||'').trim()}).length+' / 5';document.getElementById('tag-stats').textContent='错题 '+qs.filter(function(q){return record(y,q.n).wrong}).length+' · 已掌握 '+qs.filter(function(q){return record(y,q.n).mastered}).length}
  var initial=+new URLSearchParams(location.search).get('year');
  data.slice().reverse().forEach(function(d){var o=document.createElement('option');o.value=d.year;o.textContent=d.year+' 年';year.appendChild(o)});
  year.value=data.some(function(d){return d.year===initial})?initial:2007;
  function render(){
    var d=current(),y=year.value;
    document.getElementById('source').href=d.source;document.getElementById('year-note').textContent=d.year<2010?'分卷前统一旧卷':'英语一';counts();
    document.querySelectorAll('[data-filter]').forEach(function(b){var on=b.dataset.filter===filter;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});document.getElementById('hide-master').checked=hideMaster;
    article.innerHTML=d.paragraphs.map(function(p){return '<p>'+p.map(function(v){return typeof v==='string'?escape(v):'<span class="underlined" data-sentence="'+v.n+'" role="button" tabindex="0" aria-label="跳转到第 '+v.n+' 题"><span class="marker">('+v.n+')</span>'+escape(v.text)+'</span>'}).join('')+'</p>'}).join('');
    var visible=sentences(d).filter(function(q){var t=record(y,q.n);return !(hideMaster&&t.mastered)&&(filter==='all'||(filter==='undone'&&!(t.text||'').trim())||(filter==='wrong'&&t.wrong)||(filter==='mastered'&&t.mastered))});
    questions.innerHTML=visible.length?visible.map(function(q){var t=record(y,q.n);var cause='<option value="">错因…</option>'+causes.map(function(c){return '<option'+(t.cause===c?' selected':'')+'>'+escape(c)+'</option>'}).join('');
      return '<div class="q" id="q'+q.n+'"><div class="qhead"><div class="qtitle"><span class="qnum">第 '+q.n+' 题</span></div><div class="qactions"><span class="manual-label">手动设置</span><select class="cause" data-tag-q="'+q.n+'" aria-label="第 '+q.n+' 题错因">'+cause+'</select><label class="tag"><input type="checkbox" data-tag-q="'+q.n+'" data-tag="wrong" aria-label="第 '+q.n+' 题标记为错题"'+(t.wrong?' checked':'')+'>错题</label><label class="tag"><input type="checkbox" data-tag-q="'+q.n+'" data-tag="mastered" aria-label="第 '+q.n+' 题标记为已掌握"'+(t.mastered?' checked':'')+'>已掌握</label></div></div><p class="sentence" lang="en">'+escape(q.text)+'</p><label class="answer-label" for="answer'+q.n+'">自己的译文（可选）</label><textarea class="answer-input" id="answer'+q.n+'" data-answer="'+q.n+'" placeholder="在这里填写自己的翻译">'+escape(t.text||'')+'</textarea></div>'
    }).join(''):'<p class="empty">这个筛选下没有题目。可切换筛选或取消屏蔽已掌握。</p>';
    if(window.ArticleNotes)window.ArticleNotes.refresh();
  }
  year.addEventListener('change',function(){render();var u=new URL(location.href);u.searchParams.set('year',year.value);history.replaceState(null,'',u)});
  document.querySelectorAll('[data-filter]').forEach(function(b){b.addEventListener('click',function(){filter=b.dataset.filter;if(filter==='mastered')hideMaster=false;render()})});
  document.getElementById('hide-master').addEventListener('change',function(e){hideMaster=e.target.checked;if(hideMaster&&filter==='mastered')filter='all';render()});
  function goToSentence(a){var n=a.dataset.sentence;if(window.ReadingMode)window.ReadingMode.showQuestions();if(!document.getElementById('q'+n)){filter='all';hideMaster=false;render()}document.getElementById('q'+n).scrollIntoView({behavior:'smooth',block:'start'})}
  article.addEventListener('click',function(e){var a=e.target.closest('[data-sentence]');if(!a)return;var sel=window.getSelection();if(sel&&!sel.isCollapsed&&sel.toString().trim())return;goToSentence(a)});
  article.addEventListener('keydown',function(e){if(e.target.closest('.user-annotation'))return;var a=e.target.closest('[data-sentence]');if(a&&(e.key==='Enter'||e.key===' ')){e.preventDefault();goToSentence(a)}});
  questions.addEventListener('input',function(e){var el=e.target;if(!el.dataset.answer)return;edit(year.value,el.dataset.answer).text=el.value;save();counts()});
  questions.addEventListener('change',function(e){var el=e.target,n=el.dataset.tagQ;if(!n)return;var r=edit(year.value,n);if(el.dataset.tag)r[el.dataset.tag]=el.checked;else if(el.classList.contains('cause'))r.cause=el.value;save();render();var selector=el.dataset.tag?'[data-tag-q="'+n+'"][data-tag="'+el.dataset.tag+'"]':'select[data-tag-q="'+n+'"]';var replacement=questions.querySelector(selector);if(replacement)replacement.focus({preventScroll:true})});
  document.getElementById('reset').addEventListener('click',function(){if(confirm('确定清空 '+year.value+' 年填写的译文吗？错题、错因和已掌握标记会保留。')){var y=year.value;Object.keys(store[y]||{}).forEach(function(n){delete store[y][n].text});save();render()}});
  render();
})();
