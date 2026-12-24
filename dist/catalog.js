'use strict';

// Plain declarative data shared by the planner, canvas, compiled report and tests.
const ApertureCatalog = (() => {
  const version = 1;
  const nativeKinds = ['architecture', 'flow', 'math', 'code', 'text', 'timeline', 'matrix', 'checklist'];
  const legacyKinds = ['chart', 'facts', 'media', 'outlook', 'sources'];
  const kinds = Object.freeze([...nativeKinds, ...legacyKinds]);

  function assert(condition, path) {
    if (!condition) throw new Error(`Invalid catalog field: ${path}`);
  }
  function shape(value, required, optional, path) {
    assert(value && typeof value === 'object' && !Array.isArray(value), path);
    assert(Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null, path);
    assert(required.every(key => Object.hasOwn(value, key)), path);
    assert(Object.keys(value).every(key => required.includes(key) || optional.includes(key)), path);
  }
  function string(value, max, path) {
    assert(typeof value === 'string' && value.trim() && value.length <= max &&
      !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value), path);
  }
  function id(value, path) {
    assert(typeof value === 'string' && /^[a-z][a-z0-9-]{0,63}$/.test(value), path);
  }
  function integer(value, min, max, path) {
    assert(Number.isInteger(value) && value >= min && value <= max, path);
  }
  function list(value, min, max, path) {
    assert(Array.isArray(value) && value.length >= min && value.length <= max, path);
    return value;
  }
  function unique(items, path) {
    assert(new Set(items).size === items.length, path);
  }
  function indexed(items, path) {
    for (const item of items) id(item?.id, path);
    unique(items.map(item => item.id), path);
    return new Map(items.map(item => [item.id, item]));
  }
  function references(values, available, path) {
    for (const value of list(values, 1, 32, path)) {
      id(value, path);
      assert(available.has(value), path);
    }
    unique(values, path);
  }
  function https(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password;
    } catch { return false; }
  }
  function date(value, path) {
    assert(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value, path);
  }
  function descendant(item, panel, path) {
    integer(item.at, 2, 5, `${path}.at`);
    references(item.sources, new Set(panel.sources), `${path}.sources`);
  }
  function prose(items, panel, path) {
    for (const note of list(items, panel.maxDepth <= 3 ? 0 : 1, 14, path)) {
      shape(note, ['at', 'title', 'text', 'sources'], ['id'], path);
      descendant(note, panel, path);
      string(note.title, 100, path);
      string(note.text, 2200, path);
    }
  }

  const relationKinds = {
    architecture:['data', 'target', 'update', 'optional'],
    flow:['next', 'decision', 'retry', 'conceptual']
  };
  const nodeKinds = {
    architecture:['input', 'module', 'objective', 'output', 'annotation'],
    flow:['start', 'step', 'decision', 'end']
  };
  function validateGraph(panel, path) {
    const {data, kind} = panel;
    shape(data, ['nodes', 'edges', 'groups', 'alternative'], [], path);
    string(data.alternative, 1000, path);
    const groups = indexed(list(data.groups, 0, 6, path), `${path}.groups`);
    const nodes = indexed(list(data.nodes, 3, 24, path), `${path}.nodes`);
    for (const group of groups.values()) {
      shape(group, ['id', 'label', 'at', 'sources'], [], path);
      string(group.label, 75, path);
      descendant(group, panel, path);
    }
    const cells = [];
    for (const node of nodes.values()) {
      shape(node, ['id', 'label', 'role', 'at', 'col', 'row', 'detail', 'sources'], ['group'], path);
      descendant(node, panel, path);
      string(node.label, 52, path);
      string(node.detail, 1000, path);
      assert(nodeKinds[kind].includes(node.role), `${path}.node.role`);
      integer(node.col, 0, 7, path);
      integer(node.row, 0, 7, path);
      cells.push(`${node.col}:${node.row}`);
      if (node.group !== undefined) assert(groups.has(node.group) && groups.get(node.group).at <= node.at, `${path}.node.group`);
    }
    unique(cells, `${path}.grid cells`);
    for (const group of groups.values()) {
      const members = [...nodes.values()].filter(node => node.group === group.id);
      assert(members.some(node => node.at === group.at) && new Set(members.map(node => node.row)).size === 1, `${path}.group lane`);
      assert([...nodes.values()].every(node => node.row !== members[0].row || node.group === group.id), `${path}.group row`);
    }
    const edges = indexed(list(data.edges, 2, 38, path), `${path}.edges`);
    for (const edge of edges.values()) {
      shape(edge, ['id', 'from', 'to', 'label', 'relation', 'at', 'sources'], [], path);
      descendant(edge, panel, path);
      string(edge.label, 110, path);
      assert(edge.from !== edge.to && nodes.has(edge.from) && nodes.has(edge.to), `${path}.edge endpoints`);
      assert(edge.at >= Math.max(nodes.get(edge.from).at, nodes.get(edge.to).at), `${path}.edge depth`);
      assert(relationKinds[kind].includes(edge.relation), `${path}.edge relation`);
    }
    const core = [...nodes.values()].filter(node => node.at === 2);
    const coreEdges = [...edges.values()].filter(edge => edge.at === 2);
    assert(core.length >= 3 && core.length <= 5 && coreEdges.length >= 2 && coreEdges.length <= 5, `${path}.core path`);
    assert(panel.maxDepth === 2 || [...nodes.values()].some(node => node.at >= 3) && [...edges.values()].some(edge => edge.at >= 3), `${path}.expanded path`);
    const connected = new Set([core[0].id]);
    for (const _ of core) {
      for (const edge of coreEdges) {
        if (connected.has(edge.from) || connected.has(edge.to)) { connected.add(edge.from); connected.add(edge.to); }
      }
    }
    assert(connected.size === core.length, `${path}.core connectivity`);
  }

  const mathContainers = {row:[1, 32], sub:[2, 2], sup:[2, 2], subsup:[3, 3], frac:[2, 2], sqrt:[1, 1], under:[2, 2]};
  const mathLeaves = ['identifier', 'number', 'operator', 'label'];
  function expression(item, level, budget, path) {
    assert(level <= 12 && --budget.remaining >= 0, path);
    if (mathLeaves.includes(item?.type)) {
      shape(item, ['type', 'value'], [], path);
      string(item.value, 64, path);
      if (item.type === 'number') assert(/^\d+(\.\d+)?$/u.test(item.value), path);
      return;
    }
    shape(item, ['type', 'children'], [], path);
    assert(Object.hasOwn(mathContainers, item.type), path);
    const [min, max] = mathContainers[item.type];
    for (const child of list(item.children, min, max, path)) expression(child, level + 1, budget, path);
  }
  function validateMath(panel, path) {
    const {data} = panel;
    shape(data, ['equations', 'symbols'], [], path);
    const equations = indexed(list(data.equations, 1, 6, path), path);
    assert([...equations.values()].some(item => item.at === 2), `${path}.core equation`);
    for (const equation of equations.values()) {
      shape(equation, ['id', 'at', 'label', 'plain', 'expression', 'sources'], [], path);
      descendant(equation, panel, path);
      string(equation.label, 100, path);
      string(equation.plain, 650, path);
      expression(equation.expression, 0, {remaining:160}, path);
    }
    for (const symbol of list(data.symbols, 1, 20, path)) {
      shape(symbol, ['symbol', 'at', 'detail', 'sources'], [], path);
      descendant(symbol, panel, path);
      string(symbol.symbol, 48, path);
      string(symbol.detail, 500, path);
    }
    unique(data.symbols.map(item => item.symbol), `${path}.symbols`);
  }

  function validateText(panel, path, sourceIndex) {
    shape(panel.data, ['blocks'], [], path);
    for (const block of list(panel.data.blocks, 1, 24, path)) {
      shape(block, ['type', 'at', 'sources'], ['title', 'text', 'items', 'links', 'language', 'id'], path);
      descendant(block, panel, path);
      assert(['paragraph', 'list', 'code'].includes(block.type), `${path}.type`);
      if (block.title !== undefined) string(block.title, 110, path);
      if (block.type === 'list') {
        assert(block.text === undefined, path);
        for (const item of list(block.items, 1, 12, path)) string(item, 380, path);
      } else {
        assert(block.items === undefined, path);
        string(block.text, block.type === 'code' ? 4200 : 1800, path);
      }
      if (block.type === 'code') assert(['pseudocode', 'python', 'shell', 'text'].includes(block.language), `${path}.language`);
      else assert(block.language === undefined, path);
      if (block.links !== undefined) for (const link of list(block.links, 1, 6, path)) {
        shape(link, ['label', 'url'], [], path);
        string(link.label, 100, path);
        assert(https(link.url) && link.url.length <= 500 &&
          block.sources.some(ref => sourceIndex.get(ref)?.url === link.url), `${path}.url`);
      }
    }
    if (panel.kind === 'code') assert(panel.data.blocks.some(block => block.type === 'code' && block.at === 2), `${path}.code`);
  }

  function validateSequence(panel, path) {
    shape(panel.data, ['entries'], [], path);
    const entries = indexed(list(panel.data.entries, 2, 32, path), path);
    let last = '';
    for (const entry of entries.values()) {
      const required = ['id', 'at', 'label', 'detail', 'sources'];
      if (panel.kind === 'timeline') required.push('date', 'status');
      shape(entry, required, [], path);
      descendant(entry, panel, path);
      string(entry.label, 130, path);
      string(entry.detail, 1150, path);
      if (panel.kind === 'timeline') {
        date(entry.date, path);
        assert(entry.date >= last, `${path}.chronology`);
        assert(['published', 'released', 'preprint', 'scheduled', 'observed'].includes(entry.status), `${path}.status`);
        last = entry.date;
      }
    }
    assert(panel.data.entries.filter(entry => entry.at === 2).length >= 2, `${path}.core entries`);
  }

  function validateMatrix(panel, path) {
    shape(panel.data, ['columns', 'rows'], [], path);
    const columns = indexed(list(panel.data.columns, 1, 7, path), path);
    for (const column of columns.values()) {
      shape(column, ['id', 'label', 'at'], ['unit'], path);
      string(column.label, 100, path);
      integer(column.at, 2, 5, path);
      if (column.unit !== undefined) string(column.unit, 36, path);
    }
    const rows = indexed(list(panel.data.rows, 2, 22, path), path);
    for (const row of rows.values()) {
      shape(row, ['id', 'label', 'at', 'cells', 'sources'], ['note'], path);
      descendant(row, panel, path);
      string(row.label, 100, path);
      if (row.note !== undefined) string(row.note, 500, path);
      shape(row.cells, [...columns.keys()], [], path);
      for (const [key, column] of columns) {
        const value = row.cells[key];
        if (typeof value === 'number') assert(Number.isFinite(value) && column.unit !== undefined, `${path}.unit`);
        else string(value, 420, path);
      }
    }
    assert([...columns.values()].some(item => item.at === 2) && [...rows.values()].filter(item => item.at === 2).length >= 2, `${path}.core comparison`);
  }

  const validators = {architecture: validateGraph, flow: validateGraph, math: validateMath,
    code: validateText, text: validateText, timeline: validateSequence, checklist: validateSequence, matrix: validateMatrix};

  function validateComponent(panel, sourceIndex) {
    const path = `component.${panel?.id || '?'}`;
    shape(panel, ['id', 'kind', 'title', 'key', 'summary', 'sources', 'data', 'notes'], ['maxDepth','limitedReason','keySources','summarySources','limitSources'], path);
    id(panel.id, path);
    assert(nativeKinds.includes(panel.kind), `${path}.kind`);
    string(panel.title, 105, path);
    string(panel.key, 125, path);
    string(panel.summary, 650, path);
    references(panel.sources, sourceIndex, `${path}.sources`);
    prose(panel.notes, panel, `${path}.notes`);
    validators[panel.kind](panel, `${path}.data`, sourceIndex);
    return panel;
  }

  // A candidate carries one evidence-backed payload. A malformed specialized
  // payload fails validation so an author can repair it before shipping.
  const selectors = [
    ['architecture', 'dependencies', data => data.nodes?.length >= 3 && data.edges?.some(edge => ['data','target','update','optional'].includes(edge.relation)), 'Named modules and dependency edges support a structural diagram.'],
    ['flow', 'procedure', data => data.nodes?.length >= 3 && data.edges?.some(edge => ['next','decision','retry','conceptual'].includes(edge.relation)), 'Ordered steps and directed transitions support a process diagram.'],
    ['math', 'formalism', data => data.equations?.length && data.symbols?.length, 'The source defines an objective and its symbols.'],
    ['code', 'implementation', data => data.blocks?.some(block => block.type === 'code'), 'A sourced algorithm or interface supports an implementation example.'],
    ['timeline', 'chronology', data => data.entries?.length >= 2 && data.entries.every(entry => entry.date), 'Dated milestones and their status support a chronology.'],
    ['matrix', 'comparison', data => data.columns?.length && data.rows?.length >= 2, 'Several options have evidence across shared comparison criteria.'],
    ['checklist', 'verification', data => data.entries?.length >= 2 && data.entries.every(entry => !entry.date), 'The evidence yields concrete verification steps.'],
    ['text', 'explanation', data => data.blocks?.length, 'Structured prose fits the available explanatory evidence.']
  ];

  function plan(candidates, sources) {
    const sourceIndex = new Map(sources.map(source => [source.id, source]));
    const ids = indexed(list(candidates, 1, 40, 'candidates'), 'candidates');
    const components = [];
    const decisions = [];
    for (const candidate of ids.values()) {
      const {intent, override, ...payload} = candidate;
      id(intent, `selection.${candidate.id}.intent`);
      assert(payload.data && typeof payload.data === 'object', `selection.${candidate.id}.data`);
      const rule = selectors.find(([, match, fits]) => match === intent && fits(payload.data));
      assert(rule || override, `selection.${candidate.id}.intent and structure`);
      if (override) {
        shape(override, ['kind', 'reason'], [], `selection.${candidate.id}.override`);
        string(override.reason, 350, 'override.reason');
      }
      const selected = override?.kind ?? rule[0];
      components.push(validateComponent({...payload, kind:selected}, sourceIndex));
      decisions.push({id:candidate.id, kind:selected, intent, reason:override?.reason ?? rule[3],
        method:override ? 'researcher' : 'rule', sources:[...candidate.sources]});
    }
    return {version, components, decisions};
  }

  function visible(component, rank) {
    integer(rank, 0, 5, 'depth');
    const view = { ...component, data:{...component.data}, notes:component.notes.filter(note => note.at <= rank) };
    for (const [key, value] of Object.entries(view.data)) {
      if (Array.isArray(value)) view.data[key] = value.filter(item => item.at <= rank);
    }
    return view;
  }

  function legacyDecision(report, panel) {
    const reasons = {
      chart:'Numerical evidence has a stated unit, population and period.',
      facts:'Sourced headline findings establish the main evidence.',
      media:'Attributed media adds context to the evidence.',
      outlook:'The scenario depends on stated assumptions and evidence.',
      sources:'The primary evidence needs traceable source records.'
    };
    const index = {chart:'charts', facts:'facts', media:'media', outlook:'outlooks', sources:'sources'};
    const available = new Map(report[index[panel.kind]].map(item => [item.id, item]));
    const references = panel.refs.flatMap(ref => {
      if (panel.kind === 'sources') return [ref];
      if (panel.kind === 'outlook') return available.get(ref).sources || available.get(ref).sections.flatMap(section => section.sources);
      if (panel.kind === 'media') return available.get(ref).sources || (report.depth?.media?.[ref] || []).flatMap(note => note.sources);
      return available.get(ref).sources;
    });
    return {id:panel.id, kind:panel.kind, intent:panel.kind, reason:reasons[panel.kind], method:'inherited', sources:[...new Set(references)]};
  }

  function validatePlan(report, panelIndex, sourceIndex) {
    const manifest = report.componentPlan;
    shape(manifest, ['version', 'decisions'], [], 'componentPlan');
    assert(manifest.version === version, 'componentPlan.version');
    const byId = indexed(list(manifest.decisions, 1, 48, 'componentPlan.decisions'), 'componentPlan.decisions');
    assert(byId.size === panelIndex.size, 'componentPlan completeness');
    const components = new Map(report.components.map(item => [item.id, item]));
    for (const decision of byId.values()) {
      const path = `componentPlan.${decision.id}`;
      shape(decision, ['id', 'kind', 'intent', 'reason', 'method', 'sources'], [], path);
      id(decision.intent, path);
      string(decision.reason, 350, path);
      const panel = panelIndex.get(decision.id);
      assert(panel?.kind === decision.kind && kinds.includes(decision.kind), path);
      assert(['inherited','rule','researcher'].includes(decision.method), path);
      references(decision.sources, sourceIndex, path);
      if (nativeKinds.includes(panel.kind)) {
        assert(panel.refs.length === 1 && panel.refs[0] === panel.id, `${path}.component ref`);
        const component = components.get(panel.id);
        assert(component?.kind === panel.kind && decision.method !== 'inherited' &&
          decision.sources.length === component.sources.length && decision.sources.every(source => component.sources.includes(source)), `${path}.component evidence`);
      } else assert(decision.method === 'inherited', `${path}.legacy`);
    }
  }

  return Object.freeze({version, kinds, nativeKinds:Object.freeze(nativeKinds), validateComponent, validatePlan, plan, visible, legacyDecision, https});
})();

if (typeof module !== 'undefined') module.exports = ApertureCatalog;
