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
    utils:{decode_range:()=>({s:{r:0,c:0},e:{r:1,c:50}}),encode_cell:({r,c})=>`R${r}C${c}`,
      decode_cell:a=>{const m=/^R(\d+)C(\d+)$/.exec(a);return m?{r:+m[1],c:+m[2]}:null}}};
  const book=R.bookFrom(XLSX,new Uint8Array([0]),'wide.xlsx');
  const t=R.parseTable(book.sheets[0]);
  assert.ok(t,'table not found on a wide sheet');
  assert.equal(t.rows.length,1);
  assert.equal(t.rows[0].rate,450);
  assert.equal(t.rows[0].qty,120);
  assert.equal(t.rows[0].unit,'m');
});

// IPC (interim payment certificate) import, shaped like an AAA certificate.
const ipcRows=(offset)=>{
  const pad=[];for(let i=0;i<offset;i++)pad.push([null,null]);
  const blank=()=>new Array(17).fill(null);
  const meta=[['Project :','Demo Project'],['Contractor:','Demo Contractor'],['Invoice :','Interim Payment Certificate No.01']];
  const h1=blank();h1[0]='Item';h1[1]='Description';h1[2]='Main Contract';h1[7]='Quantity';h1[11]='Total Amount';h1[15]='Fixation';
  const h2=blank();h2[2]='Unit';h2[3]='BOQ Quantity';h2[4]='Unit Rate';h2[5]='Total';h2[7]='Previous';h2[8]='Current';h2[9]='Cumulative';h2[11]='Previous';h2[15]='Weight';h2[16]='Fixation';
  const r=(v)=>{const x=blank();Object.keys(v).forEach(k=>x[+k]=v[k]);return x};
  const scope=r({1:'Infrastructure',5:1000});
  const div=r({1:'Division 31 - Earthwork (Roads)',5:600});
  const sec=r({1:'Section 31 20 00-Earth Moving'});
  const item1=r({1:'By cubic meter, cutting at all types of soil',2:'m3',3:200,4:108.17,5:21634,15:1,16:1});
  const fix1=r({1:'Excavation',15:0.95,16:0.95});
  const fix2=r({1:'Testing',15:0.05,16:0.05});
  const item2=r({1:'Filling with borrowed material',2:'m3',3:10,4:178.39,5:'Rate Only',15:1});
  const div2=r({1:'Division 2 - Site Construction (Swimming Pools)',5:0});
  const item3=r({1:'Pool shell waterproofing',2:'m2',3:50,4:900,5:45000});
  return pad.concat(meta,[blank(),h1,h2,scope,div,sec,item1,fix1,fix2,item2,div2,item3]);
};
const ipcGrand=()=>[
  [null,null],
  ['Item','Description','Contract'],
  [null,null,'Amount'],
  [null,'Value of Executed Work (Basic Scope)'],
  [1,'Infrastructure',600],
  [2,'Public Landscape',300],
  [3,'Private Garden Landscape',100],
  [null,'Sub-Total for Basic Scope',1000],
];
test('IPC import reads the BOQ items, skips fixation rows and sets the contract sum',()=>{
  const book={name:'ipc.xlsx',sheets:[sheet('SOD BOQ',ipcRows(0)),sheet('Grand Summary',ipcGrand())]};
  const r=R.parseIPC(book);
  assert.ok(r,'no IPC parsed');
  assert.equal(r.count,3);
  assert.equal(r.stats.fixation,2);
  assert.equal(r.stats.rateOnly,1);
  assert.equal(r.stats.divisions,2);
  assert.equal(r.stats.sections,1);
  assert.equal(r.contractSum,1000);
  assert.deepEqual(r.scopes.map(s=>s.name),['Infrastructure','Public Landscape','Private Garden Landscape']);
  assert.equal(r.items[0].code,'INF-31-01');
  assert.equal(r.items[0].scope,'Infrastructure');
  assert.match(r.items[0].division,/Division 31/);
  assert.match(r.items[0].section,/Section 31 20 00/);
  assert.equal(r.items[0].qty,200);
  assert.equal(r.items[0].rate,108.17);
  assert.equal(r.total,Math.round((200*108.17+10*178.39+50*900)*100)/100);
});
test('IPC header is found by its labels, not by a fixed row, and undeclared divisions are reported',()=>{
  const book={name:'ipc.xlsx',sheets:[sheet('SOD BOQ',ipcRows(5)),sheet('Grand Summary',ipcGrand())]};
  const r=R.parseIPC(book);
  assert.ok(r,'header not found after the rows shifted');
  assert.equal(r.count,3);
  assert.equal(r.stats.undeclared.length,1);
  assert.match(r.stats.undeclared[0].name,/Swimming Pools/);
  assert.equal(r.stats.undeclared[0].amount,45000);
  assert.equal(r.declaredTotal,Math.round((21634+45000)*100)/100);
});
test('IPC cover page supplies the package code, contractor and contract type',()=>{
  const cover=sheet('Cover',[
    [null,null,null,null,null],
    ['Mivida Demo Project'],
    ['Contract Ref. :','PKG#9'],
    ['Contract Name :','Demo infrastructure works'],
    ['Contractor :','Demo Contractor','  ',null,'Contractor Submission Date:',46337],
    ['Original  Contract  Sum',null,null,null,1000],
    ['Contract Type','Re-measured'],
    ['Invoice :','Interim Payment Certificate No.02 Rev.00'],
  ]);
  const book={name:'DEMO - PKG#9 - IPC#2.xlsx',sheets:[cover,sheet('SOD BOQ',ipcRows(0)),sheet('Grand Summary',ipcGrand())]};
  const r=R.parseIPC(book);
  assert.equal(r.meta.code,'PKG#9');
  assert.equal(r.meta.contractor,'Demo Contractor');
  assert.equal(r.meta.name,'Demo infrastructure works');
  assert.equal(r.meta.contractType,'Re-measured');
  assert.equal(r.meta.coverSum,1000);
  assert.match(r.meta.invoice,/Interim Payment Certificate/);
});

// Cells that arrive as text: currency, thousands separators, trailing punctuation.
test('numbers written as text are read: currency, separators, trailing colon',()=>{
  const t=R.parseTable(sheet('BOQ',[['Item','Description','Unit','Qty','Rate','Amount'],
    [1,'Excavation','m3','1,200','120.50','144,600.00'],
    [2,'Blinding','m3','25,000','123.0098:','3,075,245.00'],
    [3,'Deductible','m3','(1,200)','100','(120,000)']]));
  assert.equal(t.rows.length,3);
  assert.equal(t.rows[0].qty,1200);
  assert.equal(t.rows[0].rate,120.5);
  assert.equal(t.rows[0].amount,144600);
  assert.equal(t.rows[1].qty,25000);
  assert.equal(t.rows[1].rate,123.0098);
  assert.equal(t.rows[1].amount,3075245);
  assert.equal(t.rows[2].qty,-1200);
  assert.equal(t.rows[2].amount,-120000);
});
test('an IPC whose quantities and rates are text still imports and reconciles',()=>{
  const rows=ipcRows(0).map(r=>r.slice());
  // turn the first item's cells into the text forms seen in real certificates
  const i=rows.findIndex(r=>r&&r[1]==='By cubic meter, cutting at all types of soil');
  rows[i][3]='25,000';rows[i][4]='123.0098:';rows[i][5]='3,075,245.00';
  const book={name:'ipc.xlsx',sheets:[sheet('SOD BOQ',rows),sheet('Grand Summary',ipcGrand())]};
  const r=R.parseIPC(book);
  assert.equal(r.count,3);
  const it=r.items.find(x=>/cutting at all types/.test(x.desc));
  assert.equal(it.qty,25000);
  assert.equal(it.rate,123.0098);
  assert.equal(it.amount,3075245);
  assert.equal(r.declaredTotal,Math.round((3075245+45000)*100)/100);
});
test('an IPC with no scope rows and no Grand Summary still produces usable codes',()=>{
  const rows=ipcRows(0).filter(r=>!r||r[1]!=='Infrastructure');
  const book={name:'ATRIUM - PKG#1 - IPC#1.xlsx',sheets:[sheet('SOD BOQ',rows)]};
  const r=R.parseIPC(book);
  assert.ok(r);
  assert.equal(r.contractSum,null);
  assert.deepEqual(r.scopes,[]);
  assert.equal(r.count,3);
  assert.match(r.items[0].code,/^BOQ-31-01$/);
  assert.equal(r.items[0].scope,'');
  assert.match(r.items[0].division,/Division 31/);
});

// Certificates that carry one sheet per villa type.
test('an IPC with a sheet per villa type aggregates every sheet and prefixes the codes',()=>{
  const villa=(name,typeTotal)=>{
    const blank=()=>new Array(20).fill(null);
    const h1=blank();h1[0]='Item';h1[1]='Description';h1[2]='Contract';h1[10]='Quantity';h1[14]='Fixation';
    const h2=blank();h2[2]='Unit';h2[3]='BOQ Quantity';h2[4]='No. of Villas';h2[5]='Total Quantity';h2[6]='Unit Rate';h2[7]='Total';h2[14]='Weight';
    const r=v=>{const x=blank();Object.keys(v).forEach(k=>x[+k]=v[k]);return x};
    return [[],[],['Project :','Demo'],[],blank(),h1,h2,
      r({1:'VILLA TYPE : '+name,7:typeTotal}),
      r({1:'DIVISION 3 : CONCRETE',7:typeTotal}),
      r({1:'Section 033000 Cast-In-Place Concrete'}),
      r({0:1,1:'Blinding layer',2:'m3',3:18,4:10,5:180,6:5222.54777,7:940058.598672}),
      r({1:'Formwork',14:0.35,15:0.35}),
      r({1:'Concrete pouring',14:0.6,15:0.6}),
      r({0:2,1:'PC footings',2:'m3',3:37,4:10,5:370,6:5222.54777,7:1932342.675048}),
      r({1:'Cube tests',14:0.05,15:0.05})];
  };
  const gs=[['Item','Description','Contract'],[null,null,'Amount'],[null,'Parcel 01 Villas'],[1,'VILLA T06','No.',2,1000,2000],[null,'Sub-Total for Basic Scope',null,null,null,2000]];
  const book={name:'ATRIUM - PKG#01 - IPC#10.xlsx',sheets:[
    sheet('Cover',[['Contract Ref. :','PKG#01'],['Contractor :','Atrium']]),
    sheet('Grand Summary',gs),
    sheet('T06',villa('T06',2872401.27)),
    sheet('V02A',villa('V02A',2872401.27))]};
  const r=R.parseIPC(book);
  assert.ok(r);
  assert.equal(r.sheets.length,2,'both villa sheets should be read');
  assert.equal(r.count,4);
  assert.equal(r.stats.fixation,6);
  assert.deepEqual(r.items.map(i=>i.code),['T06-3-01','T06-3-02','V02A-3-01','V02A-3-02']);
  assert.equal(r.items[0].qty,180,'total quantity across villas is used, not the per-villa quantity');
  assert.equal(r.items[0].rate,5222.54777);
  assert.equal(r.items[0].amount,940058.598672);
  assert.equal(r.contractSum,2000);
});
