'use strict';

const block = (at, title, text, ...sources) => ({at, title, text, sources});
const matrix = (at, title, text, headers, rows, ...sources) =>
  ({...block(at, title, text, ...sources), table: {headers, rows}});
const event = (date, type, title, text, ...sources) => ({date, type, title, text, sources});

function addSources(report, entries) {
  report.sources.push(...entries);
  report.panels.find(panel => panel.kind === 'sources').refs.push(...entries.map(item => item.id));
}

addSources(ai, [
  source('rps-tracker','GenAI Adoption Tracker','Bick, Blandin & Deming','Nov 2026 wave','https://www.genaiadoptiontracker.com/','Companion to the FRED series. U.S. working-age adoption, work use, work hours and reported time savings use different denominators.'),
  source('pew-chat','Americans and AI: Chatbots, smart devices and views on impact','Pew Research Center','Jun 2026','https://www.pewresearch.org/internet/2026/06/17/americans-and-ai-2026-chatbots-smart-devices-and-views-on-impact/','U.S. adult survey. Questions on chatbot use and frequency differ from the RPS questions about generative AI.'),
  source('census-sector','AI Use by U.S. Businesses','U.S. Census Bureau','May 2026','https://www.census.gov/library/stories/2026/05/ai-use-businesses.html','Business Trends and Outlook Survey data by size and sector. The question widened to any business function in November 2025.'),
  source('alab','An autonomous laboratory for the accelerated synthesis of novel materials','Szymanski et al. / Nature','2023','https://www.nature.com/articles/s41586-023-06734-w','Primary account of a constrained materials-synthesis loop, pairing automation with instrument-based characterization.')
]);
addSources(genz, [
  source('deloitte-detail','Financial independence and the new career ladder','Deloitte','May 2026','https://www.deloitte.com/global/en/insights/topics/talent/gen-z-and-millennial-workforce-trends.html','Additional questions from the same 2026 Deloitte survey. Treat this as a companion, sharing the sample.'),
  source('pew-milestones','Majorities say key milestones are harder for today’s young adults','Pew Research Center','Jul 2026','https://www.pewresearch.org/short-reads/2026/07/17/majorities-of-americans-say-key-financial-milestones-are-harder-for-todays-young-adults-to-reach/','May 2026 U.S. opinion survey and separately reported historical census comparisons.'),
  source('tenure-summary','Employee Tenure in January 2026','BLS','Jan 2026 data','https://www.bls.gov/news.release/tenure.htm','CPS supplement. Tables 3 and 5 show tenure distribution and public/private medians.'),
  source('hybrid-rct','Hybrid working from home improves retention without damaging performance','Bloom, Han & Liang / Nature','Jun 2024','https://www.nature.com/articles/s41586-024-07500-2','Six-month randomized trial involving 1,612 employees at one Chinese technology company.'),
  source('ai-field','Generative AI at Work','Brynjolfsson, Li & Raymond / NBER','Apr 2023 version','https://www.nber.org/papers/w31161','Staggered rollout of an assistant to 5,179 customer-support agents. The working-paper estimates are specific to this deployment and version.')
]);

ai.charts[0].hero = 3;
ai.charts[0].headline = 'of U.S. working-age adults report GenAI use · Q4 2026';
ai.charts[0].seriesRange = [40, 70];
ai.charts[0].series = [
  point('Q3 2024',44.6192034604), point('Q4 2024',46.3369490715), point('Q1 2025',47.9755528473),
  point('Q2 2025',51.8648873699), point('Q3 2025',54.5391471974), point('Q4 2025',56.0070904978),
  point('Q1 2026',57.5648163050), point('Q2 2026',61.7802431014), point('Q3 2026',60.8064849529),
  point('Q4 2026',61.0383042276)
];
ai.charts[1].hero = 1;
ai.charts[1].headline = 'of large-firm respondents scaling agents · 2026';
ai.charts[2].headline = 'TWh of global data-centre electricity use · 2025 estimate';
genz.charts[0].headline = 'of Gen Z respondents say housing affects career choices';
genz.charts[1].headline = 'of U.S. adults ages 18–29 had used YouTube';
genz.charts[2].hero = 1;
genz.charts[2].headline = 'median tenure with current employer, ages 20–24 · Jan 2026';

ai.sourceTypes = {
  metr:'Independent evaluation', mck:'Respondent survey', census:'Official business survey',
  rps:'Representative survey', consumer:'Transaction study', iea:'Estimate and projection',
  eu:'Official schedule', payroll:'Observational payroll', claude:'Provider telemetry', safety:'Research synthesis',
  'rps-tracker':'Survey companion', 'pew-chat':'Representative survey', 'census-sector':'Official business survey', alab:'Experimental workflow'
};

genz.sourceTypes = {
  deloitte:'Respondent survey', 'deloitte25':'Earlier survey wave', 'deloitte-detail':'Survey companion',
  'pew-social':'Representative survey', 'pew-milestones':'Survey and historical analysis', nyfed:'Labor market indicators',
  youth:'Official labor statistics', tenure:'Official labor statistics', 'tenure-summary':'Survey companion',
  wages:'Official labor statistics', 'gallup-us':'Employee survey', 'gallup-global':'Employee survey', 'gallup-quarter':'Employee survey',
  'adp-dec':'Observational payroll', 'adp-aug':'Observational payroll', 'hybrid-rct':'Randomized trial', 'ai-field':'Field study'
};

const aiDepth = {
  chart: {
    individual: [
      block(3,'Reach expanded, then flattened','The increase from Q3 2024 to Q4 2026 was 16.4 percentage points. The last three reported readings cluster around 61%. Another comparable reading would help distinguish a plateau from ordinary sampling movement.','rps'),
      block(3,'38.2% report using GenAI at work','The November RPS tracker’s work-use figure describes employed respondents. The 61.0% headline counts use for work or personal purposes among all U.S. adults ages 18–64.','rps-tracker','rps'),
      block(4,'4.7% of work hours involve GenAI','The November tracker also estimates 1.5% of total hours saved. Both are respondents’ estimates. Direct time tracking and a comparison group would be needed to estimate realized savings.','rps-tracker'),
      block(4,'Paid adoption measures a different behavior','In April 2026, card transactions put paying for a major service at roughly 2.9% of U.S. consumers. Employer-provided access and free use can help explain why broad usage and household spending diverge. A conversion estimate would require the same people and period.','consumer','rps'),
      block(4,'Daily chatbot use adds a frequency check','Pew found 49% of U.S. adults had used a chatbot and 24% reported using one daily. The wider adult age range and chatbot wording make this an independent frequency check with its own denominator.','pew-chat'),
      block(4,'What would change the 2027 view','Compare the next four RPS readings for work use, assisted hours and reported savings. Rising assisted hours alongside flat reach would support deeper workplace use. Recurring paid demand would still need evidence on retention and service costs.','rps-tracker','consumer'),
      block(5,'How the measures were collected','The RPS asks about job and personal use in a weighted online sample, counting people who answer yes to either. Pew asks adults about chatbots and frequency. The NBER paper uses card transactions. Differences in population and instrument prevent pooling.','rps','pew-chat','consumer')
    ],
    agents: [
      block(3,'A 13-point gain among large firms','In the 2026 respondent groups, the share scaling agents was 40% at large firms and 22% at smaller firms. The large-firm comparison started at 27% in 2025. There is no earlier small-firm bar in this series.','mck'),
      block(3,'Breadth and returns answer different questions','Enterprise-wide AI scaling moved from 38% to 44% in the global survey. Separately, 37% reported positive EBIT impact. Both are reports by respondents with different survey questions.','mck'),
      block(4,'Established firms have more room to deploy','In the representative U.S. Census supplement, 18% of firms used AI in a business function, rising to 32% when weighted by employment. Among adopters, 57% used it in three or fewer functions. Deployment can be common where people work and still concentrated within each firm.','census'),
      block(4,'Workflow redesign tracks reported returns','About three quarters of McKinsey’s high performers said they redesigned workflows, compared with roughly a quarter of other respondents. Selection and self-report limit what the association says about cause.','mck'),
      block(4,'A way to measure business value','Test the same budgeted workflow with and without agents at an identical quality target. Count reviewer time, reruns, integration work and downstream defects. A falling cost per verified completion across teams would strengthen the forecast.','mck','metr'),
      block(4,'The sector split is substantial','In May 2026, the Census reported 39.7% AI use in information and 33.9% in finance and insurance, compared with about 14% in retail. Business mix is one reason results from an early-adopter team may transfer poorly.','census-sector'),
      block(5,'How to compare the two surveys','McKinsey’s global survey fielded 1,719 responses in May–June 2026 and groups firms by revenue. BTOS represents U.S. firms and can group by employee count. Its broader any-function wording started in November 2025. Read the trends within each instrument.','mck','census-sector')
    ],
    energy: [
      block(3,'465 TWh separates the two endpoints','The IEA central projection is about 96% higher than its 2025 estimate, reaching about 3% of global electricity demand in 2030. Both endpoints include all data-centre workloads.','iea'),
      block(3,'AI-focused facilities grew faster','The IEA estimates global data-centre electricity demand increased 17% in 2025, while demand from AI-focused facilities rose 50%. It projects the latter to triple by 2030. The growth rates describe different scopes.','iea'),
      block(4,'Efficiency can coincide with rising demand','Serving a simple request can get cheaper while more people use models and more workloads involve long reasoning or video. Model and task mix drive large variation in electricity per request.','iea'),
      block(4,'Memory and grid connections can delay projects','The IEA expects high-bandwidth memory shortages through at least the end of 2027. Grid connections and transformers affect when facilities can run, even after financing and site announcements.','iea'),
      block(4,'Local systems face a different scale','An area with several large facilities may face concentrated demand even when the global share is small. Fast load swings affect grid planning. Expected battery and generation capacity should be distinguished from annual energy use.','iea'),
      block(4,'What would move the projection','Track commissioned sites, power actually delivered and utilization. Faster connections alongside growing long-task inference would support a higher workload path. Bottlenecks or slower uptake could pull the central case down.','iea'),
      block(5,'How to read the projection','485 TWh is a historical estimate and 950 TWh is scenario modeling. An inferred midpoint would hide uncertainty about the buildout schedule, hardware efficiency and future demand. Follow revised IEA estimates as projects come online.','iea')
    ]
  },
  facts: {
    horizon: [block(4,'Operational meaning','A 50% horizon is expressed in human expert task duration. For deployment, test high-reliability completion and the rate of undetected errors on judgment-heavy work.','metr'),block(5,'Evaluation boundary','Keep the task mix and scoring procedure fixed when comparing versions. Benchmark feedback and verifiability can differ sharply across workflows.','metr','safety')],
    deploy: [block(4,'The escalation step','For a multi-step agent, give one owner responsibility for permissions, exceptions and rollback. Track every eligible attempt to avoid reporting only successful runs.','mck','metr'),block(5,'Compare like with like','The 22% smaller-firm value is a 2026 cross-section. Use a comparable future wave before attributing changes to rollout.','mck')],
    coverage: [block(4,'Concentration inside firms','Sales and marketing, strategy and business development, and IT were among the most common functions. A workplace can encounter AI widely without shifting its main production process.','census'),block(5,'Expected adoption','The supplement’s 22% six-month figure represented intended use. A later same-definition observation would be needed to assess realization.','census')],
    returns: [block(4,'From productivity to earnings','The survey found 80% reporting individual productivity gains. Enterprise earnings depend on whether saved time turns into additional valuable work after implementation and review costs.','mck'),block(5,'Review the denominator','Measure total cost against all attempted tasks and apply the same defect standard before and after rollout.','mck')],
    'consumer-use': [block(4,'Intensity check','The November tracker estimates 4.7% of work hours involved GenAI and 1.5% of total hours were reported saved. Use both alongside adoption to tell whether routines are changing.','rps-tracker'),block(5,'Cross-check against frequency','Pew’s daily chatbot measure can add context for intensity while preserving the difference in question wording and adult population.','pew-chat','rps')],
    power: [block(4,'What can slow commissioning','Grid capacity and high-bandwidth memory affect when financed projects can serve workloads. Read utilization and delivered megawatts alongside operating electricity use.','iea'),block(5,'Keep units distinct','Peak rack load, grid connection capacity and yearly consumption each measure a different infrastructure constraint.','iea')],
    'ai-law': [block(4,'Prepare for documented oversight','The Commission’s timeline places general-purpose AI obligations earlier than the Annex III high-risk date. Practical rollout questions include which logs, approvals and documentation are needed for the specific system.','eu'),block(5,'Two high-risk schedules','The Annex I date for high-risk systems in regulated products is scheduled for August 2028. Check the Commission timeline for updates and scope.','eu')],
    employment: [block(4,'Look at the hiring margin','A useful check compares entry hiring and separations across exposure levels and ages. The original estimates are sensitive to education and pre-trends.','payroll'),block(5,'Scale of the claim','The comparison estimates divergence relative to peers in the tracked payroll sample. National hires and separations provide a different check.','payroll')],
    coding: [block(4,'A broader mix of tasks','In Anthropic’s classified conversations, the top 1% of tasks accounted for 32% in October 2024 and 26% in October 2026. The provider reordered aspects of its sampling and classification in this release.','claude'),block(5,'Monthly and cumulative coverage','Occupation coverage across all months naturally accumulates. Use a consistent monthly definition to assess whether observed task variety rises in future releases.','claude')]
  },
  media: {
    lab: [
      block(3,'What the arm is doing','The excerpt starts after annealing. The robot moves a powder sample to the X-ray diffractometer for characterization.','alab'),
      block(4,'The experiment loop','Target selection leads to a proposed recipe, robotic synthesis and characterization. Active learning uses those measurements to inform the next recipe. The footage depicts one instrument handoff within that loop.','alab'),
      block(5,'Why this workflow is measurable','A fixed instrument and an observable outcome give the system repeatable feedback. Transferring the design to a different laboratory or open-ended discovery would require evidence on interventions and recovery.','alab','metr')
    ],
    senku: [
      block(3,'What to look for','Watch the body and leg adjustments as the prototype moves across the floor. The publisher’s original credit describes the prototype’s sensing and navigation.'),
      block(4,'A demonstration with an open question','A mobile robot needs perception and physical action in a shared environment. Watch for repeatability on changed surfaces, interventions after a failed step and whether the test conditions are independently documented.'),
      block(5,'Comparing the demonstrations','A-Lab shows a known instrument handoff with a defined characterization step. The Senku clip shows mobility. Each calls for a different evaluation protocol before drawing conclusions about autonomy.','alab')
    ]
  },
  outlook: {scenarios: [
    block(3,'Base case · How to recognize it','Repeatable improvements on verifiable workflows appear with continuing human review. Look for narrower exception queues and slower growth in autonomy on judgment-heavy work.','metr','mck','census'),
    block(4,'Faster case · What must improve together','Independent evaluations show reliable work on harder tasks and companies show net returns after reviewer time and failures. Broad delivery of compute would reduce another constraint.','metr','mck','iea'),
    block(4,'Slower case · Leading indicators','Watch for flat earnings contribution as use grows, rising repair costs and capacity delays. Under those conditions firms could keep assistants while limiting tool permissions.','mck','iea','safety'),
    matrix(4,'Watchlist with baselines','Comparable observations matter more than a single release.', ['Signal','Baseline','What to look for'],[
      ['Reach and depth','61.0% any-use · 4.7% hours assisted','RPS work use and hours move together'],
      ['Enterprise value','40% agent scaling at large firms · 37% positive EBIT overall','Results after review and rework'],
      ['Young-worker hiring','19% relative gap in tracked early-career roles','Hires versus separations'],
      ['Capacity','485 TWh in 2025 · 950 TWh 2030 central case','Commissioned megawatts and utilization'],
      ['Governance','2 Dec 2027 scheduled Annex III date','Commission timeline and oversight standards']
    ],'rps','rps-tracker','mck','payroll','iea','eu'),
    block(5,'How to update the assessment','Look for the same direction in several comparable measures: independent high-reliability evaluations, actual workflow economics and representative deployment. A new best benchmark run alone would provide limited evidence about the 2027 base case.','metr','mck','census','safety')
  ]},
  sources: [
    block(3,'Map the adoption evidence','RPS follows people, Census follows firms, and McKinsey surveys organizational respondents. Their distinct denominators help explain why reach exceeds deployment depth.','rps','rps-tracker','census','mck'),
    block(4,'Separate estimates, scenarios and dates','Use IEA’s historical estimate for baseline consumption and its central projection for a conditional 2030 outlook. Use the Commission timeline for scheduled obligations.','iea','eu'),
    block(4,'Check provenance for capabilities and jobs','METR measures selected tasks under specific scoring rules. Anthropic’s data describe its own platform. Stanford observes employment in an administrative sample. Each has a different unit of analysis.','metr','claude','payroll'),
    block(5,'Look for an independent cross-check','Confirm behavior with a second instrument that measures the same outcome. An adjacent measure such as card spending can qualify an interpretation without replicating an adoption estimate.','rps','consumer','pew-chat')
  ],
  timeline: [
    event('Nov 2023','Published','A-Lab demonstrates an instrumented materials loop','A known task and a measurable endpoint offer an early example of bounded physical automation.','alab'),
    event('Q3 2024','Observed','RPS working-age use at 44.6%','This provides the starting point for the expanded adoption series.','rps'),
    event('Nov 2025–Jan 2026','Survey period','Business AI enters more functions','Census’ 18% firm-weighted reading gives a representative check on broad business use.','census'),
    event('Aug 2026','Published','Agent scaling and returns diverge','McKinsey’s 40% large-company agent-scaling figure and 37% overall positive EBIT figure describe distinct questions.','mck'),
    event('Nov 2026','Published','METR updates longer-task benchmarks','Task verifiability and modeled success thresholds remain central when interpreting these estimates.','metr'),
    event('Dec 2026','Published','RPS and Anthropic release late-year evidence','Reach is near 61% in the RPS, while provider classifications show a changing mix of work.','rps','claude'),
    event('2 Dec 2027','Scheduled','Annex III high-risk milestone','The Commission timeline gives the scheduled date for covered use cases.','eu'),
    event('2 Aug 2028','Scheduled','Annex I milestone','High-risk AI embedded in regulated products follows a later timetable.','eu'),
    event('2030','Central projection','950 TWh for data centres','The IEA endpoint depends on uptake, hardware and infrastructure.','iea')
  ]
};

const genzDepth = {
  chart: {
    money: [
      block(3,'A constraint shared by both cohorts','The Gen Z–millennial gap is five percentage points on housing-related career choices and three points on delaying a major life decision. Each percentage answers a separate question in the same survey.','deloitte'),
      block(3,'Optimism alongside pressure','Some 53% of Gen Z respondents expected their finances to improve, compared with 45% of millennials. Near-term optimism can coexist with postponing commitments that require stable income.','deloitte','deloitte-detail'),
      block(4,'Side jobs can serve several purposes','Nearly 30% of Gen Z and about 25% of millennial respondents reported a paid side job. Respondents describe pursuing income and opportunities to build skills or connections.','deloitte-detail'),
      block(4,'U.S. opinions reinforce the housing question','In May 2026, 87% of U.S. adults said homeownership is harder to achieve than it was for their parents, up from 70% in 2021. This is a U.S. opinion measure taken separately from Deloitte’s global sample.','pew-milestones'),
      block(4,'Test pay against the location it buys','The latest U.S. full-time median weekly earnings rose 1.5% year on year while CPI-U rose 3.5%. Calculate the take-home budget after housing and commuting to assess how much a local offer changes financial flexibility.','wages','deloitte'),
      block(4,'What would change the forecast','Improving inflation-adjusted earnings and fewer housing-related career constraints in the next comparable survey would make the stability-first scenario less likely. Country-level affordability would help explain a global shift.','wages','deloitte'),
      matrix(5,'Four separate questions in the 2026 survey','Reported percentages in each adult cohort across the 44-country sample.', ['Question','Gen Z','Millennials'],[
        ['Housing affects career','69%','64%'],['Delayed major decision','55%','52%'],
        ['Expect improved finances','53%','45%'],['Cost of living is top concern','38%','42%']
      ],'deloitte','deloitte-detail')
    ],
    platforms: [
      block(3,'A multi-platform audience','YouTube reached 95% of adults ages 18–29 and 91% of those ages 30–49. LinkedIn reached 41% and 37% respectively. Individual people can belong to several platform audiences.','pew-social'),
      block(3,'Where the age gaps concentrate','The differences between ages 18–29 and 65+ are 58 points for Instagram, 54 for TikTok and 52 for Snapchat. The comparable LinkedIn gap is 28 points.','pew-social'),
      block(4,'Facebook and Reddit complicate the picture','Among adults ages 18–29, 69% had used Facebook and 40% had used Reddit. These measures establish potential reach. They leave career-content exposure, posting and active job search unmeasured.','pew-social'),
      block(4,'What a workplace-content study would add','Measure who watches pay diaries, who posts workloads or career advice, and which users take action. A visible hashtag alone cannot establish how common the practice is among employees.','pew-social'),
      block(4,'Check reach before choosing a channel','A platform can suit initial outreach, while official applications and peer discussions happen elsewhere. Compare future posting or viewing measures with the next representative reach survey.','pew-social'),
      block(4,'Who answered and when','Pew fielded its survey with 5,511 U.S. adults from January to June 2026. The plotted share is the 18–29 subgroup and refers to any past use, including passive use.','pew-social'),
      matrix(5,'Reach by age group','Ever-use percentages for U.S. adults in 2026.', ['Platform','18–29','30–49','50–64','65+'],[
        ['YouTube','95','91','85','65'],['Instagram','79','64','41','21'],['TikTok','65','45','31','11'],
        ['Snapchat','56','33','13','4'],['LinkedIn','41','37','32','13'],['Facebook','69','78','71','59'],['Reddit','40','35','18','6']
      ],'pew-social')
    ],
    'tenure-series': [
      block(3,'Both age groups gained 0.2 years','The 20–24 median rose from 1.3 to 1.5 years. At ages 25–34 the median rose from 2.8 to 3.0. Comparing the same ages over time helps isolate the comparison from the current age gap.','tenure'),
      block(3,'Career stage matters','The January 2026 median was 4.1 years across all ages, 4.7 at ages 35–44 and 9.6 at ages 55–64. Older workers have had longer to accumulate years with an employer.','tenure'),
      block(4,'First-year tenure is common among young workers','At ages 20–24, 45.9% had 12 months or less with the current employer, compared with 25.5% at ages 25–34 and 9.2% at ages 55–64. Entrants, layoffs and voluntary moves can all contribute.','tenure-summary'),
      block(4,'Industry and sector mix matter','Median tenure was 5.6 years in the public sector and 3.9 in the private sector. Differences in workers’ ages contribute to the sector comparison.','tenure-summary'),
      block(4,'Test the job-hopping explanation','Look for voluntary exits rising within comparable ages and occupations. Separate exits, new-hire retention, pay progression and workforce composition before updating the mobility forecast.','tenure','tenure-summary'),
      matrix(5,'Six January snapshots from the CPS','Median years with current employer. The survey compares cross-sections of wage and salary workers.', ['January','20–24','25–34'],[
        ['2016','1.3','2.8'],['2018','1.2','2.8'],['2020','1.3','2.8'],['2022','1.2','2.8'],['2024','1.4','2.7'],['2026','1.5','3.0']
      ],'tenure')
    ]
  },
  facts: {
    housing: [block(4,'Constraints coexist with ambition','In the same survey, 53% of Gen Z respondents expected improved finances. Combine compensation, location and progression when judging how much a job can change mobility.','deloitte','deloitte-detail'),block(5,'Regional cross-check','Validate the global self-reported finding against local housing costs and access before using it to explain specific recruiting outcomes.','deloitte','pew-milestones')],
    graduates: [block(4,'Finding work and finding a match','The BLS July employment-population share for ages 16–24 rose from 53.1% in 2025 to 53.8% in 2026. A stronger summer youth market can coexist with high recent-graduate underemployment.','youth','nyfed'),block(5,'Progress after the first placement','Some jobs outside the Fed’s degree-requiring group can be skilled and well paid. Track wage and skill progression after the first job alongside underemployment.','nyfed')],
    pay: [block(4,'Prices rose faster than the full-time median','The earnings and CPI changes imply an approximate 1.9% decline in inflation-adjusted median weekly pay. Changes in the composition of full-time workers affect that figure.','wages'),block(5,'Test progression with a comparable group','Follow comparable workers inside the same occupation and geography to assess whether pay keeps up with expenses and improves after the first role.','wages')],
    culture: [block(4,'Where people may encounter career talk','Facebook reached 69% of ages 18–29 and LinkedIn 41%. Ask which audience saw or posted career content before inferring how widely workplace norms spread.','pew-social'),block(5,'Measure a defined activity','Separate viewing a job-pay post from making one or applying for work. Each can send a different signal about online influence.','pew-social')],
    growth: [block(4,'Timing and ambition can diverge','Just 6% named leadership as a primary goal in either cohort, while 76% of Gen Z and 67% of millennials expressed eventual executive interest. Specialist tracks can serve those who want progress before managing.','deloitte','deloitte-detail'),block(5,'Compare aspirations with choices','Measure actual specialist and management applications after roles have comparable pay ranges, published skill criteria and mentorship.','deloitte-detail','deloitte25')],
    boundaries: [block(4,'The decline spans several cohorts','Gallup reported engagement declines of eight points for the younger group and nine for older millennials from 2020 to 2025. Define agreed outputs, role clarity and workload to test local explanations for disengagement.','gallup-us'),block(5,'Compare against a broader wave','In the Q3 2026 all-U.S. wave, 46% strongly agreed expectations were clear, compared with 49% in the first half. This is a separate population from the younger cohort comparison.','gallup-quarter')],
    managers: [block(4,'Knowledge transfer under pressure','In Deloitte’s global survey, 54% of Gen Z and 60% of millennials thought teams could sustain performance after losing a key expert. Pair that perception with coaching time and succession coverage.','deloitte','gallup-global'),block(5,'Stress and engagement can coexist','Gallup found 22% engagement among managers versus 19% among individual contributors, alongside higher daily stress. Track coaching capacity and manager span before making claims about middle management specifically.','gallup-global')],
    hybrid: [block(4,'Randomized evidence from one firm','A six-month trial of 1,612 employees at a Chinese technology company found hybrid work improved retention, with no detectable performance-review or promotion damage. The result applies to a specific setting and policy.','hybrid-rct'),block(5,'Choose outcomes before office days','For an onboarding policy, measure role clarity, time to independent work and retention. Location surveys alone can reflect job mix or who chooses each arrangement.','hybrid-rct','gallup-global')],
    'ai-work': [block(4,'Tools can teach as well as substitute','A staggered customer-support rollout reported a 14% average productivity gain and a 34% gain for novice and lower-skilled agents in its 2023 working-paper version. Experience and skill groups are distinct from age cohorts.','ai-field'),block(5,'Watch the transition into work','Compare hires and separations as well as reviewed task quality and unassisted skill transfer. Stanford’s employment gap and Deloitte’s use measure cover different populations.','adp-dec','adp-aug','deloitte','ai-field')]
  },
  media: {
    home: [
      block(3,'A place for focused work','Use the desk as an example of an individual work setting. A question for hybrid design is which tasks require dedicated space and which benefit from immediate feedback.'),
      block(4,'Compare outcomes across arrangements','Global Gallup reported engagement at 30% for fully remote, 25% for hybrid, 24% for on-site remote-capable and 17% for on-site non-remote-capable workers. People and jobs sort into these groups.','gallup-global'),
      block(5,'A stronger comparison in one workplace','A randomized hybrid schedule at a technology company improved retention while reviews and promotions showed no detectable harm. Geography, company and policy limit generalization.','hybrid-rct')
    ],
    cowork: [
      block(3,'A shared place for coordination','The 2015 Brooklyn photograph offers a view of shared work space. Consider which activities need co-presence, such as pairing, handoffs and high-context feedback.'),
      block(4,'The design question is mentoring','Track time to independent work and feedback frequency for new starters. Gallup’s decline in perceived growth opportunities among younger U.S. workers makes these outcomes worth measuring.','gallup-us'),
      block(5,'Selection complicates office comparisons','Treat location and access to experienced colleagues as separate variables. Teams can test outcomes when office time is deliberately paired with mentoring.','gallup-global','hybrid-rct')
    ],
    internship: [
      block(4,'An example of structured practice','The publisher’s footage describes teamwork and customer-service practice. Watch for tasks, feedback and a chance to repeat the work, three components a workplace can make visible.','gallup-us'),
      block(5,'How to evaluate the entry route','Follow coaching time, quality after instruction and conversion to paid roles. A single site provides illustration and a hypothesis for further assessment.','nyfed')
    ],
    fair: [
      block(4,'An example of direct recruiting','The Iwakuni event offered interviews in food, hospitality and retail. A hiring event can simplify first contact, while job matching and employment continuity require follow-up.','nyfed','youth'),
      block(5,'Which outcome to count','Track hires, role fit and retention beyond the event. A count of attendees alone covers the recruiting step.','nyfed','tenure')
    ]
  },
  outlook: {scenarios: [
    block(3,'Base case · Where pressure shows up','Start with 42.5% graduate underemployment in the U.S. and reported housing constraints in the global survey. A sustained recovery in purchasing power and degree-level matching would weaken the baseline.','nyfed','wages','deloitte'),
    block(4,'Upside · Apprenticeship with review','Look for more entry hires, improving access to feedback and retention of learning tasks. Review quality and performance without the assistant would help distinguish skill building from shortcuts.','adp-dec','ai-field','gallup-us'),
    block(4,'Downside · Fewer entry points','A widening payroll exposure gap alongside higher graduate mismatch and weak role clarity would support the downside. Hiring and separations should be tracked separately before attributing causes.','adp-dec','adp-aug','nyfed','gallup-quarter'),
    matrix(4,'Watchlist with baselines','Use comparable releases and record dates and denominators.', ['Signal','Baseline','Forecast check'],[
      ['Recent graduates','5.2% unemployed · 42.5% underemployed','Degree-level matching improves'],
      ['Summer youth employment','53.8% employed · 9.1% unemployed','Compare the same month next year'],
      ['Purchasing power','+1.5% nominal earnings · +3.5% prices','Real median weekly earnings turn'],
      ['First job pipeline','−4.2% exposed vs −1.3% less exposed','Review hires and separations'],
      ['Workplace expectations','46% strong role clarity in Q3 2026','Clarity and training recover']
    ],'nyfed','youth','wages','adp-dec','gallup-quarter'),
    block(5,'How to revise the scenarios','Look for direction to persist across two comparable quarters and corroborate survey responses with job outcomes. Review age and occupation mix, first-year development and changes in who answers each survey.','nyfed','wages','adp-aug','gallup-us')
  ]},
  sources: [
    block(3,'Choose the right definition of young workers','Deloitte tracks adult birth cohorts across 44 countries. Pew uses ages 18–29 in the U.S. The Fed’s recent graduates are ages 22–27 with a bachelor’s degree or higher. Each supports a distinct claim.','deloitte','pew-social','nyfed'),
    block(4,'Separate job status and job fit','Graduate unemployment is measured for the labor force. Underemployment describes employed graduates. BLS youth measures include students and teenagers and a summer labor market.','nyfed','youth','tenure'),
    block(4,'Compare survey and causal evidence','Gallup describes engagement by role and location. The hybrid randomized trial can identify effects under one company’s conditions. The ADP comparison follows payroll exposure groups with observational limits.','gallup-global','hybrid-rct','adp-aug'),
    block(5,'Track versions and duplicated samples','Deloitte’s 2026 detailed study and release share respondents. BLS tenure tables share a survey supplement. Read each as complementary evidence from one sample.','deloitte','deloitte-detail','tenure','tenure-summary')
  ],
  timeline: [
    event('Jan 2016','Observed','Same-age tenure baseline','Ages 20–24 had a median of 1.3 years with the current employer and ages 25–34 had 2.8.','tenure'),
    event('2021–22','Field trial','Hybrid schedules tested at one firm','A random assignment creates a stronger comparison for the participating employees.','hybrid-rct'),
    event('Jan 2026','Observed','Tenure reaches 1.5 years for ages 20–24','Both young-adult age bands in the chart have longer tenure than same-age peers a decade before.','tenure'),
    event('May 2026','Published','Deloitte reports housing pressure','The global survey puts location constraints alongside promotion and leadership preferences.','deloitte'),
    event('Jul 2026','Observed','U.S. summer youth employment rises','The employment-population share was 53.8%, up from 53.1% a year earlier.','youth'),
    event('Q3 2026','Observed','Recent-graduate mismatch reaches 42.5%','Degree requirements and employment status describe different aspects of the first-job market.','nyfed'),
    event('Nov 2026','Observed','Tracked payroll gap by exposure','Employment counts fell 4.2% year over year in the most AI-exposed jobs for ages 22–25 and 1.3% in the least exposed.','adp-dec'),
    event('2027','Watch window','Check entry hiring, earnings and job fit','Track comparable releases to judge which of the conditional paths is becoming more plausible.','adp-aug','nyfed','wages')
  ]
};

ai.depth = aiDepth;
genz.depth = genzDepth;
ai.readingOrder = ['adoption','enterprise','compute','signals','field','outlook','sources'];
genz.readingOrder = ['affordability','signals','culture','workplace','outlook','sources'];

ai.synthesis = [
  {needs: {adoption: 2, enterprise: 2}, ...part('','Broad individual reach and selective scaling can coexist. The U.S. adoption series measures people. The global enterprise survey measures respondents scaling agents in at least one business function.','rps','mck')},
  {needs: {enterprise: 3, compute: 3}, ...part('','The business case depends on reliable completion after review and on the capacity to serve workloads. Firm results and data-centre electricity cover different parts of that question.','mck','iea')}
];

genz.synthesis = [
  {needs: {affordability: 2, signals: 2}, ...part('','Housing constraints and graduate job matching point to two distinct limits on early-career mobility. The housing measure is a global survey response; the graduate measure applies to employed U.S. graduates.','deloitte','nyfed')},
  {needs: {culture: 3}, choice: 'tenure-series', ...part('','Comparing people of the same age tempers the job-hopping explanation: both young age bands recorded higher median tenure than their 2016 counterparts.','tenure')},
  {needs: {culture: 3}, choice: 'platforms', ...part('','Career discussion can travel across entertainment and professional channels. The reach data count anyone who has used each platform, leaving workplace-content activity unmeasured.','pew-social')}
];

function evidenceIds(report, kind, id) {
  const blocks = kind === 'sources' ? [] : report.depth[kind]?.[id] || [];
  return [...blocks, ...(kind === 'outlook' ? report.depth.timeline : [])].flatMap(entry => entry.sources);
}
