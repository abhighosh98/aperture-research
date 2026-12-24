'use strict';

const CatalogEvidence = (() => {
  const note = (at, title, text, ...sources) => ({at, title, text, sources});
  const node = (id, label, role, at, col, row, detail, sources, group) =>
    ({id, label, role, at, col, row, detail, sources, ...(group ? {group} : {})});
  const edge = (id, from, to, label, relation, at, ...sources) => ({id, from, to, label, relation, at, sources});
  const entry = (id, at, date, status, label, detail, ...sources) => ({id, at, date, status, label, detail, sources});
  const block = (type, at, title, content, sources, options = {}) =>
    ({type, at, title, [type === 'list' ? 'items' : 'text']:content, sources, ...options});
  function attach(report, candidates, placements) {
    const planned = ApertureCatalog.plan(candidates, report.sources);
    const selections = report.panels.map(item => ApertureCatalog.legacyDecision(report, item));
    const additions = planned.components.map(item => {
      const [rect, mobileHeight, docked = false] = placements[item.id];
      return panel(item.id, item.title, item.kind, rect, mobileHeight, [item.id], docked);
    });
    report.components = planned.components;
    report.componentPlan = {version:planned.version, decisions:[...selections, ...planned.decisions]};
    report.panels.push(...additions);
    if (report.replay) report.replay.push(...additions.map(item => item.id));
  }
  return Object.freeze({note, node, edge, entry, block, attach});
})();

{
  const {note, node, edge, attach} = CatalogEvidence;
  const lab = ['alab'];
  const labLoop = {
    id:'alab-loop', intent:'procedure', title:'A-Lab experiment loop', key:'Propose → synthesize → measure → update',
    summary:'A published materials laboratory demonstrates automation where an instrument supplies feedback. Follow the same synthesis-to-characterization handoff seen in the film.',
    sources:['alab','metr'],
    data:{groups:[], alternative:'A candidate enters recipe selection and robotic synthesis. X-ray diffraction characterizes the product. Active learning can use measured outcomes to inform subsequent recipes.',
      nodes:[
        node('recipe','Propose recipe','start',2,0,0,'The system selects a synthesis recipe using models informed by published materials and synthesis data.',lab),
        node('synthesis','Run synthesis','step',2,1,0,'Robots prepare and process samples using the configured laboratory instruments.',lab),
        node('xrd','Measure with XRD','step',2,2,0,'The diffractometer measures the resulting material. This is the destination of the arm handoff in the existing film.',lab),
        node('candidates','Candidate materials','step',3,0,1,'Candidate targets originate in computational materials data and then enter a constrained experimental pipeline.',lab),
        node('transfer','Move annealed sample','step',3,1,1,'A transfer carries the processed sample from synthesis toward characterization. The video shows this particular physical action.',lab),
        node('interpret','Interpret measured phases','decision',4,2,1,'The workflow interprets diffraction data to judge the product against the target phases and generate feedback.',lab),
        node('learn','Update recipe proposal','step',5,1,2,'Active learning uses prior outcomes to choose later trials. The loop operates within the supported material and instrument setup.',lab)
      ], edges:[
        edge('recipe-synthesis','recipe','synthesis','Send recipe to instruments','next',2,'alab'),
        edge('synthesis-xrd','synthesis','xrd','Characterize output','next',2,'alab'),
        edge('candidate-recipe','candidates','recipe','Choose target to attempt','next',3,'alab'),
        edge('synthesis-transfer','synthesis','transfer','Physical sample handoff','next',3,'alab'),
        edge('transfer-xrd','transfer','xrd','Load characterization instrument','next',3,'alab'),
        edge('xrd-interpret','xrd','interpret','Assess observed phases','next',4,'alab'),
        edge('interpret-learn','interpret','learn','Use observed feedback for further trials','decision',5,'alab'),
        edge('learn-recipe','learn','recipe','Propose another experiment','retry',5,'alab')
      ]},
    notes:[
      note(3,'Where the feedback comes from','The robot closes a physical handoff. Interpretation of diffraction data closes the measurement loop. This separation matters when choosing what to automate or evaluate.','alab'),
      note(4,'A bounded example of autonomy','The task has a defined sample, configured equipment and a measurable end state. Open-ended workflows can need more judgment and external review, as METR’s benchmark caveats illustrate.','alab','metr'),
      note(5,'Questions for a 2027 deployment','For a different lab or workflow, count verified completions, unrecovered failures and human interventions. Record which checks are possible before comparing time or cost.','alab','metr')
    ]
  };
  ai.canvas.height = Math.max(ai.canvas.height, 1500);
  attach(ai, [labLoop], {'alab-loop':[[18,1114,665,355],475]});
  ai.panels.splice(ai.panels.findIndex(item => item.id === 'field') + 1, 0, ai.panels.pop());
  ai.readingOrder.splice(ai.readingOrder.indexOf('field') + 1, 0, 'alab-loop');

  const career = {
    id:'career-paths', intent:'comparison', title:'Career preferences by cohort', key:'44% chose steady progression',
    summary:'Compare how Gen Z and millennial respondents described their ideal careers in Deloitte’s 2026 global survey. Leadership questions use separate wording.',
    sources:['deloitte','deloitte-detail'],
    data:{columns:[{id:'gen-z',label:'Gen Z',unit:'%',at:2},{id:'millennials',label:'Millennials',unit:'%',at:2},{id:'question',label:'Question context',at:4}], rows:[
      {id:'steady',label:'Steady progression',at:2,cells:{'gen-z':44,millennials:45,question:'Ideal career direction'},sources:['deloitte-detail']},
      {id:'fast',label:'Fast promotion',at:2,cells:{'gen-z':25,millennials:21,question:'Ideal career direction'},sources:['deloitte-detail']},
      {id:'lateral',label:'Lateral or backward for fit',at:3,cells:{'gen-z':21,millennials:20,question:'Ideal career direction'},sources:['deloitte-detail']},
      {id:'priority',label:'Leadership as primary goal',at:3,cells:{'gen-z':6,millennials:6,question:'Primary career goal'},sources:['deloitte','deloitte-detail']},
      {id:'executive',label:'Eventually interested in executive roles',at:4,cells:{'gen-z':76,millennials:67,question:'Longer-term interest'},sources:['deloitte-detail']},
      {id:'manager',label:'Eventually interested in management',at:5,cells:{'gen-z':80,millennials:73,question:'Longer-term interest in supervisory or management roles'},sources:['deloitte-detail']}
    ]},
    notes:[
      note(3,'Who answered','Online responses covered 44 countries. The report includes 14,384 Gen Z respondents born 1995–2007 and 8,211 millennial respondents born 1983–1994. These are reported preferences.','deloitte'),
      note(4,'Priority and eventual interest','A primary career goal and a role someone might want eventually capture different timeframes. The ideal-career rows show selected options from their own question.','deloitte-detail'),
      note(5,'Compare career pathways in practice','Specialist and manager tracks can both include coaching and clear skill milestones. Follow actual applications, moves and promotions to learn how employees use the options.','deloitte-detail')
    ]
  };
  genz.canvas.height = Math.max(genz.canvas.height, 1570);
  attach(genz, [career], {'career-paths':[[20,1190,685,350],480]});
  genz.panels.splice(genz.panels.findIndex(item => item.id === 'signals') + 1, 0, genz.panels.pop());
  genz.readingOrder.splice(genz.readingOrder.indexOf('outlook'), 0, 'career-paths');
}
