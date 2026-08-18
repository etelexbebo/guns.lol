const VOLUME_ICON_ON = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path>`;

const VOLUME_ICON_MUTED = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"></path>`;

// Runs handler for both mouse clicks and taps, cancelling the default touch behaviour.
function onActivate(element, handler) {
  element.addEventListener('click', handler);
  element.addEventListener('touchstart', (e) => {
    e.preventDefault();
    handler(e);
  });
}

// Runs handler for mousemove and touchmove, cancelling the default touch behaviour.
function onPointerMove(element, handler) {
  element.addEventListener('mousemove', handler);
  element.addEventListener('touchmove', (e) => {
    e.preventDefault();
    handler(e);
  });
}

// Runs handler when the pointer leaves the element or the touch ends.
function onPointerLeave(element, handler) {
  element.addEventListener('mouseleave', handler);
  element.addEventListener('touchend', handler);
}

function pointerPosition(e) {
  const point = e.touches ? e.touches[0] : e;
  return { x: point.clientX, y: point.clientY };
}

// Re-adds a CSS animation class, forcing a reflow so the animation restarts.
function restartAnimation(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

// Typewriter that types, holds, deletes and (with several messages) cycles through them.
function createTypewriter({
  element,
  messages,
  typeDelay,
  deleteDelay,
  holdDelay,
  blinkDelay = 500,
  glitchChance = 0,
  glitchClass = 'glitch',
  glitchDuration = 200
}) {
  const texts = Array.isArray(messages) ? messages : [messages];
  let text = '';
  let charIndex = 0;
  let messageIndex = 0;
  let isDeleting = false;
  let cursorVisible = true;

  function render() {
    element.textContent = text + (cursorVisible ? '|' : ' ');
  }

  function step() {
    const message = texts[messageIndex];
    if (!isDeleting && charIndex < message.length) {
      charIndex++;
      text = message.slice(0, charIndex);
    } else if (isDeleting && charIndex > 0) {
      charIndex--;
      text = message.slice(0, charIndex);
    } else if (charIndex === message.length) {
      isDeleting = true;
      setTimeout(step, holdDelay);
      return;
    } else {
      isDeleting = false;
      messageIndex = (messageIndex + 1) % texts.length;
    }

    render();

    if (glitchChance > 0 && Math.random() < glitchChance) {
      element.classList.add(glitchClass);
      setTimeout(() => element.classList.remove(glitchClass), glitchDuration);
    }

    setTimeout(step, isDeleting ? deleteDelay : typeDelay);
  }

  setInterval(() => {
    cursorVisible = !cursorVisible;
    render();
  }, blinkDelay);

  return { start: step };
}

function playMedia(media, description) {
  const played = media.play();
  if (played && typeof played.catch === 'function') {
    played.catch(err => console.error(`Failed to play ${description}:`, err));
  }
}

function setPointerVisibility(elements, { pointerEvents = 'auto', opacity = '1' } = {}) {
  elements.forEach(element => {
    element.style.pointerEvents = pointerEvents;
    element.style.opacity = opacity;
  });
}

// Applies the translucent panel look; opacity 0 removes background, border and blur entirely.
function applyPanelOpacity(panels, opacity) {
  const transparent = Number(opacity) === 0;
  panels.forEach(panel => {
    panel.style.background = `rgba(0, 0, 0, ${transparent ? 0 : opacity})`;
    panel.style.borderOpacity = transparent ? '0' : opacity;
    panel.style.borderColor = transparent ? 'transparent' : '';
    panel.style.backdropFilter = transparent ? 'none' : `blur(${10 * opacity}px)`;
  });
}

function tiltTowardsPointer(e, element, maxTilt = 15) {
  const rect = element.getBoundingClientRect();
  const { x, y } = pointerPosition(e);
  const offsetX = x - (rect.left + rect.width / 2);
  const offsetY = y - (rect.top + rect.height / 2);

  gsap.to(element, {
    rotationX: (offsetY / rect.height) * maxTilt,
    rotationY: -(offsetX / rect.width) * maxTilt,
    duration: 0.3,
    ease: 'power2.out',
    transformPerspective: 1000
  });
}

function resetTilt(element) {
  gsap.to(element, {
    rotationX: 0,
    rotationY: 0,
    duration: 0.5,
    ease: 'power2.out'
  });
}

// Slides `outgoing` away and `incoming` in from the opposite side.
function slidePanels({ outgoing, incoming, outgoingX, incomingX, duration = 0.5, onIncomingShown }) {
  gsap.to(outgoing, {
    x: outgoingX,
    opacity: 0,
    duration,
    ease: 'power2.in',
    onComplete: () => {
      outgoing.classList.add('hidden');
      incoming.classList.remove('hidden');
      gsap.fromTo(incoming,
        { x: incomingX, opacity: 0 },
        { x: 0, opacity: 1, duration, ease: 'power2.out' }
      );
      if (onIncomingShown) {
        onIncomingShown();
      }
    }
  });
}
