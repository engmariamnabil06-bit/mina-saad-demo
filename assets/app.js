document.querySelectorAll('.qa[data-mcq]').forEach(function(q){
  var opts=q.querySelectorAll('.opt');
  opts.forEach(function(o){o.addEventListener('click',function(){
    if(q.dataset.done==='1')return;
    opts.forEach(function(x){x.classList.remove('on')});o.classList.add('on');
    var ok=o.dataset.ok==='1';o.classList.add(ok?'correct':'wrong');
    if(!ok){opts.forEach(function(x){if(x.dataset.ok==='1')x.classList.add('correct')})}
    q.dataset.done='1';var fb=q.querySelector('.fb');
    if(fb){fb.textContent=ok?'إجابة صحيحة ✓':'الإجابة الصحيحة مظللة ✓';fb.style.display='block'}
  })});
});
document.querySelectorAll('[data-model]').forEach(function(b){
  b.addEventListener('click',function(){var m=document.getElementById(b.dataset.model);m.classList.toggle('show');
    b.textContent=m.classList.contains('show')?'اخفي الإجابة النموذجية':'اعرض الإجابة النموذجية'});
});
var t=document.getElementById('timer');
if(t){var total=parseInt(t.dataset.min||'15',10)*60;
  setInterval(function(){if(total<=0){t.querySelector('span').textContent='00:00';return}total--;
    t.querySelector('span').textContent=String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0')},1000)}
(function(){
  var qs=document.querySelectorAll('.qa[data-mcq]');if(!qs.length)return;
  var last=qs[qs.length-1];var btn=document.createElement('button');
  btn.className='btn btn-ox';btn.type='button';btn.textContent='صحّح الامتحان';btn.style.marginTop='6px';
  var out=document.createElement('div');out.className='note';out.style.display='none';out.style.marginTop='14px';
  last.parentNode.insertBefore(btn,last.nextSibling);btn.parentNode.insertBefore(out,btn.nextSibling);
  btn.addEventListener('click',function(){var total=qs.length,right=0,ans=0;
    qs.forEach(function(q){var on=q.querySelector('.opt.on');if(on){ans++;if(on.dataset.ok==='1')right++}});
    out.style.display='block';out.textContent='نتيجتك: '+right+' من '+total+(ans<total?' — فيه '+(total-ans)+' سؤال لسه':'')+(right===total?' · كل الإجابات صح':'')});
})();
(function(){
  var els=document.querySelectorAll('section, .card, .tl-item, .quote');
  if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches){return}
  els.forEach(function(e){e.classList.add('reveal')});
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.05,rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(e){io.observe(e)});
})();

/* ===== v2: counters, exam engine, builder ===== */
(function(){
  var els=document.querySelectorAll('[data-count]');if(!els.length)return;
  var io=new IntersectionObserver(function(en){en.forEach(function(x){
    if(!x.isIntersecting)return;io.unobserve(x.target);
    var el=x.target,target=parseInt(el.dataset.count,10)||0,t0=null;
    function step(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1000);el.textContent=Math.round(target*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);})},{threshold:.3});
  els.forEach(function(e){io.observe(e)});
})();
(function(){
  var root=document.getElementById('exam-app'); if(!root||!window.EXAM)return;
  var data=window.EXAM, qs=data.questions, picked={}, done=false;
  var list=document.createElement('div');
  qs.forEach(function(item,i){
    var box=document.createElement('div'); box.className='qa'; box.dataset.i=i;
    var h='<span class="qnum">سؤال '+(i+1)+' من '+qs.length+'</span><div class="q">'+item.q+'</div><div class="opts">';
    item.opts.forEach(function(o,j){h+='<div class="opt" data-j="'+j+'"><span class="k">'+String.fromCharCode(65+j)+'</span><span>'+o+'</span></div>'});
    h+='</div><div class="fb"></div>'; box.innerHTML=h;
    box.querySelectorAll('.opt').forEach(function(op){
      op.addEventListener('click',function(){ if(done)return;
        box.querySelectorAll('.opt').forEach(function(x){x.classList.remove('on')});
        op.classList.add('on'); picked[i]=parseInt(op.dataset.j,10); updateProgress();});
    });
    list.appendChild(box);
  });
  root.appendChild(list);
  var bar=document.getElementById('exam-progress');
  function updateProgress(){var n=Object.keys(picked).length;if(bar)bar.style.width=(n/qs.length*100)+'%'}
  var submit=document.getElementById('exam-submit'), res=document.getElementById('exam-result'), again=document.getElementById('exam-again');
  if(submit)submit.addEventListener('click',function(){
    if(done)return; done=true; var right=0;
    qs.forEach(function(item,i){
      var box=list.querySelector('.qa[data-i="'+i+'"]'); box.classList.add('locked');
      box.querySelectorAll('.opt').forEach(function(op){var j=parseInt(op.dataset.j,10);
        if(j===item.a)op.classList.add('correct'); else if(picked[i]===j)op.classList.add('wrong');});
      var fb=box.querySelector('.fb');
      if(fb){fb.style.display='block';fb.textContent=(picked[i]===item.a?'✓ صح — ':'✗ غلط — ')+item.why}
      if(picked[i]===item.a)right++;
    });
    var pct=Math.round(right/qs.length*100);
    if(res){res.classList.add('show');
      res.querySelector('.big').textContent=right+' / '+qs.length;
      res.querySelector('.sub').textContent='نتيجتك '+pct+'% — '+(pct>=80?'مستوى ثابت، كمّل كده':pct>=50?'فيه دروس محتاجة مراجعة':'راجع الفصل تاني قبل الامتحان');
      var fill=res.querySelector('.bar i'); setTimeout(function(){fill.style.width=pct+'%'},60);
      res.scrollIntoView({behavior:'smooth',block:'center'});}
    submit.disabled=true; submit.textContent='تم التسليم'; submit.style.opacity='.55';
  });
  if(again)again.addEventListener('click',function(){location.reload()});
})();
(function(){
  var root=document.getElementById('builder'); if(!root||!window.BUILDER)return;
  var data=window.BUILDER, state={chap:0,items:[]};
  var chapBox=document.getElementById('b-chapters'), mainBox=document.getElementById('b-questions'), status=document.getElementById('b-status');
  data.chapters.forEach(function(c,i){
    var b=document.createElement('button'); b.className='b-chap'+(i===0?' on':''); b.type='button';
    b.textContent=c.name+' · '+c.lessons.length+' دروس';
    b.addEventListener('click',function(){state.chap=i;state.items=[];chapBox.querySelectorAll('.b-chap').forEach(function(x){x.classList.remove('on')});b.classList.add('on');render();if(status)status.textContent=''});
    chapBox.appendChild(b);
  });
  function render(){ mainBox.innerHTML='';
    if(!state.items.length){mainBox.innerHTML='<div class="note">اختار الفصل والدرس، وبعدين دوس «ولّد الأسئلة».</div>';return}
    state.items.forEach(function(it,i){
      var d=document.createElement('div'); d.className='b-q';
      d.innerHTML='<div class="qt">سؤال '+(i+1)+'</div><input type="text" value="'+it.q+'">';
      it.opts.forEach(function(o,j){var row=document.createElement('div');row.className='row';
        row.innerHTML='<input type="text" value="'+o+'"><span class="ok">'+(j===it.a?'الإجابة ✓':'')+'</span>';d.appendChild(row)});
      mainBox.appendChild(d);});
  }
  var gen=document.getElementById('b-generate');
  if(gen)gen.addEventListener('click',function(){var c=data.chapters[state.chap];
    state.items=c.bank.slice(0,data.perExam||4).map(function(x){return {q:x.q,opts:x.opts.slice(),a:x.a}});
    render(); if(status)status.textContent='اتولّد '+state.items.length+' أسئلة من «'+c.lessons[0]+'» — راجعهم وعدّل قبل النشر.';});
  var pub=document.getElementById('b-publish');
  if(pub)pub.addEventListener('click',function(){
    if(!state.items.length){if(status)status.textContent='ولّد أسئلة الأول.';return}
    if(status)status.textContent='اتنشر ✓ — الامتحان ظهر لطلبة '+data.chapters[state.chap].name+' على المنصة.';
    pub.textContent='منشور ✓'; pub.disabled=true; pub.style.opacity='.6';});
  render();
})();
