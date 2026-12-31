(() => {
  const hero = document.querySelector('.showcase');
  const greeter = hero.querySelector('.greeter');
  const speech = hero.querySelector('.speech');
  const photo = hero.querySelector('.resort-scene img');
  const pool = hero.querySelector('.pool');
  const context = pool.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cast = document.querySelector('.contact-cast');
  if (cast) setupCast(cast);
  if (!hero.animate || typeof blackGateTiming === 'undefined') return;

  function setupCast(stage) {
    // Each pair shares a spot. Times are seconds into a repeating scene.
    const duration = 14;
    const spots = [
      ['.faq-guide svg', 1.45, '.renter', 7.5],
      ['.bakery', .7, '.dentist', 8.9],
      ['.spa', 2.1, '.laundry', 8.2],
      ['.beach', .7, '.tracker', 7.5],
      ['.visitor', 0, '.grocer', 6.35]
    ];
    const effects = [];
    let visible = false;

    function loop(element, frames, delay = 0) {
      const animation = element.animate(frames, {
        delay: delay * 1000, duration: duration * 1000, iterations: Infinity, fill: 'both'
      });
      animation.pause();
      effects.push(animation);
    }

    function addPerson(selector, spot, enter, next) {
      // Reuse the actual gallery artwork and its gestures, without links or labels.
      const person = document.querySelector(selector).cloneNode(true);
      person.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      if (selector === '.faq-guide svg') {
        person.classList.add('guide');
        person.querySelector(':scope > circle')?.remove();
      }
      const position = document.createElement('div');
      position.style.setProperty('--spot', spot + 1);
      position.append(person);
      stage.append(position);

      const below = 'translateY(116%) scale(.88)';
      const up = 'translateY(0) scale(1)';
      const stay = next - enter;
      loop(position, [
        {offset: 0, transform: below, easing: 'cubic-bezier(.17,.78,.25,1)'},
        {offset: .42 / duration, transform: 'scale(.97,1.055)', easing: 'ease-in-out'},
        {offset: .63 / duration, transform: 'scale(1.02,.985)', easing: 'ease-out'},
        {offset: .81 / duration, transform: up},
        {offset: (stay - .65) / duration, transform: up, easing: 'ease-in'},
        {offset: (stay - .15) / duration, transform: below},
        {offset: 1, transform: below}
      ], enter);
      if (selector === '.visitor' && typeof blackGateTiming !== 'undefined') {
        for (const [part, curve] of [['arm', 'arm'], ['hand', 'wrist'], ['head', 'nod']]) {
          const gesture = blackGateTiming[curve].map(frame => ({
            ...frame, offset: (.3 + frame.offset * 10) / duration
          }));
          loop(person.querySelector('.visitor-' + part), [
            {transform: 'rotate(0deg)', offset: 0}, ...gesture,
            {transform: 'rotate(0deg)', offset: 1}
          ]);
        }
      }
    }

    function refreshCast() {
      const running = visible && !document.hidden && !reduced.matches;
      stage.classList.toggle('in-view', running);
      for (const effect of effects) {
        if (reduced.matches) effect.cancel();
        else if (running) effect.play();
        else effect.pause();
      }
    }

    for (const row of [0, 1]) {
      spots.forEach(([first, start, second, swap], index) => {
        if (row === 0) addPerson(first, index, start, swap);
        else addPerson(second, index, swap, duration + start);
      });
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refreshCast();
    }).observe(stage);
    reduced.addEventListener('change', refreshCast);
    document.addEventListener('visibilitychange', refreshCast);
    refreshCast();
  }

  const animations = [];
  const greeting = [];
  let inView = false;
  let paused = reduced.matches;
  let started = false;
  let frameId = 0;
  let elapsed = 0;
  let previousTime = 0;
  let holding = false;

  function animate(selector, keyframes, options) {
    const animation = hero.querySelector(selector).animate(keyframes, options);
    animation.pause();
    animations.push(animation);
    return animation;
  }

  // Map the pool in the 960 × 1200 photo through the same cover crop as the image.
  function fitWater() {
    const scale = Math.max(photo.clientWidth / 960, photo.clientHeight / 1200);
    const [left, top] = getComputedStyle(photo).objectPosition.split(' ').map(parseFloat);
    pool.style.left = (photo.clientWidth - 960 * scale) * left / 100 + 35 * scale + 'px';
    pool.style.top = (photo.clientHeight - 1200 * scale) * top / 100 + 652 * scale + 'px';
    pool.style.width = 840 * scale + 'px';
    pool.style.height = 112 * scale + 'px';
  }

  function drawWater(timestamp) {
    frameId = requestAnimationFrame(drawWater);
    if (!photo.naturalWidth || timestamp - previousTime < 50) return;
    if (previousTime) elapsed += Math.min(100, timestamp - previousTime);
    previousTime = timestamp;
    const seconds = elapsed / 1000;
    context.clearRect(0, 0, pool.width, pool.height);
    for (let y = 0; y < pool.height; y += 2) {
      const phase = y * .34 + seconds * 2.15;
      const shift = Math.sin(phase) * 2.9 + Math.sin(y * .7 - seconds * 1.5) * 1.7;
      context.drawImage(photo, 35 + shift, 652 + y, 840, 2, 0, y, 840, 2);
    }
  }

  function repeatEntrance(selector, keyframes, delay, duration, leaveAt) {
    const frames = keyframes.map((keyframe, index) => ({
      ...keyframe,
      offset: (delay + duration * index / (keyframes.length - 1)) / 10000
    }));
    const visible = keyframes.at(-1);
    const hidden = keyframes[0];
    const cycle = [
      {...hidden, offset: 0},
      ...frames,
      {...visible, offset: leaveAt, easing: 'cubic-bezier(.55,0,.8,.45)'},
      {...hidden, offset: leaveAt + .055},
      {...hidden, offset: 1}
    ];
    animate(selector, cycle, {duration: 10000, iterations: Infinity});
  }

  function start() {
    started = true;
    greeter.style.visibility = '';
    const loop = {duration: 10000, delay: 1330, iterations: Infinity};
    repeatEntrance('.greeter', blackGateTiming.appear, 950, 900, .876);
    repeatEntrance('.speech', blackGateTiming.speak, 1520, 800, .838);
    animate('.visitor-arm', blackGateTiming.arm, loop);
    animate('.visitor-hand', blackGateTiming.wrist, loop);
    animate('.visitor-head', blackGateTiming.nod, loop);
    animate('.visitor-eyes', [
      {transform: 'scaleY(1)', offset: 0},
      {transform: 'scaleY(.09)', offset: .015},
      {transform: 'scaleY(1)', offset: .035},
      {transform: 'scaleY(1)', offset: 1}
    ], {duration: 4300, delay: 2900, iterations: Infinity});
    animate('.visitor-smile', [1, .35, .95, .45, 1.1, .55, 1].map((scale, i) => ({
      transform: 'scaleY(' + scale + ')', offset: i * .013
    })).concat({transform: 'scaleY(1)', offset: 1}), {...loop, delay: 1570});
    animate('.wave-lines', [
      {opacity: 0, offset: 0}, {opacity: 1, offset: .025}, {opacity: 0, offset: .18},
      {opacity: 0, offset: .52}, {opacity: 1, offset: .555}, {opacity: 0, offset: .63}, {opacity: 0}
    ], loop);
    greeting.push(...animations);
    animate('.resort-scene', blackGateTiming.camera, {duration: 15000, iterations: Infinity});
    if (context) {
      context.beginPath();
      context.moveTo(163, 31);
      context.lineTo(795, 20);
      context.lineTo(804, 79);
      context.lineTo(235, 98);
      context.lineTo(205, 81);
      context.closePath();
      context.clip();
      fitWater();
      new ResizeObserver(fitWater).observe(photo);
    }
  }

  function refresh() {
    const running = inView && !document.hidden && !paused;
    if (running && !started) start();
    for (const effect of animations) {
      if (effect.playState === 'finished') continue;
      if (running && !(holding && greeting.includes(effect))) effect.play();
      else effect.pause();
    }
    cancelAnimationFrame(frameId);
    previousTime = 0;
    if (running && context) frameId = requestAnimationFrame(drawWater);
  }

  function showMessage() {
    // Keep all the character's joints in sync if focus arrives during an entrance or exit.
    const position = greeting[0]?.currentTime % 10000;
    if (position < 2320 || position > 8380) {
      greeting.forEach(effect => { effect.currentTime = 3200; });
    }
  }

  function holdGreeting() {
    holding = speech.matches(':hover, :focus-visible');
    if (holding) showMessage();
    refresh();
  }

  function setPaused(value) {
    paused = value;
    refresh();
    if (paused) showMessage();
    if (!started) greeter.style.visibility = paused ? '' : 'hidden';
  }

  if (!paused) greeter.style.visibility = 'hidden';
  speech.addEventListener('focus', holdGreeting);
  speech.addEventListener('blur', holdGreeting);
  speech.addEventListener('pointerenter', holdGreeting);
  speech.addEventListener('pointerleave', holdGreeting);
  reduced.addEventListener('change', event => setPaused(event.matches));
  document.addEventListener('visibilitychange', refresh);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    refresh();
  }).observe(hero);

  // Keep off-screen sections readable even with scripts disabled or reduced motion.
  if (!reduced.matches) {
    const reveals = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveals.unobserve(entry.target);
        if (paused) continue;
        entry.target.animate([
          {opacity: .4, transform: 'translateY(14px)'},
          {opacity: 1, transform: 'translateY(0)'}
        ], {duration: 550, easing: 'cubic-bezier(.2,.75,.2,1)'});
      }
    });
    document.querySelectorAll('.sketch, .types li, .gallery-top, .apps article, .steps li, .answers, form')
      .forEach(element => reveals.observe(element));
  }
})();
