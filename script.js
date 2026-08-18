let hasUserInteracted = false;

function logError(context, error) {
  if (error === undefined) {
    console.error(`[guns.lol] ${context}`);
  } else {
    console.error(`[guns.lol] ${context}`, error);
  }
}

function requireElement(id) {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Required element #${id} is missing from the document`);
  }
  return element;
}

function requireSelector(selector) {
  const element = document.querySelector(selector);
  if (!element) {
    throw new Error(`Required element "${selector}" is missing from the document`);
  }
  return element;
}

const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      logError(`Unable to read "${key}" from localStorage`, err);
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err) {
      logError(`Unable to persist "${key}" to localStorage`, err);
      return false;
    }
  }
};

const pendingPlayback = new Map();

function describeMediaError(media) {
  const error = media.error;
  if (!error) {
    return 'unknown media error';
  }
  return `code ${error.code}${error.message ? `: ${error.message}` : ''}`;
}

function watchMediaErrors(media, description) {
  media.addEventListener('error', () => {
    logError(`${description} failed to load (${describeMediaError(media)}) [src: ${media.currentSrc || media.src}]`);
  });
}

function playMedia(media, description) {
  const attempt = media.play();
  if (!attempt || typeof attempt.catch !== 'function') {
    return Promise.resolve(true);
  }
  return attempt.then(() => true).catch(err => {
    logError(`Failed to play ${description}`, err);
    if (!hasUserInteracted) {
      pendingPlayback.set(media, description);
    }
    return false;
  });
}

function retryPendingPlayback() {
  hasUserInteracted = true;
  const queued = Array.from(pendingPlayback.entries());
  pendingPlayback.clear();
  queued.forEach(([media, description]) => {
    media.play().catch(err => {
      logError(`Retrying playback of ${description} after user interaction failed`, err);
    });
  });
}

document.addEventListener('pointerdown', retryPendingPlayback);
document.addEventListener('keydown', retryPendingPlayback);

function wrapCallback(label, callback) {
  if (typeof callback !== 'function') {
    return callback;
  }
  return function wrappedCallback(...args) {
    try {
      return callback.apply(this, args);
    } catch (err) {
      logError(`${label} callback failed`, err);
      return undefined;
    }
  };
}

// GSAP is loaded from a CDN, so it can be missing at runtime. Animations then
// degrade to running their completion callbacks so state transitions still happen.
function runAnimation(label, run, vars) {
  const onComplete = vars && vars.onComplete;
  if (typeof gsap === 'undefined') {
    logError(`${label} skipped: GSAP is not available`);
  } else {
    try {
      return run();
    } catch (err) {
      logError(`${label} failed`, err);
    }
  }
  if (typeof onComplete === 'function') {
    onComplete();
  }
  return null;
}

const animation = {
  to(target, vars) {
    const safeVars = { ...vars, onComplete: wrapCallback('animation.to', vars.onComplete) };
    return runAnimation('animation.to', () => gsap.to(target, safeVars), safeVars);
  },
  fromTo(target, fromVars, toVars) {
    const safeVars = { ...toVars, onComplete: wrapCallback('animation.fromTo', toVars.onComplete) };
    return runAnimation('animation.fromTo', () => gsap.fromTo(target, fromVars, safeVars), safeVars);
  }
};

function initMedia() {
  const backgroundMusic = requireElement('background-music');
  const backgroundVideo = requireElement('background');
  backgroundMusic.volume = 0.3;
  backgroundVideo.muted = true;
  playMedia(backgroundVideo, 'the background video');
}

try {
  initMedia();
} catch (err) {
  logError('Media initialization failed', err);
}

const startScreen = requireElement('start-screen');
const startText = requireElement('start-text');
const startNote = requireElement('start-note');
const profileName = requireElement('profile-name');
const profileBio = requireElement('profile-bio');
const visitorCount = requireElement('visitor-count');
const backgroundMusic = requireElement('background-music');
const hackerMusic = requireElement('hacker-music');
const rainMusic = requireElement('rain-music');
const animeMusic = requireElement('anime-music');
const carMusic = requireElement('car-music');
const homeButton = requireElement('home-theme');
const hackerButton = requireElement('hacker-theme');
const rainButton = requireElement('rain-theme');
const animeButton = requireElement('anime-theme');
const carButton = requireElement('car-theme');
const resultsButtonContainer = requireElement('results-button-container');
const resultsButton = requireElement('results-theme');
const volumeIcon = requireElement('volume-icon');
const volumeSlider = requireElement('volume-slider');
const transparencySlider = requireElement('transparency-slider');
const backgroundVideo = requireElement('background');
const hackerOverlay = requireElement('hacker-overlay');
const snowOverlay = requireElement('snow-overlay');
const glitchOverlay = requireSelector('.glitch-overlay');
const profileBlock = requireElement('profile-block');
const skillsBlock = requireElement('skills-block');
const pythonBar = requireElement('python-bar');
const cppBar = requireElement('cpp-bar');
  const csharpBar = requireElement('csharp-bar');
  const resultsHint = requireElement('results-hint');
  const profilePicture = requireSelector('.profile-picture');
  const profileContainer = requireSelector('.profile-container');
  const socialIcons = document.querySelectorAll('.social-icon');
  const badges = document.querySelectorAll('.badge');

  watchMediaErrors(backgroundVideo, 'The background video');
  [
    [backgroundMusic, 'The home theme music'],
    [hackerMusic, 'The hacker theme music'],
    [rainMusic, 'The rain theme music'],
    [animeMusic, 'The anime theme music'],
    [carMusic, 'The car theme music']
  ].forEach(([media, description]) => watchMediaErrors(media, description));

  
  const cursor = requireSelector('.custom-cursor');
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

  if (isTouchDevice) {
    document.body.classList.add('touch-device');
    
    document.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      cursor.style.left = touch.clientX + 'px';
      cursor.style.top = touch.clientY + 'px';
      cursor.style.display = 'block';
    });

    document.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      cursor.style.left = touch.clientX + 'px';
      cursor.style.top = touch.clientY + 'px';
      cursor.style.display = 'block';
    });

    document.addEventListener('touchend', () => {
      cursor.style.display = 'none'; 
    });
  } else {

    document.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
      cursor.style.display = 'block';
    });

    document.addEventListener('mousedown', () => {
      cursor.style.transform = 'scale(0.8) translate(-50%, -50%)';
    });

    document.addEventListener('mouseup', () => {
      cursor.style.transform = 'scale(1) translate(-50%, -50%)';
    });
  }


  const startMessage = "Click here to see the motion baby";
  let startTextContent = '';
  let startIndex = 0;
  let startCursorVisible = true;
  let isStartDeleting = false;

  function typeWriterStart() {
    if (!isStartDeleting && startIndex < startMessage.length) {
      startTextContent = startMessage.slice(0, startIndex + 1);
      startIndex++;
    } else if (isStartDeleting && startIndex > 0) {
      startTextContent = startMessage.slice(0, startIndex - 1);
      startIndex--;
    } else if (startIndex === startMessage.length) {
      isStartDeleting = true;
      setTimeout(typeWriterStart, 1000);
      return;
    } else if (startIndex === 0) {
      isStartDeleting = false;
    }
    startText.textContent = startTextContent + (startCursorVisible ? '|' : ' ');
    setTimeout(typeWriterStart, isStartDeleting ? 75 : 100);
  }

  setInterval(() => {
    startCursorVisible = !startCursorVisible;
    startText.textContent = startTextContent + (startCursorVisible ? '|' : ' ');
  }, 500);


  const DEFAULT_VISITOR_COUNT = 921234;

  function initializeVisitorCounter() {
    const storedValue = storage.get('totalVisitorCount');
    let totalVisitors = storedValue === null ? NaN : parseInt(storedValue, 10);
    if (!Number.isFinite(totalVisitors)) {
      if (storedValue !== null) {
        logError(`Discarding unreadable visitor count "${storedValue}"`);
      }
      totalVisitors = DEFAULT_VISITOR_COUNT;
      storage.set('totalVisitorCount', totalVisitors);
    }

    if (!storage.get('hasVisited')) {
      totalVisitors++;
      storage.set('totalVisitorCount', totalVisitors);
      storage.set('hasVisited', 'true');
    }

    visitorCount.textContent = totalVisitors.toLocaleString();
  }


  try {
    initializeVisitorCounter();
  } catch (err) {
    logError('Visitor counter failed to initialize', err);
    visitorCount.textContent = DEFAULT_VISITOR_COUNT.toLocaleString();
  }


  function initCursorTrail() {
    if (typeof cursorTrailEffect !== 'function') {
      logError('Cursor trail effect skipped: cursorTrailEffect is not loaded');
      return false;
    }
    try {
      new cursorTrailEffect({
        length: 10,
        size: 8,
        speed: 0.2
      });
      return true;
    } catch (err) {
      logError('Failed to initialize the cursor trail effect', err);
      return false;
    }
  }

  function enterSite() {
    startScreen.classList.add('hidden');
    startNote.classList.add('hidden');
    backgroundMusic.muted = false;
    playMedia(backgroundMusic, 'the home theme music');
    profileBlock.classList.remove('hidden');
    animation.fromTo(profileBlock,
      { opacity: 0, y: -50 },
      { opacity: 1, y: 0, duration: 1, ease: 'power2.out', onComplete: () => {
        profileBlock.classList.add('profile-appear');
        profileContainer.classList.add('orbit');
      }}
    );
    if (!isTouchDevice) {
      initCursorTrail();
    }
    typeWriterName();
    typeWriterBio();
  }

  startScreen.addEventListener('click', enterSite);

  startScreen.addEventListener('touchstart', (e) => {
    e.preventDefault();
    enterSite();
  });


  const name = "rb_do";
  let nameText = '';
  let nameIndex = 0;
  let isNameDeleting = false;
  let nameCursorVisible = true;

  function typeWriterName() {
    if (!isNameDeleting && nameIndex < name.length) {
      nameText = name.slice(0, nameIndex + 1);
      nameIndex++;
    } else if (isNameDeleting && nameIndex > 0) {
      nameText = name.slice(0, nameIndex - 1);
      nameIndex--;
    } else if (nameIndex === name.length) {
      isNameDeleting = true;
      setTimeout(typeWriterName, 10000);
      return;
    } else if (nameIndex === 0) {
      isNameDeleting = false;
    }
    profileName.textContent = nameText + (nameCursorVisible ? '|' : ' ');
    if (Math.random() < 0.1) {
      profileName.classList.add('glitch');
      setTimeout(() => profileName.classList.remove('glitch'), 200);
    }
    setTimeout(typeWriterName, isNameDeleting ? 150 : 300);
  }

  setInterval(() => {
    nameCursorVisible = !nameCursorVisible;
    profileName.textContent = nameText + (nameCursorVisible ? '|' : ' ');
  }, 500);


  const bioMessages = [
    "front end developer",
    "\"Hello, World!\""
  ];
  let bioText = '';
  let bioIndex = 0;
  let bioMessageIndex = 0;
  let isBioDeleting = false;
  let bioCursorVisible = true;

  function typeWriterBio() {
    if (!isBioDeleting && bioIndex < bioMessages[bioMessageIndex].length) {
      bioText = bioMessages[bioMessageIndex].slice(0, bioIndex + 1);
      bioIndex++;
    } else if (isBioDeleting && bioIndex > 0) {
      bioText = bioMessages[bioMessageIndex].slice(0, bioIndex - 1);
      bioIndex--;
    } else if (bioIndex === bioMessages[bioMessageIndex].length) {
      isBioDeleting = true;
      setTimeout(typeWriterBio, 2000);
      return;
    } else if (bioIndex === 0 && isBioDeleting) {
      isBioDeleting = false;
      bioMessageIndex = (bioMessageIndex + 1) % bioMessages.length;
    }
    profileBio.textContent = bioText + (bioCursorVisible ? '|' : ' ');
    if (Math.random() < 0.1) {
      profileBio.classList.add('glitch');
      setTimeout(() => profileBio.classList.remove('glitch'), 200);
    }
    setTimeout(typeWriterBio, isBioDeleting ? 75 : 150);
  }

  setInterval(() => {
    bioCursorVisible = !bioCursorVisible;
    profileBio.textContent = bioText + (bioCursorVisible ? '|' : ' ');
  }, 500);


  let currentAudio = backgroundMusic;
  let isMuted = false;

  volumeIcon.addEventListener('click', () => {
    isMuted = !isMuted;
    currentAudio.muted = isMuted;
    volumeIcon.innerHTML = isMuted
      ? `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"></path>`
      : `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path>`;
  });

  volumeIcon.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isMuted = !isMuted;
    currentAudio.muted = isMuted;
    volumeIcon.innerHTML = isMuted
      ? `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"></path>`
      : `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path>`;
  });

  volumeSlider.addEventListener('input', () => {
    currentAudio.volume = volumeSlider.value;
    isMuted = false;
    currentAudio.muted = false;
    volumeIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path>`;
  });


  transparencySlider.addEventListener('input', () => {
    const opacity = transparencySlider.value;
    if (opacity == 0) {
      profileBlock.style.background = 'rgba(0, 0, 0, 0)';
      profileBlock.style.borderOpacity = '0';
      profileBlock.style.borderColor = 'transparent';
      profileBlock.style.backdropFilter = 'none';
      skillsBlock.style.background = 'rgba(0, 0, 0, 0)';
      skillsBlock.style.borderOpacity = '0';
      skillsBlock.style.borderColor = 'transparent';
      skillsBlock.style.backdropFilter = 'none';
   
      profileBlock.style.pointerEvents = 'auto';
      socialIcons.forEach(icon => {
        icon.style.pointerEvents = 'auto';
        icon.style.opacity = '1';
      });
      badges.forEach(badge => {
        badge.style.pointerEvents = 'auto';
        badge.style.opacity = '1';
      });
      profilePicture.style.pointerEvents = 'auto';
      profilePicture.style.opacity = '1';
      profileName.style.opacity = '1';
      profileBio.style.opacity = '1';
      visitorCount.style.opacity = '1';
    } else {
      profileBlock.style.background = `rgba(0, 0, 0, ${opacity})`;
      profileBlock.style.borderOpacity = opacity;
      profileBlock.style.borderColor = '';
      profileBlock.style.backdropFilter = `blur(${10 * opacity}px)`;
      skillsBlock.style.background = `rgba(0, 0, 0, ${opacity})`;
      skillsBlock.style.borderOpacity = opacity;
      skillsBlock.style.borderColor = '';
      skillsBlock.style.backdropFilter = `blur(${10 * opacity}px)`;
      profileBlock.style.pointerEvents = 'auto';
      socialIcons.forEach(icon => {
        icon.style.pointerEvents = 'auto';
        icon.style.opacity = '1';
      });
      badges.forEach(badge => {
        badge.style.pointerEvents = 'auto';
        badge.style.opacity = '1';
      });
      profilePicture.style.pointerEvents = 'auto';
      profilePicture.style.opacity = '1';
      profileName.style.opacity = '1';
      profileBio.style.opacity = '1';
      visitorCount.style.opacity = '1';
    }
  });


  function switchTheme(videoSrc, audio, themeClass, overlay = null, overlayOverProfile = false) {
    let primaryColor;
    switch (themeClass) {
      case 'home-theme':
        primaryColor = '#00CED1';
        break;
      case 'hacker-theme':
        primaryColor = '#22C55E';
        break;
      case 'rain-theme':
        primaryColor = '#1E3A8A';
        break;
      case 'anime-theme':
        primaryColor = '#DC2626';
        break;
      case 'car-theme':
        primaryColor = '#EAB308';
        break;
      default:
        primaryColor = '#00CED1';
    }
    document.documentElement.style.setProperty('--primary-color', primaryColor);

    animation.to(backgroundVideo, {
      opacity: 0,
      duration: 0.5,
      ease: 'power2.in',
      onComplete: () => {
        backgroundVideo.src = videoSrc;
        backgroundVideo.load();
        playMedia(backgroundVideo, `the ${themeClass} background video`);

        if (currentAudio) {
          currentAudio.pause();
          currentAudio.currentTime = 0;
        }
        currentAudio = audio;
        currentAudio.volume = volumeSlider.value;
        currentAudio.muted = isMuted;
        playMedia(currentAudio, `the ${themeClass} music`);

        document.body.classList.remove('home-theme', 'hacker-theme', 'rain-theme', 'anime-theme', 'car-theme');
        document.body.classList.add(themeClass);

        hackerOverlay.classList.add('hidden');
        snowOverlay.classList.add('hidden');
        profileBlock.style.zIndex = overlayOverProfile ? 10 : 20;
        skillsBlock.style.zIndex = overlayOverProfile ? 10 : 20;
        if (overlay) {
          overlay.classList.remove('hidden');
        }

        if (themeClass === 'hacker-theme') {
          resultsButtonContainer.classList.remove('hidden');
        } else {
          resultsButtonContainer.classList.add('hidden');
          skillsBlock.classList.add('hidden');
          resultsHint.classList.add('hidden');
          profileBlock.classList.remove('hidden');
          animation.to(profileBlock, { x: 0, opacity: 1, duration: 0.5, ease: 'power2.out' });
        }

        animation.to(backgroundVideo, {
          opacity: 1,
          duration: 0.5,
          ease: 'power2.out',
          onComplete: () => {
            profileContainer.classList.remove('orbit');
            void profileContainer.offsetWidth;
            profileContainer.classList.add('orbit');
          }
        });
      }
    });
  }


  homeButton.addEventListener('click', () => {
    switchTheme('assets/background.mp4', backgroundMusic, 'home-theme');
  });
  homeButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    switchTheme('assets/background.mp4', backgroundMusic, 'home-theme');
  });

  hackerButton.addEventListener('click', () => {
    switchTheme('assets/hacker_background.mp4', hackerMusic, 'hacker-theme', hackerOverlay, false);
  });
  hackerButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    switchTheme('assets/hacker_background.mp4', hackerMusic, 'hacker-theme', hackerOverlay, false);
  });

  rainButton.addEventListener('click', () => {
    switchTheme('assets/rain_background.mov', rainMusic, 'rain-theme', snowOverlay, true);
  });
  rainButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    switchTheme('assets/rain_background.mov', rainMusic, 'rain-theme', snowOverlay, true);
  });

  animeButton.addEventListener('click', () => {
    switchTheme('assets/anime_background.mp4', animeMusic, 'anime-theme');
  });
  animeButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    switchTheme('assets/anime_background.mp4', animeMusic, 'anime-theme');
  });

  carButton.addEventListener('click', () => {
    switchTheme('assets/car_background.mp4', carMusic, 'car-theme');
  });
  carButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    switchTheme('assets/car_background.mp4', carMusic, 'car-theme');
  });

 
  function handleTilt(e, element) {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    let clientX, clientY;

    if (e.type === 'touchmove') {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const mouseX = clientX - centerX;
    const mouseY = clientY - centerY;

    const maxTilt = 15;
    const tiltX = (mouseY / rect.height) * maxTilt;
    const tiltY = -(mouseX / rect.width) * maxTilt;

    animation.to(element, {
      rotationX: tiltX,
      rotationY: tiltY,
      duration: 0.3,
      ease: 'power2.out',
      transformPerspective: 1000
    });
  }

  profileBlock.addEventListener('mousemove', (e) => handleTilt(e, profileBlock));
  profileBlock.addEventListener('touchmove', (e) => {
    e.preventDefault();
    handleTilt(e, profileBlock);
  });

  skillsBlock.addEventListener('mousemove', (e) => handleTilt(e, skillsBlock));
  skillsBlock.addEventListener('touchmove', (e) => {
    e.preventDefault();
    handleTilt(e, skillsBlock);
  });

  profileBlock.addEventListener('mouseleave', () => {
    animation.to(profileBlock, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.5,
      ease: 'power2.out'
    });
  });
  profileBlock.addEventListener('touchend', () => {
    animation.to(profileBlock, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.5,
      ease: 'power2.out'
    });
  });

  skillsBlock.addEventListener('mouseleave', () => {
    animation.to(skillsBlock, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.5,
      ease: 'power2.out'
    });
  });
  skillsBlock.addEventListener('touchend', () => {
    animation.to(skillsBlock, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.5,
      ease: 'power2.out'
    });
  });


  profilePicture.addEventListener('mouseenter', () => {
    glitchOverlay.style.opacity = '1';
    setTimeout(() => {
      glitchOverlay.style.opacity = '0';
    }, 500);
  });


  profilePicture.addEventListener('click', () => {
    profileContainer.classList.remove('fast-orbit');
    profileContainer.classList.remove('orbit');
    void profileContainer.offsetWidth;
    profileContainer.classList.add('fast-orbit');
    setTimeout(() => {
      profileContainer.classList.remove('fast-orbit');
      void profileContainer.offsetWidth;
      profileContainer.classList.add('orbit');
    }, 500);
  });

  profilePicture.addEventListener('touchstart', (e) => {
    e.preventDefault();
    profileContainer.classList.remove('fast-orbit');
    profileContainer.classList.remove('orbit');
    void profileContainer.offsetWidth;
    profileContainer.classList.add('fast-orbit');
    setTimeout(() => {
      profileContainer.classList.remove('fast-orbit');
      void profileContainer.offsetWidth;
      profileContainer.classList.add('orbit');
    }, 500);
  });

 
  let isShowingSkills = false;
  resultsButton.addEventListener('click', () => {
    if (!isShowingSkills) {
      animation.to(profileBlock, {
        x: -100,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
        onComplete: () => {
          profileBlock.classList.add('hidden');
          skillsBlock.classList.remove('hidden');
          animation.fromTo(skillsBlock,
            { x: 100, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
          );
          animation.to(pythonBar, { width: '87%', duration: 2, ease: 'power2.out' });
          animation.to(cppBar, { width: '75%', duration: 2, ease: 'power2.out' });
          animation.to(csharpBar, { width: '80%', duration: 2, ease: 'power2.out' });
        }
      });
      resultsHint.classList.remove('hidden');
      isShowingSkills = true;
    } else {
      animation.to(skillsBlock, {
        x: 100,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
        onComplete: () => {
          skillsBlock.classList.add('hidden');
          profileBlock.classList.remove('hidden');
          animation.fromTo(profileBlock,
            { x: -100, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
          );
        }
      });
      resultsHint.classList.add('hidden');
      isShowingSkills = false;
    }
  });

  resultsButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!isShowingSkills) {
      animation.to(profileBlock, {
        x: -100,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
        onComplete: () => {
          profileBlock.classList.add('hidden');
          skillsBlock.classList.remove('hidden');
          animation.fromTo(skillsBlock,
            { x: 100, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
          );
          animation.to(pythonBar, { width: '87%', duration: 2, ease: 'power2.out' });
          animation.to(cppBar, { width: '75%', duration: 2, ease: 'power2.out' });
          animation.to(csharpBar, { width: '80%', duration: 2, ease: 'power2.out' });
        }
      });
      resultsHint.classList.remove('hidden');
      isShowingSkills = true;
    } else {
      animation.to(skillsBlock, {
        x: 100,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
        onComplete: () => {
          skillsBlock.classList.add('hidden');
          profileBlock.classList.remove('hidden');
          animation.fromTo(profileBlock,
            { x: -100, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
          );
        }
      });
      resultsHint.classList.add('hidden');
      isShowingSkills = false;
    }
  });


  typeWriterStart();