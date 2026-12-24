'use strict';

// Only fixed element names, classes and geometry enter markup. Evidence strings
// are escaped here before they pass through Aperture's shared render pipeline.
const ApertureComponents = (() => {
  const esc = value => String(value).replace(/[&<>"']/g, character =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
  const tierAllows = (rank, semantic) => rank >= semantic;
  const relationNames = {data:'Data or representation', target:'Target or supervision', update:'Parameter update', optional:'Optional branch',
    next:'Next step', decision:'Decision branch', retry:'Repeat or retry', conceptual:'Conceptual transition'};
  const nodeNames = {input:'Input', module:'Module', objective:'Objective', output:'Output', annotation:'Training mechanism',
    start:'Start', step:'Step', decision:'Decision', end:'End'};

  function notes(component, cite) {
    return component.notes.map(note => `<section class="catalog-note"><h4>${esc(note.title)}</h4><p>${esc(note.text)}</p>${cite(note.sources)}</section>`).join('');
  }
  function graphPath(from, to, edge) {
    const nodeW = 118;
    const halfH = 23;
    // Long connections leave the node row before turning to avoid crossing labels.
    if (from.y === to.y && Math.abs(from.x - to.x) === 158) {
      const direction = Math.sign(to.x - from.x);
      return [[from.x + direction * nodeW / 2, from.y], [to.x - direction * nodeW / 2, to.y]];
    }
    const reverse = edge.relation === 'retry' || edge.relation === 'update';
    if (from.y === to.y) {
      const direction = reverse ? 1 : -1;
      const line = from.y + direction * 29;
      return [[from.x, from.y + direction * halfH], [from.x, line], [to.x, line], [to.x, to.y + direction * halfH]];
    }
    const direction = Math.sign(to.y - from.y);
    const startY = from.y + direction * halfH;
    const endY = to.y - direction * halfH;
    if (from.x === to.x && Math.abs(from.y - to.y) === 108) return [[from.x, startY], [to.x, endY]];
    const lane = from.x + (reverse ? -78 : 78);
    return [[from.x, startY], [from.x, startY + 8 * direction], [lane, startY + 8 * direction],
      [lane, endY - 8 * direction], [to.x, endY - 8 * direction], [to.x, endY]];
  }
  function drawEdge(edge, points) {
    const [before, end] = points.slice(-2);
    const dx = Math.sign(end[0] - before[0]);
    const dy = Math.sign(end[1] - before[1]);
    const arrow = [[end[0] - dx * 7 + dy * 4, end[1] - dy * 7 + dx * 4], end,
      [end[0] - dx * 7 - dy * 4, end[1] - dy * 7 - dx * 4]];
    const coords = positions => positions.map(point => point.join(',')).join(' ');
    return `<g class="catalog-edge catalog-edge-${edge.relation}" data-edge-id="${esc(edge.id)}"><polyline points="${coords(points)}"/><polyline points="${coords(arrow)}"/></g>`;
  }

  function graph(component, rank, cite, compiled) {
    const {nodes, edges, groups, alternative} = component.data;
    const placed = nodes.map(node => ({...node, x:88 + node.col * 158, y:59 + node.row * 108}));
    const positions = new Map(placed.map(node => [node.id, node]));
    const width = Math.max(...placed.map(node => node.x)) + 88;
    const height = Math.max(...placed.map(node => node.y)) + 52;
    const lanes = groups.map(group => {
      const members = placed.filter(node => node.group === group.id);
      const top = members[0].y - 48;
      return `<div class="catalog-lane" style="top:${top}px"><span>${esc(group.label)}</span></div>`;
    }).join('');
    const cards = placed.map(node => {
      const content = `<span>${esc(node.label)}</span>`;
      const position = `style="left:${node.x - 59}px;top:${node.y - 23}px"`;
      const attrs = `class="catalog-node catalog-node-${node.role}" ${position} data-node-id="${esc(node.id)}"`;
      return tierAllows(rank, 4) && !compiled
        ? `<button type="button" ${attrs} data-focus-node="${esc(node.id)}" aria-label="${esc(`${node.label}, ${nodeNames[node.role]}. Read details`)}">${content}</button>`
        : `<span ${attrs} aria-hidden="true">${content}</span>`;
    }).join('');
    const connectors = edges.map(edge => drawEdge(edge, graphPath(positions.get(edge.from), positions.get(edge.to), edge))).join('');
    const relations = edges.map(edge => `<li><span>${esc(positions.get(edge.from).label)} → ${esc(positions.get(edge.to).label)}</span><small>${esc(edge.label)} · ${relationNames[edge.relation]}</small>${cite(edge.sources)}</li>`).join('');
    const legend = [...new Set(edges.map(edge => edge.relation))].map(relation =>
      `<span><i class="catalog-key-${relation}" aria-hidden="true"></i>${relationNames[relation]}</span>`).join('');
    const roles = [...new Set(nodes.map(node => node.role))].map(role =>
      `<span><i class="catalog-role-${role}" aria-hidden="true"></i>${nodeNames[role]}</span>`).join('');
    const groupDetail = rank >= 4 && groups.length ? `<ul class="catalog-group-sources">${groups.map(group =>
      `<li>${esc(group.label)} ${cite(group.sources)}</li>`).join('')}</ul>` : '';
    const nodeCitations = rank < Math.min(4,component.maxDepth ?? 5) ?
      cite([...new Set(nodes.flatMap(node => node.sources))]) : '';
    const details = rank >= Math.min(4,component.maxDepth ?? 5) ? `<section class="catalog-node-notes"><h4>Node details</h4>${nodes.map(node =>
      `<details data-node-note="${esc(node.id)}"${compiled ? ' open' : ''}><summary>${esc(node.label)} <span>${nodeNames[node.role]}</span></summary><p>${esc(node.detail)}</p>${cite(node.sources)}</details>`).join('')}</section>` : '';
    const relationships = `<details class="catalog-connections"${compiled || rank >= 5 ? ' open' : ''}><summary>Diagram in words</summary>${rank >= (component.maxDepth ?? 5) ? `<p>${esc(alternative)}</p>` : ''}<ul>${relations}</ul></details>`;
    const printScale = Math.min(1, 620 / width).toFixed(3);
    return `<div class="catalog-graph catalog-graph-${component.kind}"><div class="catalog-graph-scroll" tabindex="0" role="region" aria-label="${esc(component.title)} diagram, scroll for more"><div class="catalog-graph-board" style="width:${width}px;height:${height}px;--catalog-print-scale:${printScale}">${lanes}<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">${connectors}</svg>${cards}</div></div><div class="catalog-legend" aria-label="Relationship legend">${legend}</div>${rank >= 3 ? `<div class="catalog-legend" aria-label="Node legend">${roles}</div>` : ''}${nodeCitations}${relationships}${groupDetail}${details}</div>`;
  }

  const mathTags = {identifier:'mi', number:'mn', operator:'mo', label:'mtext', row:'mrow', sub:'msub', sup:'msup',
    subsup:'msubsup', frac:'mfrac', sqrt:'msqrt', under:'munder'};
  function mathNode(item) {
    const tag = mathTags[item.type];
    const content = item.children ? item.children.map(mathNode).join('') : esc(item.value);
    return `<${tag}>${content}</${tag}>`;
  }
  function formula(item, cite, compact) {
    return `<figure class="catalog-formula"><figcaption>${esc(item.label)}</figcaption><div class="catalog-equation"><math xmlns="http://www.w3.org/1998/Math/MathML" display="block" aria-label="${esc(item.plain)}">${mathNode(item.expression)}</math></div>${compact ? '' : `<p class="catalog-math-fallback">${esc(item.plain)}</p>`}${cite(item.sources)}</figure>`;
  }
  function math(component, rank, cite) {
    const glossary = component.data.symbols.length ? `<section class="catalog-symbols"><h4>Symbols</h4><dl>${component.data.symbols.map(symbol =>
      `<div><dt>${esc(symbol.symbol)}</dt><dd>${esc(symbol.detail)} ${cite(symbol.sources)}</dd></div>`).join('')}</dl></section>` : '';
    return component.data.equations.map(item => formula(item, cite, false)).join('') + glossary;
  }
  function blocks(component, rank, cite) {
    return component.data.blocks.map(block => {
      const heading = block.title ? `<h4>${esc(block.title)}</h4>` : '';
      const links = (block.links || []).filter(link => ApertureCatalog.https(link.url)).map(link =>
        `<a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}</a>`).join(' · ');
      let content = `<p>${esc(block.text)}</p>`;
      if (block.type === 'list') content = `<ul>${block.items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
      if (block.type === 'code') content = `<pre tabindex="0" aria-label="${esc(block.title || block.language)}"><code>${esc(block.text)}</code></pre>`;
      return `<section class="catalog-block">${heading}${content}${links ? `<p>${links}</p>` : ''}${cite(block.sources)}</section>`;
    }).join('');
  }
  const dateFormat = new Intl.DateTimeFormat('en-GB', {dateStyle:'medium', timeZone:'UTC'});
  function sequence(component, rank, cite) {
    return `<ol class="catalog-sequence catalog-${component.kind}">${component.data.entries.map(entry => {
      const date = component.kind === 'timeline' ? `<div class="catalog-date"><time datetime="${esc(entry.date)}">${dateFormat.format(new Date(entry.date))}</time> · ${esc(entry.status)}</div>` : '';
      return `<li>${date}<h4>${esc(entry.label)}</h4>${rank >= Math.min(3,component.maxDepth ?? 5) ? `<p>${esc(entry.detail)}</p>` : ''}${cite(entry.sources)}</li>`;
    }).join('')}</ol>`;
  }
  function matrix(component, rank, cite) {
    const {columns, rows} = component.data;
    return `<div class="catalog-table-scroll" role="region" tabindex="0" aria-label="${esc(component.title)} table, scroll for more"><table class="catalog-matrix"><caption>${esc(component.title)}</caption><thead><tr><th scope="col">Option</th>${columns.map(column => `<th scope="col">${esc(column.label)}${column.unit ? ` (${esc(column.unit)})` : ''}</th>`).join('')}</tr></thead><tbody>${rows.map(row =>
      `<tr><th scope="row">${esc(row.label)}${cite(row.sources)}${rank >= Math.min(4,component.maxDepth ?? 5) && row.note ? `<small>${esc(row.note)}</small>` : ''}</th>${columns.map(column => `<td>${esc(row.cells[column.id])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  const renderers = {architecture:graph, flow:graph, math, code:blocks, text:blocks, timeline:sequence, checklist:sequence, matrix};

  function render(component, rank, cite, compiled = false) {
    const view = ApertureCatalog.visible(component, rank);
    const intro = rank === 0 ? `<p class="catalog-key">${esc(component.key)}</p>`
      : `<p class="catalog-summary">${esc(component.summary)}</p>`;
    const compactFormula = component.kind === 'math' && rank === 1 ? formula(component.data.equations.find(item => item.at === 2), cite, true) : '';
    const content = rank >= 2 ? renderers[component.kind](view, rank, cite, compiled) : compactFormula;
    return `<div class="catalog-panel" data-component-id="${esc(component.id)}" data-component-rank="${rank}">${intro}${content}${notes(view, cite)}${cite((rank ? component.summarySources : component.keySources) ?? component.sources)}</div>`;
  }

  function activate(event) {
    const button = event.target.closest('[data-focus-node]');
    if (!button) return;
    const details = [...button.closest('.catalog-panel').querySelectorAll('[data-node-note]')]
      .find(note => note.dataset.nodeNote === button.dataset.focusNode);
    if (!details) return;
    details.open = true;
    details.scrollIntoView({block:'nearest', inline:'nearest'});
    details.querySelector('summary').focus({preventScroll:true});
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('click', activate);
    document.addEventListener('keydown', event => {
      if (event.defaultPrevented || event.repeat || !['Enter', ' '].includes(event.key)) return;
      const button = event.target.closest('[data-focus-node]');
      if (!button) return;
      event.preventDefault();
      button.click();
    });
  }
  return Object.freeze({render});
})();
