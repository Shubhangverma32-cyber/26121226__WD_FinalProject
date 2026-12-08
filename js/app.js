(function () {
  'use strict';

  var DATA = window.GREAT_SAGAR_DATA;
  if (!DATA) return;

  var RESTAURANT_INFO = DATA.RESTAURANT_INFO;
  var MENU_CATEGORIES = DATA.MENU_CATEGORIES;
  var MENU_ITEMS = DATA.MENU_ITEMS;
  var FLOATING_DISH_IDS = DATA.FLOATING_DISH_IDS;
  var HERITAGE_STORY = DATA.HERITAGE_STORY;
  var TESTIMONIALS = DATA.TESTIMONIALS;

  // ---------------------------------------------------------------------------
  // Utilities
  // ---------------------------------------------------------------------------
  function $(id) {
    return document.getElementById(id);
  }

  function formatINR(num) {
    return '₹' + Number(num || 0).toLocaleString('en-IN');
  }

  function getTodayIso() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, '0');
    var d = String(now.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function getDayOfWeekFromIso(dateStr) {
    if (!dateStr) return null;
    var parts = dateStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    var date = new Date(parts[0], parts[1] - 1, parts[2]);
    return date.getDay(); // 0 = Sunday, 6 = Saturday
  }

  function getSambhajinagarTime() {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }).format(new Date());
    } catch (_) {
      return 'Open Daily';
    }
  }

  function createDietMark(isVeg) {
    var mark = document.createElement('span');
    mark.className = 'diet-mark' + (isVeg ? ' diet-mark--veg' : '');
    mark.setAttribute('aria-hidden', 'true');
    var dot = document.createElement('span');
    dot.className = 'diet-mark__dot';
    mark.appendChild(dot);
    return mark;
  }

  function createSvgIcon(pathMarkup, width, height, strokeColor) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(width || 14));
    svg.setAttribute('height', String(height || 14));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', strokeColor || 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = pathMarkup;
    return svg;
  }

  // ---------------------------------------------------------------------------
  // Shared Application State
  // ---------------------------------------------------------------------------
  var state = {
    tray: [], // Array of { dish, quantity }
    drawerOpen: false,
    orderMode: 'Dine-In Pre-Order',
    drawerCustomerName: '',
    drawerCustomerPhone: '',
    inspectedDish: null,

    // Orbital Showcase
    orbitalCategory: 'All',
    orbitPaused: false,
    hoverPaused: false,
    zeroGravity: false,
    draggingId: null,
    isCompactViewport: window.innerWidth < 768,

    // Menu Filters
    menuCategory: 'All',
    vegOnly: false,
    searchQuery: '',

    // Bulk & Party Calculator
    eventType: 'Family Gathering',
    guestCount: 35,
    biryaniKg: 8,
    biryaniProtein: 'Chicken',
    includeStarters: true,
    includeGravyBreads: true,
    includeDessert: false,

    // Booking Assistant
    bookingType: 'table',
    bookingDate: getTodayIso(),
    confirmedRef: null,
  };

  // ---------------------------------------------------------------------------
  // 1. Live IST Clock & Dismissible Weekend Rush Advisory
  // ---------------------------------------------------------------------------
  function initTopTelemetryAndBanner() {
    var clockEl = $('ist-clock');
    var updateClock = function () {
      if (clockEl) {
        clockEl.textContent = getSambhajinagarTime() + ' IST';
      }
    };
    updateClock();
    window.setInterval(updateClock, 1000);

    var rushBanner = $('rush-banner');
    var dismissBtn = $('dismiss-rush-btn');
    if (dismissBtn && rushBanner) {
      dismissBtn.addEventListener('click', function () {
        rushBanner.classList.add('hidden');
      });
    }

    var footerYear = $('footer-year');
    if (footerYear) {
      footerYear.textContent = String(new Date().getFullYear());
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Order Inquiry Tray & Drawer Management
  // ---------------------------------------------------------------------------
  function getTotalTrayItems() {
    return state.tray.reduce(function (sum, entry) {
      return sum + entry.quantity;
    }, 0);
  }

  function getTrayQty(dishId) {
    var found = state.tray.find(function (entry) {
      return entry.dish.id === dishId;
    });
    return found ? found.quantity : 0;
  }

  function addToTray(dish) {
    var existing = state.tray.find(function (entry) {
      return entry.dish.id === dish.id;
    });
    if (existing) {
      existing.quantity += 1;
    } else {
      state.tray.push({ dish: dish, quantity: 1 });
    }
    syncTrayUI();
  }

  function updateTrayQuantity(dishId, delta) {
    state.tray = state.tray
      .map(function (entry) {
        if (entry.dish.id === dishId) {
          return { dish: entry.dish, quantity: entry.quantity + delta };
        }
        return entry;
      })
      .filter(function (entry) {
        return entry.quantity > 0;
      });
    syncTrayUI();
  }

  function removeFromTray(dishId) {
    state.tray = state.tray.filter(function (entry) {
      return entry.dish.id !== dishId;
    });
    syncTrayUI();
  }

  function clearTray() {
    state.tray = [];
    syncTrayUI();
  }

  function buildTraySummaryMessage() {
    var subtotal = state.tray.reduce(function (sum, entry) {
      return sum + entry.dish.price * entry.quantity;
    }, 0);

    var lines = state.tray.map(function (entry) {
      return (
        '• ' +
        entry.quantity +
        'x ' +
        entry.dish.name +
        ' (' +
        entry.dish.unit +
        ') — ' +
        formatINR(entry.dish.price * entry.quantity)
      );
    });

    var parts = [
      'Hello Great Sagar Restaurant, I would like to place an Order Inquiry:',
      'Mode: ' + state.orderMode,
    ];
    if (state.drawerCustomerName.trim()) {
      parts.push('Name: ' + state.drawerCustomerName.trim());
    }
    if (state.drawerCustomerPhone.trim()) {
      parts.push('Phone: ' + state.drawerCustomerPhone.trim());
    }
    parts.push('');
    parts.push('Items:');
    Array.prototype.push.apply(parts, lines);
    parts.push('');
    parts.push('Estimated Subtotal: ' + formatINR(subtotal));

    return {
      text: parts.join('\n'),
      subtotal: subtotal,
    };
  }

  function updateTraySummaryLinks() {
    var subtotalEl = $('drawer-subtotal');
    var waLinkEl = $('drawer-whatsapp-link');
    var summary = buildTraySummaryMessage();
    if (subtotalEl) {
      subtotalEl.textContent = formatINR(summary.subtotal);
    }
    if (waLinkEl) {
      waLinkEl.href =
        'https://wa.me/' +
        RESTAURANT_INFO.phonePrimaryRaw +
        '?text=' +
        encodeURIComponent(summary.text);
    }
  }

  function renderDrawer() {
    var bodyEl = $('drawer-body');
    var footerEl = $('drawer-footer');
    if (!bodyEl || !footerEl) return;

    bodyEl.innerHTML = '';

    if (state.tray.length === 0) {
      footerEl.classList.add('hidden');
      var emptyWrap = document.createElement('div');
      emptyWrap.style.cssText =
        'padding: 4rem 0; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 0.75rem;';

      var h = document.createElement('p');
      h.className = 'font-display';
      h.style.cssText = 'font-size: 1.5rem; font-weight: 600; color: #24120B;';
      h.textContent = 'Your inquiry tray is empty';

      var desc = document.createElement('p');
      desc.style.cssText =
        'font-size: 0.875rem; color: rgba(36,18,11,0.72); line-height: 1.5; max-width: 20rem;';
      desc.textContent =
        'Add Signature Chicken Biryani, Tandoor starters, or Family Packs from the menu to build your inquiry.';

      var browseBtn = document.createElement('button');
      browseBtn.type = 'button';
      browseBtn.className = 'btn-solid-dark';
      browseBtn.style.marginTop = '0.5rem';
      browseBtn.textContent = 'Browse Menu';
      browseBtn.addEventListener('click', closeDrawer);

      emptyWrap.appendChild(h);
      emptyWrap.appendChild(desc);
      emptyWrap.appendChild(browseBtn);
      bodyEl.appendChild(emptyWrap);
      return;
    }

    footerEl.classList.remove('hidden');

    // Mode Selector
    var modeWrap = document.createElement('div');
    modeWrap.style.cssText = 'display: flex; flex-direction: column; gap: 0.4rem;';

    var modeLabel = document.createElement('span');
    modeLabel.style.cssText = 'font-size: 0.75rem; font-weight: 600; color: rgba(36,18,11,0.75);';
    modeLabel.textContent = 'Order Preference';
    modeWrap.appendChild(modeLabel);

    var modeGrid = document.createElement('div');
    modeGrid.className = 'mode-grid';
    ['Dine-In Pre-Order', 'Takeaway Pickup', 'Bulk Delivery'].forEach(function (mode) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mode-btn' + (state.orderMode === mode ? ' is-active' : '');
      btn.textContent = mode;
      btn.addEventListener('click', function () {
        state.orderMode = mode;
        renderDrawer();
      });
      modeGrid.appendChild(btn);
    });
    modeWrap.appendChild(modeGrid);
    bodyEl.appendChild(modeWrap);

    // Items List
    var listEl = document.createElement('ul');
    listEl.style.cssText =
      'list-style: none; margin: 0; padding: 0 1rem; border-radius: 0.75rem; background-color: #FFFFFF; border: 1px solid rgba(36,18,11,0.1);';

    state.tray.forEach(function (entry, idx) {
      var dish = entry.dish;
      var qty = entry.quantity;
      var li = document.createElement('li');
      li.style.cssText =
        'padding: 0.9rem 0; display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem;' +
        (idx > 0 ? ' border-top: 1px solid rgba(36,18,11,0.08);' : '');

      var info = document.createElement('div');
      info.style.cssText = 'min-width: 0; display: flex; flex-direction: column; gap: 0.2rem;';

      var title = document.createElement('p');
      title.style.cssText =
        'font-size: 0.875rem; font-weight: 600; color: #24120B; line-height: 1.35;';
      title.textContent = dish.name;

      var priceLine = document.createElement('p');
      priceLine.className = 'tabular-nums';
      priceLine.style.cssText = 'font-size: 0.75rem; color: rgba(36,18,11,0.62);';
      priceLine.textContent =
        formatINR(dish.price) + ' × ' + qty + ' = ' + formatINR(dish.price * qty);

      info.appendChild(title);
      info.appendChild(priceLine);

      var controls = document.createElement('div');
      controls.style.cssText = 'display: flex; align-items: center; gap: 0.35rem; flex-shrink: 0;';

      var decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.setAttribute('aria-label', 'Decrease ' + dish.name);
      decBtn.style.cssText =
        'padding: 0.35rem; border-radius: 0.35rem; border: 1px solid rgba(36,18,11,0.18); background: #FFFFFF; color: #24120B; cursor: pointer; display: inline-flex;';
      decBtn.appendChild(createSvgIcon('<path d="M5 12h14"></path>', 12, 12));
      decBtn.addEventListener('click', function () {
        updateTrayQuantity(dish.id, -1);
      });

      var qtyLabel = document.createElement('span');
      qtyLabel.className = 'tabular-nums';
      qtyLabel.style.cssText =
        'font-size: 0.75rem; font-weight: 700; width: 1.35rem; text-align: center;';
      qtyLabel.textContent = String(qty);

      var incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.setAttribute('aria-label', 'Increase ' + dish.name);
      incBtn.style.cssText =
        'padding: 0.35rem; border-radius: 0.35rem; border: 1px solid rgba(36,18,11,0.18); background: #FFFFFF; color: #24120B; cursor: pointer; display: inline-flex;';
      incBtn.appendChild(createSvgIcon('<path d="M5 12h14"></path><path d="M12 5v14"></path>', 12, 12));
      incBtn.addEventListener('click', function () {
        updateTrayQuantity(dish.id, 1);
      });

      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.setAttribute('aria-label', 'Remove ' + dish.name);
      rmBtn.style.cssText =
        'padding: 0.35rem; border: 0; background: transparent; color: rgba(155,44,31,0.75); cursor: pointer; margin-left: 0.15rem; display: inline-flex;';
      rmBtn.appendChild(
        createSvgIcon(
          '<path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>',
          14,
          14
        )
      );
      rmBtn.addEventListener('click', function () {
        removeFromTray(dish.id);
      });

      controls.appendChild(decBtn);
      controls.appendChild(qtyLabel);
      controls.appendChild(incBtn);
      controls.appendChild(rmBtn);

      li.appendChild(info);
      li.appendChild(controls);
      listEl.appendChild(li);
    });
    bodyEl.appendChild(listEl);

    // Optional Contact Fields
    var contactRow = document.createElement('div');
    contactRow.style.cssText = 'display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem;';

    var nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.value = state.drawerCustomerName;
    nameInput.placeholder = 'Your name (optional)';
    nameInput.setAttribute('aria-label', 'Your name');
    nameInput.className = 'field-input';
    nameInput.style.cssText = 'background-color: #FFFFFF; font-size: 0.75rem; padding: 0.55rem 0.75rem;';
    nameInput.addEventListener('input', function (e) {
      state.drawerCustomerName = e.target.value;
      updateTraySummaryLinks();
    });

    var phoneInput = document.createElement('input');
    phoneInput.type = 'tel';
    phoneInput.value = state.drawerCustomerPhone;
    phoneInput.placeholder = 'Phone (optional)';
    phoneInput.setAttribute('aria-label', 'Phone number');
    phoneInput.className = 'field-input tabular-nums';
    phoneInput.style.cssText = 'background-color: #FFFFFF; font-size: 0.75rem; padding: 0.55rem 0.75rem;';
    phoneInput.addEventListener('input', function (e) {
      state.drawerCustomerPhone = e.target.value;
      updateTraySummaryLinks();
    });

    contactRow.appendChild(nameInput);
    contactRow.appendChild(phoneInput);
    bodyEl.appendChild(contactRow);

    updateTraySummaryLinks();
  }

  function syncTrayUI() {
    var count = getTotalTrayItems();
    var heroCount = $('hero-tray-count');
    var menuCount = $('menu-tray-count');
    if (heroCount) heroCount.textContent = String(count);
    if (menuCount) menuCount.textContent = String(count);

    renderMenuGrid();
    if (state.drawerOpen) {
      renderDrawer();
    }
  }

  function openDrawer() {
    state.drawerOpen = true;
    var drawer = $('inquiry-drawer');
    if (drawer) {
      drawer.classList.remove('hidden');
    }
    renderDrawer();
  }

  function closeDrawer() {
    state.drawerOpen = false;
    var drawer = $('inquiry-drawer');
    if (drawer) {
      drawer.classList.add('hidden');
    }
  }

  function initDrawerControls() {
    var heroBtn = $('hero-tray-btn');
    var menuBtn = $('menu-tray-btn');
    var closeBtn = $('drawer-close-btn');
    var drawerBackdrop = $('inquiry-drawer');
    var clearBtn = $('drawer-clear-btn');
    var copyBtn = $('drawer-copy-btn');

    if (heroBtn) heroBtn.addEventListener('click', openDrawer);
    if (menuBtn) menuBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (drawerBackdrop) {
      drawerBackdrop.addEventListener('click', function (e) {
        if (e.target === drawerBackdrop) closeDrawer();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        clearTray();
      });
    }
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var summary = buildTraySummaryMessage().text;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(summary)
            .then(function () {
              copyBtn.textContent = 'Copied Summary';
              window.setTimeout(function () {
                copyBtn.textContent = 'Copy Summary';
              }, 2000);
            })
            .catch(function () {});
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Dish Inspection Modal & Heritage Lightbox Modal
  // ---------------------------------------------------------------------------
  function openDishModal(dish) {
    state.inspectedDish = dish;
    var modal = $('dish-modal');
    if (!modal) return;

    var img = $('dish-modal-img');
    if (img) {
      img.src = dish.image;
      img.alt = dish.name;
      img.style.objectPosition = dish.imageFocus || 'center';
    }
    if ($('dish-modal-cat')) $('dish-modal-cat').textContent = dish.category;

    var dietEl = $('dish-modal-diet');
    if (dietEl) {
      dietEl.innerHTML = '';
      dietEl.appendChild(createDietMark(dish.isVeg));
      var labelSpan = document.createElement('span');
      labelSpan.textContent = dish.isVeg ? 'Veg' : 'Non-Veg';
      dietEl.appendChild(labelSpan);
    }

    var priceEl = $('dish-modal-price');
    if (priceEl) {
      priceEl.innerHTML = '';
      priceEl.appendChild(document.createTextNode(formatINR(dish.price) + ' '));
      var unitSpan = document.createElement('span');
      unitSpan.style.cssText = 'font-size: 0.75rem; font-weight: 400; color: rgba(36,18,11,0.65);';
      unitSpan.textContent = '/ ' + dish.unit;
      priceEl.appendChild(unitSpan);
    }

    if ($('dish-modal-title')) $('dish-modal-title').textContent = dish.name;
    if ($('dish-modal-desc')) $('dish-modal-desc').textContent = dish.description;
    if ($('dish-modal-spice')) $('dish-modal-spice').textContent = dish.spiceLevel;
    if ($('dish-modal-prep')) $('dish-modal-prep').textContent = dish.prepTime;
    if ($('dish-modal-pairing')) $('dish-modal-pairing').textContent = dish.pairingNote;

    modal.setAttribute('aria-label', dish.name);
    modal.classList.remove('hidden');
  }

  function closeDishModal() {
    state.inspectedDish = null;
    var modal = $('dish-modal');
    if (modal) modal.classList.add('hidden');
  }

  function openLightboxModal(src, title, caption) {
    var modal = $('lightbox-modal');
    if (!modal) return;
    var img = $('lightbox-img');
    if (img) {
      img.src = src;
      img.alt = title;
    }
    if ($('lightbox-title')) $('lightbox-title').textContent = title;
    if ($('lightbox-caption')) $('lightbox-caption').textContent = caption;
    modal.setAttribute('aria-label', title);
    modal.classList.remove('hidden');
  }

  function closeLightboxModal() {
    var modal = $('lightbox-modal');
    if (modal) modal.classList.add('hidden');
  }

  function initModals() {
    var dishModal = $('dish-modal');
    var dishClose = $('dish-modal-close');
    var dishCancel = $('dish-modal-cancel');
    var dishAdd = $('dish-modal-add');

    if (dishClose) dishClose.addEventListener('click', closeDishModal);
    if (dishCancel) dishCancel.addEventListener('click', closeDishModal);
    if (dishModal) {
      dishModal.addEventListener('click', function (e) {
        if (e.target === dishModal) closeDishModal();
      });
    }
    if (dishAdd) {
      dishAdd.addEventListener('click', function () {
        if (state.inspectedDish) {
          addToTray(state.inspectedDish);
          closeDishModal();
        }
      });
    }

    var lbModal = $('lightbox-modal');
    var lbClose = $('lightbox-close');
    if (lbClose) lbClose.addEventListener('click', closeLightboxModal);
    if (lbModal) {
      lbModal.addEventListener('click', function (e) {
        if (e.target === lbModal) closeLightboxModal();
      });
    }

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (state.inspectedDish) closeDishModal();
        if (lbModal && !lbModal.classList.contains('hidden')) closeLightboxModal();
        if (state.drawerOpen) closeDrawer();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 4. 6G-Style Orbital Showcase & Zero-Gravity Physics Loop
  // ---------------------------------------------------------------------------
  var orbitCardRefs = {};
  var driftBodies = {};
  var dragOffsets = {};
  var orbitPhase = 0;
  var orbitalStageDishes = [];

  function computeStageDishes() {
    var baseList;
    if (state.orbitalCategory === 'All') {
      baseList = FLOATING_DISH_IDS.map(function (id) {
        return MENU_ITEMS.find(function (d) {
          return d.id === id;
        });
      }).filter(Boolean);
    } else {
      baseList = MENU_ITEMS.filter(function (item) {
        return item.category === state.orbitalCategory;
      });
    }
    if (state.isCompactViewport && baseList.length > 6) {
      return baseList.slice(0, 6);
    }
    return baseList;
  }

  function renderOrbitalCategoryBar() {
    var bar = $('orbital-category-bar');
    if (!bar) return;
    bar.innerHTML = '';

    MENU_CATEGORIES.forEach(function (category) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hud-cat-btn' + (state.orbitalCategory === category ? ' is-active' : '');
      btn.textContent = category;
      btn.addEventListener('click', function () {
        state.orbitalCategory = category;
        dragOffsets = {};
        driftBodies = {};
        renderOrbitalCategoryBar();
        renderOrbitalCards();
      });
      bar.appendChild(btn);
    });
  }

  function renderOrbitalCards() {
    var layer = $('orbital-cards-layer');
    var stage = $('orbital-stage');
    if (!layer || !stage) return;

    layer.innerHTML = '';
    orbitCardRefs = {};
    orbitalStageDishes = computeStageDishes();

    var count = orbitalStageDishes.length;
    var rx = 36;
    var ry = state.isCompactViewport ? 35 : 33;

    orbitalStageDishes.forEach(function (dish, idx) {
      var angle = (idx / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2 + orbitPhase;
      var initX = 50 + rx * Math.cos(angle);
      var initY = 50 + ry * Math.sin(angle);

      var wrap = document.createElement('div');
      wrap.className = 'orbit-card-wrap';
      wrap.style.left = initX.toFixed(2) + '%';
      wrap.style.top = initY.toFixed(2) + '%';

      wrap.addEventListener('mouseenter', function () {
        state.hoverPaused = true;
      });
      wrap.addEventListener('mouseleave', function () {
        state.hoverPaused = false;
      });

      var card = document.createElement('div');
      card.className = 'orbit-card';

      // Drag support
      var dragState = {
        active: false,
        moved: false,
        startX: 0,
        startY: 0,
        baseOx: 0,
        baseOy: 0,
      };

      card.addEventListener('pointerdown', function (e) {
        if (e.target && e.target.closest && e.target.closest('.orbit-card__add')) {
          return;
        }
        dragState.active = true;
        dragState.moved = false;
        dragState.startX = e.clientX;
        dragState.startY = e.clientY;
        var existingOffset = dragOffsets[dish.id] || { x: 0, y: 0 };
        dragState.baseOx = existingOffset.x;
        dragState.baseOy = existingOffset.y;
        state.draggingId = dish.id;
        wrap.classList.add('is-dragging');
        if (card.setPointerCapture) {
          try {
            card.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
      });

      card.addEventListener('pointermove', function (e) {
        if (!dragState.active) return;
        var dx = e.clientX - dragState.startX;
        var dy = e.clientY - dragState.startY;
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
          dragState.moved = true;
        }
        if (!dragState.moved) return;

        if (state.zeroGravity) {
          if (!driftBodies[dish.id]) {
            driftBodies[dish.id] = { x: 0, y: 0, vx: 0.6, vy: 0.5 };
          }
          var boundX = state.isCompactViewport ? 60 : 160;
          var boundY = state.isCompactViewport ? 48 : 110;
          var nx = Math.max(-boundX, Math.min(boundX, dragState.baseOx + dx));
          var ny = Math.max(-boundY, Math.min(boundY, dragState.baseOy + dy));
          driftBodies[dish.id].x = nx;
          driftBodies[dish.id].y = ny;
          wrap.style.translate = nx.toFixed(1) + 'px ' + ny.toFixed(1) + 'px';
        } else {
          var ox = Math.max(-160, Math.min(160, dragState.baseOx + dx));
          var oy = Math.max(-120, Math.min(120, dragState.baseOy + dy));
          dragOffsets[dish.id] = { x: ox, y: oy };
          wrap.style.translate = ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px';
        }
      });

      var endDrag = function (e) {
        if (!dragState.active) return;
        dragState.active = false;
        state.draggingId = null;
        wrap.classList.remove('is-dragging');
        if (card.releasePointerCapture) {
          try {
            card.releasePointerCapture(e.pointerId);
          } catch (_) {}
        }
      };

      card.addEventListener('pointerup', endDrag);
      card.addEventListener('pointercancel', endDrag);

      // Media Box
      var media = document.createElement('div');
      media.className = 'orbit-card__media';
      media.addEventListener('click', function () {
        if (dragState.moved) {
          dragState.moved = false;
          return;
        }
        openDishModal(dish);
      });

      var img = document.createElement('img');
      img.src = dish.image;
      img.alt = dish.name;
      img.draggable = false;
      if (dish.imageFocus) {
        img.style.objectPosition = dish.imageFocus;
      }

      var scrim = document.createElement('div');
      scrim.className = 'orbit-card__scrim';

      var priceTag = document.createElement('span');
      priceTag.className = 'orbit-card__price tabular-nums';
      priceTag.textContent = formatINR(dish.price);

      media.appendChild(img);
      media.appendChild(scrim);
      media.appendChild(priceTag);

      // Footer
      var footer = document.createElement('div');
      footer.className = 'orbit-card__footer';

      var titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'orbit-card__title-btn';
      titleBtn.addEventListener('click', function () {
        if (dragState.moved) {
          dragState.moved = false;
          return;
        }
        openDishModal(dish);
      });

      var titleP = document.createElement('p');
      titleP.className = 'orbit-card__title';
      titleP.textContent = dish.name;
      titleBtn.appendChild(titleP);

      var addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'orbit-card__add';
      addBtn.setAttribute('aria-label', 'Add ' + dish.name + ' to Order Inquiry');
      addBtn.appendChild(createSvgIcon('<path d="M5 12h14"></path><path d="M12 5v14"></path>', 12, 12));
      addBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        addToTray(dish);
      });

      footer.appendChild(titleBtn);
      footer.appendChild(addBtn);

      card.appendChild(media);
      card.appendChild(footer);
      wrap.appendChild(card);
      layer.appendChild(wrap);

      orbitCardRefs[dish.id] = wrap;

      if (state.zeroGravity && !driftBodies[dish.id]) {
        var driftAngle = (idx * 1.45) % (Math.PI * 2);
        var speed = state.isCompactViewport ? 0.42 : 0.72;
        driftBodies[dish.id] = {
          x: 0,
          y: 0,
          vx: Math.cos(driftAngle) * speed,
          vy: Math.sin(driftAngle) * speed * 0.8,
        };
      }
    });
  }

  function startOrbitalLoop() {
    var prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    function tick() {
      var count = orbitalStageDishes.length;
      if (count > 0) {
        var rx = 36;
        var ry = state.isCompactViewport ? 35 : 33;

        if (!state.zeroGravity) {
          if (!state.orbitPaused && !state.hoverPaused) {
            orbitPhase += state.isCompactViewport ? 0.0026 : 0.0021;
          }

          orbitalStageDishes.forEach(function (dish, idx) {
            if (state.draggingId === dish.id) return;
            var el = orbitCardRefs[dish.id];
            if (!el) return;

            var baseAngle = (idx / count) * Math.PI * 2 - Math.PI / 2 + orbitPhase;
            var xPct = 50 + rx * Math.cos(baseAngle);
            var yPct = 50 + ry * Math.sin(baseAngle);
            var bobY = Math.sin(orbitPhase * 3 + idx * 1.1) * (state.isCompactViewport ? 3.5 : 5);
            var off = dragOffsets[dish.id] || { x: 0, y: 0 };

            el.style.left = xPct.toFixed(2) + '%';
            el.style.top = yPct.toFixed(2) + '%';
            el.style.translate = off.x.toFixed(1) + 'px ' + (off.y + bobY).toFixed(1) + 'px';
          });
        } else {
          var boundX = state.isCompactViewport ? 32 : 95;
          var boundY = state.isCompactViewport ? 28 : 65;

          orbitalStageDishes.forEach(function (dish) {
            if (state.draggingId === dish.id) return;
            var body = driftBodies[dish.id];
            var el = orbitCardRefs[dish.id];
            if (!body || !el) return;

            body.x += body.vx;
            body.y += body.vy;

            if (body.x > boundX || body.x < -boundX) body.vx *= -1;
            if (body.y > boundY || body.y < -boundY) body.vy *= -1;

            el.style.translate = body.x.toFixed(1) + 'px ' + body.y.toFixed(1) + 'px';
          });
        }
      }

      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  function initOrbitalStage() {
    renderOrbitalCategoryBar();
    renderOrbitalCards();
    startOrbitalLoop();

    var pauseBtn = $('toggle-orbit-btn');
    var zeroGBtn = $('toggle-zerog-btn');
    var resetBtn = $('reset-stage-btn');

    if (pauseBtn) {
      pauseBtn.addEventListener('click', function () {
        state.orbitPaused = !state.orbitPaused;
        pauseBtn.textContent = state.orbitPaused ? 'Resume' : 'Pause';
      });
    }

    if (zeroGBtn) {
      zeroGBtn.addEventListener('click', function () {
        state.zeroGravity = !state.zeroGravity;
        zeroGBtn.setAttribute('aria-pressed', state.zeroGravity ? 'true' : 'false');
        zeroGBtn.classList.toggle('is-active', state.zeroGravity);
        if (state.zeroGravity) {
          orbitalStageDishes.forEach(function (dish, idx) {
            if (!driftBodies[dish.id]) {
              var a = (idx * 1.45) % (Math.PI * 2);
              var sp = state.isCompactViewport ? 0.42 : 0.72;
              driftBodies[dish.id] = {
                x: 0,
                y: 0,
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp * 0.8,
              };
            }
          });
        } else {
          Object.keys(orbitCardRefs).forEach(function (id) {
            if (orbitCardRefs[id]) orbitCardRefs[id].style.translate = '';
          });
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.zeroGravity = false;
        state.orbitPaused = false;
        state.orbitalCategory = 'All';
        orbitPhase = 0;
        driftBodies = {};
        dragOffsets = {};
        if (pauseBtn) pauseBtn.textContent = 'Pause';
        if (zeroGBtn) {
          zeroGBtn.setAttribute('aria-pressed', 'false');
          zeroGBtn.classList.remove('is-active');
        }
        renderOrbitalCategoryBar();
        renderOrbitalCards();
      });
    }

    window.addEventListener('resize', function () {
      var compactNow = window.innerWidth < 768;
      if (compactNow !== state.isCompactViewport) {
        state.isCompactViewport = compactNow;
        renderOrbitalCards();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 5. Interactive Menu Grid & Filtering
  // ---------------------------------------------------------------------------
  function renderMenuTabs() {
    var tabsEl = $('menu-tabs');
    if (!tabsEl) return;
    tabsEl.innerHTML = '';

    MENU_CATEGORIES.forEach(function (category) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      var active = state.menuCategory === category;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.className = 'menu-tab-btn' + (active ? ' is-active' : '');
      btn.textContent = category;
      btn.addEventListener('click', function () {
        state.menuCategory = category;
        renderMenuTabs();
        renderMenuGrid();
      });
      tabsEl.appendChild(btn);
    });
  }

  function getFilteredMenuItems() {
    var q = state.searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter(function (item) {
      if (state.menuCategory !== 'All' && item.category !== state.menuCategory) return false;
      if (state.vegOnly && !item.isVeg) return false;
      if (
        q &&
        item.name.toLowerCase().indexOf(q) === -1 &&
        item.description.toLowerCase().indexOf(q) === -1 &&
        item.category.toLowerCase().indexOf(q) === -1
      ) {
        return false;
      }
      return true;
    });
  }

  function renderMenuGrid() {
    var gridEl = $('menu-grid');
    var emptyEl = $('menu-empty');
    if (!gridEl || !emptyEl) return;

    var items = getFilteredMenuItems();
    gridEl.innerHTML = '';

    if (items.length === 0) {
      gridEl.classList.add('hidden');
      emptyEl.classList.remove('hidden');
      return;
    }

    gridEl.classList.remove('hidden');
    emptyEl.classList.add('hidden');

    items.forEach(function (dish) {
      var qty = getTrayQty(dish.id);
      var card = document.createElement('article');
      card.className = 'dish-card';

      // Top Section (Visual + Body)
      var topWrap = document.createElement('div');

      var imgBtn = document.createElement('button');
      imgBtn.type = 'button';
      imgBtn.className = 'dish-card__img-btn';
      imgBtn.addEventListener('click', function () {
        openDishModal(dish);
      });

      var img = document.createElement('img');
      img.src = dish.image;
      img.alt = dish.name;
      img.loading = 'lazy';
      if (dish.imageFocus) img.style.objectPosition = dish.imageFocus;

      var scrim = document.createElement('div');
      scrim.className = 'dish-card__img-scrim';

      imgBtn.appendChild(img);
      imgBtn.appendChild(scrim);
      topWrap.appendChild(imgBtn);

      var body = document.createElement('div');
      body.className = 'dish-card__body';

      var meta = document.createElement('div');
      meta.className = 'dish-card__meta';

      var metaLeft = document.createElement('div');
      metaLeft.className = 'dish-card__meta-left';

      var dietBadge = document.createElement('span');
      dietBadge.style.cssText =
        'display: inline-flex; align-items: center; gap: 0.35rem; font-weight: 500; color: #24120B; flex-shrink: 0;';
      dietBadge.appendChild(createDietMark(dish.isVeg));
      var dietText = document.createElement('span');
      dietText.textContent = dish.isVeg ? 'Veg' : 'Non-Veg';
      dietBadge.appendChild(dietText);

      var dotSep = document.createElement('span');
      dotSep.setAttribute('aria-hidden', 'true');
      dotSep.textContent = '·';

      var catSpan = document.createElement('span');
      catSpan.style.cssText = 'overflow: hidden; text-overflow: ellipsis; white-space: nowrap;';
      catSpan.textContent = dish.category;

      metaLeft.appendChild(dietBadge);
      metaLeft.appendChild(dotSep);
      metaLeft.appendChild(catSpan);

      var spiceSpan = document.createElement('span');
      spiceSpan.style.cssText = 'flex-shrink: 0; color: rgba(36,18,11,0.62);';
      spiceSpan.textContent = dish.spiceLevel;

      meta.appendChild(metaLeft);
      meta.appendChild(spiceSpan);

      var heading = document.createElement('h3');
      var titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'dish-card__title-btn';
      titleBtn.textContent = dish.name;
      titleBtn.addEventListener('click', function () {
        openDishModal(dish);
      });
      heading.appendChild(titleBtn);

      var desc = document.createElement('p');
      desc.className = 'dish-card__desc';
      desc.textContent = dish.description;

      body.appendChild(meta);
      body.appendChild(heading);
      body.appendChild(desc);
      topWrap.appendChild(body);
      card.appendChild(topWrap);

      // Footer
      var footer = document.createElement('div');
      footer.className = 'dish-card__footer';

      var priceWrap = document.createElement('div');
      var pVal = document.createElement('p');
      pVal.className = 'dish-card__price tabular-nums';
      pVal.textContent = formatINR(dish.price);
      var pUnit = document.createElement('p');
      pUnit.className = 'dish-card__unit';
      pUnit.textContent = dish.unit;
      priceWrap.appendChild(pVal);
      priceWrap.appendChild(pUnit);
      footer.appendChild(priceWrap);

      if (qty === 0) {
        var addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn-add-inquiry';
        addBtn.appendChild(
          createSvgIcon('<path d="M5 12h14"></path><path d="M12 5v14"></path>', 14, 14)
        );
        var addSpan = document.createElement('span');
        addSpan.textContent = 'Add to Order Inquiry';
        addBtn.appendChild(addSpan);
        addBtn.addEventListener('click', function () {
          addToTray(dish);
        });
        footer.appendChild(addBtn);
      } else {
        var stepper = document.createElement('div');
        stepper.className = 'qty-stepper';

        var minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.setAttribute('aria-label', 'Decrease quantity of ' + dish.name);
        minusBtn.appendChild(createSvgIcon('<path d="M5 12h14"></path>', 14, 14));
        minusBtn.addEventListener('click', function () {
          updateTrayQuantity(dish.id, -1);
        });

        var qtyNum = document.createElement('span');
        qtyNum.className = 'tabular-nums';
        qtyNum.textContent = String(qty);

        var plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.setAttribute('aria-label', 'Increase quantity of ' + dish.name);
        plusBtn.appendChild(
          createSvgIcon('<path d="M5 12h14"></path><path d="M12 5v14"></path>', 14, 14)
        );
        plusBtn.addEventListener('click', function () {
          updateTrayQuantity(dish.id, 1);
        });

        stepper.appendChild(minusBtn);
        stepper.appendChild(qtyNum);
        stepper.appendChild(plusBtn);
        footer.appendChild(stepper);
      }

      card.appendChild(footer);
      gridEl.appendChild(card);
    });
  }

  function initMenuSection() {
    renderMenuTabs();
    renderMenuGrid();

    var searchInput = $('menu-search-input');
    var vegBtn = $('veg-only-btn');
    var resetBtn = $('menu-reset-btn');

    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        state.searchQuery = e.target.value;
        renderMenuGrid();
      });
    }

    if (vegBtn) {
      vegBtn.addEventListener('click', function () {
        state.vegOnly = !state.vegOnly;
        vegBtn.setAttribute('aria-pressed', state.vegOnly ? 'true' : 'false');
        vegBtn.classList.toggle('is-active', state.vegOnly);
        renderMenuGrid();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.menuCategory = 'All';
        state.vegOnly = false;
        state.searchQuery = '';
        if (searchInput) searchInput.value = '';
        if (vegBtn) {
          vegBtn.setAttribute('aria-pressed', 'false');
          vegBtn.classList.remove('is-active');
        }
        renderMenuTabs();
        renderMenuGrid();
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 6. All-Occasion Bulk & Party Order Calculator
  // ---------------------------------------------------------------------------
  var EVENT_TYPES = [
    'Birthday',
    'Family Gathering',
    'Corporate Event',
    'Wedding / Function',
    'Bulk Biryani Kg Order',
  ];

  var PROTEINS = ['Chicken', 'Mutton', 'Veg'];

  function computePartyCalculation() {
    var isKgMode = state.eventType === 'Bulk Biryani Kg Order';
    var kgRate =
      state.biryaniProtein === 'Mutton' ? 1750 : state.biryaniProtein === 'Chicken' ? 1250 : 980;
    var estimatedGuests = isKgMode ? state.biryaniKg * 7 : state.guestCount;
    var recommendedKg = isKgMode
      ? state.biryaniKg
      : Math.max(2, Math.ceil(state.guestCount / 7));

    var biryaniSubtotal = recommendedKg * kgRate;
    var startersSubtotal = state.includeStarters ? estimatedGuests * 145 : 0;
    var gravySubtotal = state.includeGravyBreads ? estimatedGuests * 165 : 0;
    var dessertSubtotal = state.includeDessert ? estimatedGuests * 55 : 0;
    var totalEstimate = biryaniSubtotal + startersSubtotal + gravySubtotal + dessertSubtotal;

    var addOns = [];
    if (state.includeStarters) addOns.push('Tandoor / Chinese Starters');
    if (state.includeGravyBreads) addOns.push('Mughlai Gravy & Naan');
    if (state.includeDessert) addOns.push('Gulab Jamun Dessert');

    var addOnText = addOns.length ? ' + ' + addOns.join(', ') : '';
    var summaryText = isKgMode
      ? state.eventType +
        ': ' +
        state.biryaniKg +
        ' kg ' +
        state.biryaniProtein +
        ' Dum Biryani (approx. ' +
        estimatedGuests +
        ' servings)' +
        addOnText +
        '. Estimated budget: ' +
        formatINR(totalEstimate) +
        '.'
      : state.eventType +
        ' for ' +
        state.guestCount +
        ' guests: ~' +
        recommendedKg +
        ' kg ' +
        state.biryaniProtein +
        ' Dum Biryani' +
        addOnText +
        '. Estimated budget: ' +
        formatINR(totalEstimate) +
        '.';

    return {
      isKgMode: isKgMode,
      estimatedGuests: estimatedGuests,
      recommendedKg: recommendedKg,
      totalEstimate: totalEstimate,
      perGuest: Math.round(totalEstimate / Math.max(1, estimatedGuests)),
      summaryText: summaryText,
    };
  }

  function renderCalculatorControlsAndSummary() {
    var calc = computePartyCalculation();

    // Event Type Buttons
    var eventList = $('event-type-list');
    if (eventList) {
      eventList.innerHTML = '';
      EVENT_TYPES.forEach(function (type) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'event-type-btn' + (state.eventType === type ? ' is-active' : '');
        btn.textContent = type;
        btn.addEventListener('click', function () {
          state.eventType = type;
          renderCalculatorControlsAndSummary();
        });
        eventList.appendChild(btn);
      });
    }

    // Sliders Visibility & Labels
    var guestWrap = $('guest-slider-wrap');
    var kgWrap = $('kg-slider-wrap');
    if (guestWrap && kgWrap) {
      if (calc.isKgMode) {
        guestWrap.classList.add('hidden');
        kgWrap.classList.remove('hidden');
      } else {
        guestWrap.classList.remove('hidden');
        kgWrap.classList.add('hidden');
      }
    }

    if ($('guest-count-display')) {
      $('guest-count-display').textContent =
        state.guestCount >= 250 ? '250+ Guests' : state.guestCount + ' Guests';
    }
    if ($('biryani-kg-display')) {
      $('biryani-kg-display').textContent =
        state.biryaniKg + (state.biryaniKg >= 50 ? ' kg+' : ' kg');
    }

    // Protein Grid
    var proteinGrid = $('protein-grid');
    if (proteinGrid) {
      proteinGrid.innerHTML = '';
      PROTEINS.forEach(function (protein) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'protein-btn' + (state.biryaniProtein === protein ? ' is-active' : '');
        btn.textContent = protein + ' Biryani';
        btn.addEventListener('click', function () {
          state.biryaniProtein = protein;
          renderCalculatorControlsAndSummary();
        });
        proteinGrid.appendChild(btn);
      });
    }

    // Add-Ons Grid
    var addonsGrid = $('addons-grid');
    if (addonsGrid) {
      addonsGrid.innerHTML = '';
      var addOnConfigs = [
        { key: 'includeStarters', label: 'Tandoor / Chinese Starters' },
        { key: 'includeGravyBreads', label: 'Mughlai Gravy & Naans' },
        { key: 'includeDessert', label: 'Gulab Jamun Dessert' },
      ];
      addOnConfigs.forEach(function (item) {
        var checked = Boolean(state[item.key]);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', checked ? 'true' : 'false');
        btn.className = 'addon-btn' + (checked ? ' is-checked' : '');

        var checkBox = document.createElement('span');
        checkBox.className = 'addon-check';
        if (checked) {
          checkBox.appendChild(createSvgIcon('<path d="M20 6 9 17l-5-5"></path>', 12, 12));
        }

        var labelSpan = document.createElement('span');
        labelSpan.textContent = item.label;

        btn.appendChild(checkBox);
        btn.appendChild(labelSpan);
        btn.addEventListener('click', function () {
          state[item.key] = !state[item.key];
          renderCalculatorControlsAndSummary();
        });
        addonsGrid.appendChild(btn);
      });
    }

    // Summary Card
    if ($('calc-event-heading')) $('calc-event-heading').textContent = state.eventType;
    if ($('calc-total-price')) $('calc-total-price').textContent = formatINR(calc.totalEstimate);
    if ($('calc-total-kg')) $('calc-total-kg').textContent = calc.recommendedKg + ' kg';
    if ($('calc-servings')) $('calc-servings').textContent = calc.estimatedGuests + ' Guests';
    if ($('calc-per-plate')) $('calc-per-plate').textContent = formatINR(calc.perGuest);

    var waLink = $('calc-whatsapp-link');
    if (waLink) {
      var msg =
        'Hello Great Sagar Restaurant, I would like a Bulk / Party Order quote:\n' +
        calc.summaryText +
        '\n(Note: Aware that advance party bookings are Mon–Sat only.)';
      waLink.href =
        'https://wa.me/' + RESTAURANT_INFO.phonePrimaryRaw + '?text=' + encodeURIComponent(msg);
    }
  }

  function initPartyCalculator() {
    var guestRange = $('guest-count-range');
    var kgRange = $('biryani-kg-range');
    var applyBtn = $('calc-apply-booking-btn');

    if (guestRange) {
      guestRange.addEventListener('input', function (e) {
        state.guestCount = Number(e.target.value);
        renderCalculatorControlsAndSummary();
      });
    }

    if (kgRange) {
      kgRange.addEventListener('input', function (e) {
        state.biryaniKg = Number(e.target.value);
        renderCalculatorControlsAndSummary();
      });
    }

    if (applyBtn) {
      applyBtn.addEventListener('click', function () {
        var calc = computePartyCalculation();
        state.bookingType = 'party';
        state.confirmedRef = null;

        var guestsEl = $('booking-guests');
        var notesEl = $('booking-notes');
        if (guestsEl) guestsEl.value = String(calc.estimatedGuests);
        if (notesEl) notesEl.value = calc.summaryText;

        syncBookingUI();

        var bookingSection = $('booking');
        if (bookingSection && bookingSection.scrollIntoView) {
          bookingSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    renderCalculatorControlsAndSummary();
  }

  // ---------------------------------------------------------------------------
  // 7. Smart Weekend & Sunday Booking Assistant
  // ---------------------------------------------------------------------------
  function syncBookingUI() {
    var tableBtn = $('booking-type-table');
    var partyBtn = $('booking-type-party');
    var satTip = $('saturday-tip-banner');
    var sunBlocked = $('sunday-party-blocked');
    var sunAdvisory = $('sunday-table-advisory');
    var submitBtn = $('booking-submit-btn');
    var confirmationEl = $('booking-confirmation');
    var errorEl = $('booking-error');
    var waLink = $('booking-whatsapp-link');

    if (tableBtn) tableBtn.classList.toggle('is-active', state.bookingType === 'table');
    if (partyBtn) partyBtn.classList.toggle('is-active', state.bookingType === 'party');

    var dateVal = ($('booking-date') && $('booking-date').value) || state.bookingDate;
    var dayOfWeek = getDayOfWeekFromIso(dateVal);
    var isSaturday = dayOfWeek === 6;
    var isSunday = dayOfWeek === 0;
    var isSundayPartyBlocked = isSunday && state.bookingType === 'party';

    if (satTip) satTip.classList.toggle('hidden', !isSaturday);
    if (sunBlocked) sunBlocked.classList.toggle('hidden', !isSundayPartyBlocked);
    if (sunAdvisory) sunAdvisory.classList.toggle('hidden', !(isSunday && state.bookingType === 'table'));

    if (submitBtn) {
      submitBtn.disabled = isSundayPartyBlocked;
      submitBtn.textContent =
        state.bookingType === 'party'
          ? 'Submit Party Booking Inquiry'
          : 'Confirm Table Request';
    }

    if (errorEl && !errorEl.textContent) {
      errorEl.classList.add('hidden');
    }

    if (confirmationEl) {
      confirmationEl.classList.toggle('hidden', !state.confirmedRef);
    }

    if (waLink) {
      var modeLabel =
        state.bookingType === 'party'
          ? 'Advance Party / Bulk Booking (Mon–Sat)'
          : 'Table Reservation';
      var slotVal = ($('booking-slot') && $('booking-slot').value) || 'Dinner (7:30 PM – 10:30 PM)';
      var guestsVal = ($('booking-guests') && $('booking-guests').value) || '4';
      var nameVal = ($('booking-name') && $('booking-name').value.trim()) || 'Guest';
      var phoneVal = ($('booking-phone') && $('booking-phone').value.trim()) || 'Not provided';
      var notesVal = ($('booking-notes') && $('booking-notes').value.trim()) || '';

      var text =
        'Hello Great Sagar Restaurant,\nBooking Request (' +
        (state.confirmedRef || 'New') +
        '):\n- Type: ' +
        modeLabel +
        '\n- Date: ' +
        dateVal +
        '\n- Slot: ' +
        slotVal +
        '\n- Guests: ' +
        guestsVal +
        '\n- Name: ' +
        nameVal +
        '\n- Phone: ' +
        phoneVal +
        (notesVal ? '\n- Notes: ' + notesVal : '');

      waLink.href =
        'https://wa.me/' + RESTAURANT_INFO.phonePrimaryRaw + '?text=' + encodeURIComponent(text);
    }
  }

  function initBookingAssistant() {
    var dateInput = $('booking-date');
    var slotSelect = $('booking-slot');
    var nameInput = $('booking-name');
    var phoneInput = $('booking-phone');
    var guestsInput = $('booking-guests');
    var notesInput = $('booking-notes');
    var tableBtn = $('booking-type-table');
    var partyBtn = $('booking-type-party');
    var switchBtn = $('switch-to-table-btn');
    var form = $('booking-form');
    var errorEl = $('booking-error');

    var todayIso = getTodayIso();
    state.bookingDate = todayIso;
    if (dateInput) {
      dateInput.min = todayIso;
      dateInput.value = todayIso;
      dateInput.addEventListener('change', function (e) {
        state.bookingDate = e.target.value;
        state.confirmedRef = null;
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.add('hidden');
        }
        syncBookingUI();
      });
    }

    [slotSelect, nameInput, phoneInput, guestsInput, notesInput].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', syncBookingUI);
      el.addEventListener('change', syncBookingUI);
    });

    if (tableBtn) {
      tableBtn.addEventListener('click', function () {
        state.bookingType = 'table';
        state.confirmedRef = null;
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.add('hidden');
        }
        syncBookingUI();
      });
    }

    if (partyBtn) {
      partyBtn.addEventListener('click', function () {
        state.bookingType = 'party';
        state.confirmedRef = null;
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.add('hidden');
        }
        syncBookingUI();
      });
    }

    if (switchBtn) {
      switchBtn.addEventListener('click', function () {
        state.bookingType = 'table';
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.add('hidden');
        }
        syncBookingUI();
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.add('hidden');
        }

        var dateVal = (dateInput && dateInput.value) || state.bookingDate;
        var dayOfWeek = getDayOfWeekFromIso(dateVal);
        if (dayOfWeek === 0 && state.bookingType === 'party') {
          if (errorEl) {
            errorEl.textContent =
              'Advance party reservations are closed on Sundays (available Monday–Saturday). Please pick a Mon–Sat date or call +91 81499 50111 for takeaway options.';
            errorEl.classList.remove('hidden');
          }
          return;
        }

        var cName = (nameInput && nameInput.value.trim()) || '';
        if (!cName || cName.length < 2) {
          if (errorEl) {
            errorEl.textContent = 'Please enter your full name.';
            errorEl.classList.remove('hidden');
          }
          return;
        }

        var cPhone = (phoneInput && phoneInput.value) || '';
        var digits = cPhone.replace(/\D/g, '');
        if (digits.length < 10) {
          if (errorEl) {
            errorEl.textContent = 'Please enter a valid 10-digit mobile number for confirmation.';
            errorEl.classList.remove('hidden');
          }
          return;
        }

        var refId = 'GS-' + Math.floor(1000 + Math.random() * 9000);
        state.confirmedRef = refId;

        var slotVal = (slotSelect && slotSelect.value) || 'Dinner (7:30 PM – 10:30 PM)';
        var guestsVal = (guestsInput && guestsInput.value) || '4';

        if ($('booking-ref-title')) {
          $('booking-ref-title').textContent = 'Booking Request Logged · Reference #' + refId;
        }
        if ($('booking-ref-desc')) {
          $('booking-ref-desc').textContent =
            'For ' +
            cName +
            ' (' +
            guestsVal +
            ' guests) on ' +
            dateVal +
            ' during ' +
            slotVal +
            '. Tap "Send Directly via WhatsApp" above for instant manager desk confirmation on ' +
            RESTAURANT_INFO.phonePrimary +
            '.';
        }

        syncBookingUI();
      });
    }

    syncBookingUI();
  }

  // ---------------------------------------------------------------------------
  // 8. Heritage (Since 1996), Archival Photos, Testimonials & Lightbox
  // ---------------------------------------------------------------------------
  function initHeritageAndTestimonials() {
    var narrativeEl = $('heritage-narrative');
    if (narrativeEl) narrativeEl.textContent = HERITAGE_STORY.narrative;

    var highlightsEl = $('heritage-highlights');
    if (highlightsEl) {
      highlightsEl.innerHTML = '';
      HERITAGE_STORY.highlights.forEach(function (item) {
        var box = document.createElement('div');
        var lbl = document.createElement('p');
        lbl.style.cssText = 'font-size: 0.75rem; color: rgba(36,18,11,0.62);';
        lbl.textContent = item.label;

        var val = document.createElement('p');
        val.className = 'tabular-nums';
        val.style.cssText = 'margin-top: 0.15rem; font-size: 0.875rem; font-weight: 600; color: #24120B;';
        val.textContent = item.value;

        box.appendChild(lbl);
        box.appendChild(val);
        highlightsEl.appendChild(box);
      });
    }

    var plaqueBtn = $('plaque-zoom-btn');
    if (plaqueBtn) {
      plaqueBtn.addEventListener('click', function () {
        openLightboxModal(
          HERITAGE_STORY.plaqueImage,
          RESTAURANT_INFO.name + ' — ' + HERITAGE_STORY.since,
          HERITAGE_STORY.headline
        );
      });
    }

    var archivalGrid = $('archival-grid');
    if (archivalGrid) {
      archivalGrid.innerHTML = '';
      HERITAGE_STORY.milestones.forEach(function (milestone) {
        var article = document.createElement('article');
        article.className = 'archival-card';

        var imgBtn = document.createElement('button');
        imgBtn.type = 'button';
        imgBtn.className = 'archival-card__img-btn';
        imgBtn.addEventListener('click', function () {
          openLightboxModal(
            milestone.image,
            milestone.title,
            milestone.era + ' — ' + milestone.caption
          );
        });

        var img = document.createElement('img');
        img.src = milestone.image;
        img.alt = milestone.title;
        img.loading = 'lazy';

        var scrim = document.createElement('div');
        scrim.style.cssText =
          'position: absolute; inset: 0; background: linear-gradient(180deg, transparent 40%, rgba(36,18,11,0.72) 100%); pointer-events: none;';

        var eraSpan = document.createElement('span');
        eraSpan.className = 'archival-card__era';
        eraSpan.textContent = milestone.era;

        imgBtn.appendChild(img);
        imgBtn.appendChild(scrim);
        imgBtn.appendChild(eraSpan);

        var body = document.createElement('div');
        body.style.cssText = 'padding: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem;';

        var title = document.createElement('h4');
        title.className = 'font-display';
        title.style.cssText = 'font-size: 1.25rem; font-weight: 600; line-height: 1.25;';
        title.textContent = milestone.title;

        var cap = document.createElement('p');
        cap.style.cssText = 'font-size: 0.85rem; color: rgba(36,18,11,0.76); line-height: 1.55;';
        cap.textContent = milestone.caption;

        body.appendChild(title);
        body.appendChild(cap);

        article.appendChild(imgBtn);
        article.appendChild(body);
        archivalGrid.appendChild(article);
      });
    }

    var testimonialsEl = $('testimonials-list');
    if (testimonialsEl) {
      testimonialsEl.innerHTML = '';
      TESTIMONIALS.forEach(function (item) {
        var bq = document.createElement('blockquote');
        bq.className = 'testimonial-card';
        bq.style.margin = '0';

        var qText = document.createElement('p');
        qText.style.cssText = 'color: rgba(36,18,11,0.86);';
        qText.textContent = '“' + item.quote + '”';

        var footer = document.createElement('footer');
        footer.style.cssText = 'margin-top: 0.45rem; font-size: 0.75rem; font-weight: 600; color: #2E5A44;';
        footer.appendChild(document.createTextNode(item.author + ' '));

        var roleSpan = document.createElement('span');
        roleSpan.style.cssText = 'font-weight: 400; color: rgba(36,18,11,0.65);';
        roleSpan.textContent = '· ' + item.role;
        footer.appendChild(roleSpan);

        bq.appendChild(qText);
        bq.appendChild(footer);
        testimonialsEl.appendChild(bq);
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Boot Application
  // ---------------------------------------------------------------------------
  function boot() {
    initTopTelemetryAndBanner();
    initDrawerControls();
    initModals();
    initOrbitalStage();
    initMenuSection();
    initPartyCalculator();
    initBookingAssistant();
    initHeritageAndTestimonials();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
