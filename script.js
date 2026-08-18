let hasUserInteracted = false;

function initMedia() {
  console.log("initMedia called");
  const backgroundMusic = document.getElementById('background-music');
  const backgroundVideo = document.getElementById('background');
  if (!backgroundMusic || !backgroundVideo) {
    console.error("Media elements not found");
    return;
  }
  backgroundMusic.volume = 0.3;
  backgroundVideo.muted = true; 

  
  playMedia(backgroundVideo, "background video");
}

// Initialize media elements
initMedia();
const startScreen = document.getElementById('start-screen');
const startText = document.getElementById('start-text');
const startNote = document.getElementById('start-note');
const profileName = document.getElementById('profile-name');
const profileBio = document.getElementById('profile-bio');
const visitorCount = document.getElementById('visitor-count');
const backgroundMusic = document.getElementById('background-music');
const hackerMusic = document.getElementById('hacker-music');
const rainMusic = document.getElementById('rain-music');
const animeMusic = document.getElementById('anime-music');
const carMusic = document.getElementById('car-music');
const homeButton = document.getElementById('home-theme');
const hackerButton = document.getElementById('hacker-theme');
const rainButton = document.getElementById('rain-theme');
const animeButton = document.getElementById('anime-theme');
const carButton = document.getElementById('car-theme');
const resultsButtonContainer = document.getElementById('results-button-container');
const resultsButton = document.getElementById('results-theme');
const volumeIcon = document.getElementById('volume-icon');
const volumeSlider = document.getElementById('volume-slider');
const transparencySlider = document.getElementById('transparency-slider');
const backgroundVideo = document.getElementById('background');
const hackerOverlay = document.getElementById('hacker-overlay');
const snowOverlay = document.getElementById('snow-overlay');
const glitchOverlay = document.querySelector('.glitch-overlay');
const profileBlock = document.getElementById('profile-block');
const skillsBlock = document.getElementById('skills-block');
const pythonBar = document.getElementById('python-bar');
const cppBar = document.getElementById('cpp-bar');
  const csharpBar = document.getElementById('csharp-bar');
  const resultsHint = document.getElementById('results-hint');
  const profilePicture = document.querySelector('.profile-picture');
  const profileContainer = document.querySelector('.profile-container');
  const socialIcons = document.querySelectorAll('.social-icon');
  const badges = document.querySelectorAll('.badge');

  
  const cursor = document.querySelector('.custom-cursor');
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

  function moveCursor(e) {
    const { x, y } = pointerPosition(e);
    cursor.style.left = x + 'px';
    cursor.style.top = y + 'px';
    cursor.style.display = 'block';
  }

  if (isTouchDevice) {
    document.body.classList.add('touch-device');

    document.addEventListener('touchstart', moveCursor);
    document.addEventListener('touchmove', moveCursor);

    document.addEventListener('touchend', () => {
      cursor.style.display = 'none'; 
    });
  } else {

    document.addEventListener('mousemove', moveCursor);

    document.addEventListener('mousedown', () => {
      cursor.style.transform = 'scale(0.8) translate(-50%, -50%)';
    });

    document.addEventListener('mouseup', () => {
      cursor.style.transform = 'scale(1) translate(-50%, -50%)';
    });
  }


  const startTypewriter = createTypewriter({
    element: startText,
    messages: "Click here to see the motion baby",
    typeDelay: 100,
    deleteDelay: 75,
    holdDelay: 1000
  });


  function initializeVisitorCounter() {
    let totalVisitors = localStorage.getItem('totalVisitorCount');
    if (!totalVisitors) {
      totalVisitors = 921234;
      localStorage.setItem('totalVisitorCount', totalVisitors);
    } else {
      totalVisitors = parseInt(totalVisitors);
    }

    const hasVisited = localStorage.getItem('hasVisited');
    if (!hasVisited) {
      totalVisitors++;
      localStorage.setItem('totalVisitorCount', totalVisitors);
      localStorage.setItem('hasVisited', 'true');
    }

    visitorCount.textContent = totalVisitors.toLocaleString();
  }


  initializeVisitorCounter();


  const nameTypewriter = createTypewriter({
    element: profileName,
    messages: "rb_do",
    typeDelay: 300,
    deleteDelay: 150,
    holdDelay: 10000,
    glitchChance: 0.1
  });

  const bioTypewriter = createTypewriter({
    element: profileBio,
    messages: [
      "front end developer",
      "\"Hello, World!\""
    ],
    typeDelay: 150,
    deleteDelay: 75,
    holdDelay: 2000,
    glitchChance: 0.1
  });

  onActivate(startScreen, () => {
    startScreen.classList.add('hidden');
    startNote.classList.add('hidden');
    backgroundMusic.muted = false;
    playMedia(backgroundMusic, "music after start screen activation");
    profileBlock.classList.remove('hidden');
    gsap.fromTo(profileBlock,
      { opacity: 0, y: -50 },
      { opacity: 1, y: 0, duration: 1, ease: 'power2.out', onComplete: () => {
        profileBlock.classList.add('profile-appear');
        profileContainer.classList.add('orbit');
      }}
    );
    if (!isTouchDevice) {
      try {
        new cursorTrailEffect({
          length: 10,
          size: 8,
          speed: 0.2
        });
        console.log("Cursor trail initialized");
      } catch (err) {
        console.error("Failed to initialize cursor trail effect:", err);
      }
    }
    nameTypewriter.start();
    bioTypewriter.start();
  });


  let currentAudio = backgroundMusic;
  let isMuted = false;

  onActivate(volumeIcon, () => {
    isMuted = !isMuted;
    currentAudio.muted = isMuted;
    volumeIcon.innerHTML = isMuted ? VOLUME_ICON_MUTED : VOLUME_ICON_ON;
  });

  volumeSlider.addEventListener('input', () => {
    currentAudio.volume = volumeSlider.value;
    isMuted = false;
    currentAudio.muted = false;
    volumeIcon.innerHTML = VOLUME_ICON_ON;
  });


  transparencySlider.addEventListener('input', () => {
    applyPanelOpacity([profileBlock, skillsBlock], transparencySlider.value);

    profileBlock.style.pointerEvents = 'auto';
    setPointerVisibility([...socialIcons, ...badges, profilePicture]);
    setPointerVisibility([profileName, profileBio, visitorCount], { pointerEvents: '' });
  });


  const themes = [
    { button: homeButton, themeClass: 'home-theme', videoSrc: 'assets/background.mp4', audio: backgroundMusic, primaryColor: '#00CED1' },
    { button: hackerButton, themeClass: 'hacker-theme', videoSrc: 'assets/hacker_background.mp4', audio: hackerMusic, primaryColor: '#22C55E', overlay: hackerOverlay },
    { button: rainButton, themeClass: 'rain-theme', videoSrc: 'assets/rain_background.mov', audio: rainMusic, primaryColor: '#1E3A8A', overlay: snowOverlay, overlayOverProfile: true },
    { button: animeButton, themeClass: 'anime-theme', videoSrc: 'assets/anime_background.mp4', audio: animeMusic, primaryColor: '#DC2626' },
    { button: carButton, themeClass: 'car-theme', videoSrc: 'assets/car_background.mp4', audio: carMusic, primaryColor: '#EAB308' }
  ];
  const themeClasses = themes.map(theme => theme.themeClass);

  function switchTheme({ videoSrc, audio, themeClass, primaryColor, overlay = null, overlayOverProfile = false }) {
    document.documentElement.style.setProperty('--primary-color', primaryColor);

    gsap.to(backgroundVideo, {
      opacity: 0,
      duration: 0.5,
      ease: 'power2.in',
      onComplete: () => {
        backgroundVideo.src = videoSrc;

        if (currentAudio) {
          currentAudio.pause();
          currentAudio.currentTime = 0;
        }
        currentAudio = audio;
        currentAudio.volume = volumeSlider.value;
        currentAudio.muted = isMuted;
        playMedia(currentAudio, "theme music");

        document.body.classList.remove(...themeClasses);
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
          gsap.to(profileBlock, { x: 0, opacity: 1, duration: 0.5, ease: 'power2.out' });
        }

        gsap.to(backgroundVideo, {
          opacity: 1,
          duration: 0.5,
          ease: 'power2.out',
          onComplete: () => restartAnimation(profileContainer, 'orbit')
        });
      }
    });
  }


  themes.forEach(theme => {
    onActivate(theme.button, () => switchTheme(theme));
  });


  [profileBlock, skillsBlock].forEach(block => {
    onPointerMove(block, (e) => tiltTowardsPointer(e, block));
    onPointerLeave(block, () => resetTilt(block));
  });


  profilePicture.addEventListener('mouseenter', () => {
    glitchOverlay.style.opacity = '1';
    setTimeout(() => {
      glitchOverlay.style.opacity = '0';
    }, 500);
  });


  onActivate(profilePicture, () => {
    profileContainer.classList.remove('orbit');
    restartAnimation(profileContainer, 'fast-orbit');
    setTimeout(() => {
      profileContainer.classList.remove('fast-orbit');
      restartAnimation(profileContainer, 'orbit');
    }, 500);
  });

 
  const skillBars = [
    { bar: pythonBar, width: '87%' },
    { bar: cppBar, width: '75%' },
    { bar: csharpBar, width: '80%' }
  ];
  let isShowingSkills = false;

  onActivate(resultsButton, () => {
    if (!isShowingSkills) {
      slidePanels({
        outgoing: profileBlock,
        incoming: skillsBlock,
        outgoingX: -100,
        incomingX: 100,
        onIncomingShown: () => {
          skillBars.forEach(({ bar, width }) => {
            gsap.to(bar, { width, duration: 2, ease: 'power2.out' });
          });
        }
      });
      resultsHint.classList.remove('hidden');
    } else {
      slidePanels({
        outgoing: skillsBlock,
        incoming: profileBlock,
        outgoingX: 100,
        incomingX: -100
      });
      resultsHint.classList.add('hidden');
    }
    isShowingSkills = !isShowingSkills;
  });


  startTypewriter.start();