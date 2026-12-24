'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const stage = $('.stage');
const world = $('.world');
const narrow = matchMedia('(max-width: 900px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value, low, high) => Math.max(low, Math.min(value, high));
const windows = new Map();
const tiers = ['xs', 's', 'm', 'l', 'xl', 'xxl'];
const zoomLimits = [.16, 2.5];
const pointers = new Map();
const interactive = 'a,button,input,textarea,select,summary,label,video,audio,[role="button"],[contenteditable="true"]';
let reports, report, view, layout, camera, highest, drag, gesture, menuWin, reader, wheelBurst, flight;
let spaceDown = false;
let panMoved = false;
let touchDrag;
let trackpadPinch;
let lastMousePoint;
let focusCanvas = read('localStorage', 'aperture-v5-focus-canvas') === true;
let readingOpen = false;
let readingFrame;
let cameraFrame;
const isList = () => narrow.matches && !view.canvas;
const zoomFloor = () => Math.min(zoomLimits[0], camera.scale);
const openWindows = () => [...windows.values()].filter(win => !win.el.hidden);

function read(storage, key) {
  try { return JSON.parse(window[storage].getItem(key)); } catch { return null; }
}

function write(storage, key, value) {
  try { window[storage].setItem(key, JSON.stringify(value)); } catch { /* Disk previews allow storage to be disabled. */ }
}

const key = field => 'aperture-components-v5-' + report.id + '-' + field;
const saveLayout = () => write('localStorage', key('layout'), layout);
const saveView = () => write('localStorage', key('view'), view);
const saveCamera = () => write('localStorage', key('camera'), camera);
const launchLayout = () => Object.fromEntries(report.panels.map((panel, i) => [panel.id, {
  rect: panel.rect.slice(), height: panel.mobileHeight, choice: panel.refs[0], docked: panel.docked, z: i + 1
}]));

function loadState() {
  layout = launchLayout();
  const saved = read('localStorage', key('layout'));
  for (const panel of report.panels) {
    const state = saved?.[panel.id];
    if (state?.rect?.length === 4 && state.rect.every(Number.isFinite) &&
      state.rect[2] >= 195 && state.rect[3] >= 144 && Number.isFinite(state.height) &&
      Number.isFinite(state.z) && typeof state.docked === 'boolean' && panel.refs.includes(state.choice)) {
      layout[panel.id] = state;
    }
  }
  highest = Math.max(...Object.values(layout).map(state => state.z));
  view = {canvas: false, compiled: false, includeDocked: false, note: '', bulk: null, ...read('localStorage', key('view'))};
  const savedCamera = read('localStorage', key('camera'));
  camera = savedCamera?.scale > 0 && [savedCamera.x, savedCamera.y, savedCamera.scale].every(Number.isFinite) ?
    {...savedCamera, scale: Math.min(savedCamera.scale, zoomLimits[1])} : initialCamera();
}

function initialCamera() {
  const width = stage.clientWidth || Math.max(innerWidth - 65, 300);
  return {x: 0, y: 0, scale: clamp(width / report.canvas.width, zoomLimits[0], 1)};
}

function place(win) {
  const {rect, height, z} = layout[win.id];
  ['--x', '--y', '--width', '--height'].forEach((name, i) => win.el.style.setProperty(name, rect[i] + 'px'));
  win.el.style.setProperty('--mobile-height', height + 'px');
  win.el.style.zIndex = z;
}

function tierFor(win) {
  return tiers[Math.min(depthRank[geometryTier(win)], win.panel.maxDepth ?? 5)];
}

function geometryTier(win) {
  const state = layout[win.id];
  if (isList()) {
    const h = state.height;
    if (h < 177) return 'xs';
    if (h < 260) return 's';
    if (h < 445) return 'm';
    if (h < 550) return 'l';
    return h < 720 ? 'xl' : 'xxl';
  }
  const [, , width, height] = state.rect;
  if (width < 270 || height < 177) return 'xs';
  if (width < 375 || height < 260) return 's';
  if (width < 650 || height < 430) return 'm';
  if (width < 840 || height < 550) return 'l';
  return width < 1060 || height < 720 ? 'xl' : 'xxl';
}

const mediaObserver = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.intersectionRatio < .18) entry.target.pause();
}, {threshold: [0, .18]});

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-embed]');
  if (!button || !safeEmbed(button.dataset.embed)) return;
  const frame = document.createElement('iframe');
  frame.title = button.parentElement.querySelector('p').textContent;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.sandbox = 'allow-scripts allow-same-origin allow-presentation';
  frame.allow = "autoplay 'none'; fullscreen";
  frame.src = button.dataset.embed;
  button.hidden = true;
  button.after(frame);
  frame.focus();
});

function pauseMedia(root, remove = false) {
  for (const frame of root.querySelectorAll('.external-media iframe')) {
    frame.previousElementSibling.hidden = false;
    frame.remove();
  }
  for (const video of root.querySelectorAll('video')) {
    video.pause();
    if (remove) mediaObserver.unobserve(video);
  }
}

function paint(win, force = false) {
  const tier = tierFor(win);
  win.move.setAttribute('aria-keyshortcuts', 'Enter Space ArrowUp ArrowDown ArrowLeft ArrowRight');
  win.sizes.title = 'Reading size · ' + depthNames[tier];
  const maximum = win.panel.maxDepth ?? 5;
  win.sizes.textContent = depthRank[tier] + '/' + maximum + ' ▾';
  win.sizes.setAttribute('aria-label', win.sizes.title + ' for ' + win.panel.title +
    ', level ' + depthRank[tier] + ' of ' + maximum + '. Choose depth');
  if (win.el.dataset.tier === tier && !force) return;
  win.el.dataset.tier = tier;
  if (win.el.hidden) { win.dirty = true; return; }
  win.dirty = false;
  const scroll = win.body.scrollTop;
  const videoState = new Map([...win.body.querySelectorAll('video')].map(video => [video.getAttribute('src'), video]));
  const selectFocused = document.activeElement?.matches('select') && win.body.contains(document.activeElement);
  const next = document.createElement('template');
  const sourceIds = report.generated && win.panel.kind === 'sources' ? visibleSources(openWindows()) : undefined;
  const rendered = buildPanel(report, win.panel, layout[win.id].choice, tier, {sourceIds});
  next.innerHTML = rendered.html;
  if (report.generated && win.panel.kind !== 'sources') {
    win.citations = rendered.citations;
    const register = windows.get('references');
    if (register && !register.el.hidden) paint(register,true);
  }
  for (const video of next.content.querySelectorAll('video')) {
    const previous = videoState.get(video.getAttribute('src'));
    if (previous) {
      const slot = document.createComment('video slot');
      video.replaceWith(slot);
      videoState.delete(video.getAttribute('src'));
      slot.replaceWith(previous);
    }
  }
  for (const video of videoState.values()) {
    video.pause();
    mediaObserver.unobserve(video);
  }
  win.body.replaceChildren(next.content);
  win.body.scrollTop = force ? 0 : scroll;
  if (selectFocused) $('select', win.body)?.focus({preventScroll: true});
  for (const video of win.body.querySelectorAll('video')) mediaObserver.observe(video);
}

function bring(win) {
  if (layout[win.id].z === highest) return;
  layout[win.id].z = ++highest;
  win.el.style.zIndex = highest;
}

function updateGeometry(win) {
  place(win);
  paint(win);
  requestReading();
}

function paintCamera() {
  world.style.transform = 'translate(' + camera.x + 'px,' + camera.y + 'px) scale(' + camera.scale + ')';
  stage.style.setProperty('--grid-size', Math.max(15, 24 * camera.scale) + 'px');
  stage.style.setProperty('--grid-x', camera.x + 'px');
  stage.style.setProperty('--grid-y', camera.y + 'px');
  $('#zoom').textContent = Math.round(camera.scale * 100) + '%';
  $('#zoom-out').disabled = camera.scale <= zoomLimits[0];
  $('#zoom-in').disabled = camera.scale >= zoomLimits[1];
}

function setCamera(next, animate = false) {
  cancelAnimationFrame(cameraFrame);
  const start = camera;
  const end = {...next, scale: Math.min(next.scale, zoomLimits[1])};
  if (!animate || reducedMotion.matches) {
    camera = end;
    paintCamera();
    if (animate) saveCamera();
    return;
  }
  const startTime = performance.now();
  const tick = now => {
    const fraction = Math.min((now - startTime) / 155, 1);
    const ease = 1 - (1 - fraction) ** 3;
    camera = fraction === 1 ? end :
      Object.fromEntries(Object.keys(end).map(field => [field, start[field] + (end[field] - start[field]) * ease]));
    paintCamera();
    if (fraction < 1) cameraFrame = requestAnimationFrame(tick);
    else saveCamera();
  };
  cameraFrame = requestAnimationFrame(tick);
}

function zoomAt(scale, x = stage.clientWidth / 2, y = stage.clientHeight / 2, animate = false) {
  const next = clamp(scale, zoomFloor(), zoomLimits[1]);
  const ratio = next / camera.scale;
  setCamera({x: x - (x - camera.x) * ratio, y: y - (y - camera.y) * ratio, scale: next}, animate);
  if (!animate) saveCamera();
}

function fitAll(animate = true, allowUpscale = true) {
  const rects = openWindows().map(win => layout[win.id].rect);
  if (!rects.length || isList() || !stage.clientWidth) return;
  const x = Math.min(...rects.map(rect => rect[0]));
  const y = Math.min(...rects.map(rect => rect[1]));
  const width = Math.max(...rects.map(rect => rect[0] + rect[2])) - x;
  const height = Math.max(...rects.map(rect => rect[1] + rect[3])) - y;
  const scale = Math.min(Math.max(1, stage.clientWidth - 46) / width,
    Math.max(1, stage.clientHeight - 44) / height, allowUpscale ? 1.3 : 1);
  setCamera({x: (stage.clientWidth - width * scale) / 2 - x * scale,
    y: (stage.clientHeight - height * scale) / 2 - y * scale, scale}, animate);
  if (!animate) saveCamera();
}

function revealWindow(win, align = false) {
  if (readingOpen || win.el.hidden) return;
  if (isList()) {
    win.el.scrollIntoView({block: align ? 'start' : 'nearest', behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    return;
  }
  const [x, y, w, h] = layout[win.id].rect;
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const left = x * camera.scale + camera.x;
  const top = y * camera.scale + camera.y;
  if (!align && left >= 0 && left + Math.min(w * camera.scale, 110) <= width && top >= 0 && top + 38 * camera.scale <= height) return;
  const scale = align ? clamp(Math.min((width - 46) / w, (height - 28) / h, 1), ...zoomLimits) : camera.scale;
  setCamera({x: Math.max((width - w * scale) / 2, 12) - x * scale,
    y: Math.max(Math.min((height - h * scale) / 2, 30), 10) - y * scale, scale}, true);
}

function cameraPoint(event) {
  const bounds = stage.getBoundingClientRect();
  return {x: event.clientX - bounds.left, y: event.clientY - bounds.top};
}

function setReader(win, focusBody = false) {
  wheelBurst = null;
  if (reader === win) return;
  if (reader) {
    reader.el.classList.remove('is-reading');
    reader.read.textContent = 'Read';
    reader.read.setAttribute('aria-label', 'Read ' + reader.panel.title);
    reader.read.setAttribute('aria-pressed', 'false');
  }
  reader = win;
  $('.reader-hint').textContent = win ? 'Reading · Esc to canvas' : '';
  if (!win) return;
  win.el.classList.add('is-reading');
  win.read.textContent = 'Done';
  win.read.setAttribute('aria-label', 'Done reading ' + win.panel.title);
  win.read.setAttribute('aria-pressed', 'true');
  if (focusBody) win.body.focus({preventScroll: true});
}

function hasPanelSelection(body) {
  const selection = getSelection();
  return selection && !selection.isCollapsed && selection.containsNode(body, true);
}

function startPan(event) {
  if (isList() || (event.button !== 0 && event.button !== 1)) return;
  const panel = event.target.closest('.window');
  const touch = event.pointerType === 'touch';
  if (touch) touchDrag = null;
  const touchBody = touch && panel && panel !== reader?.el &&
    event.target.closest('.payload') && !event.target.closest(interactive);
  if (panel && !spaceDown && event.button !== 1 && !touchBody) return;
  if (flight) finishFlight(false);
  if (!pointers.size) panMoved = false;
  if (!touchBody) {
    event.preventDefault();
    stage.focus({preventScroll: true});
    stage.setPointerCapture(event.pointerId);
  }
  event.stopPropagation();
  cancelAnimationFrame(cameraFrame);
  pointers.set(event.pointerId, {...cameraPoint(event), blank: !panel, touch,
    tapPanel: touchBody ? windows.get(panel.dataset.panel) : null});
  if (pointers.size > 1) panMoved = true;
  rebaseGesture();
  stage.classList.add('panning');
}

function gestureValues() {
  const [a, b] = pointers.values();
  return b ? {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))} :
    {...a, distance: 1};
}

function rebaseGesture() {
  gesture = pointers.size ? {...gestureValues(), camera} : null;
}

stage.addEventListener('pointerdown', startPan, {capture: true});
stage.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse') lastMousePoint = {clientX: event.clientX, clientY: event.clientY};
  const pointer = pointers.get(event.pointerId);
  if (!pointer) return;
  pointers.set(event.pointerId, {...pointer, ...cameraPoint(event)});
  const current = gestureValues();
  if (!panMoved) {
    if (Math.hypot(current.x - gesture.x, current.y - gesture.y) < (pointer.touch ? 7 : 3)) return;
    panMoved = true;
  }
  const scale = clamp(gesture.camera.scale * current.distance / gesture.distance,
    Math.min(gesture.camera.scale, zoomLimits[0]), zoomLimits[1]);
  const ratio = scale / gesture.camera.scale;
  setCamera({scale, x: current.x - (gesture.x - gesture.camera.x) * ratio, y: current.y - (gesture.y - gesture.camera.y) * ratio});
});

function endPan(event) {
  const pointer = pointers.get(event.pointerId);
  if (!pointers.delete(event.pointerId)) return;
  if (event.type === 'pointerup') {
    if (pointer.blank && !panMoved && event.button === 0 && reader) setReader(null);
    if (!panMoved && pointer.tapPanel && !spaceDown && !hasPanelSelection(pointer.tapPanel.body)) {
      bring(pointer.tapPanel);
      setReader(pointer.tapPanel);
    }
    if (pointer.touch && panMoved) touchDrag = {id: event.pointerId, time: performance.now()};
  }
  rebaseGesture();
  if (!pointers.size) stage.classList.remove('panning');
  saveCamera();
}

stage.addEventListener('lostpointercapture', event => { if (!event.buttons) endPan(event); });
stage.addEventListener('pointerup', endPan);
stage.addEventListener('pointercancel', endPan);
// Desktop WebKit can send a gesture event in place of the Ctrl+wheel pinch.
stage.addEventListener('gesturestart', event => {
  if (isList() || navigator.maxTouchPoints || !Number.isFinite(event.scale)) return;
  event.preventDefault();
  if (flight) finishFlight(false);
  wheelBurst = null;
  const point = Number.isFinite(event.clientX) ? event : lastMousePoint;
  trackpadPinch = {anchor: point ? cameraPoint(point) : {}, scale: camera.scale};
}, {passive: false});
stage.addEventListener('gesturechange', event => {
  if (!trackpadPinch || !Number.isFinite(event.scale)) return;
  event.preventDefault();
  const {anchor, scale} = trackpadPinch;
  zoomAt(scale * event.scale, anchor.x, anchor.y);
}, {passive: false});
stage.addEventListener('gestureend', () => { trackpadPinch = null; });
stage.addEventListener('wheel', event => {
  if (isList() || readingOpen) return;
  const zooming = event.ctrlKey || event.metaKey || event.altKey;
  const inReader = reader?.body.contains(event.target);
  const now = performance.now();
  const mode = event.deltaMode;
  if (zooming || spaceDown || !wheelBurst || now - wheelBurst.time > 175 || wheelBurst.owner === 'zoom') {
    wheelBurst = {owner: zooming ? 'zoom' : inReader && !spaceDown ? 'reader' : 'canvas', time: now};
  } else {
    wheelBurst.time = now;
  }
  // A reading burst reaching another target is still owned by the reader.
  if (wheelBurst.owner === 'reader' && inReader) return;
  if (event.cancelable) event.preventDefault();
  if (wheelBurst.owner === 'reader') return;
  if (zooming && trackpadPinch) return;
  if (flight) finishFlight(false);
  const dx = event.deltaX || (event.shiftKey ? event.deltaY : 0);
  const dy = event.shiftKey && !event.deltaX && !zooming ? 0 : event.deltaY;
  const unitX = mode === 1 ? 17 : mode === 2 ? stage.clientWidth : 1;
  const unitY = mode === 1 ? 17 : mode === 2 ? stage.clientHeight : 1;
  if (zooming) {
    const {x, y} = cameraPoint(event);
    zoomAt(camera.scale * Math.exp(-event.deltaY * unitY * .0025), x, y);
  } else {
    setCamera({...camera, x: camera.x - dx * unitX, y: camera.y - dy * unitY});
    saveCamera();
  }
}, {capture: true, passive: false});

document.addEventListener('keydown', event => {
  if (!report || event.defaultPrevented) return;
  if (event.key === 'Escape') {
    if (flight) {
      event.preventDefault();
      finishFlight();
    } else if (reader) {
      event.preventDefault();
      const inside = reader.el.contains(document.activeElement);
      setReader(null);
      if (inside) stage.focus({preventScroll: true});
    }
    return;
  }
  if (event.code === 'Space' && !isList() && !readingOpen && !event.defaultPrevented &&
      !event.target.closest(interactive)) {
    event.preventDefault();
    if (!spaceDown) wheelBurst = null;
    spaceDown = true;
    stage.classList.add('pan-ready');
  }
});
document.addEventListener('keyup', event => {
  if (event.code === 'Space' && spaceDown) {
    spaceDown = false;
    wheelBurst = null;
    stage.classList.remove('pan-ready');
  }
});
window.addEventListener('blur', () => {
  spaceDown = false;
  wheelBurst = null;
  trackpadPinch = null;
  stage.classList.remove('pan-ready');
  if (drag) endDrag({pointerId: drag.pointer});
  for (const pointerId of pointers.keys()) endPan({pointerId});
});

stage.addEventListener('keydown', event => {
  if (event.target !== stage || isList()) return;
  const delta = event.shiftKey ? 166 : 55;
  const direction = {ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[event.key];
  if (direction) {
    event.preventDefault();
    setCamera({...camera, x: camera.x + direction[0] * delta, y: camera.y + direction[1] * delta});
    saveCamera();
  } else if (['+', '=', '-', '0', 'Home'].includes(event.key)) {
    event.preventDefault();
    if (event.key === 'Home') fitAll();
    else if (event.key === '0') setCamera({x: 0, y: 0, scale: 1}, true);
    else zoomAt(camera.scale * (event.key === '-' ? 1 / 1.23 : 1.23), undefined, undefined, true);
  }
});

function changeGeometry(win, resize, base, dx, dy) {
  const state = layout[win.id];
  const [x, y, width, height] = base;
  if (isList()) {
    if (resize) state.height = clamp(height + dy, 144, 1250);
  } else if (resize) {
    state.rect = [x, y, clamp(width + dx, 195, 2100), clamp(height + dy, 144, 1650)];
  } else {
    state.rect = [x + dx, y + dy, width, height];
  }
  if (resize) state[isList() ? 'listToggled' : 'toggled'] = false;
  updateGeometry(win);
}

function startDrag(event, win, resize) {
  if (event.button !== 0 || drag || (!resize && isList())) return;
  if (resize || event.pointerType === 'mouse') event.preventDefault();
  bring(win);
  if (event.pointerType === 'mouse') event.currentTarget.focus({preventScroll: true});
  event.currentTarget.setPointerCapture(event.pointerId);
  const state = layout[win.id];
  const rect = state.rect.slice();
  if (isList()) rect[3] = state.height;
  drag = {win, resize, rect, pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false};
}

document.addEventListener('pointermove', event => {
  if (drag?.pointer !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (Math.hypot(dx, dy) < 5 && !drag.moved) return;
  drag.moved = true;
  drag.win.el.classList.add('dragging');
  const units = isList() ? 1 : camera.scale;
  changeGeometry(drag.win, drag.resize, drag.rect, dx / units, dy / units);
});

function endDrag(event) {
  if (drag?.pointer !== event.pointerId) return;
  if (drag.moved) {
    drag.win.lastDrag = performance.now();
    drag.win.lastTap = null;
  }
  drag.win.el.classList.remove('dragging');
  drag = null;
  saveLayout();
}

document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
document.addEventListener('lostpointercapture', event => { if (!event.buttons) endDrag(event); });

function keyGeometry(event, win, resize) {
  const direction = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[event.key];
  if (!direction || (isList() && (!resize || !direction[1]))) return;
  event.preventDefault();
  const state = layout[win.id];
  const rect = state.rect.slice();
  if (isList()) rect[3] = state.height;
  const delta = event.shiftKey ? 48 : 16;
  bring(win);
  changeGeometry(win, resize, rect, direction[0] * delta, direction[1] * delta);
  saveLayout();
  if (!resize) revealWindow(win);
}

function preset(win, size) {
  const state = layout[win.id];
  const {panel} = win;
  const dimensions = {
    headline: [255, 174, 174], compact: [345, 230, 225], standard: [552,348,390],
    context: [740,490,490], launch: [panel.rect[2], panel.rect[3], panel.mobileHeight],
    deep: [clamp(stage.clientWidth - 55, 870, 1010), clamp(stage.clientHeight - 24, 566, 690), 620],
    full: [1140, 800, 790]
  };
  const toggle = isList() ? 'listToggled' : 'toggled';
  const expanded = size === 'deep' || size === 'full';
  if (expanded && !state[toggle]) state[toggle] = [...state.rect.slice(2),state.height];
  const [w, h, mobileH] = size === 'restore' ?
    (Array.isArray(state[toggle]) ? state[toggle] : dimensions.launch) : dimensions[size];
  if (isList()) state.height = mobileH;
  else state.rect.splice(2, 2, w, h);
  if (!expanded) state[toggle] = false;
  updateGeometry(win);
}

function toggleSize(win) {
  const result = layout[win.id][isList() ? 'listToggled' : 'toggled'] ? 'restore' : 'full';
  bring(win);
  preset(win, result);
  saveLayout();
  revealWindow(win, result === 'full');
}

function touchTitle(event, win) {
  if (event.pointerType !== 'touch' || performance.now() - (win.lastDrag ?? -1000) < 350) return;
  const now = performance.now();
  const last = win.lastTap;
  if (last && now - last.time < 350 && Math.hypot(event.clientX - last.x, event.clientY - last.y) < 28) {
    win.lastTap = null;
    win.lastTouchToggle = now;
    toggleSize(win);
  } else {
    win.lastTap = {time: now, x: event.clientX, y: event.clientY};
  }
}

function openMenu(win) {
  const menu = $('#size-menu');
  if (menuWin === win) { closeMenu(true); return; }
  closeMenu();
  menuWin = win;
  win.sizes.setAttribute('aria-expanded', 'true');
  menu.hidden = false;
  const maximum = win.panel.maxDepth ?? 5;
  for (const [rank,button] of [...menu.querySelectorAll('button')].slice(0,6).entries()) {
    button.hidden = rank > maximum && rank < 5;
    if (rank === 5) button.textContent = maximum < 5 ? 'All verified detail' : 'Full evidence';
  }
  $('button[data-size="restore"]',menu).disabled = !layout[win.id][isList() ? 'listToggled' : 'toggled'];
  const rect = win.sizes.getBoundingClientRect();
  menu.style.left = clamp(rect.right - menu.offsetWidth, 8, innerWidth - menu.offsetWidth - 8) + 'px';
  menu.style.top = clamp(rect.bottom + 5, 8, innerHeight - menu.offsetHeight - 8) + 'px';
  $('button', menu).focus();
}

function closeMenu(restore = false) {
  if (!menuWin) return;
  const button = menuWin.sizes;
  $('#size-menu').hidden = true;
  button.setAttribute('aria-expanded', 'false');
  menuWin = null;
  if (restore) button.focus({preventScroll: true});
}

$('#size-menu').addEventListener('click', event => {
  const button = event.target.closest('button[data-size]');
  if (!button || !menuWin) return;
  const win = menuWin;
  closeMenu(true);
  preset(win, button.dataset.size);
  saveLayout();
  revealWindow(win, ['full', 'deep'].includes(button.dataset.size));
});
$('#size-menu').addEventListener('keydown', event => {
  const buttons = [...$('#size-menu').querySelectorAll('button:enabled:not([hidden])')];
  const index = buttons.indexOf(document.activeElement);
  if (event.key === 'Escape' || event.key === 'Tab') {
    if (event.key === 'Escape') event.preventDefault();
    closeMenu(true);
  } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 :
      (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next].focus();
  }
});
document.addEventListener('pointerdown', event => {
  if (flight && !event.target.closest('#compile')) finishFlight(false);
  if (menuWin && !event.target.closest('#size-menu, .sizes')) closeMenu();
});

function choose(win, choice) {
  if (!win.panel.refs.includes(choice) || choice === layout[win.id].choice) return;
  layout[win.id].choice = choice;
  saveLayout();
  paint(win, true);
  requestReading();
}

function createWindow(panel) {
  const el = $('#window-template').content.firstElementChild.cloneNode(true);
  el.dataset.panel = panel.id;
  el.dataset.kind = panel.kind;
  el.id = 'panel-' + panel.id;
  el.setAttribute('aria-label', panel.title);
  const move = $('.move', el);
  const resize = $('.resize', el);
  const min = $('.min', el);
  const readButton = $('.read', el);
  const sizes = $('.sizes', el);
  const body = $('.payload', el);
  $('.window-name', el).textContent = panel.title;
  move.setAttribute('aria-label', panel.title + '. Enter or double-click to toggle reading size. Arrow keys move on the canvas.');
  move.title = 'Drag to move · Double-click for reading size';
  min.setAttribute('aria-label', 'Minimize ' + panel.title);
  readButton.setAttribute('aria-label', 'Read ' + panel.title);
  readButton.setAttribute('aria-pressed', 'false');
  readButton.title = 'Read panel · Esc returns to canvas';
  sizes.setAttribute('aria-label', 'Reading size for ' + panel.title);
  sizes.setAttribute('aria-controls', 'size-menu');
  resize.setAttribute('aria-label', 'Resize ' + panel.title + ' using arrow keys');
  resize.title = 'Drag to resize · Arrow keys adjust focused handle';
  const dock = document.createElement('button');
  dock.textContent = panel.title;
  dock.setAttribute('aria-controls', el.id);
  const win = {id: panel.id, panel, el, body, dock, move, resize, sizes, read: readButton};
  windows.set(panel.id, win);
  world.append(el);
  $('#windows').append(dock);
  dock.addEventListener('click', () => {
    setReader(null);
    const wasDocked = layout[win.id].docked;
    layout[win.id].docked = false;
    bring(win);
    refresh();
    saveLayout();
    move.focus({preventScroll: true});
    revealWindow(win, wasDocked || (!isList() && camera.scale < .43));
  });
  min.addEventListener('click', () => {
    if (reader === win) setReader(null);
    layout[win.id].docked = true;
    refresh();
    saveLayout();
    dock.focus();
  });
  sizes.addEventListener('click', () => openMenu(win));
  readButton.addEventListener('click', () => setReader(reader === win ? null : win, true));
  el.addEventListener('pointerdown', () => bring(win));
  el.addEventListener('focusin', event => {
    bring(win);
    if (event.target.matches(':focus-visible')) revealWindow(win);
  });
  move.addEventListener('pointerdown', event => startDrag(event, win, false));
  move.addEventListener('pointerup', event => {
    if (!drag?.moved) touchTitle(event, win);
  });
  move.addEventListener('dblclick', event => {
    const now = performance.now();
    if (now - (win.lastDrag ?? -1000) < 350 || now - (win.lastTouchToggle ?? -1000) < 500) return;
    event.preventDefault();
    toggleSize(win);
  });
  move.addEventListener('click', event => { if (event.detail === 0) toggleSize(win); });
  move.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) toggleSize(win);
    } else {
      keyGeometry(event, win, false);
    }
  });
  resize.addEventListener('pointerdown', event => startDrag(event, win, true));
  resize.addEventListener('keydown', event => keyGeometry(event, win, true));
  body.addEventListener('change', event => {
    if (event.target.matches('select')) choose(win, event.target.value);
  });
  let pressed;
  body.addEventListener('pointerdown', event => { pressed = {x: event.clientX, y: event.clientY}; }, true);
  body.addEventListener('click', event => {
    if (!isList() && !spaceDown && event.target.closest('[data-focus-node]')) setReader(win);
    if (isList() || spaceDown || event.defaultPrevented || !event.detail || event.target.closest(interactive)) return;
    if (event.pointerType === 'touch' && touchDrag?.id === event.pointerId && performance.now() - touchDrag.time < 450) return;
    if (event.pointerType !== 'touch' && pressed && Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 6) return;
    if (hasPanelSelection(body)) return;
    setReader(win);
  });
  place(win);
}

// Collect only links emitted by the current choice at the effective tier.
function visibleSources(sections) {
  return new Set(sections.flatMap(section => [...(section.citations ?? [])]));
}

function refresh() {
  for (const win of windows.values()) {
    const hidden = layout[win.id].docked;
    if (hidden && reader === win) setReader(null);
    if (hidden && !win.el.hidden) pauseMedia(win.body);
    win.el.hidden = hidden;
    win.dock.setAttribute('aria-expanded', String(!hidden));
    if (!hidden) paint(win, win.dirty || !win.body.firstElementChild || (report.generated && win.panel.kind === 'sources'));
  }
  const any = openWindows().length > 0;
  for (const id of ['#expand-all', '#compact-all', '#dock-all', '#fit']) $(id).disabled = !any;
  $('#restore-all').disabled = !view.bulk;
  requestReading();
}

function bulkChange(action) {
  const visible = openWindows();
  const ids = action === 'dock' ? [...windows.keys()] : visible.map(win => win.id);
  if (!visible.length) return;
  setReader(null);
  view.bulk = {camera: {...camera}, panels: Object.fromEntries(ids.map(id => [id, {
    rect: layout[id].rect.slice(), height: layout[id].height, docked: layout[id].docked,
    toggled: layout[id].toggled, listToggled: layout[id].listToggled
  }]))};
  if (action === 'dock') for (const id of ids) layout[id].docked = true;
  else {
    const left = Math.min(...visible.map(win => layout[win.id].rect[0]));
    const top = Math.min(...visible.map(win => layout[win.id].rect[1]));
    visible.forEach(win => preset(win, action));
    if (!isList()) {
      const [, , width, height] = layout[visible[0].id].rect;
      const gap = 28;
      const fitScore = columns => {
        const rows = Math.ceil(visible.length / columns);
        return Math.min((stage.clientWidth - 46) / (columns * (width + gap) - gap),
          (stage.clientHeight - 44) / (rows * (height + gap) - gap));
      };
      const columns = visible.reduce((best, _, i) => fitScore(i + 1) > fitScore(best) ? i + 1 : best, 1);
      visible.forEach((win, i) => {
        const rect = layout[win.id].rect;
        rect[0] = left + i % columns * (width + gap);
        rect[1] = top + Math.floor(i / columns) * (height + gap);
        place(win);
      });
    }
  }
  saveView();
  saveLayout();
  refresh();
  if (action !== 'dock' && !isList()) fitAll();
}

function restoreBulk() {
  if (!view.bulk) return;
  for (const [id, state] of Object.entries(view.bulk.panels)) {
    Object.assign(layout[id], state);
    updateGeometry(windows.get(id));
  }
  const previous = view.bulk.camera;
  view.bulk = null;
  saveView();
  saveLayout();
  refresh();
  setCamera(previous, true);
  saveCamera();
}

function syncControls() {
  const list = isList();
  if (list && reader) setReader(null);
  stage.classList.toggle('stacked', list);
  stage.tabIndex = list ? -1 : 0;
  stage.classList.remove('pan-ready');
  spaceDown = false;
  wheelBurst = null;
  trackpadPinch = null;
  $('#mode').hidden = !narrow.matches;
  $('#mode').textContent = list ? 'Canvas view' : 'Stacked view';
  $('#camera-tools').hidden = list;
  $('#workspace-help').textContent = list ?
    'Tap the level to choose depth. Double-tap a title for full evidence or restore. Drag a corner to adjust height.' :
    'Drag titles to move and corners to resize. Choose a level or double-click a title for full evidence or restore. Scroll to pan, click a panel to read, and pinch or Ctrl + scroll to zoom.';
  for (const win of windows.values()) updateGeometry(win);
  paintCamera();
}

function syncChrome() {
  document.body.classList.toggle('focus-canvas', focusCanvas);
  document.body.classList.toggle('compiled', readingOpen);
  const toggle = $('#focus-canvas');
  toggle.hidden = readingOpen;
  toggle.textContent = focusCanvas ? 'Exit focus' : 'Focus canvas';
  toggle.setAttribute('aria-pressed', String(focusCanvas));
  const skip = $('.skip');
  skip.href = readingOpen ? '#reading-title' : focusCanvas ? '#canvas' : '#report-title';
  skip.textContent = readingOpen || !focusCanvas ? 'Skip to report' : 'Skip to canvas';
}

function focusView() {
  const target = readingOpen ? $('#reading-title') : $('#compile');
  const surface = readingOpen ? $('#reading') : $('#workspace');
  if (!surface.contains(document.activeElement)) target.focus({preventScroll: true});
}

function finishFlight(focus = true) {
  if (!flight) return;
  const current = flight;
  flight = null;
  current.clear();
  if (focus && [document.body, $('#compile')].includes(document.activeElement)) focusView();
}

const flightElements = compiled => compiled ? [...$('#reading-sections').children] : openWindows()
  .sort((a, b) => layout[a.id].z - layout[b.id].z).map(win => win.el);
function flightArea(compiled) {
  const top = $('.mast').getBoundingClientRect().bottom;
  if (compiled || isList()) return {left: 0, top, right: document.documentElement.clientWidth,
    bottom: isList() && !compiled ? $('.dock').getBoundingClientRect().top : innerHeight};
  const rect = stage.getBoundingClientRect();
  return {left: rect.left, top: Math.max(top, rect.top), right: rect.right, bottom: rect.bottom};
}

function setReading(open, navigate = true) {
  finishFlight(false);
  const animate = navigate && !reducedMotion.matches && typeof Element.prototype.animate === 'function';
  const sources = animate ? panelFlight.capture(flightElements(readingOpen), flightArea(readingOpen),
    !readingOpen && !isList() ? stage : null) : null;
  if (drag) endDrag({pointerId: drag.pointer});
  for (const pointerId of pointers.keys()) endPan({pointerId});
  setReader(null);
  spaceDown = false;
  trackpadPinch = null;
  stage.classList.remove('pan-ready');
  if (readingOpen && !open) pauseMedia($('#reading'), true);
  if (open) {
    cancelAnimationFrame(cameraFrame);
    saveCamera();
    pauseMedia(stage);
    for (const win of openWindows()) win.boardScroll = [win.body.scrollLeft, win.body.scrollTop];
  }
  closeMenu();
  if (open && !readingOpen && navigate) view.boardScroll = window.scrollY;
  readingOpen = open;
  view.compiled = open;
  saveView();
  $('#reading').hidden = !open;
  $('#workspace').hidden = open;
  $('.dock').hidden = open;
  $('#compile').textContent = open ? 'Back to canvas' : 'Compile report';
  $('#compile').setAttribute('aria-pressed', String(open));
  syncChrome();
  if (open) {
    renderReading();
  } else {
    for (const win of openWindows()) {
      if (win.boardScroll) {
        [win.body.scrollLeft, win.body.scrollTop] = win.boardScroll;
        delete win.boardScroll;
      }
    }
  }
  if (!navigate) return;
  window.scrollTo(0, open ? 0 : view.boardScroll || 0);
  const surface = open ? $('#reading') : $('#workspace');
  flight = panelFlight.play(sources, flightElements(open), flightArea(open), surface, open, narrow.matches);
  if (flight) {
    const current = flight;
    current.scrollY = window.scrollY;
    current.finished.then(() => { if (flight === current) finishFlight(); });
  } else focusView();
}

function requestReading() {
  if (!readingOpen || readingFrame) return;
  readingFrame = requestAnimationFrame(() => {
    readingFrame = 0;
    if (readingOpen) renderReading();
  });
}

function setMarkup(target, html) {
  if (target.renderedMarkup !== html) {
    pauseMedia(target, true);
    target.innerHTML = html;
    target.renderedMarkup = html;
  }
}

function renderReading() {
  const panels = report.readingOrder.map(id => windows.get(id));
  const included = panels.filter(win => !layout[win.id].docked || view.includeDocked);
  const cites = new Map();
  const linkCites = ids => [...new Set(ids)].map(id => {
    if (!cites.has(id)) cites.set(id, cites.size + 1);
    return '<a class="citation" href="#cite-' + id + '" aria-label="Source ' + cites.get(id) + '">[' + cites.get(id) + ']</a>';
  }).join(' ');
  const sections = included.map(win => ({
    win, tier: layout[win.id].docked ? 'xs' : tierFor(win), choice: layout[win.id].choice
  }));
  // Render evidence first. A docked headline included on request can have
  // different citations from the last canvas view of the same panel.
  if (report.generated) for (const section of sections) {
    if (section.win.panel.kind === 'sources') continue;
    const result = buildPanel(report,section.win.panel,section.choice,section.tier,{cite:linkCites,reading:true});
    section.citations = result.citations;
    section.html = result.html;
  }
  setMarkup($('#executive'), renderExecutive(report, sections, linkCites));
  setMarkup($('#reading-nav'), sections.map(({win}) =>
    '<a href="#reading-panel-' + win.id + '">' + escape(win.panel.title) + '</a>').join(''));
  const container = $('#reading-sections');
  const kept = new Set();
  sections.forEach(({win, tier, choice, html:payload}, index) => {
    const id = 'reading-panel-' + win.id;
    let article = document.getElementById(id);
    if (!article) {
      article = document.createElement('article');
      article.id = id;
      article.className = 'reading-section';
      article.dataset.kind = win.panel.kind;
      article.dataset.panel = win.id;
    }
    const selected = document.activeElement?.matches('select') && article.contains(document.activeElement);
    const html = payload ?? buildPanel(report, win.panel, choice, tier, {
      cite:linkCites, reading:true, sourceIds:report.generated ? visibleSources(sections) : undefined
    }).html;
    setMarkup(article, '<header><h2>' + escape(win.panel.title) + '</h2><span class="depth-label">' +
      depthNames[tier] + '</span></header><div class="reading-payload">' + html + '</div>');
    article.dataset.tier = tier;
    if (container.children[index] !== article) container.insertBefore(article, container.children[index] || null);
    if (selected) $('select', article)?.focus({preventScroll: true});
    kept.add(article);
    for (const video of article.querySelectorAll('video')) mediaObserver.observe(video);
  });
  for (const article of [...container.children]) if (!kept.has(article)) {
    pauseMedia(article, true);
    article.remove();
  }
  $('#reading-sources').hidden = !cites.size;
  setMarkup($('#reading-sources'), renderBibliography(report, cites));
  $('#included').textContent = included.length + ' of ' + report.panels.length + ' panels included · ' +
    (panels.length - included.length) + ' docked and omitted';
  $('#include-docked').checked = view.includeDocked;
  if ($('#note').value !== view.note) $('#note').value = view.note;
}

$('#reading-sections').addEventListener('change', event => {
  if (event.target.matches('select')) choose(windows.get(event.target.closest('.reading-section').dataset.panel), event.target.value);
});
$('#include-docked').addEventListener('change', event => {
  view.includeDocked = event.target.checked;
  saveView();
  renderReading();
});
$('#note').addEventListener('input', event => {
  view.note = event.target.value;
  saveView();
});
$('#compile').addEventListener('click', () => setReading(!readingOpen));
$('#focus-canvas').addEventListener('click', () => {
  finishFlight(false);
  focusCanvas = !focusCanvas;
  write('localStorage', 'aperture-v5-focus-canvas', focusCanvas);
  syncChrome();
});
$('#print').addEventListener('click', () => window.print());
window.addEventListener('beforeprint', () => {
  finishFlight(false);
  $('#printed-note').textContent = view.note;
  $('#printed-note').hidden = !view.note.trim();
});
$('#zoom-in').addEventListener('click', () => zoomAt(camera.scale * 1.25, undefined, undefined, true));
$('#zoom-out').addEventListener('click', () => zoomAt(camera.scale / 1.25, undefined, undefined, true));
$('#fit').addEventListener('click', () => fitAll());
$('#view-reset').addEventListener('click', () => setCamera({x: 0, y: 0, scale: 1}, true));
$('#mode').addEventListener('click', () => {
  finishFlight(false);
  setReader(null);
  view.canvas = !view.canvas;
  saveView();
  syncControls();
  if (!isList() && !read('localStorage', key('camera'))) fitAll(false);
});
$('#expand-all').addEventListener('click', () => bulkChange('full'));
$('#compact-all').addEventListener('click', () => bulkChange('headline'));
$('#dock-all').addEventListener('click', () => bulkChange('dock'));
$('#restore-all').addEventListener('click', restoreBulk);
$('#reset').addEventListener('click', () => {
  finishFlight(false);
  setReader(null);
  layout = launchLayout();
  highest = report.panels.length;
  view.bulk = null;
  saveView();
  for (const win of windows.values()) { place(win); paint(win, true); }
  setCamera(initialCamera());
  saveCamera();
  saveLayout();
  refresh();
});

function useReport(focus = false) {
  const id = new URLSearchParams(location.search).get('report');
  const next = reports.get(id) || reports.values().next().value;
  if (next === report) return;
  finishFlight(false);
  setReader(null);
  closeMenu();
  if (report) saveCamera();
  cancelAnimationFrame(cameraFrame);
  drag = null;
  pointers.clear();
  stage.classList.remove('panning');
  rebaseGesture();
  pauseMedia(stage, true);
  pauseMedia($('#reading'), true);
  windows.clear();
  world.replaceChildren();
  $('#windows').replaceChildren();
  $('#reading-sections').replaceChildren();
  report = next;
  document.title = 'Aperture · ' + report.title;
  $('#report-title').textContent = report.title;
  $('#dek').textContent = report.dek;
  $('#as-of').dateTime = report.asOf;
  $('#as-of').textContent = report.asOfLabel;
  for (const link of $('#reports').querySelectorAll('a')) {
    if (link.dataset.report === report.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  loadState();
  report.panels.forEach(createWindow);
  syncControls();
  refresh();
  setReading(view.compiled, false);
  if (focus) {
    window.scrollTo(0, 0);
    const target = readingOpen ? $('#reading-title') : focusCanvas ? $('#focus-canvas') : $('#report-title');
    target.focus({preventScroll: true});
  }
}

try {
  reports = validateReports(REPORTS);
  for (const item of reports.values()) {
    const link = document.createElement('a');
    link.href = '?report=' + item.id;
    link.dataset.report = item.id;
    link.textContent = item.label;
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (report.id === item.id) return;
      try { history.pushState(null, '', link.href); } catch { location.href = link.href; return; }
      useReport(true);
    });
    $('#reports').append(link);
  }
  window.addEventListener('popstate', () => useReport(true));
  window.addEventListener('resize', () => { finishFlight(); closeMenu(); syncControls(); });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) finishFlight(); });
  window.addEventListener('scroll', () => {
    if (flight && flight.scrollY !== window.scrollY) finishFlight();
  }, {passive: true});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pauseMedia(stage); pauseMedia($('#reading')); }
  });
  window.addEventListener('pagehide', () => { if (report) { saveLayout(); saveCamera(); } });
  useReport();
} catch (error) {
  $('#error').hidden = false;
  $('#error').textContent = 'The report could not load. ' + error.message;
  console.error(error);
}
