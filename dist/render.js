'use strict';

const escape = value => String(value).replace(/[&<>"']/g, character =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[character]));
const externalLink = (url, title) => '<a href="' + escape(url) + '" target="_blank" rel="noopener noreferrer">' + escape(title) + '</a>';
const sourceLinks = (report, ids) => ids.map(id => {
  const source = report.items.sources.get(id);
  return externalLink(source.url, source.publisher + ' · ' + source.date);
}).join(' <span aria-hidden="true">/</span> ');
const formatValue = (value, chart) => value.toLocaleString('en-US', {
  minimumFractionDigits: chart.digits, maximumFractionDigits: chart.digits
}) + chart.suffix;

function chartLabel(point) {
  return escape(point.label) + (point.forecast ? ' <span class="plot-forecast">Projection</span>' : '');
}

function dataTable(chart) {
  return '<table aria-label="' + escape(chart.title) + '"><thead><tr><th scope="col">Category</th><th scope="col">' +
    escape(chart.unit) + '</th></tr></thead><tbody>' + chart.points.map(point =>
      '<tr><th scope="row">' + chartLabel(point) + '</th><td>' + formatValue(point.value, chart) + '</td></tr>'
    ).join('') + '</tbody></table>';
}

function bars(chart, full) {
  const axis = full ? '<div class="bar-row plot-ticks" aria-hidden="true"><div class="axis">' + [0, 1, 2, 3, 4].map(i =>
    '<span>' + escape((chart.max * i / 4).toLocaleString('en-US', {maximumFractionDigits: 2}) + chart.suffix) + '</span>'
  ).join('') + '</div></div>' : '';
  return '<div class="bar-chart ' + (full ? 'full' : '') + '" role="list" aria-label="' + escape(chart.title) + '">' +
    chart.points.map((point, i) => '<div class="bar-row" role="listitem"><span>' + chartLabel(point) +
      '</span><div class="track" aria-hidden="true"><i class="' + (point.forecast ? 'projected' : '') +
      '" style="--value:' + point.value / chart.max * 100 + '%;--tone:' + (i === 0 ? 'var(--accent)' : 'var(--bar)') +
      '"></i></div><b>' + formatValue(point.value, chart) + '</b></div>').join('') + axis + '</div>';
}

function kpi(value, label, citations) {
  return '<div class="kpi"><strong>' + escape(value) + '</strong><span>' + escape(label) +
    '</span><small>' + citations + '</small></div>';
}

function chooser(items, selected, label) {
  if (items.length === 1) return '';
  return '<select aria-label="' + escape(label) + '">' + items.map(item =>
    '<option value="' + item.id + '"' + (item.id === selected.id ? ' selected' : '') + '>' + escape(item.title) + '</option>'
  ).join('') + '</select>';
}



const depthNames = {xs:'Headline', s:'Compact', m:'Standard', l:'Context', xl:'Deep reading', xxl:'Full evidence'};
const depthRank = {xs:0, s:1, m:2, l:3, xl:4, xxl:5};

function renderMatrix(table, label) {
  return '<div class="table-wrap"><table aria-label="' + escape(label) + '"><thead><tr>' + table.headers.map(header =>
    '<th scope="col">' + escape(header) + '</th>').join('') + '</tr></thead><tbody>' + table.rows.map(([first, ...rest]) =>
    '<tr><th scope="row">' + escape(first) + '</th>' + rest.map(cell => '<td>' + escape(cell) + '</td>').join('') + '</tr>'
  ).join('') + '</tbody></table></div>';
}

function renderBlock(item, cite, heading = 'h3') {
  return '<section class="evidence-block' + (item.table || item.wide ? ' wide' : '') + '"><' + heading + '>' +
    escape(item.title) + '</' + heading + '><p>' + escape(item.text) + '</p>' +
    (item.table ? renderMatrix(item.table, item.title) : '') +
    (item.sources.length ? '<small>' + cite(item.sources) + '</small>' : '') + '</section>';
}

function renderBlocks(items, rank, cite) {
  const visible = items.filter(item => item.at <= rank);
  return visible.length ? '<div class="article-blocks">' + visible.map(item => renderBlock(item, cite)).join('') + '</div>' : '';
}

function renderTimeline(items, rank, cite) {
  if (rank < 3) return '';
  const entries = rank === 3 ? items.slice(2, 6) : rank === 4 ? items.slice(0, 8) : items;
  return '<section class="article-blocks"><div class="evidence-block wide"><h3>Timeline · Evidence and dates to watch</h3>' +
    '<ol class="timeline">' + entries.map(item =>
      '<li><div class="stamp">' + escape(item.date) + '<span>' + escape(item.type) + '</span></div><div><b>' +
      escape(item.title) + '</b><p>' + escape(item.text) + '</p><small>' + cite(item.sources) + '</small></div></li>'
    ).join('') + '</ol></div></section>';
}

function kpiPoint(chart) {
  return chart.points[chart.hero ?? 0];
}

function headlineLabel(chart, point) {
  return chart.headline || (point.label + (point.forecast ? ' · projection' : '') + ' · ' + chart.denominator);
}

function seriesChart(chart) {
  const [min, max] = chart.seriesRange || [0, chart.max];
  const intervals = chart.series.length - 1;
  const x = i => 51 + 576 * i / intervals;
  const y = value => 172 - (value - min) / (max - min) * 150;
  const grid = [0, 1, 2, 3].map(i => min + (max - min) * i / 3);
  const labels = new Set([0, 1, 2, 3, 4].map(i => Math.round(intervals * i / 4)));
  const first = chart.series[0];
  const last = chart.series.at(-1);
  const summary = chart.title + '. ' + first.label + ': ' + formatValue(first.value, chart) + '. ' +
    last.label + ': ' + formatValue(last.value, chart) + '. Full values in the data table.';
  return '<svg class="rps-line" viewBox="0 0 660 205" role="img" aria-label="' + escape(summary) + '">' +
    grid.map(value => '<path class="line-grid" d="M51 ' + y(value) + 'H627"/><text x="44" y="' +
      (y(value) + 4) + '" text-anchor="end">' + escape(formatValue(value, {...chart, digits: 0})) + '</text>').join('') +
    '<polyline class="series-line" points="' + chart.series.map((p, i) => x(i) + ',' + y(p.value)).join(' ') + '"/>' +
    chart.series.map((p, i) => '<circle cx="' + x(i) + '" cy="' + y(p.value) + '" r="3.7"><title>' +
      escape(p.label + ' · ' + formatValue(p.value, chart)) + '</title></circle>').join('') +
    [...labels].map(i => '<text x="' + x(i) + '" y="194" text-anchor="middle">' +
      escape(chart.series[i].label) + '</text>').join('') +
    '<text class="last-label" x="627" y="' + (y(last.value) - 12) + '" text-anchor="end">' +
    formatValue(last.value, chart) + '</text></svg>';
}

function claimSources(item,rank) {
  const field = rank === 0 ? 'keySources' : rank === 1 ? 'summarySources' : 'primarySources';
  return item[field] ?? item.sources;
}

function chartContent(ctx) {
  const {items, item: chart, rank, cite, report} = ctx;
  const point = kpiPoint(chart);
  const selector = chooser(items, chart, 'Choose dataset');
  const label = headlineLabel(chart, point);
  if (!rank) return kpi(formatValue(point.value, chart), label, cite(claimSources(chart,rank))) +
    (selector ? '<div class="media-select">' + selector + '</div>' : '');
  const context = escape(chart.period) + ' · ' + escape(chart.denominator) + ' · ' + escape(chart.unit);
  if (report.generated && rank === 1) return kpi(formatValue(point.value,chart),label,cite(claimSources(chart,rank))) +
    '<p class="compact-line">' + context + '</p>';
  const plot = rank === 1 ? dataTable(chart) : rank >= 3 && chart.series ? seriesChart(chart) : bars(chart, rank >= 3);
  const data = chart.series ? {...chart, points: chart.series} : chart;
  const method = rank >= 3 ? '<p>' + escape(chart.caveat) + '</p><details><summary>Full data table</summary>' +
    dataTable(data) + '</details>' : '<details><summary>' + (rank === 1 ? 'Methodology' : 'Data table and methodology') + '</summary>' +
    (rank === 1 ? '' : dataTable(chart)) + '<p>' + escape(chart.caveat) + '</p></details>';
  return '<div class="chart-heading"><div><h3>' + escape(chart.title) + '</h3><p class="sub">' + context +
    '</p></div>' + selector + '</div><div class="plot-body">' + plot + '</div><div class="method' +
    (rank >= 3 ? ' open-method' : '') + '"><p class="sub">' + cite(claimSources(chart,rank)) + '</p>' + method + '</div>' +
    renderBlocks(report.depth.chart[chart.id], rank, cite);
}

function factsContent(ctx) {
  const {items, rank, cite, report} = ctx;
  const first = items[0];
  if (!rank) return kpi(first.value, first.label, cite(claimSources(first,rank)));
  if (report.generated && rank === 1) return '<div class="compact-line"><p>' + escape(first.summary) + '</p>' + cite(claimSources(first,rank)) + '</div>';
  return '<div class="facts-grid' + (rank >= 3 ? ' deep' : '') + '">' + items.map(fact =>
    '<article><strong>' + escape(fact.value) + '</strong><h3>' + escape(fact.label) + '</h3>' +
    (report.generated || rank >= 3 ? '<p class="detail-copy">' + escape(fact.detail) + '</p>' :
      '<details><summary>Evidence and context</summary><p>' + escape(fact.detail) + '</p></details>') +
    '<small>' + cite(claimSources(fact,rank)) + '</small>' + report.depth.facts[fact.id].filter(item => item.at <= rank)
      .map(item => renderBlock(item, cite, 'h4')).join('') + '</article>'
  ).join('') + '</div>';
}

function outlookContent(ctx) {
  const {item, items, rank, cite, report} = ctx;
  if (report.generated && rank < 2) return '<div class="compact-line"><p>' +
    escape(rank ? item.summary : item.key) + '</p>' + cite(claimSources(item,rank)) + '</div>';
  const heading = '<div class="chart-heading"><div><h3>' + escape(item.title) + '</h3><p class="sub">' +
    escape(item.summary) + (report.generated ? ' ' + cite(item.summarySources ?? item.sources) : '') + '</p></div>' + chooser(items, item, 'Choose outlook') + '</div>';
  if (!rank) return heading + '<div class="compact-line"><strong>' + escape(item.sections[0].label) + '</strong></div>';
  return heading + '<div class="outlook">' + item.sections.map(section =>
    '<details' + (rank >= 2 ? ' open' : '') + '><summary>' + escape(section.label) +
    '</summary><p>' + escape(section.text) + '</p><small>' + cite(section.sources) + '</small></details>'
  ).join('') + '</div>' + renderBlocks(report.depth.outlook[item.id], rank, cite) +
    (report.generated ? '' : renderTimeline(report.depth.timeline, rank, cite));
}

function sourcesContent(ctx) {
  const {items, rank, cite, report, reading} = ctx;
  if (!rank) return kpi(items.length, 'Saved research sources', cite(items.slice(0, 2).map(item => item.id)));
  const records = rank === 1 ? items.slice(0, 4) : items;
  return renderBlocks(report.depth.sources, rank, cite) + '<ol class="records">' + records.map(item =>
    '<li><p class="sub">' + escape(item.publisher) + ' · ' + escape(item.date) +
    (rank >= 3 ? ' · <span class="record-type">' + escape(report.sourceTypes[item.id]) + '</span>' : '') +
    '</p><h3>' + (reading ? escape(item.title) + ' ' + cite([item.id]) : externalLink(item.url, item.title)) +
    '</h3>' + (rank >= 2 ? '<p>' + escape(item.note) + '</p>' : '') + '</li>'
  ).join('') + '</ol>' +
    (rank === 1 ? '<p class="depth-end">' + records.length + ' of ' + items.length + ' saved sources</p>' : '');
}

function mediaContent(ctx) {
  const {items, item: selected, rank, cite, report} = ctx;
  if (report.generated) {
    const item = selected;
    const intro = chooser(items,item,'Choose media') + '<div class="compact-line"><p>' + escape(rank ? item.description : item.key) +
      '</p>' + cite(claimSources(item,Math.min(1,rank))) + '</div>';
    if (rank < 2) return intro;
    const player = item.kind === 'embed'
      ? '<button type="button" data-embed="' + escape(item.source) + '">Load external player</button><p>' +
        externalLink(item.source,'Open player online') + '</p>'
      : '<div class="screen">' + (item.kind === 'image'
        ? '<img src="' + escape(item.poster) + '" alt="' + escape(item.alt) + '">'
        : '<video controls muted playsinline preload="none" poster="' + escape(item.poster) +
          '" src="' + escape(item.file) + '" aria-label="' + escape(item.alt) + '"></video>') +
        '</div><p>' + escape(item.changes) + '</p>';
    return intro + '<div class="external-media"><p>' + escape(item.alt) + '</p>' + player +
      '<p>' + escape(item.credit) + ' · ' + escape(item.license) +
      (item.primarySources ? ' ' + cite(item.primarySources) : '') + '</p></div>' +
      renderBlocks(report.depth.media[item.id],rank,cite);
  }
  const selector = chooser(items, selected, 'Choose media');
  if (!rank) return '<div class="compact-line"><h3>' + escape(selected.title) + '</h3><p>' +
    escape(selected.description) + '</p></div>' + (selector ? '<div class="media-select">' + selector + '</div>' : '');
  const pair = rank >= 2 && items.length > 1;
  const visible = pair ? items : [selected];
  return (!pair && selector ? '<div class="media-select">' + selector + '</div>' : '') +
    '<div class="film-grid' + (pair ? ' paired' : '') + '">' + visible.map(item => {
      let frame = '';
      if (item.kind === 'video') {
        frame = '<div class="screen"><video controls muted playsinline preload="metadata" poster="' + item.poster +
          '" src="' + item.file + '" aria-label="' + escape(item.alt) + '"></video></div>';
      } else if (item.kind === 'image') {
        frame = '<div class="screen"><img src="' + item.poster + '" alt="' + escape(item.alt) + '"></div>';
      }
      const blocks = report.depth.media[item.id].filter(item => item.at <= rank);
      return '<figure>' + frame + '<figcaption><h3>' + escape(item.title) + '</h3><p>' + escape(item.description) +
        '</p><p class="credit">' + escape(item.credit) + ' · ' + externalLink(item.licenseUrl, item.license) +
        ' · ' + externalLink(item.source, item.kind === 'link' ? 'View external media' : 'Original') +
        '<br>' + escape(item.changes) + '</p>' +
        (blocks.length ? '<div class="media-context">' + blocks.map(item => renderBlock(item, cite, 'h4')).join('') + '</div>' : '') +
        '</figcaption></figure>';
    }).join('') + '</div>';
}

const panelRenderers = {chart:chartContent, facts:factsContent, outlook:outlookContent, media:mediaContent, sources:sourcesContent};

function buildPanel(report, panel, choice, tier, options = {}) {
  const kind = panel.kind;
  const items = panel.refs.filter(id => !options.sourceIds || options.sourceIds.has(id)).map(id => report.items[kind].get(id));
  if (kind === 'sources' && !items.length) return {html:'<p class="depth-end">Open a panel to see its sources.</p>'};
  const item = items.find(item => item.id === choice) || items[0];
  const rank = Math.min(depthRank[tier],panel.maxDepth ?? 5);
  const link = options.cite || (ids => sourceLinks(report, ids));
  const citations = new Set();
  const cite = ids => {
    for (const id of ids) citations.add(id);
    return link(ids);
  };
  const content = ApertureCatalog.nativeKinds.includes(kind)
    ? ApertureComponents.render(item, rank, cite, options.reading)
    : panelRenderers[kind]({report, panel, items, item, rank, cite, reading: options.reading});
  const html = content +
    (panel.maxDepth < 5 && rank === panel.maxDepth ?
      '<p class="depth-end">All verified detail shown. ' + escape(panel.limitedReason) +
      (kind === 'sources' ? '' : ' ' + cite(item.limitSources ?? item.sources)) + '</p>' :
      rank === 5 ? '<p class="depth-end">All available evidence shown for this panel.</p>' : '');
  return {html,citations};
}

function renderExecutive(report, sections, cite) {
  const head = '<h3>Executive summary</h3>';
  if (!sections.length) return head + '<p>Restore a panel to compile its evidence here.</p>';
  const byId = new Map(sections.map(section => [section.win.id, section]));
  const forecasts = sections.find(section => section.win.panel.kind === 'outlook');
  const charts = sections.filter(section => section.win.panel.kind === 'chart');
  const facts = sections.find(section => section.win.panel.kind === 'facts');
  const key = charts.slice(0, 3).map(({choice,tier}) => {
    const chart = report.items.chart.get(choice);
    const point = kpiPoint(chart);
    return '<b>' + formatValue(point.value, chart) + '</b> <span>' + escape(headlineLabel(chart, point)) +
      '</span> ' + cite(claimSources(chart,depthRank[tier]));
  });
  if (key.length < 2 && facts) {
    const fact = report.items.facts.get(facts.win.panel.refs[0]);
    key.push('<b>' + escape(fact.value) + '</b> ' + escape(fact.label) + ' ' + cite(claimSources(fact,depthRank[facts.tier])));
  }
  const synthesis = report.synthesis.filter(rule =>
    (!report.generated || rule.sources.every(source => Object.keys(rule.needs).some(id =>
      byId.get(id)?.citations?.has(source)))) && Object.entries(rule.needs).every(([id, rank]) =>
    byId.has(id) && depthRank[byId.get(id).tier] >= rank && (!rule.choice || !byId.get(id).win.panel.refs.includes(rule.choice) || byId.get(id).choice === rule.choice)
  )).map(rule => '<p>' + escape(rule.text) + ' <small>' + cite(rule.sources) + '</small></p>').join('');
  let forward = '';
  if (forecasts && !report.generated) {
    const outlook = report.items.outlook.get(forecasts.choice);
    const base = outlook.sections[0];
    forward = '<p><b>2027 conditional outlook.</b> ' + escape(depthRank[forecasts.tier] >= 2 ? base.text : base.label.split(' · ').at(-1)) +
      ' <small>' + (depthRank[forecasts.tier] >= 2 ? cite(base.sources) : '') + '</small></p>';
  }
  const multimedia = sections.find(section => section.win.panel.kind === 'media');
  const fallback = multimedia && !report.generated ? '<p>' + escape(report.items.media.get(multimedia.choice).description) + '</p>' : '';
  return head + (key.length ? '<p>' + key.join(' <span aria-hidden="true">·</span> ') + '</p>' : fallback) +
    synthesis + forward + '<p class="sub">Evidence cutoff ' + escape(report.asOfLabel) +
    (forecasts && !report.generated ? '. 2027 paths are conditional.' : '.') + '</p>';
}

function renderBibliography(report, cites) {
  return cites.size ? '<h2>References</h2><ol>' + [...cites].map(([id, number]) => {
    const item = report.items.sources.get(id);
    return '<li id="cite-' + id + '" value="' + number + '">' + externalLink(item.url, item.title) +
      '<span class="sub"> · ' + escape(item.publisher + ' · ' + item.date) + '</span></li>';
  }).join('') + '</ol>' : '';
}
