// Fictional sample projects. Names, quantities and rates are invented. No client data.
window.sampleState = function () {
  const E = window.Engine;
  const boq1 = [
    ['F-101','Ceramic floor tiles 60x60 including adhesive and grout','m2',4200,620,'Finishes'],
    ['F-102','Ceramic wall tiles to wet areas','m2',3100,560,'Finishes'],
    ['F-103','Emulsion paint to internal walls, three coats','m2',18500,95,'Finishes'],
    ['C-201','Reinforced concrete to boundary wall footing','m3',320,5400,'Civil'],
    ['C-202','Block work 200 mm to boundary wall','m2',2600,640,'Civil'],
    ['C-203','Cement plaster to boundary wall','m2',5200,180,'Civil'],
    ['M-301','UPVC drainage pipe 110 mm','m',1450,410,'Mechanical'],
    ['E-401','LED downlight 12 W, supply and install','No',860,950,'Electrical'],
    ['E-402','Power socket outlet, twin','No',1240,380,'Electrical']
  ].map(([code,desc,unit,qty,rate,discipline])=>({code,desc,unit,qty,rate,discipline}));
  const boq2 = [
    ['R-101','Asphalt wearing course 50 mm','m2',12000,310,'Civil'],
    ['R-102','Interlock pavers to walkways','m2',6400,540,'Civil'],
    ['W-201','HDPE water main 160 mm','m',2300,1150,'Mechanical'],
    ['E-301','Street light pole 6 m with LED head','No',140,28500,'Electrical']
  ].map(([code,desc,unit,qty,rate,discipline])=>({code,desc,unit,qty,rate,discipline}));
  const docs = names => names.map(n=>({category:n[0],name:n[1],rev:n[2]||'',date:n[3]||''}));
  const k1 = { id:'k1', code:'PK-01', name:'Villas Zone A', contractor:'Cedar Build (fictional)', types:[{name:'Type A',count:24},{name:'Type B',count:16}], vos:[], clauses:[{id:'c1',topic:'Variation pricing',ref:'13.3',text:'Variations are valued at BOQ rates where applicable, then at rates derived from similar items, then at fair rates.'},{id:'c2',topic:'OH&P',ref:'13.3.2',text:'New rates carry 30% for overhead and profit on cost.'},{id:'c3',topic:'Notices',ref:'20.1',text:'The Contractor gives notice within 28 days of the event.'},{id:'c4',topic:'Free issue',ref:'Annex 1',text:'Listed items are free issue by the Employer.'}],
    contract:{type:'Lump Sum',typeOther:'',markupPct:30,riskPct:10,date:'2026-01-12',designFeesIncluded:'No',iftIsIfc:'No',geotech:'Yes',vatPct:14,pricingClause:'Particular Conditions 13.3: BOQ rates first, then similar items, then fair rates with OH&P.',paymentClause:'Particular Conditions 14.3: monthly IPC, 5% retention.',notes:''},
    docs:docs([['Contract','Contract agreement PK-01.pdf','0','2026-01-12'],['Particular Conditions','PC extract variations and payment.pdf','0','2026-01-12'],['Stamped BOQ','PK-01 stamped BOQ.xlsx','0','2026-01-12'],['IFT drawings','IFT architectural set.pdf','B','2025-11-02'],['IFC drawings','IFC architectural set.pdf','C','2026-03-20'],['Geotechnical report','Soil report Zone A.pdf','0','2025-08-15'],['Specifications','Section 09 Floor and wall finishes.pdf','1','2025-11-02'],['Queries','Tender query log.xlsx','0','2025-12-10']]).map(d=>d.category==='Specifications'?{...d,indexed:2,chunks:[{page:14,text:'Porcelain and ceramic floor tiles shall be fixed with polymer modified adhesive and epoxy grout. Tile size and finish as per approved sample. Floor tiles include skirting where shown.'},{page:15,text:'Block work to boundary wall shall be 200 mm hollow block with cement plaster on both faces.'}]}:d.category==='Queries'?{...d,indexed:1,chunks:[{page:'Q-031',text:'Query 31: Confirm whether floor tile skirting is included in the ceramic floor tile rate. Reply: skirting is measured separately.'}]}:d),
    boq:boq1, changes:[] };
  const k2 = { id:'k2', code:'PK-02', name:'Infrastructure Works', contractor:'Delta Civil (fictional)', types:[], vos:[], clauses:[],
    contract:{type:'Re-measured',typeOther:'',markupPct:30,riskPct:10,date:'2026-02-02',designFeesIncluded:'No',iftIsIfc:'Yes',geotech:'Yes',vatPct:14,pricingClause:'Particular Conditions 13.3: quantities re-measured from executed work.',paymentClause:'Monthly IPC by measured quantities.',notes:''},
    docs:docs([['Contract','Contract agreement PK-02.pdf','0','2026-02-02'],['Stamped BOQ','PK-02 stamped BOQ.xlsx','0','2026-02-02']]),
    boq:boq2, changes:[] };

  k1.changes.push({ id:'CE-PK01-001', title:'Clubhouse flooring upgrade from ceramic to porcelain', description:'Replace all ceramic floor tiles with 80x80 porcelain following the revised interior package.', reason:'Design Change', reasonRef:'Client email 12-Mar-2026', discipline:'Finishes', riskPct:0, originator:'Client', basis:'BOQ rates and supplier quotation', references:'Interior package Rev C', abortive:{status:'No',by:'',ref:'',notes:''}, si:[{no:'SI-014',date:'2026-04-05',ref:'SI letter 014'}],
    lines:[
      {id:'l1',action:'Omission',scope:'full',boqCode:'F-101',takeoffQty:'',contractorQty:4200,contractorRate:620},
      {id:'l2',action:'Addition',desc:'Porcelain floor tiles 80x80 including adhesive and grout',unit:'m2',discipline:'Finishes',replacesCode:'F-101',takeoffQty:4050,rateSource:'New',quoteRef:'Supplier quote Q-221',breakdown:[{cat:'Supply',item:'Porcelain tile',unit:'m2',qty:1.05,rate:560},{cat:'Supply',item:'Adhesive and grout',unit:'m2',qty:1,rate:95},{cat:'Install',item:'Installation',unit:'m2',qty:1,rate:130}],contractorQty:4200,contractorRate:1010}
    ],
    stages:[
      {stageId:'dcr',kind:'DCR',no:'DCR-007',date:'2026-03-15',status:'Approved',amount:2050000,approved:'',letterRef:'DCR letter 007',deltaReason:''},
      {stageId:'cr',kind:'CR',no:'CR-012',date:'2026-03-29',status:'Approved',amount:1834980,approved:'',letterRef:'',deltaReason:'Tile size changed to 80x80 after the supplier quote.'},
      {stageId:'vo',kind:'VO',no:'VO-005',date:'2026-05-10',status:'Approved',amount:1834980,approved:1800000,letterRef:'VO letter 005',deltaReason:''}
    ]});
  k1.changes.push({ id:'CE-PK01-002', title:'Wall tile height reduced in guest bathrooms', description:'Reduce wall tiling to 1.2 m in guest bathrooms and paint the area above.', reason:'Value Engineering', reasonRef:'Cost saving workshop 02', discipline:'Finishes', abortive:{status:'No',by:'',ref:'',notes:''}, si:[],
    lines:[
      {id:'l3',action:'Omission',scope:'partial',boqCode:'F-102',takeoffQty:640,contractorQty:600,contractorRate:560},
      {id:'l4',action:'Addition',desc:'Emulsion paint to tiled area removed',unit:'m2',discipline:'Finishes',takeoffQty:640,rateSource:'BOQ',rateRef:'F-103',contractorQty:640,contractorRate:110}
    ],
    stages:[{stageId:'dcr',kind:'DCR',no:'DCR-009',date:'2026-07-02',status:'Approved',amount:-295000,approved:'',letterRef:'',deltaReason:''},{stageId:'cr',kind:'CR',no:'CR-016',date:'2026-07-20',status:'Pending Client',amount:-291520,approved:'',letterRef:'',deltaReason:'Measured from the revised bathroom drawings.'}]});
  k1.changes.push({ id:'CE-PK01-003', title:'Boundary wall relocated along the north plot line', description:'Move 180 m of boundary wall 2 m inward. Part of the wall is already built and has to be demolished.', reason:"Contractor's Proposal", reasonRef:'Notice letter COR-118', discipline:'Civil', abortive:{status:'Yes',by:'Supervision consultant',ref:'Site memo 044',notes:'Blockwork built before the instruction.'}, si:[{no:'SI-021',date:'2026-08-11',ref:'SI letter 021'}],
    lines:[
      {id:'l5',action:'Omission',scope:'partial',boqCode:'C-202',takeoffQty:540,executedQty:210,contractorQty:540,contractorRate:640},
      {id:'l6',action:'Omission',scope:'partial',boqCode:'C-203',takeoffQty:1080,executedQty:0,contractorQty:1080,contractorRate:180},
      {id:'l7',action:'Addition',desc:'Block work 200 mm to relocated wall',unit:'m2',discipline:'Civil',takeoffQty:556,rateSource:'BOQ',rateRef:'C-202',contractorQty:600,contractorRate:640},
      {id:'l8',action:'Addition',desc:'Cement plaster to relocated wall',unit:'m2',discipline:'Civil',takeoffQty:1112,rateSource:'BOQ',rateRef:'C-203',contractorQty:1200,contractorRate:180},
      {id:'l9',action:'Addition',desc:'Demolish executed block work and remove debris',unit:'m2',discipline:'Civil',takeoffQty:210,rateSource:'Derived',rateRef:'C-202',factor:0.3,derivation:'Demolition taken as 30% of the block work rate',contractorQty:210,contractorRate:320}
    ],
    stages:[{stageId:'dcr',kind:'DCR',no:'DCR-011',date:'2026-07-28',status:'Approved',amount:0,approved:'',letterRef:'COR-118',deltaReason:''},{stageId:'cr',kind:'CR',no:'CR-019',date:'2026-08-04',status:'Pending AAA',amount:0,approved:'',letterRef:'COR-118',deltaReason:'Contractor notice received before measurement.'}]});
  k2.changes.push({ id:'CE-PK02-001', title:'Walkway finish changed from pavers to asphalt in Zone C', description:'Omit interlock pavers from Zone C walkways and use asphalt instead.', reason:'Value Engineering', reasonRef:'VE proposal 03', discipline:'Civil', abortive:{status:'Not applicable',by:'',ref:'',notes:''}, si:[],
    lines:[
      {id:'l10',action:'Omission',scope:'partial',boqCode:'R-102',takeoffQty:2150,contractorQty:2150,contractorRate:540},
      {id:'l11',action:'Addition',desc:'Asphalt wearing course to walkways',unit:'m2',discipline:'Civil',takeoffQty:2085,rateSource:'BOQ',rateRef:'R-101',replacesCode:'R-102',contractorQty:2150,contractorRate:310}
    ],
    stages:[{stageId:'cr',kind:'CR',no:'CR-003',date:'2026-06-14',status:'Pending Consultant',amount:-450015,approved:'',letterRef:'',deltaReason:''}]});
  k2.changes.push({ id:'CE-PK02-002', title:'Street lighting omitted from service road', description:'Omit poles along the service road.', reason:'Client Change', reasonRef:'Client email 03-Sep-2026', discipline:'Electrical', abortive:{status:'No',by:'',ref:'',notes:''}, si:[],
    lines:[{id:'l12',action:'Omission',scope:'partial',boqCode:'E-301',takeoffQty:40}],
    stages:[{stageId:'dcr',kind:'DCR',no:'DCR-002',date:'2026-09-06',status:'Pending AAA',amount:-1140000,approved:'',letterRef:'',deltaReason:''}]});
  const boq3 = [
    ['F-201','Porcelain floor tiles 80x80 including adhesive and grout','m2',2900,780,'Finishes'],
    ['F-202','Skirting 10 cm to match floor tiles','m',2600,65,'Finishes'],
    ['C-301','Reinforced concrete to foundations','m3',410,5250,'Civil'],
    ['M-401','Split AC unit 2.25 HP, supply and install','No',72,21500,'Mechanical']
  ].map(([code,desc,unit,qty,rate,discipline])=>({code,desc,unit,qty,rate,discipline}));
  const boq4 = [
    ['L-101','Supply and plant trees, 4-5 m height','No',260,3200,'Landscape'],
    ['L-102','Irrigation main line HDPE 90 mm','m',3400,520,'Landscape'],
    ['L-103','Interlock pavers to parking bays','m2',4100,540,'Landscape'],
    ['L-104','Topsoil and grass to open areas','m2',9800,85,'Landscape']
  ].map(([code,desc,unit,qty,rate,discipline])=>({code,desc,unit,qty,rate,discipline}));
  const k3 = { id:'k3', code:'PK-03', name:'Townhouses Zone B', contractor:'Nile Delta Contracting (fictional)', types:[{name:'Type C',count:18},{name:'Type D',count:18}], vos:[], clauses:[{id:'c5',topic:'Variation pricing',ref:'13.3',text:'Variations are valued at BOQ rates where applicable, then at rates derived from similar items, then at fair rates.'},{id:'c6',topic:'OH&P',ref:'13.3.2',text:'New rates carry 30% for overhead and profit on cost.'}],
    contract:{type:'Lump Sum',typeOther:'',markupPct:30,riskPct:10,date:'2026-01-25',designFeesIncluded:'No',iftIsIfc:'No',geotech:'Yes',vatPct:14,pricingClause:'Particular Conditions 13.3: BOQ rates first, then similar items, then fair rates with OH&P.',paymentClause:'Particular Conditions 14.3: monthly IPC, 5% retention.',notes:''},
    docs:docs([['Contract','Contract agreement PK-03.pdf','0','2026-01-25'],['Stamped BOQ','PK-03 stamped BOQ.xlsx','0','2026-01-25'],['IFC drawings','IFC architectural set Zone B.pdf','A','2026-04-10']]),
    boq:boq3, changes:[] };
  const k4 = { id:'k4', code:'PK-04', name:'Landscape and External Works', contractor:'Green Field Landscaping (fictional)', types:[], vos:[], clauses:[],
    contract:{type:'Re-measured',typeOther:'',markupPct:30,riskPct:10,date:'2026-05-03',designFeesIncluded:'No',iftIsIfc:'Yes',geotech:'No',vatPct:14,pricingClause:'Particular Conditions 13.3: quantities re-measured from executed work.',paymentClause:'Monthly IPC by measured quantities.',notes:''},
    docs:docs([['Contract','Contract agreement PK-04.pdf','0','2026-05-03'],['Stamped BOQ','PK-04 stamped BOQ.xlsx','0','2026-05-03']]),
    boq:boq4, changes:[] };
  k3.changes.push({ id:'CE-PK03-001', title:'Entrance doors upgraded to fire-rated in Type D', description:'Replace the Type D entrance doors with 60-minute fire-rated doors after the civil defence comment.', reason:'Statutory Authority Requirement', reasonRef:'Civil defence comment sheet 2', discipline:'Finishes', abortive:{status:'No',by:'',ref:'',notes:''}, si:[],
    lines:[
      {id:'l13',action:'Addition',desc:'Fire-rated entrance door 60 min, supply and install',unit:'No',discipline:'Finishes',takeoffQty:18,rateSource:'Manual',rate:'',contractorQty:18,contractorRate:14500}
    ],
    stages:[{stageId:'cr',kind:'CR',no:'CR-021',date:'2026-10-18',status:'Pending AAA',amount:0,approved:'',letterRef:'',deltaReason:''}]});
  k4.changes.push({ id:'CE-PK04-001', title:'Parking bays added near the clubhouse', description:'Add 12 parking bays in interlock next to the clubhouse entrance.', reason:'Client Change', reasonRef:'Client email 21-Oct-2026', discipline:'Landscape', abortive:{status:'Not applicable',by:'',ref:'',notes:''}, si:[],
    lines:[{id:'l14',action:'Addition',desc:'Interlock pavers to added parking bays',unit:'m2',discipline:'Landscape',takeoffQty:190,rateSource:'BOQ',rateRef:'L-103',contractorQty:190,contractorRate:540}],
    stages:[{stageId:'cr',kind:'CR',no:'CR-024',date:'2026-10-24',status:'Pending AAA',amount:102600,approved:'',letterRef:'',deltaReason:''}]});

  /* ---------- second demo project: an owner-start cycle, no DCR, no CR ---------- */
  const mwBoq1 = [
    ['S-101','Shopfront glazing, 12 mm laminated, supply and install','m2',320,4200,'Facade'],
    ['S-102','Aluminium composite cladding to mall frontage','m2',480,2650,'Facade'],
    ['F-101','Porcelain floor tiles 90x90 including adhesive and grout','m2',1450,720,'Finishes'],
    ['M-201','Fan coil unit 3 TR with controls, supply and install','No',24,38500,'Mechanical'],
    ['E-301','LED track lighting to retail bays','m',620,380,'Electrical']
  ].map(([code,desc,unit,qty,rate,discipline])=>({code,desc,unit,qty,rate,discipline}));
  const mwBoq2 = [
    ['P-101','Precast concrete planter, 2.4 m','No',36,8500,'Public realm'],
    ['P-102','Irrigation drip line to planters','m',900,240,'Public realm'],
    ['P-103','Tactile paving to crossings','m2',180,1150,'Public realm']
  ].map(([code,desc,unit,qty,rate,discipline])=>({code,desc,unit,qty,rate,discipline}));
  const m1 = { id:'m1', code:'MW-PK01', name:'Retail fit-out', contractor:'Harbour Interiors (fictional)', types:[], vos:[], clauses:[{id:'m1c1',topic:'Variation pricing',ref:'12.2',text:'The Employer may instruct a variation by written instruction. The Consultant assesses the cost and the parties agree the value before it is certified.'},{id:'m1c2',topic:'OH&P',ref:'12.4',text:'New rates carry 30% for overhead and profit on the direct cost.'}],
    contract:{type:'Lump Sum',typeOther:'',markupPct:30,riskPct:10,date:'2026-03-02',designFeesIncluded:'No',iftIsIfc:'No',geotech:'Yes',vatPct:14,pricingClause:'Conditions 12.2: instructed by the Employer, assessed by the Consultant, agreed before certification.',paymentClause:'Conditions 14.1: monthly valuation, 5% retention.',notes:''},
    docs:docs([['Contract','Marina Walk fit-out agreement.pdf','0','2026-03-02'],['Stamped BOQ','MW-PK01 priced BOQ.xlsx','0','2026-03-02'],['IFC drawings','Retail bays IFC set.pdf','B','2026-05-18']]),
    boq:mwBoq1, changes:[] };
  const m2 = { id:'m2', code:'MW-PK02', name:'Public realm works', contractor:'Coastline Contracting (fictional)', types:[], vos:[], clauses:[],
    contract:{type:'Re-measured',typeOther:'',markupPct:30,riskPct:10,date:'2026-03-20',designFeesIncluded:'No',iftIfIsIfc:'Yes',geotech:'No',vatPct:14,pricingClause:'Conditions 12.2 applies. Quantities re-measured.',paymentClause:'Monthly valuation by measured work.',notes:''},
    docs:docs([['Contract','Public realm agreement.pdf','0','2026-03-20'],['Stamped BOQ','MW-PK02 priced BOQ.xlsx','0','2026-03-20']]),
    boq:mwBoq2, changes:[] };
  delete m2.contract.iftIfIsIfc;

  m1.changes.push({ id:'CE-MW01-001', title:'Shopfront glazing upgraded to low-iron laminated glass', description:'The Employer instructed the shopfront glazing to be upgraded to 12 mm low-iron laminated glass across the retail frontage.', reason:'Client Change', reasonRef:'Employer instruction EI-014', discipline:'Facade', originator:'Employer', basis:'Instructed value, then assessed against the BOQ and a supplier quotation', references:'EI-014, facade schedule Rev B', abortive:{status:'Not applicable',by:'',ref:'',notes:''}, si:[{no:'EI-014',date:'2026-06-10',ref:'Employer instruction 014'}],
    lines:[
      {id:'ml1',action:'Omission',scope:'partial',boqCode:'S-101',takeoffQty:320,contractorQty:320,contractorRate:4200},
      {id:'ml2',action:'Addition',desc:'Low-iron laminated glazing 12 mm, supply and install',unit:'m2',discipline:'Facade',replacesCode:'S-101',takeoffQty:320,rateSource:'New',quoteRef:'Glazing quote G-88',breakdown:[{cat:'Supply',item:'Low-iron laminated glass',unit:'m2',qty:1.05,rate:3700},{cat:'Install',item:'Installation and seals',unit:'m2',qty:1,rate:800}],contractorQty:320,contractorRate:6100}
    ],
    stages:[
      {stageId:'vo',kind:'VO',no:'VO-002',date:'2026-06-12',status:'Approved',amount:520000,approved:'',letterRef:'EI-014',deltaReason:''},
      {stageId:'cost-assessment',kind:'Cost Assessment',no:'CA-002',date:'2026-06-24',status:'Approved',amount:569600,approved:'',letterRef:'',deltaReason:'Measured from the facade schedule.'},
      {stageId:'negotiation',kind:'Negotiation',no:'NEG-002',date:'2026-07-08',status:'Approved',amount:545000,approved:'',letterRef:'',deltaReason:'Contractor agreed to hold the install rate.'},
      {stageId:'approved',kind:'Approved',no:'VA-002',date:'2026-07-15',status:'Approved',amount:545000,approved:545000,letterRef:'Variation agreement 002',deltaReason:''}
    ]});
  m1.changes.push({ id:'CE-MW01-002', title:'Additional fan coil units to the food court units', description:'Three food court units need an additional fan coil unit each after the kitchen extract design changed.', reason:'Design Change', reasonRef:'MEP query MQ-21', discipline:'Mechanical', abortive:{status:'Not applicable',by:'',ref:'',notes:''}, si:[],
    lines:[{id:'ml3',action:'Addition',desc:'Fan coil unit 3 TR with controls, supply and install',unit:'No',discipline:'Mechanical',takeoffQty:10,rateSource:'BOQ',rateRef:'M-201',contractorQty:10,contractorRate:39500}],
    stages:[{stageId:'vo',kind:'VO',no:'VO-003',date:'2026-09-18',status:'Draft',amount:385000,approved:'',letterRef:'',deltaReason:''}]});
  m1.changes.push({ id:'CE-MW01-003', title:'Cladding changed from aluminium composite to terracotta rainscreen', description:'Replace the aluminium composite cladding on the mall frontage with a terracotta rainscreen system following the fire strategy review.', reason:'Statutory Authority Requirement', reasonRef:'Fire strategy note FS-04', discipline:'Facade', abortive:{status:'No',by:'',ref:'',notes:''}, si:[],
    lines:[
      {id:'ml4',action:'Omission',scope:'partial',boqCode:'S-102',takeoffQty:480,contractorQty:480,contractorRate:2650},
      {id:'ml5',action:'Addition',desc:'Terracotta rainscreen system, supply and install',unit:'m2',discipline:'Facade',replacesCode:'S-102',takeoffQty:480,rateSource:'New',quoteRef:'Rainscreen quote R-12',breakdown:[{cat:'Supply',item:'Terracotta baguette system',unit:'m2',qty:1,rate:2100},{cat:'Install',item:'Subframe and installation',unit:'m2',qty:1,rate:650}],contractorQty:480,contractorRate:3400}
    ],
    stages:[
      {stageId:'vo',kind:'VO',no:'VO-005',date:'2026-10-02',status:'Approved',amount:400000,approved:'',letterRef:'FS-04',deltaReason:''},
      {stageId:'cost-assessment',kind:'Cost Assessment',no:'CA-005',date:'2026-10-19',status:'Pending AAA',amount:444000,approved:'',letterRef:'',deltaReason:'Measured from the approved rainscreen system.'}
    ]});
  m2.changes.push({ id:'CE-MW02-001', title:'Additional planters to the promenade edge', description:'Add twelve precast planters along the promenade edge to the Employer\'s landscape brief.', reason:'Client Change', reasonRef:'Employer email 20-Jul-2026', discipline:'Public realm', abortive:{status:'Not applicable',by:'',ref:'',notes:''}, si:[],
    lines:[{id:'ml6',action:'Addition',desc:'Precast concrete planter, 2.4 m',unit:'No',discipline:'Public realm',takeoffQty:12,rateSource:'BOQ',rateRef:'P-101',contractorQty:12,contractorRate:8500}],
    stages:[
      {stageId:'vo',kind:'VO',no:'VO-001',date:'2026-07-22',status:'Approved',amount:96000,approved:'',letterRef:'',deltaReason:''},
      {stageId:'cost-assessment',kind:'Cost Assessment',no:'CA-001',date:'2026-08-01',status:'Approved',amount:102000,approved:'',letterRef:'',deltaReason:''},
      {stageId:'negotiation',kind:'Negotiation',no:'NEG-001',date:'2026-08-12',status:'Approved',amount:98000,approved:'',letterRef:'',deltaReason:'Planters supplied from the landscape package rate.'},
      {stageId:'approved',kind:'Approved',no:'VA-001',date:'2026-08-20',status:'Approved',amount:98000,approved:98000,letterRef:'Variation agreement 001',deltaReason:''}
    ]});

  return { version:2, rev:1, projects:[
    { id:'p1', name:'Palm Grove Residences', client:'Sample Developer', currency:'EGP', sample:true,
      cycle:{ stages:[{id:'dcr',name:'DCR'},{id:'cr',name:'CR'},{id:'vo',name:'VO'}], statuses:['Draft','Pending AAA','Pending Consultant','Pending Client','Approved','Cancelled'], approvalStage:'vo' },
      contract:{ no:'PG-2026-014', start:'2026-01-05', completion:'2026-12-20', retention:'5%', preparedBy:'AAA Consultancy', notes:'Fictional project used for the demonstration. All names, quantities and rates are invented.' },
      milestones:[
        {name:'Contract award and mobilisation', date:'2026-01-20', status:'Complete', amount:0},
        {name:'Structure to roof level', date:'2026-06-30', status:'Complete', amount:0},
        {name:'MEP first fix complete', date:'2026-09-30', status:'In progress', amount:0},
        {name:'Handover and snag close-out', date:'2026-12-20', status:'Planned', amount:0}
      ],
      packages:[k1,k2,k3,k4] },
    { id:'p2', name:'Marina Walk Retail (fictional)', client:'Coastal Retail Holdings (fictional)', currency:'EGP', sample:true,
      cycle:{ stages:[{id:'vo',name:'VO'},{id:'cost-assessment',name:'Cost Assessment'},{id:'negotiation',name:'Negotiation'},{id:'approved',name:'Approved'}], statuses:['Draft','Pending AAA','Pending Consultant','Pending Client','Approved','Cancelled'], approvalStage:'approved' },
      contract:{ no:'MW-2026-003', start:'2026-03-02', completion:'2027-02-28', retention:'5%', preparedBy:'AAA Consultancy', notes:'Second demonstration project. The owner starts at VO: there is no DCR and no CR on this contract. All names, quantities and rates are invented.' },
      milestones:[
        {name:'Contract award', date:'2026-03-02', status:'Complete', amount:0},
        {name:'Facade and shopfront release', date:'2026-07-31', status:'Complete', amount:0},
        {name:'Fit-out to food court', date:'2026-11-30', status:'In progress', amount:0},
        {name:'Trading commencement', date:'2027-02-28', status:'Planned', amount:0}
      ],
      packages:[m1,m2] }
  ]};
};
