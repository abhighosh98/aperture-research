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
      for (const block of list(blocks, 'evidence blocks')) {
        strings(block, ['title', 'text']);
        require(Number.isInteger(block.at) && block.at >= 3 && block.at <= 5, 'evidence depth');
        checkCitations(block.sources, true);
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
    const outlookTimeline = items.outlook.size ? list(report.depth.timeline, 'timeline') : [];
    for (const entry of outlookTimeline) {
      strings(entry, ['date', 'type', 'title', 'text']);
      checkCitations(entry.sources);
    }
    for (const rule of list(report.synthesis, 'report synthesis')) {
      strings(rule, ['text']);
      checkCitations(rule.sources);
      const needs = Object.entries(rule.needs);
      require(needs.length && needs.every(([id, rank]) => panels.has(id) && Number.isInteger(rank) && rank >= 0 && rank <= 5),
        'report synthesis panel depth');
      require(!rule.choice || needs.some(([id]) => panels.get(id).refs.includes(rule.choice)), 'report synthesis choice');
    }
    report.items = items;
    report.panelIndex = panels;
  }
  return result;
}
