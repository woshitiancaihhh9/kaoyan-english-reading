(function(){
  'use strict';
  var data=window.CLOZE_DATA, key='kyeng.cloze.v1', store={};
  try{store=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch(e){}
  var year=document.getElementById('year'),article=document.getElementById('article'),questions=document.getElementById('questions');
  function save(){try{localStorage.setItem(key,JSON.stringify(store))}catch(e){}}
  function escape(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  var params=new URLSearchParams(location.search), initial=+params.get('year');
  data.slice().reverse().forEach(function(d){var o=document.createElement('option');o.value=d.year;o.textContent=d.year+' 年';year.appendChild(o)});
  year.value=data.some(function(d){return d.year===initial})?initial:2007;
  function render(){
    var d=data.find(function(x){return x.year===+year.value}),answers=store[d.year]||{};
    document.getElementById('source').href=d.source;
    document.getElementById('year-note').textContent=d.year<2010?'分卷前统一旧卷':'英语一';
    document.getElementById('progress').textContent='已作答 '+Object.keys(answers).length+' / 20';
    article.innerHTML=d.paragraphs.map(function(p){return '<p>'+p.map(function(v){return typeof v==='string'?escape(v):'<button type="button" class="blank'+(answers[v.blank]?' done':'')+'" data-blank="'+v.blank+'" aria-label="跳转到第 '+v.blank+' 题">'+v.blank+'</button>'}).join('')+'</p>'}).join('');
    questions.innerHTML=d.questions.map(function(q){
      var selected=answers[q.n],correct=selected===q.answer;
      var options='ABCD'.split('').map(function(letter){var cls=selected?(letter===q.answer?' correct':(letter===selected?' wrong':'')):'';return '<button type="button" class="opt'+cls+'" data-q="'+q.n+'" data-choice="'+letter+'" aria-pressed="'+(selected===letter)+'"><span class="letter">'+letter+'</span><span>'+escape(q.options[letter])+'</span></button>'}).join('');
      var result=selected?'<p class="result'+(correct?'':' bad')+'">'+(correct?'✓ 回答正确':'✗ 回答错误')+' · 参考答案：'+q.answer+' '+escape(q.options[q.answer])+'</p>':'';
      return '<div class="q" id="q'+q.n+'"><div class="qhead"><span class="qnum">第 '+q.n+' 题</span><span class="qstatus">'+(selected?'已作答':'未作答')+'</span></div><div class="opts" role="group" aria-label="第 '+q.n+' 题选项">'+options+'</div>'+result+'</div>'
    }).join('');
  }
  year.addEventListener('change',function(){render();var u=new URL(location.href);u.searchParams.set('year',year.value);history.replaceState(null,'',u)});
  article.addEventListener('click',function(e){var t=e.target.closest('[data-blank]');if(t)document.getElementById('q'+t.dataset.blank).scrollIntoView({behavior:'smooth',block:'start'})});
  questions.addEventListener('click',function(e){var t=e.target.closest('[data-choice]');if(!t)return;var y=year.value;store[y]=store[y]||{};store[y][t.dataset.q]=t.dataset.choice;save();var n=t.dataset.q;render();var replacement=questions.querySelector('[data-q="'+n+'"][data-choice="'+t.dataset.choice+'"]');if(replacement)replacement.focus({preventScroll:true})});
  document.getElementById('reset').addEventListener('click',function(){if(confirm('确定清除 '+year.value+' 年的完形作答记录吗？阅读错题本记录不会受影响。')){delete store[year.value];save();render()}});
  render();
})();
