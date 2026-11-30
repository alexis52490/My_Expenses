var KEY='ft_alexis_v30';
var DEF={
  banks:[
    {id:'b1',name:'GoTyme',bal:30254},{id:'b2',name:'Cebuana',bal:4862.94},
    {id:'b3',name:'BPI',bal:4000},{id:'b4',name:'CIMB',bal:3296},
    {id:'b5',name:'UnionBank',bal:500},{id:'b6',name:'MariBank',bal:0},
    {id:'b7',name:'VYBE',bal:0},{id:'b8',name:'GCash',bal:0}
  ],
  incNames:['Income 1','Income 2','Income 3'],
  incomes:[],
  billMonth:'DEC',
  billOpen:true,
  deductBills:true,deductTx:true,deductLoans:false,snd:true,
  bills:[
    {name:'Electric',amt:4000,due:'3rd of month',month:'DEC',paid:false},
    {name:'Water',amt:500,due:'23rd of month',month:'DEC',paid:false},
    {name:'Internet',amt:1250,due:'27th of month',month:'DEC',paid:false}
  ],
  loans:[
    {name:'CIMB Loan (18 Payments)',note:'Monthly',open:false,items:[
      {m:'DEC',amt:5000,paid:false},{m:'JAN',amt:5000,paid:false},{m:'FEB',amt:5000,paid:false},{m:'MAR',amt:5000,paid:false},
      {m:'APR',amt:5000,paid:false},{m:'MAY',amt:5000,paid:false},{m:'JUN',amt:5000,paid:false},{m:'JUL',amt:5000,paid:false},
      {m:'AUG',amt:5000,paid:false},{m:'SEPT',amt:5000,paid:false},{m:'OCT',amt:5000,paid:false},{m:'NOV',amt:5000,paid:false},
      {m:'DEC 2',amt:5000,paid:false},{m:'JAN 2',amt:5000,paid:false},{m:'FEB 2',amt:5000,paid:false},{m:'MAR 2',amt:5000,paid:false}
    ]},
    {name:'Shopee Loan (4 Payments)',note:'Monthly',open:false,items:[
      {m:'DEC',amt:4501.59,paid:false},{m:'JAN',amt:3487.41,paid:false},
      {m:'FEB',amt:2410.41,paid:false},{m:'MAR',amt:1599.57,paid:false}
    ]},
    {name:'School Tuition / Fee',note:'Every 10th',open:false,items:[
      {m:'DEC',amt:2000,paid:false},{m:'JAN',amt:2000,paid:false},{m:'FEB',amt:2000,paid:false},
      {m:'MAR',amt:2000,paid:false},{m:'APR',amt:2000,paid:false}
    ]},
    {name:'GCredit (Ref: ₱6,271.07)',note:'Every 4th',open:false,items:[
      {m:'DEC',amt:1000,paid:true},{m:'JAN',amt:1000,paid:false},{m:'FEB',amt:1000,paid:false},
      {m:'MAR',amt:1000,paid:false},{m:'APR',amt:1000,paid:false},{m:'MAY',amt:1000,paid:false}
    ]},
    {name:'MariBank Loan',note:'Every 11th',open:false,items:[
      {m:'DEC',amt:5367.5,paid:true},{m:'JAN',amt:5367.5,paid:false},{m:'FEB',amt:5367.5,paid:false}
    ]}
  ],
  tx:[]
};

function el(tag,css,txt){
  var e=document.createElement(tag);
  if(css)e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  return e;
}

function buildSections(){
  var wrap=document.querySelector('.wrap')||document.body;
  ['sc-bills','sc-loans','sc-bak'].forEach(function(id){var old=document.getElementById(id);if(old)old.remove();});

  var bSec=el('div','');bSec.id='sc-bills';bSec.className='sec';
  var bCard=el('div','background:#fff0f6;border:2.5px solid #1a0b12;border-radius:14px;padding:12px;margin-bottom:12px;box-shadow:4px 4px 0px #1a0b12');
  var bHd=el('div','display:flex;justify-content:space-between;align-items:center;cursor:pointer');
  bHd.onclick=togBillCard;
  var bTitle=el('div','font-weight:900;font-size:14px','🎸 MONTHLY BILLS (DEC)');bTitle.id='billMoLbl';
  var bArr=el('span','font-weight:900','▲');bArr.id='billArr';
  bHd.appendChild(bTitle);bHd.appendChild(bArr);
  var bBody=el('div','margin-top:8px;border-top:2px solid #1a0b12;padding-top:8px');bBody.id='billBody';

  var topRow=el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px');
  var moSel=el('select','');moSel.id='billMonth';
  ['DEC','JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEPT','OCT','NOV'].forEach(function(m){
    var op=el('option','','Month: '+m);op.value=m;moSel.appendChild(op);
  });
  moSel.onchange=function(){chgBillMo(this.value);};
  var rstBtn=el('button','','Reset Month');rstBtn.type='button';rstBtn.className='btn btn-sm';rstBtn.onclick=resetBills;
  topRow.appendChild(moSel);topRow.appendChild(rstBtn);

  var bList=el('div','');bList.id='billList';
  var f1=el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;margin-bottom:8px');
  var inN=el('input','');inN.id='blName';inN.placeholder='Bill Name (e.g. WiFi)';
  var inA=el('input','');inA.id='blAmt';inA.type='number';inA.step='0.01';inA.placeholder='Amount (₱)';
  f1.appendChild(inN);f1.appendChild(inA);

  var f2=el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px');
  var inD=el('input','');inD.id='blDue';inD.placeholder='Due Date (e.g. 15th)';
  var addB=el('button','','+ Add Bill');addB.type='button';addB.className='btn';addB.onclick=addBill;
  f2.appendChild(inD);f2.appendChild(addB);

  bBody.appendChild(topRow);bBody.appendChild(bList);bBody.appendChild(f1);bBody.appendChild(f2);
  bCard.appendChild(bHd);bCard.appendChild(bBody);bSec.appendChild(bCard);wrap.appendChild(bSec);

  var lSec=el('div','');lSec.id='sc-loans';lSec.className='sec';
  var lCtrl=el('div','display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px');
  var lHint=el('div','font-size:11px;font-weight:800;color:#801b49','🎀 TAP A PINK CARD TO EXPAND');
  var lBtns=el('div','display:flex;gap:6px');
  var bOpenAll=el('button','','Open All');bOpenAll.type='button';bOpenAll.className='btn btn-sm';bOpenAll.onclick=function(){setAllLoans(true);};
  var bHideAll=el('button','','Hide All');bHideAll.type='button';bHideAll.className='btn btn-sm btn-red';bHideAll.onclick=function(){setAllLoans(false);};
  lBtns.appendChild(bOpenAll);lBtns.appendChild(bHideAll);
  lCtrl.appendChild(lHint);lCtrl.appendChild(lBtns);
  var lList=el('div','');lList.id='loanList';
  lSec.appendChild(lCtrl);lSec.appendChild(lList);wrap.appendChild(lSec);

  var kSec=el('div','');kSec.id='sc-bak';kSec.className='sec';
  var kCard=el('div','background:#fff0f6;border:2.5px solid #1a0b12;border-radius:14px;padding:12px;margin-bottom:12px;box-shadow:4px 4px 0px #1a0b12');
  var kHd=el('div','font-weight:900;font-size:14px;margin-bottom:8px','💾 BACKUP & RESTORE');
  var kRow=el('div','display:flex;gap:6px;margin-bottom:8px');
  var bExp=el('button','','Copy Backup');bExp.type='button';bExp.className='btn btn-sm';bExp.onclick=expData;
  var bImp=el('button','','Restore');bImp.type='button';bImp.className='btn btn-sm';bImp.onclick=impData;
  var bRst=el('button','','Reset CSV');bRst.type='button';bRst.className='btn btn-sm btn-red';bRst.onclick=rstData;
  kRow.appendChild(bExp);kRow.appendChild(bImp);kRow.appendChild(bRst);
  var bakBox=el('textarea','');bakBox.id='bakBox';bakBox.rows=4;bakBox.placeholder='Backup JSON...';
  kCard.appendChild(kHd);kCard.appendChild(kRow);kCard.appendChild(bakBox);kSec.appendChild(kCard);wrap.appendChild(kSec);
}
buildSections();

var db=null;
try{db=JSON.parse(localStorage.getItem(KEY));}catch(e){}
if(!db||!Array.isArray(db.banks)){
  var old=null;try{old=JSON.parse(localStorage.getItem('ft_alexis_v29')||localStorage.getItem('ft_alexis_v28')||localStorage.getItem('ft_alexis_v22'));}catch(e){}
  db=JSON.parse(JSON.stringify(DEF));
  if(old&&Array.isArray(old.banks))db.banks=old.banks;
  if(old&&Array.isArray(old.incomes))db.incomes=old.incomes;
  if(old&&Array.isArray(old.incNames)&&old.incNames.length===3)db.incNames=old.incNames;
  if(old&&Array.isArray(old.tx))db.tx=old.tx;
  if(old&&Array.isArray(old.bills)&&old.bills.length)db.bills=old.bills;
}
if(!Array.isArray(db.loans)||db.loans.length===0)db.loans=JSON.parse(JSON.stringify(DEF.loans));
if(!Array.isArray(db.bills))db.bills=JSON.parse(JSON.stringify(DEF.bills));
if(!db.billMonth)db.billMonth='DEC';
if(typeof db.billOpen!=='boolean')db.billOpen=true;

var actx=null;
function beep(type){
  if(!db.snd)return;
  try{
    var C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    if(!actx)actx=new C();if(actx.state==='suspended')actx.resume();
    var now=actx.currentTime;
    function tone(f,t,d,w,v){var o=actx.createOscillator(),g=actx.createGain();o.type=w||'triangle';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v||0.18,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+d);}
    if(type==='cash'){tone(587.33,now,0.12,'sine',0.2);tone(880,now+0.09,0.22,'sine',0.22);}
    else if(type==='paid'){tone(329.63,now,0.1,'sawtooth',0.14);tone(440,now+0.08,0.1,'sawtooth',0.14);tone(659.25,now+0.16,0.24,'triangle',0.2);}
    else if(type==='spend'){tone(240,now,0.12,'triangle',0.18);tone(165,now+0.08,0.16,'triangle',0.18);}
    else{tone(520,now,0.06,'sine',0.1);}
  }catch(e){}
}
function togSnd(){db.snd=!db.snd;if(db.snd)beep('cash');save();}
function php(n){return '₱'+Number(n||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});}
function go(id){
  beep('tap');
  var t=document.querySelectorAll('.tab'),s=document.querySelectorAll('.sec');
  for(var i=0;i<t.length;i++)t[i].classList.remove('on');
  for(var j=0;j<s.length;j++)s[j].classList.remove('on');
  var tb=document.getElementById('tb-'+id),sc=document.getElementById('sc-'+id);
  if(tb)tb.classList.add('on');if(sc)sc.classList.add('on');
}
function togBillCard(){beep('tap');db.billOpen=!db.billOpen;save();}
function togLoanCard(idx){beep('tap');db.loans[idx].open=!db.loans[idx].open;save();}
function setAllLoans(val){beep('tap');for(var i=0;i<db.loans.length;i++)db.loans[i].open=val;save();}
function chgBillMo(val){beep('tap');db.billMonth=val;save();}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(db));}catch(e){}
  var b=document.getElementById('badge');
  if(b){b.textContent='Saved 💀';setTimeout(function(){b.textContent='Pink v30';},1000);}
  draw();
}
function draw(){
  var bdg=document.getElementById('badge');if(bdg&&bdg.textContent.indexOf('Saved')===-1)bdg.textContent='Pink v30';
  var sbBtn=document.getElementById('sndBtn');if(sbBtn)sbBtn.textContent=db.snd?'🔊 ON':'🔇 OFF';
  var sb=0,sd=0,sblUnpaid=0,sblPaid=0,slnPaid=0,stx=0,i1=0,i2=0,i3=0;
  for(var i=0;i<db.banks.length;i++)sb+=Number(db.banks[i].bal||0);
  for(var l=0;l<db.loans.length;l++){
    var items=db.loans[l].items||[];
tList=document.getElementById('txList');tList.innerHTML='';
if(!db.tx.length)tList.appendChild(el('div','font-size:11px;color:#7a3b58','No daily expenses logged yet.'));
for(var t=db.tx.length-1;t>=0;t--){
(function(idx){
var x=db.tx[idx];
var r=el('div','display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1.5px dashed #ff85b3;gap:6px');
var lf=el('div','');
lf.appendChild(el('b','','🖤 '+x.desc));
lf.appendChild(el('div','font-size:11px;color:#7a3b58',x.date+' • '+x.bank));
var rt=el('div','display:flex;align-items:center;gap:6px');
rt.appendChild(el('b','color:#d90429','-'+php(x.amt)));
var del=el('button','','X');del.type='button';del.className='btn btn-sm btn-red';del.onclick=function(){delTx(idx);};
rt.appendChild(del);r.appendChild(lf);r.appendChild(rt);tList.appendChild(r);
})(t);
}
}
function togOpt(){beep('tap');db.deductBills=document.getElementById('optBill').checked;db.deductTx=document.getElementById('optTx').checked;db.deductLoans=document.getElementById('optLoan').checked;save();}
function setTag(txt){beep('tap');var inp=document.getElementById('txDesc');inp.value=txt;document.getElementById('txAmt').focus();}
function updBank(i,v){beep('cash');db.banks[i].bal=parseFloat(v)||0;save();}
function addBank(){var n=document.getElementById('nbName').value.trim(),b=parseFloat(document.getElementById('nbBal').value)||0;if(!n)return alert('Enter name');beep('cash');db.banks.push({id:'b'+Date.now(),name:n,bal:b});document.getElementById('nbName').value='';document.getElementById('nbBal').value='';save();}
function delBank(i){if(confirm('Delete account?')){beep('spend');db.banks.splice(i,1);save();}}
function addInc(){var s=parseInt(document.getElementById('incSrc').value,10),a=parseFloat(document.getElementById('incAmt').value),nt=document.getElementById('incNote').value.trim(),bi=parseInt(document.getElementById('incBank').value,10);if(!a||a<=0)return alert('Enter valid amount');beep('cash');var bkName='Record only';if(bi>=0&&db.banks[bi]){db.banks[bi].bal=Number(db.banks[bi].bal)+a;bkName=db.banks[bi].name;}db.incomes.push({src:s,amt:a,note:nt,bank:bkName,date:new Date().toLocaleDateString('en-PH')});document.getElementById('incAmt').value='';document.getElementById('incNote').value='';save();}
function delInc(c){beep('spend');db.incomes.splice(c,1);save();}
function saveNames(){beep('tap');db.incNames=[document.getElementById('rn1').value.trim()||'Income 1',document.getElementById('rn2').value.trim()||'Income 2',document.getElementById('rn3').value.trim()||'Income 3'];save();}
function togLoan(l,k){db.loans[l].items[k].paid=!db.loans[l].items[k].paid;beep(db.loans[l].items[k].paid?'paid':'spend');save();}
function togBill(m){db.bills[m].paid=!db.bills[m].paid;beep(db.bills[m].paid?'paid':'spend');save();}
function resetBills(){beep('tap');for(var i=0;i<db.bills.length;i++){db.bills[i].paid=false;db.bills[i].month=db.billMonth;}save();}
function addBill(){var n=document.getElementById('blName').value.trim(),a=parseFloat(document.getElementById('blAmt').value)||0,d=document.getElementById('blDue').value.trim()||'Monthly';if(!n||a<=0)return alert('Enter bill name and amount');beep('tap');db.bills.push({name:n,amt:a,due:d,month:db.billMonth,paid:false});document.getElementById('blName').value='';document.getElementById('blAmt').value='';document.getElementById('blDue').value='';save();}
function delBill(m){if(confirm('Delete bill?')){beep('spend');db.bills.splice(m,1);save();}}
function addTx(){var am=parseFloat(document.getElementById('txAmt').value),ds=document.getElementById('txDesc').value.trim(),bi=parseInt(document.getElementById('txBank').value,10);if(!ds||!am||am<=0)return alert('Enter note and amount');beep('spend');var bkName='Cash / Earnings';if(bi>=0&&db.banks[bi]){db.banks[bi].bal=Number(db.banks[bi].bal)-am;bkName=db.banks[bi].name;}db.tx.push({amt:am,desc:ds,bank:bkName,date:new Date().toLocaleDateString('en-PH')});document.getElementById('txAmt').value='';document.getElementById('txDesc').value='';save();}
function delTx(t){beep('tap');db.tx.splice(t,1);save();}
function clearTx(){if(confirm('Clear all daily spending entries?')){beep('spend');db.tx=[];save();}}
function expData(){beep('tap');document.getElementById('bakBox').value=JSON.stringify(db);alert('Backup generated in box below!');}
function impData(){try{var p=JSON.parse(document.getElementById('bakBox').value);if(!p.banks)throw 0;beep('cash');db=p;save();alert('Restored!');}catch(e){alert('Invalid JSON');}}
function rstData(){if(confirm('Reset to original CSV?')){beep('spend');db=JSON.parse(JSON.stringify(DEF));save();}}
draw();
