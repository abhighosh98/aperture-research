'use strict';

const source = (id, title, publisher, date, url, note) => ({id, title, publisher, date, url, note});
const fact = (id, value, label, detail, ...sources) => ({id, value, label, detail, sources});
const part = (label, text, ...sources) => ({label, text, sources});
const panel = (id, title, kind, rect, mobileHeight, refs, docked = false) =>
  ({id, title, kind, rect, mobileHeight, refs, docked});
const point = (label, value, forecast) => ({label, value, forecast});
const asOf = {asOf: '2026-12-24', asOfLabel: '24 Dec 2026'};
const commons = 'https://commons.wikimedia.org/wiki/File:';
const cc0 = 'https://creativecommons.org/publicdomain/zero/1.0/';
const labFile = 'Robot_arm_R3_(UR5e)_retrieving_powder_samples_(post-annealing)_and_cooperating_with_an_Aeris_X-ray_diffractometer_for_their_characterization_(autonomous_lab).webm';

const ai = {
  ...asOf, id: 'ai', label: 'AI in 2027', title: 'State of AI in 2027',
  dek: 'Supervised agents are the likeliest step beyond chat. The 2027 test is whether they finish valuable work reliably, at a cost firms can justify.',
  canvas: {width: 1368, height: 1120},
  sources: [
    source('metr', 'AI R&D-relevant model capabilities are improving rapidly and are getting harder to measure', 'METR', 'Nov 2026', 'https://metr.org/blog/2026-11-20-q4-2026-capability-update/', 'Independent evaluation of AI research and engineering tasks. The time horizon is expressed in expert human task duration at a modeled success threshold.'),
    source('mck', 'The state of AI in 2026: Global survey', 'McKinsey', 'Aug 2026', 'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai', '1,719 respondents, fielded May 4 to June 8. Self-reported practices and outcomes, using organizational respondent groups.'),
    source('census', 'AI Diffusion Across Firms, Business Functions, and Worker Tasks', 'U.S. Census Bureau', '2026 revision', 'https://www2.census.gov/ces/wp/2026/CES-WP-26-25R.pdf', 'Nationally representative BTOS AI supplement. The Nov 2025–Jan 2026 sample measures use in business functions and distinguishes firm and employment weighting.'),
    source('rps', 'Generative AI Adoption Rate Overall, Working-Age Adults', 'RPS / FRED', 'Dec 2026', 'https://fred.stlouisfed.org/data/RPSGENAIUSAGESHAREALL', 'Bick, Blandin and Deming’s nationally representative online survey of U.S. adults ages 18–64. FRED publishes the original investigators’ series.'),
    source('consumer', 'Competition in Generative AI: Evidence from Consumer Demand', 'NBER', 'Oct 2026', 'https://www.nber.org/papers/w35953', 'Working paper using card transactions covering 174 million consumers. Its paid-major-service estimate has a different population and measure from reported general usage.'),
    source('iea', 'Key Questions on Energy and AI', 'IEA', '2026', 'https://www.iea.org/reports/key-questions-on-energy-and-ai/executive-summary', 'Updated historical estimate, central projection and infrastructure analysis for global data centres.'),
    source('eu', 'Timeline for implementation of the EU AI Act', 'European Commission', '2026 update', 'https://ai-act-service-desk.ec.europa.eu/en/ai-act/eu-ai-act-implementation-timeline', 'Official schedule reflecting the 2026 Digital Omnibus amendments. Different obligations have different application dates.'),
    source('payroll', 'Canaries in the Coal Mine? Six Facts about the Recent Employment Effects of AI', 'Stanford Digital Economy Lab', 'Aug 2026', 'https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/', 'Descriptive U.S. ADP payroll research through June 2026. Exposure comparisons remain sensitive to education, pre-trends and sample construction.'),
    source('claude', 'Anthropic Economic Index: December 2026 data release', 'Anthropic', 'Dec 2026', 'https://www.anthropic.com/research/economic-index-data-release-december-2026', 'Classified Claude Code sessions through October 2026. The platform’s user, task and model mix limits generalization.'),
    source('safety', 'International AI Safety Report 2026: Executive summary', 'International AI Safety Report', 'Feb 2026', 'https://internationalaisafetyreport.org/publication/2026-report-executive-summary', 'Independent scientific assessment of capabilities, risks and uncertainty, grounding the range of scenarios.')
  ],
  facts: [
    fact('horizon', 'Up to 27h', 'Agent benchmark horizon on verifiable tasks', 'METR’s estimate uses the human expert duration of selected, verifiable research and engineering tasks at a modeled 50% success rate. Judgment-heavy tasks with limited feedback were harder. A benchmark horizon gives no guarantee for open-ended workflows.', 'metr'),
    fact('deploy', '40%', 'Large-company respondents scaling agents', 'In McKinsey’s 2026 survey, 40% of respondents at organizations with at least $1 billion in revenue reported scaling agents in one or more functions, up from 27% in 2025. The share was 22% for smaller organizations in 2026. Responses are self-reported.', 'mck'),
    fact('coverage', '18%', 'U.S. firms using AI in a business function', 'The Census supplement found 18% of firms using AI in Nov 2025–Jan 2026, compared with 32% when weighted by employment. Among adopting firms, 57% used AI in three or fewer functions. The two weights answer different questions.', 'census'),
    fact('returns', '37%', 'Survey respondents reporting positive EBIT impact', 'The McKinsey global survey found positive earnings impact at 37% of respondent organizations and enterprise-wide scaling at 44%. These are estimates reported by respondents, with no causal or audited financial attribution.', 'mck'),
    fact('consumer-use', '61.0%', 'U.S. working-age adults reporting GenAI use', 'The October 2026 RPS reading covers U.S. adults ages 18–64 who use generative AI for work or personal purposes. A separate April card-transaction study estimates 2.9% of U.S. consumers paid for a major GenAI service. These populations and usage measures differ.', 'rps', 'consumer'),
    fact('power', '485 TWh', 'Global data centre electricity use in 2025', 'The IEA places 2030 demand at 950 TWh in its central projection, around 3% of global electricity demand. Totals cover all data centres. The IEA anticipates high-bandwidth memory shortages through at least the end of 2027.', 'iea'),
    fact('ai-law', '2 Dec 2027', 'Scheduled EU high-risk milestone', 'The amended implementation timeline schedules Annex III high-risk use-case rules for December 2027 and Annex I regulated-product rules for August 2028. General transparency obligations largely apply from August 2026. These are scheduled legal milestones.', 'eu'),
    fact('employment', '19% below', 'Early-career employment relative to a comparison path', 'Through June 2026, employment for ages 22–25 in highly AI-exposed jobs in the ADP analysis was 19% below a path tracking their less-exposed peers. Reduced hiring drove most of the divergence. This observational result does not identify a causal displacement effect.', 'payroll'),
    fact('coding', '56% → 45%', 'Software-task share in Claude Code', 'The share of classified sessions about fixing, building or configuring software fell from May to October 2026. Documents, reports and analysis rose from 19% to 23%. A changing share does not establish falling absolute use or a pattern across AI providers.', 'claude')
  ],
  charts: [
    {id:'individual', title:'Generative AI use has widened', unit:'% of adults', suffix:'%', digits:1, max:100,
      period:'Selected quarters, 2024–26', denominator:'U.S. adults ages 18–64',
      caveat:'Reported use for work, personal purposes or both. These are selected quarterly readings from a representative online survey. Small changes, including the late-2026 plateau, can reflect sampling uncertainty. The values do not measure regular use or paid adoption.',
      sources:['rps'], points:[point('Q3 2024',44.6192), point('Q3 2025',54.5391), point('Q2 2026',61.7802), point('Q4 2026',61.0383)]},
    {id:'agents', title:'Scaling agents inside firms', unit:'% of respondents', suffix:'%', digits:0, max:50,
      period:'2025 and 2026', denominator:'Survey respondents by organization revenue',
      caveat:'Scaling in at least one business function. Large organizations have annual revenue of at least $1 billion. The small-company point is a 2026 comparison, so the chart makes no small-company trend claim. Self-report; the sample is not a representative business census.',
      sources:['mck'], points:[point('Large · 2025',27), point('Large · 2026',40), point('Smaller · 2026',22)]},
    {id:'energy', title:'Electricity demand from data centres', unit:'TWh/year', suffix:'', digits:0, max:1000,
      period:'2025 estimate and 2030 central projection', denominator:'All data centres globally',
      caveat:'IEA’s historical estimate and central projection have different status. Growth depends on hardware efficiency, AI uptake and infrastructure limits. The series includes non-AI workloads, and the IEA comparison gives no 2027 measurement.',
      sources:['iea'], points:[point('2025 estimate',485), point('2030 central case',950,true)]}
  ],
  outlooks: [{id:'scenarios', title:'Three paths for 2027', summary:'Conditional forecasts prepared 24 Dec 2026. No probabilities assigned.', sections:[
    part('Base case · Supervised operators', 'Coding, analytics, customer operations and IT gain tools that can work across steps and hand off exceptions. Evaluation shifts toward completion rates, costs including review and error recovery, and whether integrations are repeatable across teams. Early-career jobs with routine tasks face redesign while oversight remains valuable.', 'metr','mck','census','payroll'),
    part('Faster case · Reliable work across domains', 'Independent tests show higher success on judgment-heavy work. Cheaper execution and better permissions let more firms expand from simple internal tasks to supervised end-to-end services. Software procurement and team design adapt where real-world savings persist.', 'metr','mck','safety'),
    part('Slower case · Reliability and capacity limit rollout', 'Cost, ambiguous instructions, siloed permissions and slow grid connections keep most deployments narrow. Returns concentrate in firms with clean data and repeatable work. Regulatory milestones bring practical work on logging, oversight and documentation.', 'census','iea','eu','safety'),
    part('Watch in 2027', 'Track independent long-task success at higher reliability thresholds, AI adoption depth and reported EBIT, total cost per verified completion, entry-level hiring, grid connections and memory availability, and the scheduled EU Annex III milestone. Several improving measures would support a faster path.', 'metr','mck','iea','payroll','eu')
  ]}],
  media: [
    {id:'lab',kind:'video',title:'An autonomous materials lab',alt:'A robotic arm moves powder samples to laboratory equipment.',description:'In the 2023 A-Lab study, a robotic arm retrieves powder samples and works with an X-ray diffractometer. This historical footage illustrates an instrumented workflow.',credit:'Nathan J. Szymanski, Bernardus Rendy, Yuxing Fei, Rishi E. Kumar, Tanjin He, David Milsted, Matthew J. McDermott, Max Gallant, Ekin Dogus Cubuk, Amil Merchant, Haegyeom Kim, Anubhav Jain, Christopher J. Bartel, Kristin Persson, Yan Zeng & Gerbrand Ceder',license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',source:commons+labFile,changes:'18-second silent excerpt, re-encoded at 480p. Wikimedia frame poster. The source footage runs at 12× speed.',file:'media/lab.mp4',poster:'media/lab.jpg'},
    {id:'senku',kind:'video',title:'Senku quadruped',alt:'A four-legged robot moves across the floor in a robotics demonstration.',description:'This 2026 prototype demonstrates a mobile robot with onboard sensing. It illustrates embodied automation in a specific setting.',credit:'SilvEsth / Robotics Creators Bolivia',license:'CC0 1.0',licenseUrl:cc0,source:commons+'Robot_Senku_-_Robotics_Creators_Bolivia.webm',changes:'Silent full clip, resized and re-encoded. Wikimedia frame poster.',file:'media/senku.mp4',poster:'media/senku.jpg'}
  ],
  panels: [
    panel('field', 'Automation in motion', 'media', [18,14,770,414], 440, ['lab','senku']),
    panel('adoption', 'Consumer adoption', 'chart', [807,42,552,293], 366, ['individual']),
    panel('signals', 'Nine signals going into 2027', 'facts', [807,352,552,361], 390, ['horizon','deploy','coverage','returns','consumer-use','power','ai-law','employment','coding']),
    panel('enterprise', 'Enterprise adoption', 'chart', [18,446,377,267], 335, ['agents']),
    panel('compute', 'Compute & electricity', 'chart', [411,446,377,267], 335, ['energy']),
    panel('outlook', '2027 outlook & watchlist', 'outlook', [18,733,1341,360], 560, ['scenarios']),
    panel('sources', 'Source register', 'sources', [188,190,795,540], 510, ['metr','mck','census','rps','consumer','iea','eu','payroll','claude','safety'], true)
  ],
  replay: ['signals','adoption','enterprise','compute','field','outlook','sources']
};

const genz = {
  ...asOf, id:'genz', label:'Gen Z in 2027', title:'Gen Z at work in 2027',
  dek:'Housing, pay and a tight early-career job market shape decisions about work. Online, younger adults use several platforms to talk about what a job should offer.',
  canvas:{width:1368,height:1190},
  sources:[
    source('deloitte','2026 Global Gen Z and Millennial Survey','Deloitte','May 2026','https://www.deloitte.com/global/en/about/press-room/deloitte-2026-gen-z-and-millennial-survey.html','Online responses from 44 countries: 14,384 Gen Z respondents born 1995–2007 and 8,211 millennials born 1983–1994. Fielded Nov 24, 2025–Jan 15, 2026.'),
    source('deloitte25','2025 Gen Z and Millennial Survey','Deloitte','May 2025','https://www.deloitte.com/us/en/insights/topics/talent/2025-gen-z-millennial-survey.html','Global survey of 23,482 Gen Z and millennial respondents across 44 countries. Earlier wave for questions on purpose and values.'),
    source('pew-social','Americans’ Use of Social Media in 2026','Pew Research Center','2026','https://www.pewresearch.org/internet/fact-sheet/social-media/?app=1','U.S. adult survey fielded Jan 30–June 18, 2026. The selected chart uses the 18–29 age band and the ever-use measure.'),
    source('nyfed','The Labor Market for Recent College Graduates','New York Fed','Q3 2026','https://www.newyorkfed.org/research/college-labor-market?stream=business','U.S. graduates ages 22–27 with bachelor’s degrees or higher. Unemployment and underemployment have different denominators.'),
    source('youth','Employment and Unemployment Among Youth','BLS','Aug 2026','https://www.bls.gov/news.release/youth.nr0.htm','U.S. July 2026 CPS data for ages 16–24. Summer data include teenagers and students and are not seasonally adjusted.'),
    source('tenure','Employee Tenure, Table 1','BLS','Jan 2026 data','https://www.bls.gov/news.release/tenure.t01.htm','CPS supplement, median years with current employer by age, using the total wage and salary worker rows.'),
    source('wages','Usual Weekly Earnings of Wage and Salary Workers','BLS','Oct 2026','https://www.bls.gov/news.release/archives/wkyeng_10212026.htm','Q3 2026 U.S. full-time wage and salary workers. Nominal weekly medians and corresponding CPI-U annual change.'),
    source('gallup-us','U.S. Employee Engagement Declines From 2020 Peak','Gallup','2026','https://www.gallup.com/workplace/701486/employee-engagement-declines-2020-peak.aspx','U.S. employee engagement and workplace conditions, 2020–25. Includes a combined Gen Z and younger-millennial group.'),
    source('gallup-global','State of the Global Workplace: Global Data','Gallup','2026 report','https://www.gallup.com/workplace/697904/state-of-the-global-workplace-global-data.aspx','2025 global survey data on engagement, stress and work location. Role and work-location comparisons are descriptive.'),
    source('gallup-quarter','U.S. Employee Engagement Drops Below 30%','Gallup','Q3 2026','https://www.gallup.com/workplace/716117/employee-engagement-below-first-time-years.aspx','Gallup’s U.S. workforce wave comparing role clarity, feeling cared for and engagement across work locations.'),
    source('adp-dec','AI Economic Indicators: December 2026 update','Stanford Digital Economy Lab','Dec 2026','https://digitaleconomy.stanford.edu/app/uploads/2026/12/AIEI_MU_Dec26.pdf#page=1','November 2026 tracked U.S. ADP sample, reporting year-over-year employment counts by age and AI exposure.'),
    source('adp-aug','Canaries in the Coal Mine? Six Facts about the Recent Employment Effects of AI','Stanford Digital Economy Lab','Aug 2026','https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/','Administrative sample through June 2026. The research distinguishes hiring from separation and discusses differences in sample estimates and benchmarks.')
  ],
  facts:[
    fact('housing','69%','Housing affordability shapes career choices','Sixty-nine percent of Deloitte’s global Gen Z respondents said housing affordability or availability directly affected career decisions, and 55% delayed a major life decision for financial reasons. The corresponding millennial shares were 64% and 52%. These are reported constraints, with no common housing market across the 44 countries.','deloitte'),
    fact('graduates','42.5%','Recent U.S. graduates working in jobs that typically don’t require a degree','Among employed college graduates ages 22–27, underemployment reached 42.5% in Q3 2026. Unemployment was 5.2% of the group’s labor force. In a separate BLS measure, July unemployment for ages 16–24 fell from 10.8% in 2025 to 9.1% in 2026. The graduate and summer youth series describe different groups.','nyfed','youth'),
    fact('pay','$1,232','U.S. median weekly earnings, full-time workers','Q3 2026 nominal median weekly earnings rose 1.5% from one year earlier, while CPI-U rose 3.5%. Median earnings for ages 16–24 were $813 for men and $720 for women, without adjustment for occupation or hours. The overall median change also reflects changes in who works full time.','wages'),
    fact('culture','65%','U.S. adults ages 18–29 had ever used TikTok','Pew also finds 79% ever used Instagram, 41% LinkedIn and 95% YouTube. Young adults use multiple venues, spanning entertainment and professional networks. Pay diaries, career advice and workplace boundary talk are plausible formats to watch. Reach data do not reveal their prevalence, audience motives or posting habits.','pew-social'),
    fact('growth','76%','Gen Z respondents interested in senior leadership eventually','In Deloitte’s global sample, 44% favored steady progress, 25% rapid promotion and 21% a lateral or backward move for fit. Among Gen Z respondents, 50% cited stress or burnout as a barrier to leadership. The prior survey found 44% reported leaving a role they felt lacked purpose. Preferences and recalled reasons are self-reported.','deloitte','deloitte25'),
    fact('boundaries','48% → 37%','Fewer younger workers see room to learn and grow','From 2020 to 2025, strong agreement about learning opportunities fell among Gallup’s combined U.S. Gen Z and younger-millennial group. Feeling cared for by a supervisor or someone at work fell from 54% to 41%. “Quiet quitting” and “acting your wage” express different expectations about extra effort and pay. These measures track workplace conditions and do not directly measure either practice.','gallup-us'),
    fact('managers','45% vs 39%','Daily stress for managers and individual contributors','Gallup’s global 2025 data show higher daily stress among managers. In the U.S. Q3 2026 wave, only 46% of all employees strongly agreed they knew what was expected of them. Those samples cover broader groups than middle managers or Gen Z. Coaching capacity and clear responsibilities are two testable explanations for some workplace friction.','gallup-global','gallup-quarter'),
    fact('hybrid','1.5 years','Median tenure among U.S. workers ages 20–24','Median tenure at that age rose from 1.3 years in Jan 2016 to 1.5 in Jan 2026. For ages 25–34 it rose from 2.8 to 3.0. Gallup’s separate global sample found 25% engagement among hybrid workers and 24% among on-site workers in remote-capable jobs. Selection and job mix limit comparisons of work arrangements.','tenure','gallup-global'),
    fact('ai-work','74%','Gen Z survey respondents report using AI in daily work','The same share of millennials reported use. In Stanford’s tracked U.S. ADP sample, Nov 2026 employment for ages 22–25 fell 4.2% year over year in the most AI-exposed occupations and 1.3% in the least exposed. Earlier analysis found hiring drove much of the gap. Neither dataset establishes whether AI caused the employment changes.','deloitte','adp-dec','adp-aug')
  ],
  charts:[
    {id:'money',title:'Money changes life and career plans',unit:'% of respondents',suffix:'%',digits:0,max:100,
      period:'Deloitte 2026 survey',denominator:'Gen Z and millennial respondents across 44 countries',
      caveat:'Sample has 14,384 Gen Z and 8,211 millennial respondents. Deloitte defines cohorts as 1995–2007 and 1983–1994 births, respectively. The chart contains two separate survey questions. The percentages should not be added or read as behavior verified outside the survey.',
      sources:['deloitte'],points:[point('Housing affects career · Gen Z',69),point('Housing affects career · millennials',64),point('Delayed life decision · Gen Z',55),point('Delayed life decision · millennials',52)]},
    {id:'platforms',title:'The platforms young adults use',unit:'% ever using',suffix:'%',digits:0,max:100,
      period:'Jan 30–June 18, 2026',denominator:'U.S. adults ages 18–29',
      caveat:'The question measures ever use, including passive use. It does not count viewing time, creator income or career-related content. Platforms overlap and the chart is a selection. Age 18–29 is an age band rather than Deloitte’s birth cohort.',
      sources:['pew-social'],points:[point('YouTube',95),point('Instagram',79),point('TikTok',65),point('Snapchat',56),point('LinkedIn',41)]},
    {id:'tenure-series',title:'Tenure at the same ages, a decade apart',unit:'Years',suffix:' yrs',digits:1,max:4,
      period:'Jan 2016 and Jan 2026',denominator:'U.S. wage and salary workers at each age',
      caveat:'CPS supplement medians are snapshots of different people at the same ages. The result does not identify the effects of age, economic conditions, occupation or generation.',
      sources:['tenure'],points:[point('20–24 · Jan 2016',1.3),point('20–24 · Jan 2026',1.5),point('25–34 · Jan 2016',2.8),point('25–34 · Jan 2026',3.0)]}
  ],
  outlooks:[{id:'scenarios',title:'What could change in 2027',summary:'Conditional forecasts prepared 24 Dec 2026. Age, career stage, economic conditions and birth cohort overlap in these data.',sections:[
    part('Base case · Stability and growth on clearer terms','Pay and housing shape job choices while advancement, purpose and relationships remain important. Some hybrid teams concentrate in-person time on feedback, onboarding and coordination. For work culture, distinguish public language about boundaries from the behavior a workplace can observe.','deloitte','nyfed','gallup-us','gallup-global'),
    part('Upside · AI becomes part of apprenticeship','Employers maintain entry routes and use AI to accelerate practice with review. Managers have coaching time and offer specialist progression alongside people leadership. A recovery in entry hires, role clarity and learning opportunities would make this path more credible.','deloitte','adp-dec','gallup-quarter'),
    part('Downside · Hiring compression and manager overload','Weak junior hiring and continued cost pressure make progression and independence harder. If teams add tools without redesigning work or compensation, some tensions could surface as pay-boundary and workload debates, both online and at work.','nyfed','wages','adp-dec','gallup-global'),
    part('Watch in 2027','Follow graduate underemployment, youth employment and inflation-adjusted earnings. Compare entry hires and separations in tracked payroll data, Gallup role clarity and growth items, and the next comparable Deloitte wave. For social media, look for surveys or content studies that distinguish viewing, posting and paid activity.','nyfed','youth','wages','adp-aug','gallup-us','deloitte','pew-social')
  ]}],
  media:[
    {id:'home',kind:'image',title:'A home work setup',alt:'An at-home workstation with a computer monitor and desk setup.',description:'A photograph of the creator’s regular home workspace, documented in 2024.',credit:'FreshDev',license:'CC0 1.0',licenseUrl:cc0,source:commons+'Workspace_Setup.jpg',changes:'Still photograph, resized. Illustrative context for remote work.',poster:'media/home.jpg'},
    {id:'cowork',kind:'image',title:'A shared workspace',alt:'A communal area in the Friends Work Here coworking space.',description:'The Brooklyn coworking space Friends Work Here, photographed in 2015.',credit:'Mathias Jakobsen',license:'CC0 1.0',licenseUrl:cc0,source:commons+'Friends_Work_Here.jpg',changes:'Still photograph, resized. Illustrative context for shared work.',poster:'media/cowork.jpg'},
    {id:'internship',kind:'link',title:'A workplace internship in Japan',alt:'External video of students practicing professional skills during an internship.',description:'The 2026 Kadena Language Institute internship gave students practice in teamwork and customer service.',credit:'Senior Airman Amy Kelley / U.S. Air Force via DVIDS',license:'U.S. public domain',licenseUrl:'https://www.dvidshub.net/about/copyright',source:'https://www.dvidshub.net/video/1023347/kli-internship-b-roll',changes:'External video on the publisher’s site.'},
    {id:'fair',kind:'link',title:'Interviews at a job fair',alt:'External video from the Iwakuni community services job fair.',description:'A 2026 hiring event in Iwakuni, Japan offered interviews for food, hospitality and retail roles.',credit:'Madison Sharpe / U.S. Marine Corps via DVIDS',license:'U.S. public domain',licenseUrl:'https://www.dvidshub.net/about/copyright',source:'https://www.dvidshub.net/video/1001761/marine-corps-community-services-job-fair-marine-corps-air-station-iwakuni-japan-2026-b-roll',changes:'External video on the publisher’s site.'}
  ],
  panels:[
    panel('affordability','Money & mobility','chart',[20,17,685,370],412,['money']),
    panel('signals','Working life in nine signals','facts',[724,43,632,381],400,['housing','graduates','pay','culture','growth','boundaries','managers','hybrid','ai-work']),
    panel('workplace','Where work happens','media',[20,405,685,415],474,['home','cowork','internship','fair']),
    panel('culture','Social reach & job tenure','chart',[724,441,632,379],396,['platforms','tenure-series']),
    panel('outlook','2027 outlook & watchlist','outlook',[20,841,1336,330],580,['scenarios']),
    panel('sources','Source register','sources',[391,185,822,584],545,['deloitte','deloitte25','pew-social','nyfed','youth','tenure','wages','gallup-us','gallup-global','gallup-quarter','adp-dec','adp-aug'],true)
  ],
  replay:['affordability','signals','culture','workplace','outlook','sources']
};

const REPORTS = [ai, genz];
