(function(){
var INR=function(n){return '₹'+n.toLocaleString('en-IN');};
var DEP=300,DAY=50,PASS=200,FIN=20;
var items=[
 {id:'a',n:'Casio fx-991ES Plus',t:'sci',d:['Natural display','417 functions','Allowed in most exams'],s:4},
 {id:'b',n:'Casio fx-82MS',t:'sci',d:['Simple and reliable','240 functions','Good for B.Com maths'],s:2},
 {id:'c',n:'Casio fx-570ES Plus',t:'sci',d:['Spreadsheet-style table','417 functions','Engineering ready'],s:2},
 {id:'d',n:'Casio FC-100V',t:'fin',d:['Cash flow and NPV','Loans and interest','Break-even analysis'],s:3},
 {id:'e',n:'Texas Instruments BA II Plus',t:'fin',d:['Time value of money','Bond and depreciation','Finance course standard'],s:3}
];
var stock={};items.forEach(function(i){stock[i.id]=i.s;});
var list=document.getElementById('list'),filter='all';
function rate(i){return i.t==='fin'?DAY+FIN:DAY;}
function render(){
 list.innerHTML='';
 items.filter(function(i){return filter==='all'||i.t===filter;}).forEach(function(i){
  var el=document.createElement('div');el.className='card calc';
  var left=stock[i.id];
  el.innerHTML='<div class="top"><span class="badge '+i.t+'">'+(i.t==='fin'?'Financial':'Scientific')+'</span><span style="font-size:.85rem;color:var(--mute)">'+(left?left+' in stock':'Out of stock')+'</span></div>'+
  '<div class="screen" aria-hidden="true">'+(i.t==='fin'?'NPV=0.00':'0.')+'</div><h3>'+i.n+'</h3>'+
  '<div class="price">'+INR(rate(i))+' <small>/ day</small></div>'+
  '<ul>'+i.d.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>'+
  '<button class="btn" '+(left?'':'disabled')+'>'+(left?'Rent this calculator':'Unavailable')+'</button>';
  el.querySelector('button').onclick=function(){openForm(i);};
  list.appendChild(el);
 });
}
document.querySelectorAll('#tabs .chip').forEach(function(b){b.onclick=function(){
 document.querySelectorAll('#tabs .chip').forEach(function(x){x.setAttribute('aria-pressed','false');});
 b.setAttribute('aria-pressed','true');filter=b.dataset.f;render();};});
render();

/* rental form */
var dlg=document.getElementById('dlg'),cur=null;
var $=function(id){return document.getElementById(id);};
function calc(){
 if(!cur) return;
 var er=$('er'), btn=$('f').querySelector('button[type="submit"]');
 var dVal=parseInt($('dy').value);
 var qInput=$('qty');
 var q=qInput?parseInt(qInput.value)||1:1;
 var dt2=$('dt2');

 if(isNaN(dVal) || dVal<1 || isNaN(q) || q<1 || (stock[cur.id]!==undefined && q>stock[cur.id])){
  er.textContent='Please check days, quantity, or available stock.';
  if(btn) btn.disabled=true;
  return;
 }
 if(dt2 && dt2.value){
  var today=new Date();today.setHours(0,0,0,0);
  if(new Date(dt2.value)<today){
    er.textContent='End date cannot be earlier than start date.';
    if(btn) btn.disabled=true;
    return;
  }
 }
 er.textContent='';
 if(btn) btn.disabled=false;

 var d=Math.max(1,Math.min(7,dVal)),x=$('pl2').value==='x';
 var base=x?PASS:DAY*d,add=cur.t==='fin'?FIN*d:0,fee=base+add;
 $('dl').firstChild.textContent=x?'Days needed (financial add-on)':'Number of days';
 $('sum').innerHTML='<div><span>'+(x?'Exam pass':'Daily plan \u00d7 '+d)+'</span><span>'+INR(base)+'</span></div>'+
  (add?'<div><span>Financial model +\u20b920 \u00d7 '+d+'</span><span>'+INR(add)+'</span></div>':'')+
  '<div><span>Refundable deposit</span><span>'+INR(DEP)+'</span></div>'+
  '<div class="t"><span>Pay at kiosk</span><span>'+INR(fee+DEP)+'</span></div>';
 return {d:d,fee:fee,x:x};
}
function openForm(i){
 cur=i;$('f').reset();$('er').textContent='';
 $('formView').hidden=false;$('doneView').hidden=true;
 $('dt').textContent='Rent '+i.n;$('ds').textContent=INR(rate(i))+' per day · '+stock[i.id]+' in stock';
 var t=new Date();$('dt2').min=t.toISOString().slice(0,10);
 calc();dlg.showModal();
}
['pl2','dy'].forEach(function(id){$(id).addEventListener('input',function(){calc();});});
$('cl').onclick=function(){dlg.close();};$('dc').onclick=function(){dlg.close();};
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();});
$('f').addEventListener('submit',function(e){
 e.preventDefault();
 var n=$('n').value.trim(),en=$('e').value.trim(),m=$('m').value.trim(),c=$('c').value.trim(),dt=$('dt2').value;
 var msg='';
 if(!n||!en||!m||!c||!dt)msg='Please fill every field.';
 else if(!/^\d{10}$/.test(m))msg='Enter a 10-digit mobile number.';
 else if(!/^\d{6,12}$/.test(en))msg='Enrollment number should be digits only.';
 $('er').textContent=msg;if(msg)return;
 var r=calc();stock[cur.id]--;render();
 var id='CR-'+Math.floor(1000+Math.random()*9000);
 $('dm').textContent='Thanks, '+n.split(' ')[0]+'. Your booking ID is '+id+'.';
 $('ds2').innerHTML='<div><span>Calculator</span><span>'+cur.n+'</span></div><div><span>Exam date</span><span>'+new Date(dt+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})+'</span></div>'+
  '<div><span>Fee</span><span>'+INR(r.fee)+'</span></div><div><span>Deposit (refundable)</span><span>'+INR(DEP)+'</span></div><div class="t"><span>Pay at kiosk</span><span>'+INR(r.fee+DEP)+'</span></div>';
 $('formView').hidden=true;$('doneView').hidden=false;
});

/* bars */
function fill(g){var max=+g.dataset.max;g.querySelectorAll('u').forEach(function(u){u.style.width=(+u.dataset.v/max*100)+'%';});}
var gs=document.querySelectorAll('.bars');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fill(e.target);io.unobserve(e.target);}});},{threshold:.3});gs.forEach(function(g){io.observe(g);});}else gs.forEach(fill);

/* profit scenarios */
document.querySelectorAll('#scen .chip').forEach(function(b){b.onclick=function(){
 document.querySelectorAll('#scen .chip').forEach(function(x){x.setAttribute('aria-pressed','false');});
 b.setAttribute('aria-pressed','true');$('pv').textContent=INR(+b.dataset.p);$('pl').textContent=b.dataset.l;};});

/* nav highlight */
var links=[].slice.call(document.querySelectorAll('#nav a')),secs=links.map(function(a){return document.querySelector(a.getAttribute('href'));});
function spy(){var y=window.scrollY+120,c=-1;secs.forEach(function(s,i){if(s.offsetTop<=y)c=i;});links.forEach(function(a,i){a.classList.toggle('on',i===c);});}
window.addEventListener('scroll',spy,{passive:true});spy();
})();