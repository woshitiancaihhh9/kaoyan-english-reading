(function(){
  'use strict';
  var data=window.CLOZE_DATA, answerKey='kyeng.cloze.v1', tagKey='kyeng.cloze.tags.v1', store={}, tags={}, filter='all', hideMaster=false, revealed={};
  try{store=JSON.parse(localStorage.getItem(answerKey)||'{}')||{}}catch(e){}
  try{tags=JSON.parse(localStorage.getItem(tagKey)||'{}')||{}}catch(e){}
  var year=document.getElementById('year'),article=document.getElementById('article'),questions=document.getElementById('questions');
  var causes=['词汇不认识或辨析不清','上下文逻辑没看清','固定搭配或语法不熟','被干扰项迷惑','误读原文','时间不够，蒙的'];
  function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch(e){}}
  function escape(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function getTags(y,n){return (tags[y]||{})[n]||{}}
  function editableTags(y,n){tags[y]=tags[y]||{};tags[y][n]=tags[y][n]||{};return tags[y][n]}
  // 首次启用标签时，将此前已经答错的题标记为再错；不覆盖已有标记。
  try{if(localStorage.getItem(tagKey)===null){data.forEach(function(d){var a=store[d.year]||{};d.questions.forEach(function(q){if(a[q.n]&&a[q.n]!==q.answer)editableTags(d.year,q.n).wrong=true})});save(tagKey,tags)}}catch(e){}
  var params=new URLSearchParams(location.search), initial=+params.get('year');
  data.slice().reverse().forEach(function(d){var o=document.createElement('option');o.value=d.year;o.textContent=d.year+' 年';year.appendChild(o)});
  year.value=data.some(function(d){return d.year===initial})?initial:2007;
  function render(){
    var d=data.find(function(x){return x.year===+year.value}),answers=store[d.year]||{};
    document.getElementById('source').href=d.source;
    document.getElementById('year-note').textContent=d.year<2010?'分卷前统一旧卷':'英语一';
    document.getElementById('progress').textContent='已作答 '+Object.keys(answers).length+' / 20';
    var nWrong=d.questions.filter(function(q){return getTags(d.year,q.n).wrong}).length;
    var nMaster=d.questions.filter(function(q){return getTags(d.year,q.n).mastered}).length;
    document.getElementById('tag-stats').textContent='错题 '+nWrong+' · 已掌握 '+nMaster;
    document.querySelectorAll('[data-filter]').forEach(function(b){var on=b.dataset.filter===filter;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
    document.getElementById('hide-master').checked=hideMaster;
    article.innerHTML=d.paragraphs.map(function(p){return '<p>'+p.map(function(v){return typeof v==='string'?escape(v):'<button type="button" class="blank'+(answers[v.blank]?' done':'')+'" data-blank="'+v.blank+'" aria-label="跳转到第 '+v.blank+' 题">'+v.blank+'</button>'}).join('')+'</p>'}).join('');
    var visible=d.questions.filter(function(q){var t=getTags(d.year,q.n);return !(hideMaster&&t.mastered) && (filter==='all'||(filter==='undone'&&!answers[q.n])||(filter==='wrong'&&t.wrong)||(filter==='mastered'&&t.mastered))});
    questions.innerHTML=visible.length?visible.map(function(q){
      var selected=revealed[q.n],correct=selected===q.answer,t=getTags(d.year,q.n);
      var cause='<option value="">错因…</option>'+causes.map(function(c){return '<option'+(t.cause===c?' selected':'')+'>'+escape(c)+'</option>'}).join('');
      var options='ABCD'.split('').map(function(letter){var cls=selected?(letter===q.answer?' correct':(letter===selected?' wrong':'')):'';return '<button type="button" class="opt'+cls+'" data-q="'+q.n+'" data-choice="'+letter+'" aria-pressed="'+(selected===letter)+'"><span class="letter">'+letter+'</span><span>'+escape(q.options[letter])+'</span></button>'}).join('');
      var result=selected?'<p class="result'+(correct?'':' bad')+'">'+(correct?'✓ 回答正确':'✗ 回答错误')+' · 参考答案：'+q.answer+' '+escape(q.options[q.answer])+'</p>':'';
      return '<div class="q" id="q'+q.n+'"><div class="qhead"><div class="qtitle"><span class="qnum">第 '+q.n+' 题</span><span class="qstatus">'+(answers[q.n]?'已作答':'未作答')+'</span></div><div class="qactions"><span class="manual-label">手动设置</span><select class="cause" data-tag-q="'+q.n+'" aria-label="第 '+q.n+' 题错因">'+cause+'</select><label class="tag"><input type="checkbox" data-tag-q="'+q.n+'" data-tag="wrong" aria-label="第 '+q.n+' 题标记为错题"'+(t.wrong?' checked':'')+'>错题</label><label class="tag"><input type="checkbox" data-tag-q="'+q.n+'" data-tag="mastered" aria-label="第 '+q.n+' 题标记为已掌握"'+(t.mastered?' checked':'')+'>已掌握</label></div></div><div class="opts" role="group" aria-label="第 '+q.n+' 题选项">'+options+'</div>'+result+'</div>'
    }).join(''):'<p class="empty">这个筛选下没有题目。可切换筛选或取消屏蔽已掌握。</p>';
    if(window.ReadingMode)window.ReadingMode.updateArticle();
    if(window.ArticleNotes)window.ArticleNotes.refresh();
  }
  year.addEventListener('change',function(){revealed={};render();var u=new URL(location.href);u.searchParams.set('year',year.value);history.replaceState(null,'',u)});
  document.querySelectorAll('[data-filter]').forEach(function(b){b.addEventListener('click',function(){filter=b.dataset.filter;revealed={};if(filter==='mastered')hideMaster=false;render()})});
  document.getElementById('hide-master').addEventListener('change',function(e){hideMaster=e.target.checked;revealed={};if(hideMaster&&filter==='mastered')filter='all';render()});
  article.addEventListener('click',function(e){var t=e.target.closest('[data-blank]');if(!t||t.tagName!=='BUTTON')return;var selection=window.getSelection();if(selection&&!selection.isCollapsed)return;var n=t.dataset.blank;if(window.ReadingMode)window.ReadingMode.showQuestions();if(!document.getElementById('q'+n)){filter='all';hideMaster=false;render()}document.getElementById('q'+n).scrollIntoView({behavior:'smooth',block:'start'})});
  questions.addEventListener('click',function(e){var t=e.target.closest('[data-choice]');if(!t)return;var y=year.value,n=t.dataset.q;store[y]=store[y]||{};store[y][n]=t.dataset.choice;revealed[n]=t.dataset.choice;var d=data.find(function(x){return x.year===+y});if(t.dataset.choice!==d.questions[+n-1].answer){editableTags(y,n).wrong=true;save(tagKey,tags)}save(answerKey,store);render();var replacement=questions.querySelector('[data-q="'+n+'"][data-choice="'+t.dataset.choice+'"]');if(replacement)replacement.focus({preventScroll:true})});
  questions.addEventListener('change',function(e){var el=e.target,n=el.dataset.tagQ;if(!n)return;var t=editableTags(year.value,n);if(el.dataset.tag)t[el.dataset.tag]=el.checked;else if(el.classList.contains('cause'))t.cause=el.value;save(tagKey,tags);render();var selector=el.dataset.tag?'[data-tag-q="'+n+'"][data-tag="'+el.dataset.tag+'"]':'select[data-tag-q="'+n+'"]';var replacement=questions.querySelector(selector);if(replacement)replacement.focus({preventScroll:true})});
  document.getElementById('redo').addEventListener('click',function(){revealed={};render()});
  document.getElementById('reset').addEventListener('click',function(){if(confirm('确定清除 '+year.value+' 年的作答选项并重做吗？「错题」、错因和「已掌握」标记会保留。')){delete store[year.value];revealed={};save(answerKey,store);render()}});
  render();
})();
