let initializeApp,getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithPopup,GoogleAuthProvider,sendEmailVerification,sendPasswordResetEmail,reload,getIdToken,updateProfile,signOut,setPersistence,browserSessionPersistence,deleteUser,EmailAuthProvider,reauthenticateWithCredential,reauthenticateWithPopup,getFirestore,collection,doc,onSnapshot,addDoc,updateDoc,deleteDoc,getDocsFromServer,writeBatch;
async function loadFirebase(){
const module0=await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js');
({initializeApp}=module0);
const module1=await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js');
({getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithPopup,GoogleAuthProvider,sendEmailVerification,sendPasswordResetEmail,reload,getIdToken,updateProfile,signOut,setPersistence,browserSessionPersistence,deleteUser,EmailAuthProvider,reauthenticateWithCredential,reauthenticateWithPopup}=module1);
const module2=await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js');
({getFirestore,collection,doc,onSnapshot,addDoc,updateDoc,deleteDoc,getDocsFromServer,writeBatch}=module2);
}


const firebaseConfig = window.KD_FIREBASE_CONFIG || {};

const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names=['transactions','wallets','budgets','goals','savings'];
const data=Object.fromEntries(names.map(k=>[k,[]]));
const income=['Salary','Pocket Money','Bas Mil Gaye','Working Capital','Other'];
const expense=['Food','Travel','Shopping','Bills','Education','Entertainment','Health','Other'];
let demo=false,auth,db,user=null,unsub=[],loaded=new Set(),failed=false,mode='login',page='dashboard',modalAction;
let hidden=[false,false,false],period='monthly',search='',kindFilter='all';
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
let month=today().slice(0,7),year=today().slice(0,4),start=month+'-01',end=today();
let prefs={theme:'system',lang:'en'};
try{prefs={...prefs,...JSON.parse(localStorage.getItem('kd2_prefs')||'{}')}}catch{}
if(!['en','hi','hinglish'].includes(prefs.lang))prefs.lang='en';
if(!['system','light','dark'].includes(prefs.theme))prefs.theme='system';
const dict={
Dashboard:['डैशबोर्ड','Dashboard'],Transactions:['लेन-देन','Len-den'],Wallets:['खाते','Wallets'],Analytics:['विश्लेषण','Analytics'],Budgets:['बजट','Budgets'],Savings:['बचत','Bachat'],'Smart Insights':['खर्च की समझ','Smart Insights'],Settings:['सेटिंग्स','Settings'],'Current Balance':['वर्तमान शेष राशि','Abhi ka Balance'],Income:['आय','Income'],Expenses:['खर्च','Kharcha'],'Add Transaction':['लेन-देन जोड़ें','Transaction Add Karo'],Monthly:['मासिक','Monthly'],Yearly:['वार्षिक','Yearly'],Custom:['कस्टम तिथि','Custom Dates'],'Recent Transactions':['हाल के लेन-देन','Recent Transactions'],'Spending Trend':['खर्च का रुझान','Kharcha Trend'],'Expense Categories':['खर्च की श्रेणियाँ','Kharcha Categories'],Name:['नाम','Naam'],Date:['तिथि','Date'],Amount:['राशि','Amount'],Type:['प्रकार','Type'],Description:['विवरण','Details'],Category:['श्रेणी','Category'],Wallet:['खाता','Wallet'],Payment:['भुगतान माध्यम','Payment'],Notes:['नोट्स','Notes'],Save:['सहेजें','Save'],Edit:['बदलें','Edit'],Delete:['मिटाएँ','Delete'],All:['सभी','Sab'],'Log out':['लॉग आउट','Log out'],'No records yet':['अभी कोई रिकॉर्ड नहीं','Abhi koi record nahi'],Deposit:['जमा','Jama'],Withdraw:['निकासी','Nikaalo'],'Add Wallet':['खाता जोड़ें','Wallet Add Karo'],'Set Budget':['बजट तय करें','Budget Set Karo'],'Add Goal':['लक्ष्य जोड़ें','Goal Add Karo'],'Total Savings':['कुल बचत','Total Bachat'],Profile:['प्रोफ़ाइल','Profile'],Appearance:['रूप-रंग','Theme'],Language:['भाषा','Language'],'Privacy & Security':['गोपनीयता और सुरक्षा','Privacy & Security'],'Good morning':['सुप्रभात','Good morning'],'Good afternoon':['नमस्कार','Good afternoon'],'Good evening':['शुभ संध्या','Good evening'],Food:['खाना','Khana'],Travel:['यात्रा','Travel'],Shopping:['खरीदारी','Shopping'],Bills:['बिल','Bills'],Education:['शिक्षा','Education'],Entertainment:['मनोरंजन','Entertainment'],Health:['स्वास्थ्य','Health'],Other:['अन्य','Other']
};
const t=k=>prefs.lang==='en'?k:dict[k]?.[prefs.lang==='hi'?0:1]||k;
const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2}).format(Number(n||0)/100);
const sum=(a,k='amount')=>a.reduce((s,x)=>s+Number(x[k]||0),0);
const totals=a=>({income:sum(a.filter(x=>x.kind==='income')),expense:sum(a.filter(x=>x.kind==='expense'))});
function paise(v,zero=false){let n=Math.round(Number(v)*100);if(!Number.isSafeInteger(n)||n<0||(!zero&&n===0)||n>10000000000)throw Error('Enter a valid amount.');return n}
function notify(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('toast').hidden=true,4000)}
function view(id){['startup','login','verify','app'].forEach(k=>$(k).hidden=k!==id)}
function theme(){document.documentElement.dataset.theme=prefs.theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):prefs.theme;document.documentElement.lang=prefs.lang==='hi'?'hi':'en';try{localStorage.setItem('kd2_prefs',JSON.stringify(prefs))}catch{}}
theme();matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme);
function col(k){return collection(db,'users',user.uid,k)}
function ref(k,id){return doc(db,'users',user.uid,k,id)}
function ready(){return !!user&&!failed&&loaded.size===names.length}
async function save(k,id,obj){if(demo){if(id){const item=data[k].find(x=>x.id===id);if(!item)throw Error('Record not found');Object.assign(item,obj)}else data[k].push({...obj,id:globalThis.crypto?.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()});render();return}if(!ready())throw Error('Data not ready.');if(id)await updateDoc(ref(k,id),obj);else await addDoc(col(k),obj)}
function errorMessage(e){return ({'auth/invalid-credential':'Invalid email or password.','auth/email-already-in-use':'Email already registered.','auth/unauthorized-domain':'Add this domain in Firebase Authentication settings.','auth/operation-not-allowed':'Enable this provider in Firebase.','auth/too-many-requests':'Try again later.','auth/popup-closed-by-user':'Google login cancelled.','permission-denied':'Permission denied. Check Firestore rules and email verification.'})[e.code]||(e.code?'Operation failed. Check Firebase and internet connection.':e.message)}
function setMode(m){mode=m;$('authTitle').textContent=m==='signup'?'Create account':m==='reset'?'Reset password':'Welcome back';$('nameField').hidden=m!=='signup';$('name').required=m==='signup';$('password').hidden=m==='reset';$('password').required=m!=='reset';$('password').minLength=m==='signup'?8:0;$('password').autocomplete=m==='signup'?'new-password':'current-password';$('authSubmit').textContent=m==='signup'?'Sign up':m==='reset'?'Send reset link':'Log in';$('switchAuth').textContent=m==='login'?'Create account':'Back to login';$('authStatus').textContent=''}
$('switchAuth').onclick=()=>setMode(mode==='login'?'signup':'login');
$('forgot').onclick=()=>setMode('reset');
$('authForm').onsubmit=async ev=>{ev.preventDefault();if(!auth){$('authStatus').textContent='Firebase not connected. Check firebase-config.js and internet.';return}$('authSubmit').disabled=true;try{const email=$('email').value.trim(),password=$('password').value;if(mode==='signup'){const c=await createUserWithEmailAndPassword(auth,email,password);await updateProfile(c.user,{displayName:$('name').value.trim()});await sendEmailVerification(c.user);$('verifyStatus').textContent='Verification email sent.'}else if(mode==='reset'){await sendPasswordResetEmail(auth,email);$('authStatus').textContent='If the account exists, a reset email will arrive.'}else{await signInWithEmailAndPassword(auth,email,password)}$('password').value=''}catch(e){$('authStatus').textContent=errorMessage(e)}finally{$('authSubmit').disabled=false}};
$('google').onclick=async()=>{if(!auth){$('authStatus').textContent='Firebase not connected.';return}$('google').disabled=true;try{await signInWithPopup(auth,new GoogleAuthProvider())}catch(e){$('authStatus').textContent=errorMessage(e)}finally{$('google').disabled=false}};
$('verified').onclick=async()=>{try{await reload(auth.currentUser);await getIdToken(auth.currentUser,true);if(auth.currentUser.emailVerified)startUser(auth.currentUser);else $('verifyStatus').textContent='Email not verified yet.'}catch(e){$('verifyStatus').textContent=errorMessage(e)}};
$('resend').onclick=async()=>{try{await sendEmailVerification(auth.currentUser);$('verifyStatus').textContent='Email sent.'}catch(e){$('verifyStatus').textContent=errorMessage(e)}};
$('logout').onclick=$('verifyLogout').onclick=()=>{if(demo){exitDemo();return}signOut(auth).catch(e=>notify(errorMessage(e)))};
function startUser(u){if(demo)return;unsub.forEach(f=>f());unsub=[];names.forEach(k=>data[k]=[]);loaded.clear();failed=false;user=u;page='dashboard';hidden=[false,false,false];search='';kindFilter='all';$('content').innerHTML='';$('profile').textContent='';if($('modal').open)$('modal').close();if(!u){view('login');return}if(!u.emailVerified){view('verify');return}view('app');$('profile').textContent=u.displayName||u.email;render();names.forEach(k=>{const uid=u.uid;unsub.push(onSnapshot(col(k),s=>{if(user?.uid!==uid)return;data[k]=s.docs.map(d=>({...d.data(),id:d.id}));loaded.add(k);render()},()=>{if(user?.uid!==uid)return;failed=true;render()}))})}
function filtered(){return data.transactions.filter(x=>period==='monthly'?x.date.startsWith(month):period==='yearly'?x.date.startsWith(year):x.date>=start&&x.date<=end)}
function sorted(a){return [...a].sort((a,b)=>b.date.localeCompare(a.date))}
function btn(a,label,id='',css=''){return '<button type="button" data-action="'+a+'" data-id="'+esc(id)+'" class="'+css+'">'+esc(t(label))+'</button>'}
function card(title,body,extra=''){return '<section class="card"><div class="head"><h2>'+esc(t(title))+'</h2>'+extra+'</div>'+body+'</section>'}
function empty(){return '<p class="empty">'+esc(t('No records yet'))+'</p>'}
function progress(p){return '<div class="progress"><span style="width:'+Math.max(0,Math.min(100,p))+'%"></span></div>'}
function actions(k,id){return '<span class="smallbtn">'+btn('edit-'+k,'Edit',id)+' '+btn('delete-'+k,'Delete',id,'negative')+'</span>'}
function table(a,edit=true){if(!a.length)return empty();return '<div class="tablewrap"><table><thead><tr>'+['Date','Description','Category','Wallet','Amount'].map(x=>'<th>'+esc(t(x))+'</th>').join('')+(edit?'<th></th>':'')+'</tr></thead><tbody>'+a.map(x=>'<tr><td>'+esc(x.date)+'</td><td>'+esc(x.description)+'</td><td>'+esc(t(x.category))+'</td><td>'+esc(data.wallets.find(w=>w.id===x.walletId)?.name||'—')+'</td><td class="'+(x.kind==='income'?'positive':'negative')+'">'+(x.kind==='income'?'+':'−')+money(x.amount)+'</td>'+(edit?'<td>'+actions('transactions',x.id)+'</td>':'')+'</tr>').join('')+'</tbody></table></div>'}
function cats(a){return [...new Set(a.filter(x=>x.kind==='expense').map(x=>x.category))].map(c=>({c,a:sum(a.filter(x=>x.kind==='expense'&&x.category===c))})).sort((a,b)=>b.a-a.a)}
function categories(a){
 const list=cats(a),total=sum(list,'a');if(!total)return empty();
 const colors=['#0d9488','#2dd4bf','#7dd3c7','#f4c95d','#a78bfa','#f87171','#60a5fa','#94a3b8'];
 let p=0;const stops=list.map((x,i)=>{const s=p;p+=x.a/total*100;return colors[i%colors.length]+' '+s+'% '+p+'%'});
 return '<div class="donut-body"><div class="donut" style="background:conic-gradient('+stops.join(',')+')"><div class="donut-center">'+money(total)+'<small>Total expenses</small></div></div><div class="donut-legend">'+list.map((x,i)=>'<div class="row"><span><i class="cat-dot" style="background:'+colors[i%colors.length]+'"></i>'+esc(t(x.c))+'</span><strong>'+money(x.a)+'</strong></div>').join('')+'</div></div>';
}
function chart(a){
 if(!a.length)return empty();
 let keys;
 if(period==='monthly'){const [y,m]=month.split('-').map(Number),days=new Date(y,m,0).getDate();keys=Array.from({length:days},(_,i)=>month+'-'+String(i+1).padStart(2,'0'))}
 else if(period==='yearly')keys=Array.from({length:12},(_,i)=>year+'-'+String(i+1).padStart(2,'0'));
 else keys=[...new Set(a.map(x=>x.date))].sort();
 if(!keys.length)return empty();
 let i=0,e=0;const rows=keys.map(k=>{const v=totals(a.filter(x=>x.date.startsWith(k)));i+=v.income;e+=v.expense;return {k,income:i,expense:e}});
 const max=Math.max(100,...rows.flatMap(x=>[x.income,x.expense]));const X=j=>48+(j/(Math.max(1,rows.length-1)))*460;const Y=v=>174-v/max*147;
 const lines=[0,1,2,3,4].map(n=>{const v=max*n/4,y=Y(v);return '<line x1="48" y1="'+y+'" x2="508" y2="'+y+'"/><text x="42" y="'+(y+3)+'" text-anchor="end">'+esc(new Intl.NumberFormat('en-IN',{notation:'compact',maximumFractionDigits:1}).format(v/100))+'</text>'}).join('');
 const points=k=>rows.map((r,j)=>X(j)+','+Y(r[k])).join(' ');
 const labels=rows.map((r,j)=>j===0||j===rows.length-1||j%Math.max(1,Math.ceil(rows.length/5))===0?'<text x="'+X(j)+'" y="193" text-anchor="middle">'+esc(r.k.slice(-2))+'</text>':'').join('');
 return '<svg class="linechart" viewBox="0 0 520 205" role="img" aria-label="Cumulative income and expenses">'+lines+'<polyline class="income-line" points="'+points('income')+'"/><polyline class="expense-line" points="'+points('expense')+'"/>'+labels+'</svg><div class="legend-text"><span class="positive">● '+esc(t('Income'))+'</span><span class="negative">● '+esc(t('Expenses'))+'</span><span class="muted">Cumulative</span></div>';
}
function metric(k,n,i){return '<div class="card"><div class="row"><span class="muted">'+esc(t(k))+'</span><button class="eye" data-action="eye" data-id="'+i+'" aria-label="'+(hidden[i]?'Show':'Hide')+' amount"><svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'+(hidden[i]?'<path d="m3 3 18 18"/>':'')+'</svg></button></div><div class="amount">'+(hidden[i]?'••••••':money(n))+'</div></div>'}
function insights(){const a=filtered(),z=totals(a),c=cats(a),lines=['Selected period: '+money(z.income)+' income, '+money(z.expense)+' expenses.'];if(c.length){lines.push('Largest category: '+t(c[0].c)+' ('+money(c[0].a)+').');lines.push('A practical 10% reduction in this category could save '+money(Math.round(c[0].a*.1))+'.')}if(z.expense>z.income)lines.push('Expenses exceed income. Review non-essential spending.');return lines.map(x=>'<p class="insight">'+esc(x)+'</p>').join('')}
function goalsBalance(id){return data.savings.filter(x=>x.goalId===id).reduce((n,x)=>n+(x.kind==='deposit'?x.amount:-x.amount),0)}
function budgetList(){const a=data.budgets.filter(x=>x.month===month);return a.length?a.map(x=>{const n=sum(data.transactions.filter(y=>y.kind==='expense'&&y.date.startsWith(x.month)&&y.category===x.category));return '<div class="record"><div class="row"><strong>'+esc(t(x.category))+'</strong><span>'+money(n)+' / '+money(x.amount)+'</span></div>'+progress(n/x.amount*100)+'<div class="row"><span class="'+(n>x.amount?'negative':'muted')+'">'+(n>x.amount?'Over budget: ':'Remaining: ')+money(Math.abs(x.amount-n))+'</span>'+actions('budgets',x.id)+'</div></div>'}).join(''):empty()}
function selectOptions(arr,v){return arr.map(([k,label])=>'<option value="'+esc(k)+'" '+(v===k?'selected':'')+'>'+esc(label)+'</option>').join('')}
function renderFilters(){const choices=[['monthly',t('Monthly')],['yearly',t('Yearly')],['custom',t('Custom')]];if(page==='budgets'){$('filters').innerHTML='<input type="month" id="month" value="'+esc(month)+'">';return}if(!['dashboard','transactions','analytics','insights'].includes(page)){$('filters').innerHTML='';return}$('filters').innerHTML='<select id="period">'+selectOptions(choices,period)+'</select>'+(period==='monthly'?'<input type="month" id="month" value="'+esc(month)+'">':period==='yearly'?'<input type="number" id="year" min="1900" max="2200" value="'+esc(year)+'">':'<input type="date" id="start" value="'+esc(start)+'"><input type="date" id="end" value="'+esc(end)+'">')}
const navs=[['dashboard','Dashboard'],['transactions','Transactions'],['wallets','Wallets'],['analytics','Analytics'],['budgets','Budgets'],['savings','Savings'],['insights','Smart Insights'],['settings','Settings']];
function render(){
if(!user||$('app').hidden)return;
$('nav').innerHTML=navs.map(([k,n])=>'<button data-page="'+k+'" class="'+(page===k?'active':'')+'">'+esc(t(n))+'</button>').join('');
const h=new Date().getHours();
$('heading').textContent=page==='dashboard'?t(h<12?'Good morning':h<17?'Good afternoon':'Good evening')+', '+(user.displayName?.split(' ')[0]||'there')+'!':t(navs.find(x=>x[0]===page)[1]);
$('dateLabel').textContent=new Date().toLocaleDateString(prefs.lang==='hi'?'hi-IN':'en-IN',{dateStyle:'long'});
$('add').textContent='+ '+t('Add Transaction');$('logout').textContent=t('Log out');$('add').disabled=!ready();renderFilters();
if(!ready()){$('content').innerHTML=card('',failed?'Unable to load data. Check rules, email verification and connection.':'Loading your data…');return}
const a=filtered(),z=totals(a),life=totals(data.transactions);let html='';
if(page==='dashboard')html='<div class="grid3">'+metric('Current Balance',life.income-life.expense+sum(data.wallets,'opening'),0)+metric('Income',z.income,1)+metric('Expenses',z.expense,2)+'</div><div class="grid2">'+card('Spending Trend',chart(a))+card('Expense Categories',categories(a))+'</div><div class="grid2">'+card('Recent Transactions',table(sorted(a).slice(0,5),false),btn('show-all','All'))+card('Smart Insights',insights())+'</div>';
if(page==='transactions'){const items=sorted(a.filter(x=>(kindFilter==='all'||x.kind===kindFilter)&&[x.description,x.category,x.notes].some(v=>String(v||'').toLowerCase().includes(search.toLowerCase()))));html=card('Transactions','<div class="filters"><input id="search" type="search" placeholder="Search transactions" value="'+esc(search)+'"><select id="kindFilter">'+selectOptions([['all',t('All')],['income',t('Income')],['expense',t('Expenses')]],kindFilter)+'</select>'+btn('export','Export CSV')+'</div>'+table(items))}
if(page==='wallets')html=card('Wallets','<p class="muted">Manual wallet tracking — no bank connection.</p>'+(data.wallets.length?data.wallets.map(w=>{const z=totals(data.transactions.filter(x=>x.walletId===w.id));return '<div class="record row"><div><strong>'+esc(w.name)+'</strong><div class="amount">'+money(w.opening+z.income-z.expense)+'</div></div>'+actions('wallets',w.id)+'</div>'}).join(''):empty()),btn('add-wallet','Add Wallet','','primary'));
if(page==='analytics')html='<div class="grid2">'+card('Spending Trend',chart(a))+card('Expense Categories',categories(a))+'</div>';
if(page==='budgets')html=card('Budgets',budgetList(),btn('add-budget','Set Budget','','primary'));
if(page==='savings')html='<div class="card"><span class="muted">'+esc(t('Total Savings'))+'</span><div class="amount">'+money(data.goals.reduce((n,g)=>n+goalsBalance(g.id),0))+'</div><p class="muted">Savings are separate from transaction balance.</p></div><div class="grid2">'+card('Savings',data.goals.length?data.goals.map(g=>'<div class="record"><div class="row"><strong>'+esc(g.name)+'</strong><span>'+money(goalsBalance(g.id))+' / '+money(g.amount)+'</span></div>'+progress(goalsBalance(g.id)/g.amount*100)+'<div class="actions">'+btn('deposit','Deposit',g.id,'primary')+btn('withdraw','Withdraw',g.id)+actions('goals',g.id)+'</div></div>').join(''):empty(),btn('add-goal','Add Goal','','primary'))+card('Savings History',data.savings.length?sorted(data.savings).map(x=>'<div class="record row"><span>'+esc(data.goals.find(g=>g.id===x.goalId)?.name||'Goal')+' · '+esc(x.date)+'</span><strong class="'+(x.kind==='deposit'?'positive':'negative')+'">'+(x.kind==='deposit'?'+':'−')+money(x.amount)+'</strong></div>').join(''):empty())+'</div>';
if(page==='insights')html='<div class="stack">'+card('Smart Insights',insights())+card('Budgets',budgetList())+'</div>';
if(page==='settings')html='<div class="stack">'+card('Profile','<div class="row"><span>'+esc(user.displayName||user.email)+'<br><small class="muted">'+esc(user.email)+'</small></span>'+btn('profile-edit','Edit')+'</div>')+card('Appearance','<div class="setting">'+esc(t('Appearance'))+'<select id="theme">'+selectOptions([['system','System'],['light','Light'],['dark','Dark']],prefs.theme)+'</select></div><div class="setting">'+esc(t('Language'))+'<select id="language">'+selectOptions([['en','English'],['hi','हिन्दी'],['hinglish','Hinglish']],prefs.lang)+'</select></div>')+card('Privacy & Security','<div class="actions">'+btn('reset-password','Reset Password')+btn('export-all','Export CSV')+btn('delete-data','Delete Finance Data','','negative')+btn('delete-account','Delete Account','','negative')+'</div><p class="muted">No banking passwords or PINs are collected.</p>')+card('About KharchaDekho','<p>Har Karche Ke Khabar!!</p><p class="muted">Version 2.1 · Digvijay Dahima</p>')+'</div>';
$('content').innerHTML=html;
}
$('nav').onclick=e=>{const b=e.target.closest('[data-page]');if(b){page=b.dataset.page;$('sidebar').classList.remove('open');render()}};
$('menu').onclick=()=>$('sidebar').classList.toggle('open');
$('filters').onchange=e=>{const {id,value}=e.target;if(id==='period')period=value;if(id==='month'&&value)month=value;if(id==='year'&&Number(value)>=1900&&Number(value)<=2200)year=value;if(id==='start'&&value){start=value;if(start>end)end=start}if(id==='end'&&value){end=value;if(end<start)start=end}render()};
$('content').onchange=e=>{const {id,value}=e.target;if(id==='kindFilter')kindFilter=value;if(id==='theme'){prefs.theme=value;theme()}if(id==='language'){prefs.lang=value;theme()}render()};
$('content').oninput=e=>{if(e.target.id==='search'){search=e.target.value;const pos=e.target.selectionStart;render();$('search').focus();$('search').setSelectionRange(pos,pos)}};
function field(k,label,type='text',v='',attr=''){return '<div class="field"><label for="f_'+k+'">'+esc(t(label))+'</label><input id="f_'+k+'" name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+attr+'></div>'}
function choice(k,label,arr,v){return '<div class="field"><label for="f_'+k+'">'+esc(t(label))+'</label><select id="f_'+k+'" name="'+k+'">'+selectOptions(arr,v)+'</select></div>'}
const amount=v=>field('amount','Amount','number',v,'required min="0.01" max="100000000" step="0.01"');
function openModal(title,fields,fn){$('modalTitle').textContent=t(title);$('modalForm').innerHTML='<div class="fields">'+fields+'</div><div class="actions"><button class="primary" type="submit">'+esc(t('Save'))+'</button></div>';$('modalStatus').textContent='';modalAction=fn;$('modal').showModal()}
$('close').onclick=()=>$('modal').close();
$('modalForm').onsubmit=async e=>{e.preventDefault();e.submitter.disabled=true;try{await modalAction(Object.fromEntries(new FormData(e.target)));$('modal').close();notify('Saved.')}catch(err){$('modalStatus').textContent=errorMessage(err)}finally{e.submitter.disabled=false}};
function txForm(x){const v=x||{kind:'expense',category:'Food',date:today(),description:'',walletId:'',payment:'Cash',notes:''};openModal(x?'Edit':'Add Transaction',choice('kind','Type',[['expense',t('Expenses')],['income',t('Income')]],v.kind)+amount(x?x.amount/100:'')+field('date','Date','date',v.date,'required')+choice('category','Category',(v.kind==='income'?income:expense).map(c=>[c,t(c)]),v.category)+field('description','Description','text',v.description,'required maxlength="120"')+choice('walletId','Wallet',[['','Unassigned'],...data.wallets.map(w=>[w.id,w.name])],v.walletId)+choice('payment','Payment',['Cash','UPI','Bank','Card','Other'].map(k=>[k,k]),v.payment)+field('notes','Notes','text',v.notes,'maxlength="250"'),async f=>save('transactions',x?.id,{kind:f.kind,amount:paise(f.amount),date:f.date,category:f.category,description:f.description.trim(),walletId:f.walletId,payment:f.payment,notes:f.notes.trim()}));$('f_kind').onchange=e=>{$('f_category').innerHTML=selectOptions((e.target.value==='income'?income:expense).map(c=>[c,t(c)]),'')}}
$('add').onclick=()=>txForm();
function walletForm(x){openModal('Add Wallet',field('name','Name','text',x?.name||'','required maxlength="60"')+field('opening','Opening Balance','number',x?x.opening/100:0,'required min="0" max="100000000" step="0.01"'),async f=>save('wallets',x?.id,{name:f.name.trim(),opening:paise(f.opening,true)}))}
function budgetForm(x){openModal('Set Budget',choice('category','Category',expense.map(c=>[c,t(c)]),x?.category||'Food')+field('month','Monthly','month',x?.month||month,'required')+amount(x?x.amount/100:''),async f=>{if(data.budgets.some(b=>b.month===f.month&&b.category===f.category&&b.id!==x?.id))throw Error('Budget already exists.');await save('budgets',x?.id,{category:f.category,month:f.month,amount:paise(f.amount)})})}
function goalForm(x){openModal('Add Goal',field('name','Name','text',x?.name||'','required maxlength="60"')+amount(x?x.amount/100:''),async f=>save('goals',x?.id,{name:f.name.trim(),amount:paise(f.amount)}))}
function savingForm(id,k){openModal(k==='deposit'?'Deposit':'Withdraw',amount('')+field('date','Date','date',today(),'required'),async f=>{const n=paise(f.amount);if(k==='withdraw'&&n>goalsBalance(id))throw Error('Insufficient savings balance.');await save('savings',null,{goalId:id,kind:k,amount:n,date:f.date})})}
function exportCSV(a){const q=v=>{let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};const rows=[['Date','Type','Description','Category','INR','Wallet','Payment','Notes'],...a.map(x=>[x.date,x.kind,x.description,x.category,x.amount/100,data.wallets.find(w=>w.id===x.walletId)?.name||'',x.payment,x.notes])];const u=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=u;link.download='KharchaDekho.csv';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
async function removeRecord(k,id){if(demo){data[k]=data[k].filter(x=>x.id!==id);render();return}await deleteDoc(ref(k,id))}
async function wipe(){if(demo){names.forEach(k=>data[k]=[]);render();return}for(const k of [...names].reverse()){const s=await getDocsFromServer(col(k));for(let i=0;i<s.docs.length;i+=400){const b=writeBatch(db);s.docs.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit()}}}
async function deleteAccount(){if(demo){notify('Demo mode has no real account.');return}if(!confirm('Permanently delete the account and all finance data?'))return;if(user.providerData.some(x=>x.providerId==='password')){const p=prompt('Confirm current password');if(!p)return;await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,p))}else await reauthenticateWithPopup(user,new GoogleAuthProvider());await wipe();await deleteUser(user)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b||!ready())return;const {action,id}=b.dataset;b.disabled=true;try{if(action==='eye'){hidden[Number(id)]=!hidden[Number(id)];render()}else if(action==='show-all'){page='transactions';render()}else if(action==='add-wallet')walletForm();else if(action==='add-budget')budgetForm();else if(action==='add-goal')goalForm();else if(action==='deposit'||action==='withdraw')savingForm(id,action);else if(action==='export')exportCSV(filtered());else if(action==='export-all')exportCSV(data.transactions);else if(action==='reset-password'){if(demo){notify('Available after real login.');return}await sendPasswordResetEmail(auth,user.email);notify('Password reset email requested.')}else if(action==='profile-edit')openModal('Profile',field('name','Name','text',user.displayName||'','required maxlength="70"'),async f=>{if(demo)user.displayName=f.name.trim();else await updateProfile(user,{displayName:f.name.trim()});$('profile').textContent=user.displayName;render()});else if(action==='delete-data'){if(confirm('Delete all finance data permanently?')){await wipe();notify('Data deleted.')}}else if(action==='delete-account')await deleteAccount();else if(action.startsWith('edit-')){const k=action.slice(5),x=data[k]?.find(z=>z.id===id);if(x)({transactions:txForm,wallets:walletForm,budgets:budgetForm,goals:goalForm})[k]?.(x)}else if(action.startsWith('delete-')){const k=action.slice(7);if(!names.includes(k))return;if(k==='wallets'&&data.transactions.some(x=>x.walletId===id))throw Error('Reassign linked transactions first.');if(k==='goals'&&data.savings.some(x=>x.goalId===id))throw Error('This goal has savings history.');if(confirm('Delete this record?'))await removeRecord(k,id)}}catch(err){notify(errorMessage(err))}finally{b.disabled=false}});
async function init(){
 const loginButton=$('authSubmit'),googleButton=$('google');
 loginButton.disabled=true;googleButton.disabled=true;
 $('startupRetry').onclick=()=>location.reload();
 const slow=setTimeout(()=>{
   if(!$('startup').hidden){
     $('startupMessage').textContent='Still connecting. Check your internet connection.';
     $('startupRetry').hidden=false;
   }
 },12000);
 function unavailable(message){
   clearTimeout(slow);
   $('authStatus').textContent=message;
   loginButton.disabled=true;googleButton.disabled=true;
   view('login');
 }
 if(!firebaseConfig.apiKey || firebaseConfig.apiKey==='YOUR_API_KEY'){
   unavailable('Paste your Firebase configuration into the code.');return;
 }
 try{
   await loadFirebase();
   const app=initializeApp(firebaseConfig);
   auth=getAuth(app);db=getFirestore(app);
   await setPersistence(auth,browserSessionPersistence);
   onAuthStateChanged(auth,u=>{
     clearTimeout(slow);
     $('authStatus').textContent='Sign in to your private workspace.';
     loginButton.disabled=false;googleButton.disabled=false;
     startUser(u);
   },()=>{
     unavailable('Unable to verify your session. Reload the page to retry. Demo mode is still available.');
   });
 }catch(e){
   unavailable('Firebase could not connect. Check configuration and internet. Demo mode is still available.');
 }
}

function startDemo(){
 if(demo)return;
 if(auth?.currentUser){notify('Log out of your real account first.');return}
 demo=true;user={uid:'demo-only',displayName:'Dev',email:'demo@example.invalid',emailVerified:true};
 names.forEach(k=>data[k]=[]);loaded=new Set(names);failed=false;page='dashboard';hidden=[false,false,false];period='monthly';month=today().slice(0,7);year=month.slice(0,4);search='';kindFilter='all';
 data.wallets=[{id:'cash-demo',name:'Cash',opening:0}];
 const d=(n)=>month+'-'+String(Math.min(n,Number(today().slice(-2)))).padStart(2,'0');
 data.transactions=[
 {id:'t1',kind:'income',amount:2500000,date:d(1),category:'Salary',description:'Salary credit',walletId:'cash-demo',payment:'Bank',notes:''},
 {id:'t2',kind:'expense',amount:220000,date:d(3),category:'Food',description:'Groceries and cafés',walletId:'cash-demo',payment:'UPI',notes:''},
 {id:'t3',kind:'expense',amount:125000,date:d(6),category:'Travel',description:'Travel',walletId:'cash-demo',payment:'Cash',notes:''},
 {id:'t4',kind:'expense',amount:105000,date:d(9),category:'Shopping',description:'Online shopping',walletId:'cash-demo',payment:'UPI',notes:''},
 {id:'t5',kind:'expense',amount:95000,date:d(12),category:'Bills',description:'Utilities',walletId:'cash-demo',payment:'Bank',notes:''},
 {id:'t6',kind:'expense',amount:110000,date:d(15),category:'Other',description:'Other expenses',walletId:'cash-demo',payment:'Cash',notes:''}];
 data.budgets=[{id:'b1',category:'Food',month,amount:300000},{id:'b2',category:'Travel',month,amount:150000}];
 data.goals=[{id:'g1',name:'Vacation Trip',amount:5000000}];
 data.savings=[{id:'s1',goalId:'g1',kind:'deposit',amount:3000000,date:d(1)}];
 $('profile').textContent='Dev · Demo';$('demoBanner').hidden=false;view('app');render();
}
function exitDemo(){demo=false;$('demoBanner').hidden=true;startUser(auth?.currentUser||null)}
$('demo').onclick=startDemo;$('exitDemo').onclick=exitDemo;
init();
