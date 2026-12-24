'use strict';

function validateReports(reports) {
  const require = (condition, field) => {
    if (!condition) throw new Error('Invalid report field: ' + field);
  };
  const string = value => typeof value === 'string' && value.trim().length > 0;
  const slug = value => string(value) && /^[a-z][a-z0-9-]*$/.test(value);
  const strings = (record, fields) => {
    for (const key of fields) require(string(record[key]), key);
  };
  const list = (value, field) => {
    require(Array.isArray(value) && value.length > 0, field);
    return value;
  };
  const index = (items, field, optional = false) => {
    const map = new Map();
    require(Array.isArray(items) && items.length <= 100, field);
    for (const item of optional ? items : list(items, field)) {
      require(item && slug(item.id) && !map.has(item.id), field + '.id');
      map.set(item.id, item);
    }
    return map;
  };
  const external = value => {
    try { return new URL(value).protocol === 'https:'; } catch { return false; }
  };
  const asset = value => string(value) && /^media\/[a-z0-9-]+\.(webm|mp4|jpg|png|webp)$/.test(value);
  const range = (rect, width, height) => {
    require(Array.isArray(rect) && rect.length === 4 && rect.every(Number.isFinite), 'panel.rect');
    const [x, y, w, h] = rect;
    require(x >= 0 && y >= 0 && w >= 195 && h >= 144 && x + w <= width && y + h <= height, 'panel.rect bounds');
  };

  const result = index(reports, 'reports');
  for (const report of result.values()) {
    strings(report, ['label', 'title', 'dek', 'asOf', 'asOfLabel']);
    require(/^\d{4}-\d{2}-\d{2}$/.test(report.asOf) && Number.isFinite(Date.parse(report.asOf)), 'asOf');
    const { width, height } = report.canvas;
    require(Number.isFinite(width) && width >= 900 && Number.isFinite(height) && height >= 560, 'canvas');
    const items = {
      chart: index(report.charts, 'charts', true), facts: index(report.facts, 'facts', true),
      media: index(report.media, 'media', true), outlook: index(report.outlooks, 'outlooks', true),
      sources: index(report.sources, 'sources')
    };
    const native = index(report.components, 'components', true);
    for (const kind of ApertureCatalog.nativeKinds) items[kind] = new Map();
    for (const component of native.values()) {
      ApertureCatalog.validateComponent(component, items.sources);
      items[component.kind].set(component.id, component);
    }
    const refs = (value, kind) => {
      const ids = list(value, kind + ' references');
      require(new Set(ids).size === ids.length && ids.every(id => items[kind].has(id)), kind + ' references');
    };
    for (const source of items.sources.values()) {
      strings(source, ['title', 'publisher', 'date', 'note']);
      require(external(source.url), 'source.url');
      require(string(report.sourceTypes[source.id]), 'source type');
    }
    for (const fact of items.facts.values()) {
      strings(fact, ['value', 'label', 'detail']);
      refs(fact.sources, 'sources');
    }
    for (const chart of items.chart.values()) {
      strings(chart, ['title', 'unit', 'period', 'denominator', 'caveat']);
      if (chart.headline !== undefined) require(string(chart.headline), 'chart.headline');
      require(Number.isFinite(chart.max) && chart.max > 0, 'chart.max');
      require(Number.isInteger(chart.digits) && chart.digits >= 0 && chart.digits <= 3, 'chart.digits');
      require(typeof chart.suffix === 'string' && !/[<>&]/.test(chart.suffix), 'chart.suffix');
      refs(chart.sources, 'sources');
      if (chart.hero !== undefined) require(Number.isInteger(chart.hero) && chart.hero >= 0 && chart.hero < chart.points.length, 'chart.hero');
      if (chart.series) require(list(chart.series, 'chart.series').length >= 2, 'chart.series length');
      if (chart.seriesRange) {
        const [min, max] = chart.seriesRange;
        require(chart.series && chart.seriesRange.length === 2 && [min, max].every(Number.isFinite) && min < max &&
          chart.series.every(p => p.value >= min && p.value <= max), 'chart.series range');
      }
      for (const p of [...list(chart.points, 'chart.points'), ...(chart.series || [])]) {
        strings(p, ['label']);
        require(Number.isFinite(p.value) && p.value >= 0 && p.value <= chart.max, 'point.value');
        require(p.forecast === undefined || typeof p.forecast === 'boolean', 'point.forecast');
      }
    }
    for (const outlook of items.outlook.values()) {
      strings(outlook, ['title', 'summary']);
      for (const part of list(outlook.sections, 'outlook.sections')) {
        strings(part, ['label', 'text']);
        refs(part.sources, 'sources');
      }
    }
    for (const media of items.media.values()) {
      if (report.generated) {
        strings(media, ['title','key','alt','description','credit','license']);
        const fields = 'id kind title key alt description credit license sources notes maxDepth limitedReason keySources summarySources primarySources limitSources'.split(' ');
        if (media.kind === 'embed') {
          fields.push('source');
          require(safeEmbed(media.source), 'media.source');
        } else {
          fields.push('poster','changes');
          strings(media,['changes']);
          require(['image','video'].includes(media.kind) && asset(media.poster) && /\.(jpg|png|webp)$/.test(media.poster), 'media.poster');
          if (media.kind === 'video') {
            fields.push('file');
            require(asset(media.file) && media.file.endsWith('.webm'), 'media.file');
          }
        }
        require(Object.keys(media).every(k => fields.includes(k)), 'media fields');
        refs(media.sources, 'sources');
        continue;
      }
      strings(media, ['title', 'alt', 'description', 'credit', 'license', 'changes']);
      require(external(media.source) && external(media.licenseUrl), 'media links');
      require(['video', 'image', 'link'].includes(media.kind), 'media.kind');
      require(media.kind === 'link' || asset(media.poster), 'media.poster');
      require(media.kind !== 'video' || (asset(media.file) && /\.(mp4|webm)$/.test(media.file)), 'media.file');
    }
    const panels = index(report.panels, 'panels');
    ApertureCatalog.validatePlan(report, panels, items.sources);
    const covered = new Map(Object.keys(items).map(kind => [kind, new Set()]));
    for (const panel of panels.values()) {
      strings(panel, ['title']);
      require(Object.hasOwn(items, panel.kind), 'panel.kind');
      refs(panel.refs, panel.kind);
      panel.refs.forEach(ref => covered.get(panel.kind).add(ref));
      range(panel.rect, width, height);
      require(Number.isFinite(panel.mobileHeight) && panel.mobileHeight >= 144 && panel.mobileHeight <= 900, 'panel.mobileHeight');
      require(typeof panel.docked === 'boolean', 'panel.docked');
    }
    for (const [kind, ids] of covered) require(ids.size === items[kind].size, 'unplaced ' + kind);
    const order = list(report.replay, 'replay');
    require(order.length === panels.size && new Set(order).size === panels.size && order.every(id => panels.has(id)), 'replay panel order');
    const readingOrder = list(report.readingOrder, 'reading order');
    require(readingOrder.length === panels.size && new Set(readingOrder).size === panels.size &&
      readingOrder.every(id => panels.has(id)), 'reading panel order');
    const checkCitations = (ids, optional = false) => {
      require(Array.isArray(ids) && (optional || ids.length) && ids.every(id => items.sources.has(id)), 'evidence citations');
    };
    const checkBlocks = blocks => {
      if (report.generated && Array.isArray(blocks) && !blocks.length) return;
      for (const block of list(blocks, 'evidence blocks')) {
        strings(block, ['title', 'text']);
        require(Number.isInteger(block.at) && block.at >= 3 && block.at <= 5, 'evidence depth');
        checkCitations(block.sources, !report.generated);
        if (block.table) {
          const headers = list(block.table.headers, 'table headers');
          require(headers.every(string), 'table header text');
          require(list(block.table.rows, 'table rows').every(row =>
            Array.isArray(row) && row.length === headers.length && row.every(string)), 'table row values');
        }
      }
    };
    for (const kind of ['chart', 'facts', 'media', 'outlook']) {
      for (const id of items[kind].keys()) checkBlocks(report.depth[kind][id]);
    }
    checkBlocks(report.depth.sources);
    const outlookTimeline = items.outlook.size && !report.generated ? list(report.depth.timeline, 'timeline') : [];
    for (const entry of outlookTimeline) {
      strings(entry, ['date', 'type', 'title', 'text']);
      checkCitations(entry.sources);
    }
    if (report.generated) validateDepth(report, items, panels, require);
    for (const rule of list(report.synthesis, 'report synthesis')) {
      strings(rule, ['text']);
      checkCitations(rule.sources);
      require(rule.needs && typeof rule.needs === 'object' && !Array.isArray(rule.needs), 'synthesis.needs');
      const needs = Object.entries(rule.needs);
      require(needs.length && needs.every(([id, rank]) => panels.has(id) && Number.isInteger(rank) && rank >= 0 && rank <= (panels.get(id).maxDepth ?? 5)),
        'report synthesis panel depth');
      if (report.generated) {
        const allowed = new Set(report.componentPlan.decisions
          .filter(d => d.kind !== 'sources' && Object.hasOwn(rule.needs,d.id)).flatMap(d => d.sources));
        require(rule.sources.every(source => allowed.has(source)), 'synthesis sources must come from required panels');
      }
      require(!rule.choice || needs.some(([id]) => panels.get(id).refs.includes(rule.choice)), 'report synthesis choice');
    }
    report.items = items;
    report.panelIndex = panels;
  }
  return result;
}

// Only a provider's canonical player URL can create a frame. No parameters,
// redirects through other paths, arbitrary HTML, or bundled media files.
function safeEmbed(url) {
  return typeof url === 'string' &&
    /^https:\/\/(?:www\.youtube-nocookie\.com\/embed\/[\w-]{11}|player\.vimeo\.com\/video\/[1-9]\d{0,11})$/.test(url) &&
    new URL(url).href === url;
}

// Generated sites opt into the authoring contract in the CLI, never via input.
// This checks observable structure. Source support still needs editorial review.
function validateDepth(report, items, panels, check) {
  const words = value => String(value).normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const normalize = value => words(value).join(' ');
  const meaningful = value => typeof value === 'string' && /\p{L}/u.test(value) &&
    !/^(?:todo|tbd|placeholder|filler|more|detail|context|evidence|unknown|n a|test|lorem ipsum|\d+)(?: (?:todo|more|detail|context|evidence|test|filler|\d+))*$/u.test(normalize(value));
  const previous = new Map();
  const noteSets = [];
  const tables = new Set();
  const prose = (value, path, note = false) => {
    check(meaningful(value), path + ' needs substantive evidence');
    const tokens = words(value);
    const unique = new Set(tokens);
    const key = tokens.join(' ');
    check(!previous.has(key), path + ' duplicates ' + previous.get(key));
    if (note) {
      check(!/^(?:[a-z]|foo|bar|baz|lorem ipsum|placeholder|tbd|todo|dummy|sample|test|padding|filler)(?: \d+)?$/i.test(key), path + ' placeholder');
      // Ignore ordinal padding. Compare token sets so punctuation, case and
      // small rearrangements cannot turn an old note into a new increment.
      const content = new Set(tokens.filter(t => !/^(?:padding|filler|note|rank|level|more|details?|extra|\d+)$/.test(t)));
      check(content.size && tokens.length <= unique.size * 3 && !/^(.)\1{3,}$/u.test(key), path + ' repeated padding');
      for (const other of noteSets) {
        let shared = 0;
        for (const token of content) if (other.content.has(token)) shared++;
        const union = content.size + other.content.size - shared;
        check(shared / union < .85 && !(shared >= 3 && key.startsWith(other.key + ' ')), path + ' repeats ' + other.path);
      }
      noteSets.push({content,key,path});
    }
    previous.set(key,path);
  };
  for (const panel of panels.values()) {
    const {id,kind} = panel;
    if (kind === 'sources') {
      // Bibliography metadata ends at type/provenance, with no synthetic notes.
      panel.maxDepth = 3;
      panel.limitedReason = 'The source register ends with publication types and provenance.';
      continue;
    }
    const records = panel.refs.map(ref => items[kind].get(ref));
    panel.maxDepth = records[0].maxDepth ?? 5;
    panel.limitedReason = records[0].limitedReason;
    for (const item of records) {
      const path = id + '.' + item.id;
      const cap = panel.maxDepth;
      check(Number.isInteger(cap) && cap >= 2 && cap <= 5 &&
        (item.maxDepth === undefined ? 5 : item.maxDepth) === cap && item.limitedReason === panel.limitedReason, path + '.maxDepth');
      if (cap < 5) check(meaningful(item.limitedReason) && new Set(words(item.limitedReason)).size > 1, path + '.limitedReason');
      else check(item.limitedReason === undefined, path + '.limitedReason requires maxDepth below 5');
      const refs = ids => Array.isArray(ids) && ids.length && new Set(ids).size === ids.length &&
        ids.every(s => items.sources.has(s));
      check(refs(item.sources), path + '.sources');
      const cited = ids => refs(ids) && ids.every(s => item.sources.includes(s));
      const fields = ['keySources','summarySources'];
      if (['chart','facts','media'].includes(kind)) fields.push('primarySources');
      if (cap < 5) fields.push('limitSources');
      for (const field of fields) {
        if (item.sources.length > 1 || item[field] !== undefined) check(cited(item[field]),path + '.' + field);
      }
      const ids = new Set();
      function identify(entry) {
        if (entry.id === undefined) return;
        check(typeof entry.id === 'string' && /^[a-z][a-z0-9-]{0,63}$/.test(entry.id) && !ids.has(entry.id), path + ' duplicate or invalid evidence ID');
        ids.add(entry.id);
      }
      const data = item.data;
      if (ApertureCatalog.nativeKinds.includes(kind)) {
        prose(item.key,path + '.key');
        prose(item.summary,path + '.summary');
        for (const list of Object.values(data)) if (Array.isArray(list)) for (const entry of list) {
          identify(entry);
          check(entry.at <= cap, path + ' payload above maxDepth');
        }
      }
      const at = (list, rank) => list.filter(entry => entry.at === rank);
      const third = cap >= 3;
      switch (kind) {
        case 'architecture': case 'flow': {
          const pairs = new Set();
          const labels = new Set();
          for (const node of data.nodes) {
            check(!labels.has(normalize(node.label)), path + ' duplicate node');
            labels.add(normalize(node.label));
            prose(node.detail,path + '.' + node.id);
          }
          for (const edge of data.edges) {
            const pair = [edge.from,edge.to,edge.relation].join('/');
            check(!pairs.has(pair), path + ' duplicate edge');
            pairs.add(pair);
          }
          for (let rank = 3; rank <= cap; rank++) {
            const added = at(data.nodes,rank);
            const edges = at(data.edges,rank);
            if (rank === 3 || rank === 5) check(added.length && edges.length, path + ' needs rank ' + rank + ' graph expansion');
            const reached = new Set(data.nodes.filter(n => n.at < rank).map(n => n.id));
            for (const _ of added) for (const {from,to} of edges) {
              if (reached.has(from) || reached.has(to)) { reached.add(from); reached.add(to); }
            }
            check(added.every(n => reached.has(n.id)), path + ' disconnected graph at rank ' + rank);
          }
          break;
        }
        case 'code': case 'text':
          check(at(data.blocks,2).length && (!third || at(data.blocks,3).length), path + ' needs distinct rank 2 and 3 blocks up to maxDepth');
          if (kind === 'code') check(at(data.blocks,2).some(b => b.language === 'pseudocode') &&
            (!third || at(data.blocks,3).some(b => ['python','shell'].includes(b.language))), path + ' pseudocode then display snippet');
          for (const block of data.blocks) {
            check(block.id !== undefined, path + ' missing semantic block ID at rank ' + block.at);
            for (const text of block.items || [block.text]) prose(text,path + '.block ' + block.at);
          }
          break;
        case 'math':
          check(at(data.symbols,2).length && (!third || at([...data.symbols,...data.equations],3).length), path + ' needs rank 2 symbols and rank 3 equation or symbol');
          for (const symbol of data.symbols) prose(symbol.detail,path + '.symbols');
          check(new Set(data.equations.map(e => e.plain.replace(/\s/g,''))).size === data.equations.length &&
            new Set(data.equations.map(e => JSON.stringify(e.expression))).size === data.equations.length, path + ' repeated equation');
          break;
        case 'timeline': case 'checklist':
          check(!third || at(data.entries,3).length, path + ' needs a rank 3 entry');
          check(new Set(data.entries.map(e => normalize(e.label))).size === data.entries.length, path + ' repeated entry label');
          for (const entry of data.entries) prose(entry.detail,path + '.' + entry.id);
          break;
        case 'matrix':
          check(!third || at([...data.columns,...data.rows],3).length, path + ' needs a rank 3 comparison');
          const visibleRows = data.rows.filter(row => row.at <= 3);
          const signatures = data.columns.filter(c => c.at <= 3).map(c =>
            JSON.stringify(visibleRows.map(row => String(row.cells[c.id]).trim().toLowerCase())));
          if (third && !at(data.rows,3).length) check(new Set(signatures).size > 1, path + ' repeated comparison values');
          for (const list of [data.columns,data.rows]) check(new Set(list.map(x => normalize(x.label))).size === list.length,path + ' repeated comparison label');
          break;
        case 'chart':
          check(item.points.length >= 2 && new Set(item.points.map(p => normalize(p.label))).size === item.points.length,path + ' comparison points');
          prose(item.caveat,path + '.caveat');
          break;
        case 'facts':
          prose(item.summary,path + '.summary');
          prose(item.detail,path + '.detail');
          break;
        case 'media':
          prose(item.key,path + '.key');
          prose(item.description,path + '.description');
          break;
        case 'outlook':
          prose(item.key,path + '.key');
          prose(item.summary,path + '.summary');
          for (const section of item.sections) {
            check(cited(section.sources),path + ' section sources');
            prose(section.text,path + '.section');
          }
      }
      const notes = ApertureCatalog.nativeKinds.includes(kind) ? item.notes : report.depth[kind][item.id];
      check(Array.isArray(notes) && notes.length <= 14, path + '.notes');
      for (const note of notes) {
        check(note.id !== undefined, path + ' missing semantic note ID at rank ' + note.at);
        identify(note);
        check(note.at >= 3 && note.at <= cap && cited(note.sources), path + ' note depth or citations');
        check(note.text.length <= 2200, path + ' overlong note');
        prose(note.text,path + '.notes rank ' + note.at,true);
        if (note.table) {
          const signature = JSON.stringify(note.table.rows.map(row => row.map(normalize)).sort());
          check(!tables.has(signature),path + ' repeated evidence table');
          tables.add(signature);
        }
      }
      const start = ApertureCatalog.nativeKinds.includes(kind) ? 4 : 3;
      for (let rank = start; rank <= cap; rank++) {
        const tierNotes = at(notes,rank);
        check(tierNotes.length, path + ' missing cited note at rank ' + rank);
        if (rank < 4) continue;
        // Count only new visible objects. A repeated title, a new ID, an
        // unchanged core or a disclosure control cannot satisfy this test.
        const growth = !ApertureCatalog.nativeKinds.includes(kind) ? 0 : ['blocks','entries','equations','symbols','nodes','edges','rows','columns']
          .reduce((sum,key) => sum + at(data?.[key] ?? [],rank).length,0);
        const details = rank === 4 && ['architecture','flow'].includes(kind) ? data.nodes.filter(node => node.at < rank).length : 0;
        const table = tierNotes.some(n => n.table && n.table.headers.length >= 2 &&
          new Set(n.table.rows.map(row => normalize(row.join(' ')))).size >= 2);
        check(tierNotes.length + growth + details + Number(table) >= 2,
          path + ' needs two distinct cited increments at rank ' + rank);
      }
    }
  }
}
