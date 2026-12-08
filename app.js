/* Punk Stash v31 - repaired app.js */
'use strict';

var KEY = 'ft_alexis_v30';

var DEF = {
  banks: [
    {id:'b1',name:'GoTyme',bal:30254},
    {id:'b2',name:'Cebuana',bal:4862.94},
    {id:'b3',name:'BPI',bal:4000},
    {id:'b4',name:'CIMB',bal:3296},
    {id:'b5',name:'UnionBank',bal:500},
    {id:'b6',name:'MariBank',bal:0},
    {id:'b7',name:'VYBE',bal:0},
    {id:'b8',name:'GCash',bal:0}
  ],
  incNames:['Income 1','Income 2','Income 3'],
  incomes:[],
  billMonth:'DEC',
  billOpen:true,
  deductBills:true,
  deductTx:true,
  deductLoans:false,
  snd:true,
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

function el(tag, css, txt) {
  var node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (txt !== undefined && txt !== null) node.textContent = txt;
  return node;
}
function money(n) {
  var value = Number(n);
  return '₱' + (Number.isFinite(value) ? value : 0).toLocaleString('en-PH', {
    minimumFractionDigits:2, maximumFractionDigits:2
  });
}
function safeNumber(value) {
  var n = Number(value);
  return Number.isFinite(n) ? n : 0;
}
function today() {
  return new Date().toLocaleDateString('en-PH');
}
function makeId(prefix) {
  return prefix + Date.now() + Math.random().toString(36).slice(2,7);
}
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function buildSections() {
  var wrap = document.querySelector('.wrap') || document.body;
  ['sc-bills','sc-loans','sc-bak'].forEach(function(id) {
    var old = document.getElementById(id);
    if (old) old.remove();
  });

  var billsSec = el('div');
  billsSec.id = 'sc-bills';
  billsSec.className = 'sec';

  var billsCard = el('div','background:#fff0f6;border:2.5px solid #1a0b12;border-radius:14px;padding:12px;margin-bottom:12px;box-shadow:4px 4px 0 #1a0b12');
  var billsHead = el('div','display:flex;justify-content:space-between;align-items:center;cursor:pointer;font-weight:900');
  billsHead.onclick = togBillCard;
  var billsTitle = el('span','','🎸 MONTHLY BILLS');
  billsTitle.id = 'billMoLbl';
  var billsArrow = el('span','','▲');
  billsArrow.id = 'billArr';
  billsHead.appendChild(billsTitle);
  billsHead.appendChild(billsArrow);

  var billsBody = el('div','margin-top:8px;border-top:2px solid #1a0b12;padding-top:8px');
  billsBody.id = 'billBody';
  var monthRow = el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px');
  var monthSelect = el('select');
  monthSelect.id = 'billMonth';
  ['DEC','JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEPT','OCT','NOV'].forEach(function(month) {
    var option = el('option','','Month: ' + month);
    option.value = month;
    monthSelect.appendChild(option);
  });
  monthSelect.onchange = function() { chgBillMo(this.value); };
  var resetBtn = el('button','','Reset Month');
  resetBtn.type = 'button';
  resetBtn.className = 'btn btn-sm';
  resetBtn.onclick = resetBills;
  monthRow.appendChild(monthSelect);
  monthRow.appendChild(resetBtn);

  var billList = el('div');
  billList.id = 'billList';
  var billFields = el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;margin-bottom:8px');
  var billName = el('input');
  billName.id = 'blName';
  billName.placeholder = 'Bill Name (e.g. WiFi)';
  var billAmount = el('input');
  billAmount.id = 'blAmt';
  billAmount.type = 'number';
  billAmount.step = '0.01';
  billAmount.min = '0';
  billAmount.placeholder = 'Amount (₱)';
  billFields.appendChild(billName);
  billFields.appendChild(billAmount);

  var billFields2 = el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px');
  var billDue = el('input');
  billDue.id = 'blDue';
  billDue.placeholder = 'Due Date (e.g. 15th)';
  var addBillBtn = el('button','','+ Add Bill');
  addBillBtn.type = 'button';
  addBillBtn.className = 'btn';
  addBillBtn.onclick = addBill;
  billFields2.appendChild(billDue);
  billFields2.appendChild(addBillBtn);

  billsBody.appendChild(monthRow);
  billsBody.appendChild(billList);
  billsBody.appendChild(billFields);
  billsBody.appendChild(billFields2);
  billsCard.appendChild(billsHead);
  billsCard.appendChild(billsBody);
  billsSec.appendChild(billsCard);
  wrap.appendChild(billsSec);

  var loansSec = el('div');
  loansSec.id = 'sc-loans';
  loansSec.className = 'sec';
  var loanControls = el('div','display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px');
  loanControls.appendChild(el('div','font-size:11px;font-weight:800;color:#801b49','🎀 TAP A PINK CARD TO EXPAND'));
  var loanButtons = el('div','display:flex;gap:6px');
  var openAll = el('button','','Open All');
  openAll.type = 'button'; openAll.className = 'btn btn-sm';
  openAll.onclick = function() { setAllLoans(true); };
  var hideAll = el('button','','Hide All');
  hideAll.type = 'button'; hideAll.className = 'btn btn-sm btn-red';
  hideAll.onclick = function() { setAllLoans(false); };
  loanButtons.appendChild(openAll);
  loanButtons.appendChild(hideAll);
  loanControls.appendChild(loanButtons);
  var loanList = el('div');
  loanList.id = 'loanList';
  loansSec.appendChild(loanControls);
  loansSec.appendChild(loanList);
  wrap.appendChild(loansSec);

  var backupSec = el('div');
  backupSec.id = 'sc-bak';
  backupSec.className = 'sec';
  var backupCard = el('div','background:#fff0f6;border:2.5px solid #1a0b12;border-radius:14px;padding:12px;margin-bottom:12px;box-shadow:4px 4px 0 #1a0b12');
  backupCard.appendChild(el('div','font-weight:900;font-size:14px;margin-bottom:8px','💾 BACKUP & RESTORE'));
  var backupRow = el('div','display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px');
  var exportBtn = el('button','','Copy Backup');
  exportBtn.type = 'button'; exportBtn.className = 'btn btn-sm'; exportBtn.onclick = expData;
  var importBtn = el('button','','Restore');
  importBtn.type = 'button'; importBtn.className = 'btn btn-sm'; importBtn.onclick = impData;
  var resetBtn2 = el('button','','Reset All Data');
  resetBtn2.type = 'button'; resetBtn2.className = 'btn btn-sm btn-red'; resetBtn2.onclick = rstData;
  backupRow.appendChild(exportBtn);
  backupRow.appendChild(importBtn);
  backupRow.appendChild(resetBtn2);
  var backupBox = el('textarea');
  backupBox.id = 'bakBox';
  backupBox.rows = 5;
  backupBox.placeholder = 'Your backup JSON will appear here. Copy it and keep it somewhere safe.';
  backupCard.appendChild(backupRow);
  backupCard.appendChild(backupBox);
  backupSec.appendChild(backupCard);
  wrap.appendChild(backupSec);
}

buildSections();

function loadData() {
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (err) {}
  if (!saved || !Array.isArray(saved.banks)) {
    var old = null;
    try {
      old = JSON.parse(
        localStorage.getItem('ft_alexis_v29') ||
        localStorage.getItem('ft_alexis_v28') ||
        localStorage.getItem('ft_alexis_v22') || 'null'
      );
    } catch (err2) {}
    saved = clone(DEF);
    if (old && Array.isArray(old.banks)) saved.banks = old.banks;
    if (old && Array.isArray(old.incomes)) saved.incomes = old.incomes;
    if (old && Array.isArray(old.incNames) && old.incNames.length === 3) saved.incNames = old.incNames;
    if (old && Array.isArray(old.tx)) saved.tx = old.tx;
    if (old && Array.isArray(old.bills) && old.bills.length) saved.bills = old.bills;
    if (old && Array.isArray(old.loans) && old.loans.length) saved.loans = old.loans;
  }

  saved.banks = Array.isArray(saved.banks) ? saved.banks : clone(DEF.banks);
  saved.incomes = Array.isArray(saved.incomes) ? saved.incomes : [];
  saved.tx = Array.isArray(saved.tx) ? saved.tx : [];
  saved.bills = Array.isArray(saved.bills) ? saved.bills : clone(DEF.bills);
  saved.loans = Array.isArray(saved.loans) && saved.loans.length ? saved.loans : clone(DEF.loans);
  saved.incNames = Array.isArray(saved.incNames) && saved.incNames.length === 3 ? saved.incNames : clone(DEF.incNames);
  if (!saved.billMonth) saved.billMonth = 'DEC';
  if (typeof saved.billOpen !== 'boolean') saved.billOpen = true;
  if (typeof saved.deductBills !== 'boolean') saved.deductBills = true;
  if (typeof saved.deductTx !== 'boolean') saved.deductTx = true;
  if (typeof saved.deductLoans !== 'boolean') saved.deductLoans = false;
  if (typeof saved.snd !== 'boolean') saved.snd = true;
  saved.banks.forEach(function(bank, i) {
    if (!bank.id) bank.id = 'legacy-bank-' + i;
    bank.bal = safeNumber(bank.bal);
  });
  saved.incomes.forEach(function(item) {
    item.amt = safeNumber(item.amt);
    if (item.src === undefined || item.src === null) item.src = 0;
  });
  saved.tx.forEach(function(item) { item.amt = safeNumber(item.amt); });
  return saved;
}

var db = loadData();
var actx = null;

function beep(type) {
  if (!db.snd) return;
  try {
    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!actx) actx = new AudioCtor();
    if (actx.state === 'suspended') actx.resume();
    var now = actx.currentTime;
    function tone(freq, start, duration, wave, volume) {
      var osc = actx.createOscillator();
      var gain = actx.createGain();
      osc.type = wave || 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(volume || 0.16, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start(start);
      osc.stop(start + duration);
    }
    if (type === 'cash') {
      tone(587.33,now,0.12,'sine',0.18);
      tone(880,now+0.09,0.2,'sine',0.2);
    } else if (type === 'paid') {
      tone(329.63,now,0.1,'sawtooth',0.12);
      tone(440,now+0.08,0.1,'sawtooth',0.12);
      tone(659.25,now+0.16,0.22,'triangle',0.18);
    } else if (type === 'spend') {
      tone(240,now,0.12,'triangle',0.16);
      tone(165,now+0.08,0.16,'triangle',0.16);
    } else {
      tone(520,now,0.06,'sine',0.1);
    }
  } catch (err) {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
    var badge = document.getElementById('badge');
    if (badge) {
      badge.textContent = 'Saved 💀';
      window.clearTimeout(save.badgeTimer);
      save.badgeTimer = window.setTimeout(function() { badge.textContent = 'Pink v31'; }, 1100);
    }
  } catch (err) {
    alert('Unable to save. Your browser storage may be full or disabled. Please export a backup.');
  }
  draw();
}
function go(id) {
  beep('tap');
  document.querySelectorAll('.tab').forEach(function(tab) { tab.classList.remove('on'); });
  document.querySelectorAll('.sec').forEach(function(section) { section.classList.remove('on'); });
  var tab = document.getElementById('tb-' + id);
  var section = document.getElementById('sc-' + id);
  if (tab) tab.classList.add('on');
  if (section) section.classList.add('on');
}
function togSnd() { db.snd = !db.snd; save(); if (db.snd) beep('cash'); }
function togBillCard() { beep('tap'); db.billOpen = !db.billOpen; save(); }
function togLoanCard(index) { beep('tap'); if (db.loans[index]) { db.loans[index].open = !db.loans[index].open; save(); } }
function setAllLoans(value) { beep('tap'); db.loans.forEach(function(loan) { loan.open = value; }); save(); }
function chgBillMo(value) { beep('tap'); db.billMonth = value; save(); }
function togOpt() {
  db.deductBills = document.getElementById('optBill').checked;
  db.deductTx = document.getElementById('optTx').checked;
  db.deductLoans = document.getElementById('optLoan').checked;
  save();
}
function setTag(value) {
  beep('tap');
  var input = document.getElementById('txDesc');
  input.value = value;
  document.getElementById('txAmt').focus();
}
function bankById(id) {
  return db.banks.find(function(bank) { return bank.id === id; });
}
function bankOptions(select, includeRecordOnly, selectedId) {
  select.innerHTML = '';
  if (includeRecordOnly) {
    var recordOption = el('option','','Record only (do not add to bank)');
    recordOption.value = '';
    select.appendChild(recordOption);
  } else {
    var choose = el('option','','Choose bank / wallet');
    choose.value = '';
    select.appendChild(choose);
  }
  db.banks.forEach(function(bank) {
    var option = el('option', '', bank.name);
    option.value = bank.id;
    if (selectedId && selectedId === bank.id) option.selected = true;
    select.appendChild(option);
  });
}
function addBank() {
  var name = document.getElementById('nbName').value.trim();
  var amountText = document.getElementById('nbBal').value;
  var amount = amountText === '' ? 0 : Number(amountText);
  if (!name) return alert('Enter an account or goal name.');
  if (!Number.isFinite(amount)) return alert('Enter a valid balance.');
  beep('cash');
  db.banks.push({id:makeId('bank-'),name:name,bal:amount});
  document.getElementById('nbName').value = '';
  document.getElementById('nbBal').value = '';
  save();
}
function updBank(id, value) {
  var bank = bankById(id);
  var amount = Number(value);
  if (!bank || value === '' || !Number.isFinite(amount)) return;
  bank.bal = amount;
  save();
}
function delBank(id) {
  var bank = bankById(id);
  if (!bank) return;
  if (!confirm('Delete ' + bank.name + '? Existing transaction history will remain.')) return;
  beep('spend');
  db.banks = db.banks.filter(function(item) { return item.id !== id; });
  save();
}
function addInc() {
  var source = parseInt(document.getElementById('incSrc').value, 10);
  var amount = Number(document.getElementById('incAmt').value);
  var note = document.getElementById('incNote').value.trim();
  var bankId = document.getElementById('incBank').value || null;
  if (!Number.isFinite(amount) || amount <= 0) return alert('Enter a valid income amount.');
  if (!Number.isInteger(source) || source < 0 || source > 2) return alert('Choose an income source.');
  var bank = bankId ? bankById(bankId) : null;
  beep('cash');
  if (bank) bank.bal += amount;
  db.incomes.push({
    id:makeId('inc-'),src:source,amt:amount,note:note,
    bank:bank ? bank.name : 'Record only',bankId:bank ? bank.id : null,date:today()
  });
  document.getElementById('incAmt').value = '';
  document.getElementById('incNote').value = '';
  save();
}
function delInc(index) {
  var item = db.incomes[index];
  if (!item) return;
  if (!confirm('Delete this income record?')) return;
  /* Reverse the bank deposit only for records created by this repaired version. */
  if (item.bankId) {
    var bank = bankById(item.bankId);
    if (bank) bank.bal -= safeNumber(item.amt);
  }
  db.incomes.splice(index,1);
  beep('spend');
  save();
}
function saveNames() {
  db.incNames = [1,2,3].map(function(n) {
    return document.getElementById('rn' + n).value.trim() || 'Income ' + n;
  });
  beep('tap');
  save();
}
function addTx() {
  var amount = Number(document.getElementById('txAmt').value);
  var description = document.getElementById('txDesc').value.trim();
  var bankId = document.getElementById('txBank').value || null;
  if (!description || !Number.isFinite(amount) || amount <= 0) return alert('Enter an expense description and a valid amount.');
  var bank = bankId ? bankById(bankId) : null;
  beep('spend');
  if (bank) bank.bal -= amount;
  db.tx.push({
    id:makeId('tx-'),amt:amount,desc:description,
    bank:bank ? bank.name : 'Cash / Earnings',bankId:bank ? bank.id : null,date:today()
  });
  document.getElementById('txAmt').value = '';
  document.getElementById('txDesc').value = '';
  save();
}
function delTx(index) {
  var item = db.tx[index];
  if (!item) return;
  if (!confirm('Delete this expense record? Its bank deduction will be reversed if it was linked to a bank.')) return;
  if (item.bankId) {
    var bank = bankById(item.bankId);
    if (bank) bank.bal += safeNumber(item.amt);
  }
  db.tx.splice(index,1);
  beep('tap');
  save();
}
function clearTx() {
  if (!db.tx.length) return;
  if (!confirm('Clear all daily spending entries? Linked bank deductions will be reversed.')) return;
  db.tx.forEach(function(item) {
    if (item.bankId) {
      var bank = bankById(item.bankId);
      if (bank) bank.bal += safeNumber(item.amt);
    }
  });
  db.tx = [];
  beep('spend');
  save();
}
function togLoan(loanIndex, itemIndex) {
  var item = db.loans[loanIndex] && db.loans[loanIndex].items[itemIndex];
  if (!item) return;
  item.paid = !item.paid;
  beep(item.paid ? 'paid' : 'spend');
  save();
}
function togBill(index) {
  if (!db.bills[index]) return;
  db.bills[index].paid = !db.bills[index].paid;
  beep(db.bills[index].paid ? 'paid' : 'spend');
  save();
}
function resetBills() {
  if (!confirm('Mark every bill in ' + db.billMonth + ' as unpaid?')) return;
  db.bills.forEach(function(bill) {
    if (bill.month === db.billMonth) bill.paid = false;
  });
  beep('tap');
  save();
}
function addBill() {
  var name = document.getElementById('blName').value.trim();
  var amount = Number(document.getElementById('blAmt').value);
  var due = document.getElementById('blDue').value.trim() || 'Monthly';
  if (!name || !Number.isFinite(amount) || amount <= 0) return alert('Enter a bill name and a valid amount.');
  db.bills.push({id:makeId('bill-'),name:name,amt:amount,due:due,month:db.billMonth,paid:false});
  document.getElementById('blName').value = '';
  document.getElementById('blAmt').value = '';
  document.getElementById('blDue').value = '';
  beep('cash');
  save();
}
function delBill(index) {
  if (!db.bills[index]) return;
  if (!confirm('Delete this bill?')) return;
  db.bills.splice(index,1);
  beep('spend');
  save();
}
function expData() {
  var box = document.getElementById('bakBox');
  box.value = JSON.stringify(db, null, 2);
  box.focus();
  box.select();
  var copied = false;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(box.value).then(function() {
      alert('Backup copied. Keep a copy somewhere safe.');
    }).catch(function() {
      alert('Backup is ready in the text box. Select and copy it manually.');
    });
  } else {
    try { copied = document.execCommand('copy'); } catch (err) {}
    alert(copied ? 'Backup copied. Keep a copy somewhere safe.' : 'Backup is ready in the text box. Select and copy it manually.');
  }
}
function impData() {
  var raw = document.getElementById('bakBox').value.trim();
  if (!raw) return alert('Paste your backup JSON into the box first.');
  try {
    var parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.banks) || !Array.isArray(parsed.incomes) || !Array.isArray(parsed.tx)) {
      throw new Error('The backup does not contain the required finance tracker data.');
    }
    if (!confirm('Restore this backup? It will replace the current tracker data.')) return;
    var validated = clone(DEF);
    Object.keys(parsed).forEach(function(key) { validated[key] = parsed[key]; });
    validated.banks = parsed.banks;
    validated.incomes = parsed.incomes;
    validated.tx = parsed.tx;
    validated.bills = Array.isArray(parsed.bills) ? parsed.bills : [];
    validated.loans = Array.isArray(parsed.loans) ? parsed.loans : [];
    validated.incNames = Array.isArray(parsed.incNames) && parsed.incNames.length === 3 ? parsed.incNames : clone(DEF.incNames);
    db = validated;
    beep('cash');
    save();
    alert('Backup restored successfully.');
  } catch (err) {
    alert('Invalid backup: ' + err.message);
  }
}
function rstData() {
  if (!confirm('Reset ALL tracker data to the original default values? This cannot be undone unless you have a backup.')) return;
  db = clone(DEF);
  beep('spend');
  save();
}

function drawBanks() {
  var list = document.getElementById('bankList');
  if (!list) return;
  list.innerHTML = '';
  if (!db.banks.length) {
    list.appendChild(el('div','font-size:11px;color:#7a3b58','No bank or e-wallet accounts yet.'));
  }
  db.banks.forEach(function(bank) {
    var row = el('div','display:grid;grid-template-columns:minmax(0,1fr) 105px 28px;gap:7px;align-items:center;padding:7px 0;border-bottom:1.5px dashed #ff85b3');
    row.appendChild(el('b','font-size:12px;overflow-wrap:anywhere',bank.name));
    var balance = el('input');
    balance.type = 'number';
    balance.step = '0.01';
    balance.value = safeNumber(bank.bal).toFixed(2);
    balance.className = 'num';
    balance.setAttribute('aria-label','Balance for ' + bank.name);
    balance.onchange = function() { updBank(bank.id,this.value); };
    row.appendChild(balance);
    var remove = el('button','','×');
    remove.type = 'button'; remove.className = 'btn btn-sm btn-red';
    remove.onclick = function() { delBank(bank.id); };
    row.appendChild(remove);
    list.appendChild(row);
  });
}
function drawIncomes() {
  var list = document.getElementById('incList');
  if (!list) return;
  list.innerHTML = '';
  if (!db.incomes.length) list.appendChild(el('div','font-size:11px;color:#7a3b58','No income entries yet.'));
  for (var i = db.incomes.length - 1; i >= 0; i--) {
    (function(index) {
      var item = db.incomes[index];
      var row = el('div','display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1.5px dashed #ff85b3');
      var left = el('div','min-width:0');
      left.appendChild(el('b','font-size:12px;overflow-wrap:anywhere',(db.incNames[item.src] || 'Income') + (item.note ? ' — ' + item.note : '')));
      left.appendChild(el('div','font-size:10px;color:#7a3b58',item.date + ' • ' + (item.bank || 'Record only')));
      var right = el('div','display:flex;align-items:center;gap:6px;white-space:nowrap');
      right.appendChild(el('b','color:#c9186b', '+' + money(item.amt)));
      var remove = el('button','','X');
      remove.type = 'button'; remove.className = 'btn btn-sm btn-red';
      remove.onclick = function() { delInc(index); };
      right.appendChild(remove);
      row.appendChild(left); row.appendChild(right); list.appendChild(row);
    })(i);
  }
}
function drawExpenses() {
  var list = document.getElementById('txList');
  if (!list) return;
  list.innerHTML = '';
  if (!db.tx.length) list.appendChild(el('div','font-size:11px;color:#7a3b58','No daily expenses logged yet.'));
  for (var i = db.tx.length - 1; i >= 0; i--) {
    (function(index) {
      var item = db.tx[index];
      var row = el('div','display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1.5px dashed #ff85b3;gap:6px');
      var left = el('div','min-width:0');
      left.appendChild(el('b','font-size:12px;overflow-wrap:anywhere','🖤 ' + item.desc));
      left.appendChild(el('div','font-size:11px;color:#7a3b58',item.date + ' • ' + (item.bank || 'Cash / Earnings')));
      var right = el('div','display:flex;align-items:center;gap:6px;white-space:nowrap');
      right.appendChild(el('b','color:#d90429','-' + money(item.amt)));
      var remove = el('button','','X');
      remove.type = 'button'; remove.className = 'btn btn-sm btn-red';
      remove.onclick = function() { delTx(index); };
      right.appendChild(remove);
      row.appendChild(left); row.appendChild(right); list.appendChild(row);
    })(i);
  }
}
function drawBills() {
  var list = document.getElementById('billList');
  if (!list) return;
  list.innerHTML = '';
  var month = document.getElementById('billMonth');
  if (month) month.value = db.billMonth;
  var body = document.getElementById('billBody');
  if (body) body.style.display = db.billOpen ? 'block' : 'none';
  var arrow = document.getElementById('billArr');
  if (arrow) arrow.textContent = db.billOpen ? '▲' : '▼';
  var title = document.getElementById('billMoLbl');
  if (title) title.textContent = '🎸 MONTHLY BILLS (' + db.billMonth + ')';
  var visible = db.bills.map(function(bill,index) { return {bill:bill,index:index}; })
    .filter(function(entry) { return !entry.bill.month || entry.bill.month === db.billMonth; });
  if (!visible.length) list.appendChild(el('div','font-size:11px;color:#7a3b58;padding:8px 0','No bills for ' + db.billMonth + '. Add one below.'));
  visible.forEach(function(entry) {
    var bill = entry.bill;
    var row = el('div','display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1.5px dashed #ff85b3');
    var left = el('div','display:flex;align-items:center;gap:7px;min-width:0');
    var check = el('input');
    check.type = 'checkbox'; check.checked = !!bill.paid;
    check.style.width = '17px'; check.style.height = '17px';
    check.onchange = function() { togBill(entry.index); };
    var details = el('div','min-width:0');
    details.appendChild(el('b','font-size:12px;overflow-wrap:anywhere',bill.name));
    details.appendChild(el('div','font-size:10px;color:#7a3b58','Due: ' + (bill.due || 'Monthly') + (bill.paid ? ' • PAID' : ' • UNPAID')));
    left.appendChild(check); left.appendChild(details);
    var right = el('div','display:flex;align-items:center;gap:5px;white-space:nowrap');
    right.appendChild(el('b',bill.paid ? 'color:#0b7a5c' : 'color:#d90429',money(bill.amt)));
    var remove = el('button','','X');
    remove.type = 'button'; remove.className = 'btn btn-sm btn-red';
    remove.onclick = function() { delBill(entry.index); };
    right.appendChild(remove);
    row.appendChild(left); row.appendChild(right); list.appendChild(row);
  });
}
function drawLoans() {
  var list = document.getElementById('loanList');
  if (!list) return;
  list.innerHTML = '';
  db.loans.forEach(function(loan, loanIndex) {
    var paidTotal = 0, unpaidTotal = 0;
    (loan.items || []).forEach(function(item) {
      if (item.paid) paidTotal += safeNumber(item.amt);
      else unpaidTotal += safeNumber(item.amt);
    });
    var card = el('div','background:#fff0f6;border:2.5px solid #1a0b12;border-radius:14px;padding:11px;margin-bottom:11px;box-shadow:3px 3px 0 #1a0b12');
    var header = el('div','display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer');
    header.onclick = function() { togLoanCard(loanIndex); };
    var heading = el('div','min-width:0');
    heading.appendChild(el('b','font-size:13px;overflow-wrap:anywhere','⚡ ' + loan.name));
    heading.appendChild(el('div','font-size:10px;color:#7a3b58',loan.note || 'Loan schedule'));
    var arrow = el('b','','' + (loan.open ? '▲' : '▼'));
    header.appendChild(heading); header.appendChild(arrow);
    var summary = el('div','display:flex;justify-content:space-between;gap:8px;margin-top:8px;font-size:11px;font-weight:800');
    summary.appendChild(el('span','color:#0b7a5c','Paid: ' + money(paidTotal)));
    summary.appendChild(el('span','color:#d90429','Unpaid: ' + money(unpaidTotal)));
    card.appendChild(header); card.appendChild(summary);
    if (loan.open) {
      var itemsBox = el('div','margin-top:8px;border-top:1.5px dashed #ff85b3;padding-top:5px');
      (loan.items || []).forEach(function(item, itemIndex) {
        var itemRow = el('label','display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px dashed #ffb5d0;font-size:12px');
        var itemLeft = el('span','display:flex;align-items:center;gap:7px');
        var checkbox = el('input');
        checkbox.type = 'checkbox'; checkbox.checked = !!item.paid;
        checkbox.style.width = '16px'; checkbox.style.height = '16px';
        checkbox.onchange = function() { togLoan(loanIndex,itemIndex); };
        itemLeft.appendChild(checkbox);
        itemLeft.appendChild(el('span','font-weight:800',item.m + (item.paid ? ' • PAID' : '')));
        itemRow.appendChild(itemLeft);
        itemRow.appendChild(el('b',item.paid ? 'color:#0b7a5c' : 'color:#d90429',money(item.amt)));
        itemsBox.appendChild(itemRow);
      });
      card.appendChild(itemsBox);
    }
    list.appendChild(card);
  });
}
function draw() {
  var badge = document.getElementById('badge');
  if (badge && badge.textContent.indexOf('Saved') === -1) badge.textContent = 'Pink v31';
  var soundButton = document.getElementById('sndBtn');
  if (soundButton) soundButton.textContent = db.snd ? '🔊 ON' : '🔇 OFF';

  var bankTotal = db.banks.reduce(function(sum,bank) { return sum + safeNumber(bank.bal); },0);
  var grossIncome = db.incomes.reduce(function(sum,item) { return sum + safeNumber(item.amt); },0);
  var expenseTotal = db.tx.reduce(function(sum,item) { return sum + safeNumber(item.amt); },0);
  var unpaidBills = db.bills.reduce(function(sum,bill) {
    return sum + (!bill.paid ? safeNumber(bill.amt) : 0);
  },0);
  var paidBills = db.bills.reduce(function(sum,bill) {
    return sum + (bill.paid ? safeNumber(bill.amt) : 0);
  },0);
  var paidLoans = 0, unpaidLoans = 0;
  db.loans.forEach(function(loan) {
    (loan.items || []).forEach(function(item) {
      if (item.paid) paidLoans += safeNumber(item.amt);
      else unpaidLoans += safeNumber(item.amt);
    });
  });

  var deductions = 0;
  if (db.deductBills) deductions += paidBills;
  if (db.deductTx) deductions += expenseTotal;
  if (db.deductLoans) deductions += paidLoans;
  var netIncome = grossIncome - deductions;

  var values = {
    tBank:money(bankTotal),
    tInc:money(netIncome),
    tIncSub:'Gross: ' + money(grossIncome),
    tDebt:money(unpaidLoans),
    tTxTop:money(expenseTotal),
    tBillSub:'Unpaid Bills: ' + money(unpaidBills),
    tTx:money(expenseTotal)
  };
  Object.keys(values).forEach(function(id) {
    var node = document.getElementById(id);
    if (node) node.textContent = values[id];
  });

  [0,1,2].forEach(function(index) {
    var label = document.getElementById('lI' + (index+1));
    var value = document.getElementById('vI' + (index+1));
    var total = db.incomes.reduce(function(sum,item) {
      return sum + (Number(item.src) === index ? safeNumber(item.amt) : 0);
    },0);
    if (label) label.textContent = db.incNames[index] || 'Income ' + (index+1);
    if (value) value.textContent = money(total);
    var rename = document.getElementById('rn' + (index+1));
    if (rename && document.activeElement !== rename) rename.value = db.incNames[index] || '';
  });

  var sourceSelect = document.getElementById('incSrc');
  if (sourceSelect) {
    var previousSource = sourceSelect.value;
    sourceSelect.innerHTML = '';
    db.incNames.forEach(function(name,index) {
      var option = el('option','',name);
      option.value = String(index);
      sourceSelect.appendChild(option);
    });
    if (previousSource !== '') sourceSelect.value = previousSource;
  }
  var incomeBank = document.getElementById('incBank');
  var expenseBank = document.getElementById('txBank');
  if (incomeBank) bankOptions(incomeBank,true,incomeBank.value);
  if (expenseBank) bankOptions(expenseBank,false,expenseBank.value);

  var billOption = document.getElementById('optBill');
  var txOption = document.getElementById('optTx');
  var loanOption = document.getElementById('optLoan');
  if (billOption) billOption.checked = !!db.deductBills;
  if (txOption) txOption.checked = !!db.deductTx;
  if (loanOption) loanOption.checked = !!db.deductLoans;

  drawBanks();
  drawIncomes();
  drawExpenses();
  drawBills();
  drawLoans();
}

draw();
