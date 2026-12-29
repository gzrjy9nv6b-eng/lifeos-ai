const KEY='lifeos-ai-demo-v2';
let data={tasks:[],goals:[],notes:[],exerciseLogs:[],capitalLogs:[],tradingSettings:{incomeTarget:'1000',currentCapital:''}};
try{data={...data,...JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('lifeos-ai-demo-v1')||'{}')};data.exerciseLogs=data.exerciseLogs||[];data.capitalLogs=data.capitalLogs||[];data.tradingSettings=data.tradingSettings||{incomeTarget:'1000',currentCapital:''};if(!data.tradingSettings.incomeTarget)data.tradingSettings.incomeTarget='1000'}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>{localStorage.setItem(KEY,JSON.stringify(data));render()};
const today=new Date(),iso=d=>{const x=new Date(d.getTime()-d.getTimezoneOffset()*60000);return x.toISOString().slice(0,10)};
$('todayDate').textContent=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric'}).format(today);
$('exerciseDate').value=iso(today);$('capitalDate').value=iso(today);
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('hidden',x.id!==b.dataset.view))}));
function addForm(form,input,kind){$(form).addEventListener('submit',e=>{e.preventDefault();const v=$(input).value.trim();if(!v)return;data[kind].unshift({id:crypto.randomUUID(),text:v,done:false,created:Date.now()});$(input).value='';save()})}
addForm('taskForm','taskInput','tasks');addForm('taskForm2','taskInput2','tasks');addForm('goalForm','goalInput','goals');
$('noteForm').addEventListener('submit',e=>{e.preventDefault();const v=$('noteInput').value.trim();if(!v)return;data.notes.unshift({id:crypto.randomUUID(),text:v,created:Date.now()});$('noteInput').value='';save()});
$('exerciseForm').addEventListener('submit',e=>{e.preventDefault();const date=$('exerciseDate').value;if(!date||data.exerciseLogs.some(x=>x.date===date))return;data.exerciseLogs.unshift({id:crypto.randomUUID(),date});save()});
$('tradingSettings').addEventListener('submit',e=>{e.preventDefault();data.tradingSettings={incomeTarget:$('incomeTarget').value||'1000',currentCapital:$('currentCapital').value};save()});
$('capitalForm').addEventListener('submit',e=>{e.preventDefault();const date=$('capitalDate').value,balance=Number($('capitalBalance').value);if(!date||!Number.isFinite(balance)||balance<0)return;data.capitalLogs=data.capitalLogs.filter(x=>x.date!==date);data.capitalLogs.unshift({id:crypto.randomUUID(),date,balance});data.capitalLogs.sort((a,b)=>b.date.localeCompare(a.date));data.tradingSettings.currentCapital=String(balance);$('currentCapital').value=String(balance);$('capitalBalance').value='';save()});
function list(id,items,kind){const el=$(id);if(!items.length){el.innerHTML='<div class="empty">Nothing here yet. Add your first one above.</div>';return}el.innerHTML=items.map(x=>'<div class="item '+(x.done?'done':'')+'">'+(kind==='notes'?'':'<input type="checkbox" data-toggle="'+x.id+'" '+(x.done?'checked':'')+' aria-label="Mark complete">')+'<div class="content">'+esc(x.text)+'</div><button class="delete" data-delete="'+x.id+'" data-kind="'+kind+'" aria-label="Delete">×</button></div>').join('')}
function weekStart(d){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return iso(x)}
function render(){
$('taskCount').textContent=data.tasks.filter(x=>!x.done).length;$('goalCount').textContent=data.goals.length;$('noteCount').textContent=data.notes.length;
list('todayTasks',data.tasks.filter(x=>!x.done).slice(0,5),'tasks');list('allTasks',data.tasks,'tasks');list('goalsList',data.goals,'goals');list('notesList',data.notes,'notes');
const start=weekStart(today),count=data.exerciseLogs.filter(x=>x.date>=start&&x.date<=iso(today)).length;
$('exerciseCount').textContent=Math.min(count,4)+' / 4';$('exerciseBar').style.width=Math.min(count/4*100,100)+'%';
const ex=[...data.exerciseLogs].sort((a,b)=>b.date.localeCompare(a.date));
$('exerciseList').innerHTML=ex.length?ex.map(x=>'<div class="item"><div class="content">Exercise completed · '+esc(x.date)+'</div><button class="delete" data-delete="'+x.id+'" data-kind="exerciseLogs" aria-label="Delete">×</button></div>').join(''):'<div class="empty">No exercise sessions logged yet.</div>';
$('incomeTarget').value=data.tradingSettings.incomeTarget||'1000';$('currentCapital').value=data.tradingSettings.currentCapital||'';
const target=Number(data.tradingSettings.incomeTarget||1000),capital=Number(data.tradingSettings.currentCapital);
if(target>0&&capital>0){const pct=target/capital*100;$('tradeAdvice').innerHTML='<strong>USD '+target.toFixed(2)+' ambition requires '+pct.toFixed(2)+'% monthly growth on USD '+capital.toFixed(2)+' capital.</strong><p>This is the arithmetic return needed before costs, withdrawals and taxes. It is not a forecast, safe target or promise. A 125% return would be required if capital were USD 800. Consider building capital and prioritising risk control rather than chasing this figure.</p>'}
else $('tradeAdvice').textContent='Your USD 1,000 monthly ambition is saved. Starting capital is not set yet. Add your actual USD balance when you are ready.';
$('tradeScenarios').innerHTML=capital>0?[1,2,3,5].map(rate=>'<div class="item"><div class="content"><strong>'+rate+'% scenario: +USD '+(capital*rate/100).toFixed(2)+'</strong><small class="date-label">Illustrative change on USD '+capital.toFixed(2)+' capital · not a forecast</small></div></div>').join(''):'<div class="empty">Enter capital above to see 1%, 2%, 3% and 5% illustrative scenarios.</div>';
$('capitalList').innerHTML=data.capitalLogs.length?data.capitalLogs.slice(0,20).map(x=>'<div class="item"><div class="content"><strong>USD '+Number(x.balance).toFixed(2)+'</strong><small class="date-label">'+esc(x.date)+'</small></div><button class="delete" data-delete="'+x.id+'" data-kind="capitalLogs" aria-label="Delete">×</button></div>').join(''):'<div class="empty">Your daily account balance history will appear here.</div>';
}
document.addEventListener('change',e=>{if(e.target.dataset.toggle){const t=data.tasks.find(x=>x.id===e.target.dataset.toggle);if(t){t.done=e.target.checked;save()}}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-delete]');if(b){data[b.dataset.kind]=data[b.dataset.kind].filter(x=>x.id!==b.dataset.delete);save()}});
render();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));