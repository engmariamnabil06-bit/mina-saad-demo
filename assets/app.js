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
