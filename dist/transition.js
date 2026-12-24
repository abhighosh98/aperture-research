'use strict';

// Coordinates are read once on each side of the mode change. Only the fixed copies move.
const panelFlight = (() => {
  const viewport = () => ({left: 0, top: 0, right: document.documentElement.clientWidth, bottom: innerHeight});
  const bounds = rect => ({
    left: rect.left, top: rect.top, width: rect.width, height: rect.height, right: rect.right, bottom: rect.bottom
  });
  const intersection = (rect, limit) => {
    const left = Math.max(rect.left, limit.left);
    const top = Math.max(rect.top, limit.top);
    const right = Math.min(rect.right, limit.right);
    const bottom = Math.min(rect.bottom, limit.bottom);
    return {left, top, right, bottom, width: right - left, height: bottom - top};
  };

  function snapshot(element, rect, visible) {
    const clone = element.cloneNode(true);
    clone.hidden = false;
    for (const frame of clone.querySelectorAll('iframe')) frame.remove();
    for (const node of [clone, ...clone.querySelectorAll('[id], [autofocus], [name]')]) {
      for (const attr of ['id', 'autofocus', 'name']) node.removeAttribute(attr);
    }
    for (const video of clone.querySelectorAll('video')) {
      const poster = document.createElement('img');
      poster.src = video.poster;
      poster.alt = '';
      video.replaceWith(poster);
    }
    [...element.querySelectorAll('select')].forEach((select, i) => {
      clone.querySelectorAll('select')[i].selectedIndex = select.selectedIndex;
    });
    const scale = rect.width / element.offsetWidth;
    Object.assign(clone.style, {
      width: element.offsetWidth + 'px', height: element.offsetHeight + 'px',
      left: rect.left - visible.left + 'px', top: rect.top - visible.top + 'px',
      transform: 'scale(' + scale + ')'
    });
    const card = document.createElement('div');
    card.className = 'flight-card';
    card.dataset.flightPanel = element.dataset.panel;
    card.style.left = visible.left + 'px';
    card.style.top = visible.top + 'px';
    card.style.width = visible.width + 'px';
    card.style.height = visible.height + 'px';
    const rim = document.createElement('div');
    rim.className = 'flight-rim';
    card.append(clone, rim);
    return {card, rim, scrollTop: element.querySelector('.payload')?.scrollTop || 0,
      scrollLeft: element.querySelector('.payload')?.scrollLeft || 0};
  }

  function capture(elements, area, grid) {
    const limit = intersection(viewport(), area);
    const cards = elements.flatMap(element => {
      const rect = bounds(element.getBoundingClientRect());
      const visible = intersection(rect, limit);
      if (visible.width < 24 || visible.height < 20) return [];
      return [{id: element.dataset.panel, visible, ...snapshot(element, rect, visible)}];
    });
    let backdrop;
    if (grid && cards.length) {
      const style = getComputedStyle(grid);
      backdrop = document.createElement('div');
      backdrop.className = 'flight-grid';
      Object.assign(backdrop.style, {
        left: limit.left + 'px', top: limit.top + 'px', width: limit.width + 'px', height: limit.height + 'px',
        background: style.background, border: style.border, borderRadius: style.borderRadius
      });
    }
    return {cards, backdrop};
  }

  function landing(rect, limit, compiling) {
    if (compiling) {
      // Aim for the heading and opening content even when the article is several screens long.
      rect = {...rect, height: Math.min(rect.height, 210), bottom: Math.min(rect.bottom, rect.top + 210)};
    }
    const visible = intersection(rect, limit);
    if (visible.width >= 24 && visible.height >= 20) return {visible, offscreen: false};

    // Send offscreen matches toward the nearest edge in the measured direction.
    const x = Math.max(limit.left, Math.min(limit.right, rect.left + rect.width / 2));
    const y = Math.max(limit.top, Math.min(limit.bottom, rect.top + rect.height / 2));
    const width = Math.min(rect.width, 120);
    const height = Math.min(rect.height, 52);
    return {visible: {left: x - width / 2, top: y - height / 2, width, height}, offscreen: true};
  }

  function play(sources, elements, area, surface, compiling, mobile) {
    if (!sources?.cards.length) return null;
    const limit = intersection(viewport(), area);
    if (limit.width <= 0 || limit.height <= 0) return null;
    const destinations = new Map(elements.map(element => [
      element.dataset.panel, {element, ...landing(bounds(element.getBoundingClientRect()), limit, compiling)}
    ]));
    const matches = sources.cards.filter(source => destinations.has(source.id));
    if (!matches.length) return null;
    const layer = document.createElement('div');
    layer.className = 'report-flight';
    layer.dataset.direction = compiling ? 'compile' : 'return';
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    document.body.append(layer);
    const duration = mobile ? 520 : compiling ? 690 : 665;
    const interval = mobile ? 27 : 35;
    const delayCap = mobile ? 105 : 140;
    const total = Math.max(mobile ? 555 : compiling ? 750 : 685,
      duration + Math.min(delayCap, (matches.length - 1) * interval));
    const animations = [];
    const animate = (element, frames, options) => {
      animations.push(element.animate(frames, {...options, fill: 'both'}));
    };
    animate(surface, [
      {opacity: .14}, {opacity: .25, offset: .23}, {opacity: 1}
    ], {duration: total, easing: 'cubic-bezier(.3, 0, .3, 1)'});
    if (sources.backdrop) {
      layer.append(sources.backdrop);
      animate(sources.backdrop, [{opacity: 1}, {opacity: 1, offset: .26}, {opacity: 0}],
        {duration: duration * .52, easing: 'ease-in-out'});
    }

    matches.forEach(({card, rim, visible: start, id, scrollTop, scrollLeft}, index) => {
      const {element, visible: end, offscreen} = destinations.get(id);
      layer.append(card);
      const payload = card.querySelector('.payload');
      if (payload) {
        payload.scrollTop = scrollTop;
        payload.scrollLeft = scrollLeft;
      }
      const delay = Math.min(delayCap, interval * index);
      const dx = end.left - start.left;
      const dy = end.top - start.top;
      const scaleX = end.width / start.width;
      const scaleY = end.height / start.height;
      const cruise = Math.max(.24, Math.min(1.06, Math.sqrt(scaleX * scaleY)));
      const centerX = dx + (end.width - start.width * cruise) / 2;
      const centerY = dy + (end.height - start.height * cruise) / 2;
      const lift = Math.min(62, 19 + Math.abs(dx) * .085) * (mobile ? .45 : 1);
      const transform = (x, y, sx, sy) => `translate3d(${x}px,${y}px,0) scale(${sx},${sy})`;
      animate(card, [
        {offset: 0, transform: transform(0, 0, 1, 1), opacity: 1},
        {offset: .12, transform: transform(dx * .035, dy * .035 - 4, .985, .985), opacity: 1,
          easing: 'cubic-bezier(.31,.03,.24,1)'},
        {offset: .70, transform: transform(centerX * .91, centerY * .91 - lift, cruise, cruise),
          opacity: offscreen ? .72 : .95, easing: 'cubic-bezier(.25,.7,.3,1)'},
        {offset: .88, transform: transform(dx, dy, scaleX, scaleY), opacity: offscreen ? 0 : .57},
        {offset: 1, transform: transform(dx, dy, scaleX, scaleY), opacity: 0}
      ], {duration, delay});
      animate(rim, [{opacity: 0}, {opacity: .65, offset: .23}, {opacity: 0}], {duration: duration * .58, delay});
      if (!offscreen) {
        const arrival = delay + duration * .61;
        animate(element, [{opacity: 0}, {opacity: 1}], {duration: total - arrival, delay: arrival, easing: 'ease-out'});
      }
    });

    return {
      finished: Promise.allSettled(animations.map(animation => animation.finished)),
      clear() {
        for (const animation of animations) animation.cancel();
        layer.remove();
      }
    };
  }

  return {capture, play};
})();
