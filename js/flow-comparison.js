(() => {
  const comparison = document.querySelector('#flow-comparison');
  if (!comparison) return;

  const product = document.querySelector('#product-intro');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (product) {
    let revealFrame;
    function revealProduct() {
      const viewport = window.innerHeight;
      const top = comparison.getBoundingClientRect().bottom;
      const progress = motion.matches ? 1 : Math.max(0, Math.min(1, (.92 * viewport - top) / (.42 * viewport)));
      product.style.setProperty('--reveal-opacity', progress);
      product.style.setProperty('--reveal-offset', (1 - progress) * 22 + 'px');
    }
    function scheduleReveal() {
      cancelAnimationFrame(revealFrame);
      revealFrame = requestAnimationFrame(revealProduct);
    }
    revealProduct();
    product.classList.add('reveal-on-scroll');
    window.addEventListener('scroll', scheduleReveal, {passive: true});
    window.addEventListener('resize', scheduleReveal);
    motion.addEventListener('change', scheduleReveal);
  }

  if ('IntersectionObserver' in window && !motion.matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.classList.add('section-revealed');
        reveal.unobserve(target);
      }
    }, {rootMargin: '0px 0px -7% 0px'});

    const sections = document.querySelectorAll('#detail-cuts, .overview-video, #experience, #guide, #specs');
    for (const section of sections) {
      section.classList.add('section-reveal');
      reveal.observe(section);
    }
  }

  const svgNS = 'http://www.w3.org/2000/svg';
  const project = (x, z, height = 0) => [70 + x * 32 + z * 9, 42 + z * 19 - height * 29];
  const point = ([x, z, y]) => project(x, z, y).join(',');
  const polygon = (points, fill, extra = '') =>
    '<polygon points="' + points.map(point).join(' ') + '" fill="' + fill + '" ' + extra + '/>';
  const line = (a, b, attributes) =>
    '<line x1="' + project(...a)[0] + '" y1="' + project(...a)[1] + '" x2="' + project(...b)[0] + '" y2="' + project(...b)[1] + '" ' + attributes + '/>';

  function figure(color) {
    return '<ellipse cy="0" rx="7" ry="2.8" fill="#201833" opacity=".18"/>' +
      '<g class="flow-body" stroke="' + color + '" stroke-width="3" stroke-linecap="round">' +
      '<path class="flow-legs" d="M-2-11L-4-1M2-11L4-1" fill="none"/>' +
      '<path d="M-4-20L-6-12M4-20L6-12" fill="none"/>' +
      '<rect x="-4.6" y="-23" width="9.2" height="13" rx="3" fill="' + color + '" stroke="none"/>' +
      '<circle cx="0" cy="-27" r="4" fill="' + color + '" stroke="none"/></g>';
  }

  function divider(x) {
    const z = 4;
    const panel = (left, right) => polygon(
      [[left,z,.73],[right,z,.73],[right,z,2.04],[left,z,2.04]],
      '#bc8ad9', 'stroke="#f8c6ef" stroke-width="2"'
    );
    const [px, py] = project(x,z);
    return panel(x-.53,x-.10) + panel(x+.10,x+.53) +
      '<ellipse cx="' + px + '" cy="' + py + '" rx="5" ry="2.5" fill="#fff"/>' +
      line([x,z,0],[x,z,2.13], 'stroke="#ffffff" stroke-width="5" stroke-linecap="round"');
  }

  const scenes = Array.from(comparison.querySelectorAll('[data-flow-scene]'), svg => {
    const installed = svg.dataset.flowScene === 'after';
    const accent = installed ? '#2f786e' : '#a54959';
    const floor = polygon([[0,0],[11,0],[11,8],[0,8]],'#eee8f5');
    const lane = polygon([[0,4.35],[11,4.35],[11,8],[0,8]], installed ? '#e0f1eb' : '#f4e2e6');
    const stage = polygon([[4,.35],[7,.35],[7,1.45],[4,1.45]],'#523278') +
      polygon([[4,.35,1.05],[7,.35,1.05],[7,.35,0],[4,.35,0]],'#7b53b1') +
      line([4,.35,1.1],[7,.35,1.1],'stroke="#d8aafa" stroke-width="3"');
    const fence = installed ? Array.from({length: 8}, (_, i) => divider(1.16 + i * 1.22)).join('') : '';
    const audiencePositions = installed
      ? Array.from({length: 6}, (_, i) => [3.07 + i * 1.22, 2.65])
      : [[3.52,1.94],[4.47,2.20],[5.18,1.72],[6.02,2.51],[6.81,1.92],[7.48,2.56],
         [3.54,5.76],[4.12,6.12],[4.64,5.46],[5.13,6.33],[5.63,5.72],[6.13,6.24],[6.70,5.67],[7.21,6.16]];
    const watchers = audiencePositions.map(([x,z], i) => ({
      depth: z,
      markup: '<g transform="translate(' + project(x,z).join(' ') + ')">' +
        figure(!installed && i >= 6 ? '#a54959' : '#665083') + '</g>'
    })).sort((a,b) => a.depth - b.depth);
    const behindDivider = watchers.filter(watcher => watcher.depth < 4).map(watcher => watcher.markup).join('');
    const inPassage = watchers.filter(watcher => watcher.depth >= 4).map(watcher => watcher.markup).join('');
    const routePoints = installed
      ? [[.3,6.38],[10.7,6.38]] : [[.3,6.38],[3.18,6.38],[4.34,7.35],[6.7,7.35],[8,6.38],[10.7,6.38]];
    const route = '<polyline points="' + routePoints.map(point).join(' ') +
      '" fill="none" stroke="' + accent + '" stroke-width="2" stroke-dasharray="5 5" opacity=".72"/>';
    const sight = line([5.1,6.05,1.03], installed ? [5.25,4,1.42] : [5.5,.5,1.05],
      'stroke="' + accent + '" stroke-width="1.7" stroke-dasharray="3 4"');
    const [sx,sy] = project(5.25,4,1.42);
    const stop = installed ? '<circle cx="' + sx + '" cy="' + sy + '" r="4" fill="' + accent +
      '"/><path d="M' + (sx-2) + ' ' + sy + 'h4" stroke="white" stroke-width="1.2"/>' : '';
    const [lx,ly] = project(5.5,.3,1.26);
    svg.innerHTML = floor + lane + stage + '<text x="' + lx + '" y="' + ly +
      '" text-anchor="middle" class="flow-stage-label">공연 무대</text>' + route +
      behindDivider + fence + sight + stop + inPassage;
    const walkers = Array.from({length: installed ? 4 : 7}, (_, i) => {
      const person = document.createElementNS(svgNS, 'g');
      person.innerHTML = figure(installed ? '#275f59' : i >= 4 ? '#363158' : '#534664');
      svg.append(person);
      return {person, body: person.querySelector('.flow-body'), legs: person.querySelector('.flow-legs')};
    });
    return {installed, walkers};
  });

  const toggle = comparison.querySelector('[data-flow-toggle]');
  let playing = !motion.matches;
  let last;
  let elapsed = 0;
  let frame;
  function draw(time) {
    for (const {installed, walkers} of scenes) {
      walkers.forEach(({person, body, legs}, i) => {
        const insideCrowd = !installed && i >= 4;
        const progress = insideCrowd
          ? (time / 13000 + (i - 4) / 3) % 1
          : (time / (installed ? 5700 : 10100) + i / 4) % 1;
        // Spend more time beside the people standing in the passage.
        const distance = installed ? progress : progress < .26 ? progress * 1.3
          : progress < .71 ? .338 + (progress - .26) * .55
          : .5855 + (progress - .71) * (.4145 / .29);
        const x = insideCrowd ? 2.65 + 5.15 * (i === 5 ? 1 - progress : progress)
          : .35 + 10.3 * distance;
        const detour = Math.max(0, Math.min(1, (x-3.18)/1.16, (8-x)/1.3));
        const z = insideCrowd ? 5.62 + .29 * Math.sin(x * 2.9 + i)
          : 6.38 + (installed ? 0 : .97 * detour);
        const [px,py] = project(x,z);
        const stride = time === 0 ? 0 : Math.sin(time / (installed ? 105 : 165) + i);
        person.setAttribute('transform', 'translate(' + px + ' ' + py + ')');
        person.setAttribute('opacity', Math.min(1, progress * 12, (1-progress)*12).toFixed(2));
        body.setAttribute('transform', 'translate(0 ' + (-Math.abs(stride)*1.2) + ')');
        legs.setAttribute('d', 'M-2-11L' + (-3-stride*2) + '-1M2-11L' + (3+stride*2) + '-1');
      });
    }
  }

  function animate(now) {
    if (last !== undefined) elapsed += Math.min(50, now - last);
    last = now;
    draw(elapsed);
    frame = requestAnimationFrame(animate);
  }
  function update() {
    cancelAnimationFrame(frame);
    last = undefined;
    toggle.textContent = playing ? '모션 일시정지' : '모션 재생';
    if (playing) frame = requestAnimationFrame(animate);
  }
  toggle.addEventListener('click', () => { playing = !playing; update(); });
  motion.addEventListener('change', event => { playing = !event.matches; update(); });
  draw(0);
  update();
})();
