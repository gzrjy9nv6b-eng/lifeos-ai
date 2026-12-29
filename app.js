const KEY='lifeos-ai-demo-v2';
let data={tasks:[],goals:[],notes:[],exerciseLogs:[],capitalLogs:[],tradingSettings:{incomeTarget:'',currentCapital:''}};
try{data={...data,...JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('lifeos-ai-demo-v1')||'{}')};data.exerciseLogs=data.exerciseLogs||[];data.capitalLogs=data.capitalLogs||[];data.tradingSettings=data.tradingSettings||{incomeTarget:'',currentCapital:''}}catch(e){}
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
$('tradingSettings').addEventListener('submit',e=>{e.preventDefault();data.tradingSettings={incomeTarget:$('incomeTarget').value,currentCapital:$('currentCapital').value};save()});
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
$('incomeTarget').value=data.tradingSettings.incomeTarget||'';$('currentCapital').value=data.tradingSettings.currentCapital||'';
const target=Number(data.tradingSettings.incomeTarget),capital=Number(data.tradingSettings.currentCapital);
if(target>0&&capital>0){const pct=target/capital*100,perSession=target/20;$('tradeAdvice').innerHTML='<strong>Required monthly return: '+pct.toFixed(2)+'%</strong><p>At a capital balance of SGD '+capital.toFixed(2)+', withdrawing SGD '+target.toFixed(2)+' would require '+pct.toFixed(2)+'% net growth in a month, before any additional costs or taxes. That is a calculation, not a safe or achievable target. For reference only, SGD '+perSession.toFixed(2)+' is the arithmetic average across 20 trading sessions; it is not a daily quota. Do not force trades or increase risk to meet it. If this return requirement is too high, lower the income goal or build capital instead.</p>'}
else $('tradeAdvice').textContent='Enter your monthly income target and trading capital to calculate the required monthly return.';
$('capitalList').innerHTML=data.capitalLogs.length?data.capitalLogs.slice(0,20).map(x=>'<div class="item"><div class="content"><strong>SGD '+Number(x.balance).toFixed(2)+'</strong><small class="date-label">'+esc(x.date)+'</small></div><button class="delete" data-delete="'+x.id+'" data-kind="capitalLogs" aria-label="Delete">×</button></div>').join(''):'<div class="empty">Your daily account balance history will appear here.</div>';
}
document.addEventListener('change',e=>{if(e.target.dataset.toggle){const t=data.tasks.find(x=>x.id===e.target.dataset.toggle);if(t){t.done=e.target.checked;save()}}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-delete]');if(b){data[b.dataset.kind]=data[b.dataset.kind].filter(x=>x.id!==b.dataset.delete);save()}});
render();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));