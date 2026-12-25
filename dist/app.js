(() => {
  'use strict';
  const dishes = [
    {name: 'Paneer Tikka', category: 'FROM THE TANDOOR', description: 'A little char. A little spice. A whole lot of soul.'},
    {name: 'Dal Makhani', category: 'COMFORT IN A BOWL', description: 'Rich, buttery, and worth the last piece of naan.'},
    {name: 'Garlic Butter Naan', category: 'FRESH FROM THE TANDOOR', description: 'Golden from the tandoor. Made to be torn and shared.'}
  ];
  const scene = document.querySelector('.table-scene');
  const table = document.querySelector('.glass-table');
  const wheel = document.querySelector('#glass-wheel');
  const selectors = [...document.querySelectorAll('[data-select-dish]')];
  let current = 0;
  let rotation = 0;
  let drag = null;

  function placeDishes() {
    const diameter = table.offsetWidth;
    const radius = diameter * .3125;
    const focusAngle = -140 * Math.PI / 180;
    // Let the mobile composition centre the selected plate at every table size.
    table.style.setProperty('--focus-x', `${diameter / 2 + Math.cos(focusAngle) * radius}px`);
    table.style.setProperty('--focus-y', `${diameter / 2 + Math.sin(focusAngle) * radius}px`);
    document.querySelectorAll('.table-dish').forEach((dish, index) => {
      const theta = (-140 + index * 120) * Math.PI / 180;
      dish.style.left = `${diameter / 2 + Math.cos(theta) * radius}px`;
      dish.style.top = `${diameter / 2 + Math.sin(theta) * radius}px`;
      dish.style.setProperty('--dish-turn', `${index * 120}deg`);
    });
  }

  function selectDish(index, direction) {
    const next = ((index % dishes.length) + dishes.length) % dishes.length;
    let difference = next - current;
    if (direction === 1 && difference <= 0) difference += dishes.length;
    else if (direction === -1 && difference >= 0) difference -= dishes.length;
    else if (!direction) {
      if (difference > 1) difference -= dishes.length;
      if (difference < -1) difference += dishes.length;
    }
    rotation -= difference * 120;
    current = next;
    wheel.style.transition = '';
    wheel.style.transform = `rotate(${rotation}deg)`;
    const dish = dishes[current];
    document.querySelector('#dish-title').textContent = dish.name;
    document.querySelector('#dish-category').textContent = dish.category;
    document.querySelector('#dish-description').textContent = dish.description;
    document.querySelector('#dish-count').textContent = String(current + 1).padStart(2, '0');
    selectors.forEach((button, index) => {
      button.classList.toggle('is-active', index === current);
      button.setAttribute('aria-pressed', String(index === current));
    });
    document.querySelectorAll('.table-dish').forEach((item, index) => item.setAttribute('aria-hidden', String(index !== current)));
  }

  document.querySelector('#next-dish').addEventListener('click', () => selectDish(current + 1, 1));
  document.querySelector('#previous-dish').addEventListener('click', () => selectDish(current - 1, -1));
  selectors.forEach(button => button.addEventListener('click', () => selectDish(Number(button.dataset.selectDish))));
  scene.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      selectDish(current + direction, direction);
    }
    if (event.key === 'Home') { event.preventDefault(); selectDish(0); }
    if (event.key === 'End') { event.preventDefault(); selectDish(dishes.length - 1); }
  });
  scene.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = {x: event.clientX, y: event.clientY, delta: 0, active: false, sensitivity: event.pointerType === 'touch' ? .34 : .25};
    scene.setPointerCapture(event.pointerId);
  });
  scene.addEventListener('pointermove', event => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.active && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
      drag = null;
      if (scene.hasPointerCapture(event.pointerId)) scene.releasePointerCapture(event.pointerId);
      return;
    }
    if (Math.abs(dx) > 7) drag.active = true;
    if (!drag.active) return;
    drag.delta = Math.max(-115, Math.min(115, dx * drag.sensitivity));
    wheel.style.transition = 'none';
    wheel.style.transform = `rotate(${rotation + drag.delta}deg)`;
  });
  function finishDrag(event, cancelled = false) {
    if (!drag) return;
    const delta = drag.delta;
    drag = null;
    if (scene.hasPointerCapture(event.pointerId)) scene.releasePointerCapture(event.pointerId);
    if (!cancelled && Math.abs(delta) > 12) {
      const direction = delta < 0 ? 1 : -1;
      selectDish(current + direction, direction);
    } else selectDish(current);
  }
  scene.addEventListener('pointerup', event => finishDrag(event));
  scene.addEventListener('pointercancel', event => finishDrag(event, true));
  window.addEventListener('resize', placeDishes);
  if ('ResizeObserver' in window) new ResizeObserver(placeDishes).observe(table);
  placeDishes();
  selectDish(0);

  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');
  function closeMobileNav() {
    mobileNav.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  }
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    mobileNav.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMobileNav));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMobileNav(); });

  document.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.category;
    document.querySelector('#featured-dishes').classList.toggle('is-filtered', category !== 'all');
    document.querySelectorAll('[data-category]').forEach(tab => {
      const active = tab === button;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-menu-category]').forEach(card => {
      card.hidden = category !== 'all' && card.dataset.menuCategory !== category;
      card.classList.add('revealed');
    });
  }));
  document.querySelectorAll('[data-show-dish]').forEach(button => button.addEventListener('click', () => {
    selectDish(Number(button.dataset.showDish));
    scene.focus({preventScroll: true});
    document.querySelector('#the-table').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }));

  const menu = {
    tandoor: [
      ['Paneer Tikka', 'Spiced paneer, roasted peppers, and that unmistakable tandoor char.'],
      ['Aachari Paneer Tikka', 'A tangy, pickle-spiced twist on a tandoori favourite.'],
      ['Dahi Ke Kebab', 'Soft hung-curd kebabs with a delicately crisp finish.'],
      ['Tandoori Platter', 'A sharing selection of paneer, soya chaap, mushrooms, kebab, and stuffed potatoes.']
    ],
    curries: [
      ['Dal Makhani', 'Black lentils in a rich, creamy gravy. An invitation to order more naan.'],
      ['Paneer Butter Masala', 'Paneer in a buttery tomato gravy, full of familiar comfort.'],
      ['Dal Tadka', 'Yellow lentils finished with a fragrant tempering.'],
      ['Kadhai Paneer', 'Paneer, capsicum, and warming spices.']
    ],
    naan: [
      ['Garlic Butter Naan', 'Fresh from the tandoor, brushed with butter and garlic.'],
      ['Cheese Garlic Butter Naan', 'A generous cheese and garlic filling in warm tandoor-baked bread.'],
      ['Paneer & Cheese Naan', 'A signature stuffed naan with vegetables, paneer, and cheese.'],
      ['Aloo Pyaaz Naan', 'The comforting combination of potato and onion.']
    ],
    sweet: [
      ['Gulab Jamun', 'A sweet, syrup-soaked finish to a generous meal.'],
      ['Ice Cream', 'Something cool to end on a sweet note.']
    ]
  };
  function renderMenu(category) {
    const container = document.querySelector('#dialog-menu-items');
    container.replaceChildren(...menu[category].map(([name, description]) => {
      const article = document.createElement('article');
      article.className = 'dialog-menu-item';
      const title = document.createElement('h3');
      title.textContent = name;
      const paragraph = document.createElement('p');
      paragraph.textContent = description;
      const veg = document.createElement('span');
      veg.className = 'veg-symbol';
      veg.setAttribute('aria-label', 'Vegetarian');
      article.append(title, paragraph, veg);
      return article;
    }));
    document.querySelectorAll('[data-dialog-category]').forEach(button => {
      const active = button.dataset.dialogCategory === category;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  const menuDialog = document.querySelector('#menu-dialog');
  document.querySelectorAll('[data-open-menu]').forEach(button => button.addEventListener('click', () => { renderMenu('tandoor'); menuDialog.showModal(); }));
  document.querySelectorAll('[data-dialog-category]').forEach(button => button.addEventListener('click', () => renderMenu(button.dataset.dialogCategory)));
  document.querySelector('#about-concept').addEventListener('click', () => document.querySelector('#concept-dialog').showModal());
  document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  }));

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js-ready');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
    }), {threshold: .08});
    document.querySelectorAll('.reveal').forEach(item => observer.observe(item));
  }
  document.querySelector('#copyright-year').textContent = new Date().getFullYear();
})();
