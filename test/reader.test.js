const test=require('node:test'),assert=require('node:assert/strict'),R=require('../src/reader.js');
test('amount in words',()=>{assert.equal(R.amountWords(-1250.5),'Only Negative One Thousand Two Hundred and Fifty Egyptian Pounds and Fifty Piasters Only.')});
test('words read back to a value',()=>{const w=R.wordsValue('IN WORDS : Only Two Million Four Hundred and Thirty Six Thousand Egyptian Pounds and Sixty Five Piasters');assert.equal(w.whole,2436000);assert.equal(w.piasters,65)});
const sheet=(name,rows)=>({name,hidden:false,errors:0,rows});
test('priced table reads bands, skips totals, takes parent text',()=>{const t=R.parseTable(sheet('BOQ',[['Item','Description','Unit','Qty','Rate','Amount'],[null,'Omission'],[null,'Plain concrete'],[1,'Isolated footings','m3',2,100,-200],[null,'Total Omission',null,null,null,-200],[null,'Addition'],[2,'New wall','m2',5,10,50],[null,'Risk Allowance',null,0.1,null,5],[null,'Total Amount',null,null,null,-145]]));assert.equal(t.rows.length,2);assert.equal(t.rows[0].band,'Omission');assert.match(t.rows[0].desc,/Plain concrete/);assert.equal(t.risk.amount,5)});
test('wrong words on a CR form are flagged',()=>{const rows=[[],['Subject:',null,'Test'],['CR No. :',null,'CR-0005'],['Value of This CR:',null,1000,null,'IN WORDS : Only Two Thousand Egyptian Pounds Only.']];const c=R.parseCR({name:'CR-0005 test.xlsx',sheets:[sheet('Cover',rows)]});assert.equal(c.no,'CR-0005');assert.ok(c.issues.some(i=>i.level==='error'))});
test('similar item ranking',()=>{const b=[{code:'A',desc:'Ceramic floor tiles 60x60',unit:'m2',rate:1},{code:'B',desc:'UPVC drainage pipe',unit:'m',rate:1}];assert.equal(R.similar('Porcelain floor tiles 80x80','m2',b)[0].b.code,'A')});
test('contract clauses are found by topic',()=>{const c=R.autoClauses('13.3 Variations shall be valued at the rates in the Bill of Quantities.\n20.1 The Contractor shall give notice within 28 days of the event.');assert.deepEqual(c.map(x=>x.topic),['Variation pricing','Notices'])});

// AAA / Egyptian BOQ format: unit price as "U/P LE", total as "T/P LE".
test('AAA header row: U/P and T/P are read as rate and amount',()=>{
  const rows=[['SECTION No.','ITEM','DESCRIPTION','UNIT','QTY.','U/P\nLE','T/P\nLE'],
    [331400,1,'SITEWORK FOR IRRIGATION WATER DISTRIBUTION SYSTEMS:',null,null,null,null],
    [null,1.1,'For External Dia. 75 mm','M.',265,2434.29422796,645087.9704094],
    [null,1.2,'For External Dia. 110 mm','M.',682,2955.92870538,2015943.37706916],
    [null,null,'Total Amount',null,null,null,2661031.35]];
  const t=R.parseTable(sheet('IRRIGATION',rows));
  assert.equal(t.rows.length,2);
  assert.equal(t.rows[0].unit,'M.');
  assert.equal(t.rows[0].qty,265);
  assert.equal(t.rows[0].rate,2434.29422796);
  assert.equal(t.rows[0].amount,645087.9704094);
  assert.match(t.rows[1].desc,/Dia\. 110 mm/);
  assert.equal(t.total,2661031.35);
});
test('a plain Rate and Amount header still parses as before',()=>{
  const t=R.parseTable(sheet('BOQ',[['Item','Description','Unit','Qty','Rate','Amount'],[1,'Plain concrete','m3',2,100,200]]));
  assert.equal(t.rows[0].rate,100);
  assert.equal(t.rows[0].amount,200);
});

// Header variants from real Egyptian BOQ sheets.
test('Item Description header is found, plain Description and Type still work',()=>{
  const a=R.parseTable(sheet('BOQ',[['Item','Item Description','Unit','Qty','Rate','Amount'],[1,'Blinding concrete','m3',4,900,3600]]));
  assert.equal(a.rows.length,1);
  assert.equal(a.rows[0].desc,'Blinding concrete');
  assert.equal(a.rows[0].rate,900);
  const b=R.parseTable(sheet('BOQ',[['Item','Description','Unit','Qty','Rate','Amount'],[1,'Blinding concrete','m3',4,900,3600]]));
  assert.equal(b.rows[0].desc,'Blinding concrete');
  const c=R.parseTable(sheet('BOQ',[['Item','Type','Unit','Qty','Rate','Amount'],[1,'Blinding concrete','m3',4,900,3600]]));
  assert.equal(c.rows[0].desc,'Blinding concrete');
});
test('a Unit Rate column is never read as the unit column',()=>{
  const t=R.parseTable(sheet('BOQ',[['Item','Description','Unit Rate','Unit','Qty','Rate','Amount'],[1,'Excavation',1200,'m3',10,1200,12000]]));
  assert.equal(t.rows[0].unit,'m3');
  assert.equal(t.rows[0].rate,1200);
  assert.equal(t.rows[0].qty,10);
  const only=R.parseTable(sheet('BOQ',[['Item','Description','Unit Rate','Qty','Amount'],[1,'Excavation',1200,10,12000]]));
  assert.equal(only,null);
});
test('wide sheets keep columns past 40, so a far-right rate column is read',()=>{
  // Minimal stand-in for the workbook loader, so the test needs no extra package.
  const cells={'R0C1':{t:'s',v:'Item'},'R0C2':{t:'s',v:'Description'},'R0C4':{t:'s',v:'Unit'},'R0C5':{t:'s',v:'Qty'},'R0C45':{t:'s',v:'Unit Rate'},'R0C50':{t:'s',v:'Price'},
    'R1C1':{t:'n',v:1},'R1C2':{t:'s',v:'Sewer line 200 mm'},'R1C4':{t:'s',v:'m'},'R1C5':{t:'n',v:120},'R1C45':{t:'n',v:450},'R1C50':{t:'n',v:54000}};
  const XLSX={read:()=>({SheetNames:['BOQ'],Sheets:{BOQ:Object.assign({'!ref':'A1:AY2'},cells)},Workbook:{Sheets:[{}]}}),
    utils:{decode_range:()=>({s:{r:0,c:0},e:{r:1,c:50}}),encode_cell:({r,c})=>`R${r}C${c}`}};
  const book=R.bookFrom(XLSX,new Uint8Array([0]),'wide.xlsx');
  const t=R.parseTable(book.sheets[0]);
  assert.ok(t,'table not found on a wide sheet');
  assert.equal(t.rows.length,1);
  assert.equal(t.rows[0].rate,450);
  assert.equal(t.rows[0].qty,120);
  assert.equal(t.rows[0].unit,'m');
});
