import { describe, expect, it, vi } from 'vitest';
import { dispatchTouch, loadScript } from './test-helpers.js';

const startMessage = 'Click here to see the motion baby';

function fireInput(element) {
  element.dispatchEvent(new Event('input', { bubbles: true }));
}

function fireClick(element) {
  element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

function fireTouchStart(element) {
  dispatchTouch(element, 'touchstart');
}

describe('media initialization', () => {
  it('configures and starts the background media', async () => {
    const { play } = await loadScript();
    const music = document.getElementById('background-music');
    const video = document.getElementById('background');

    expect(music.volume).toBeCloseTo(0.3);
    expect(video.muted).toBe(true);
    expect(play).toHaveBeenCalledTimes(1);
    expect(play.mock.instances[0]).toBe(video);
  });

  it('returns when either media element is absent', async () => {
    const { play } = await loadScript({
      omit: ['background-music', 'background']
    });

    expect(play).not.toHaveBeenCalled();
  });

  it('catches a rejected background video play promise', async () => {
    const { play } = await loadScript({ rejectPlay: true });

    await Promise.resolve();
    expect(play).toHaveBeenCalledTimes(1);
  });
});

describe('visitor counter', () => {
  it('seeds, increments, marks, and locale-formats a first visit', async () => {
    await loadScript();

    expect(localStorage.getItem('totalVisitorCount')).toBe('921235');
    expect(localStorage.getItem('hasVisited')).toBe('true');
    expect(document.getElementById('visitor-count').textContent)
      .toBe((921235).toLocaleString());
  });

  it('keeps an existing visited count unchanged', async () => {
    await loadScript({
      storage: { totalVisitorCount: '1234567', hasVisited: 'true' }
    });

    expect(document.getElementById('visitor-count').textContent)
      .toBe((1234567).toLocaleString());
    expect(localStorage.getItem('totalVisitorCount')).toBe('1234567');
  });
});

describe('start screen and cursors', () => {
  it('types, holds, deletes, and blinks the start message', async () => {
    await loadScript();
    const startText = document.getElementById('start-text');
    const initialCursor = startText.textContent.at(-1);

    vi.advanceTimersByTime(500);
    expect(startText.textContent.at(-1)).not.toBe(initialCursor);

    await loadScript();
    const freshStartText = document.getElementById('start-text');
    for (let index = 0; index < startMessage.length + 2; index += 1) {
      vi.advanceTimersByTime(100);
      if (freshStartText.textContent.startsWith(startMessage)) break;
    }
    expect(freshStartText.textContent.startsWith(startMessage)).toBe(true);
    vi.advanceTimersByTime(100);
    expect(freshStartText.textContent.startsWith(startMessage)).toBe(true);

    vi.advanceTimersByTime(1000);
    expect(freshStartText.textContent.length).toBeLessThan(startMessage.length + 2);
  });

  it('uses the pointer cursor branch and starts the desktop intro', async () => {
    const { gsap, cursorTrailEffect } = await loadScript();
    const cursor = document.querySelector('.custom-cursor');
    const startScreen = document.getElementById('start-screen');
    const profileBlock = document.getElementById('profile-block');
    const profileContainer = document.querySelector('.profile-container');
    const music = document.getElementById('background-music');

    document.dispatchEvent(new MouseEvent('mousemove', {
      clientX: 42,
      clientY: 24,
      bubbles: true
    }));
    expect(cursor.style.left).toBe('42px');
    expect(cursor.style.top).toBe('24px');
    expect(cursor.style.display).toBe('block');
    document.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    expect(cursor.style.transform).toContain('scale(0.8)');
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    expect(cursor.style.transform).toContain('scale(1)');

    fireClick(startScreen);
    expect(startScreen.classList.contains('hidden')).toBe(true);
    expect(document.getElementById('start-note').classList.contains('hidden'))
      .toBe(true);
    expect(music.muted).toBe(false);
    expect(profileBlock.classList.contains('hidden')).toBe(false);
    expect(cursorTrailEffect).toHaveBeenCalledWith({
      length: 10,
      size: 8,
      speed: 0.2
    });

    const intro = gsap.calls.find((call) => (
      call.method === 'fromTo' && call.target === profileBlock
    ));
    gsap.complete(intro);
    expect(profileBlock.classList.contains('profile-appear')).toBe(true);
    expect(profileContainer.classList.contains('orbit')).toBe(true);
    expect(document.getElementById('profile-name').textContent.startsWith('r'))
      .toBe(true);
    expect(document.getElementById('profile-bio').textContent.startsWith('f'))
      .toBe(true);
  });

  it('uses the touch cursor branch and touchstart intro', async () => {
    const { gsap, cursorTrailEffect } = await loadScript({ touch: true });
    const cursor = document.querySelector('.custom-cursor');
    const startScreen = document.getElementById('start-screen');
    const profileBlock = document.getElementById('profile-block');

    dispatchTouch(document, 'touchstart', 18, 27);
    expect(cursor.style.left).toBe('18px');
    expect(cursor.style.top).toBe('27px');
    expect(cursor.style.display).toBe('block');
    dispatchTouch(document, 'touchmove', 30, 40);
    expect(cursor.style.left).toBe('30px');
    dispatchTouch(document, 'touchend');
    expect(cursor.style.display).toBe('none');

    fireTouchStart(startScreen);
    expect(startScreen.classList.contains('hidden')).toBe(true);
    expect(profileBlock.classList.contains('hidden')).toBe(false);
    expect(cursorTrailEffect).not.toHaveBeenCalled();
    gsap.complete(gsap.calls.find((call) => call.target === profileBlock));
    expect(profileBlock.classList.contains('profile-appear')).toBe(true);
  });

  it('catches desktop cursor and click playback failures', async () => {
    const { cursorTrailEffect, play } = await loadScript({ rejectPlay: true });
    cursorTrailEffect.mockImplementation(() => {
      throw new Error('cursor unavailable');
    });

    fireClick(document.getElementById('start-screen'));
    await Promise.resolve();
    expect(play).toHaveBeenCalledTimes(2);
  });

  it('catches pointer-mode touch playback and cursor failures', async () => {
    const { cursorTrailEffect, play } = await loadScript({ rejectPlay: true });
    cursorTrailEffect.mockImplementation(() => {
      throw new Error('cursor unavailable');
    });

    fireTouchStart(document.getElementById('start-screen'));
    await Promise.resolve();
    expect(play).toHaveBeenCalledTimes(2);
  });
});

describe('profile typewriters', () => {
  it('types and deletes the name, then cycles the bio message', async () => {
    await loadScript();
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    fireClick(document.getElementById('start-screen'));

    const name = document.getElementById('profile-name');
    vi.advanceTimersByTime(1500);
    expect(name.textContent.startsWith('rb_do')).toBe(true);
    vi.advanceTimersByTime(10000 + 1);
    expect(name.textContent.startsWith('rb_d')).toBe(true);

    await loadScript();
    fireClick(document.getElementById('start-screen'));
    const bio = document.getElementById('profile-bio');
    const firstBio = 'front end developer';
    vi.advanceTimersByTime(
      (firstBio.length - 1) * 150 +
      150 +
      2000 +
      (firstBio.length - 1) * 75 +
      75 +
      150
    );
    expect(bio.textContent.startsWith('"')).toBe(true);
    expect(name.classList.contains('glitch')).toBe(false);
    expect(bio.classList.contains('glitch')).toBe(false);
  });

  it('adds and removes glitch classes for both typewriters', async () => {
    await loadScript();
    vi.spyOn(Math, 'random').mockReturnValue(0.05);
    fireClick(document.getElementById('start-screen'));

    const name = document.getElementById('profile-name');
    const bio = document.getElementById('profile-bio');
    expect(name.classList.contains('glitch')).toBe(true);
    expect(bio.classList.contains('glitch')).toBe(true);
    vi.advanceTimersByTime(200);
    expect(name.classList.contains('glitch')).toBe(false);
    expect(bio.classList.contains('glitch')).toBe(false);
  });
});

describe('volume and transparency controls', () => {
  it('toggles mute and restores the unmuted SVG on click and input', async () => {
    await loadScript();
    const icon = document.getElementById('volume-icon');
    const slider = document.getElementById('volume-slider');
    const music = document.getElementById('background-music');

    fireClick(icon);
    expect(music.muted).toBe(true);
    expect(icon.innerHTML).toContain('M17 14');
    fireClick(icon);
    expect(music.muted).toBe(false);
    expect(icon.innerHTML).toContain('M15.536 8.464');

    slider.value = '0.72';
    fireInput(slider);
    expect(music.volume).toBeCloseTo(0.72);
    expect(music.muted).toBe(false);
    expect(icon.innerHTML).toContain('M15.536 8.464');
  });

  it('toggles mute from a touchstart', async () => {
    await loadScript({ touch: true });
    const icon = document.getElementById('volume-icon');
    const music = document.getElementById('background-music');

    fireTouchStart(icon);
    expect(music.muted).toBe(true);
    expect(icon.innerHTML).toContain('M17 14');
    fireTouchStart(icon);
    expect(music.muted).toBe(false);
    expect(icon.innerHTML).toContain('M15.536 8.464');
  });

  it('handles transparent and translucent panels without blocking content', async () => {
    await loadScript();
    const transparency = document.getElementById('transparency-slider');
    const profile = document.getElementById('profile-block');
    const skills = document.getElementById('skills-block');
    const profilePicture = document.querySelector('.profile-picture');
    const icons = [...document.querySelectorAll('.social-icon')];
    const badges = [...document.querySelectorAll('.badge')];

    transparency.value = '0';
    fireInput(transparency);
    expect(profile.style.background).toBe('rgba(0, 0, 0, 0)');
    expect(profile.style.backdropFilter).toBe('none');
    expect(profile.style.borderColor).toBe('transparent');
    expect(profile.style.pointerEvents).toBe('auto');

    transparency.value = '0.4';
    fireInput(transparency);
    expect(profile.style.background).toBe('rgba(0, 0, 0, 0.4)');
    expect(profile.style.backdropFilter).toBe('blur(4px)');
    expect(profile.style.borderColor).toBe('');
    expect(skills.style.background).toBe('rgba(0, 0, 0, 0.4)');
    [...icons, ...badges, profilePicture].forEach((element) => {
      expect(element.style.pointerEvents).toBe('auto');
      expect(element.style.opacity).toBe('1');
    });
  });
});

const themes = [
  {
    id: 'home-theme',
    className: 'home-theme',
    color: '#00CED1',
    video: 'assets/background.mp4',
    audio: 'background-music',
    overlay: null,
    zIndex: '20'
  },
  {
    id: 'hacker-theme',
    className: 'hacker-theme',
    color: '#22C55E',
    video: 'assets/hacker_background.mp4',
    audio: 'hacker-music',
    overlay: 'hacker-overlay',
    zIndex: '20'
  },
  {
    id: 'rain-theme',
    className: 'rain-theme',
    color: '#1E3A8A',
    video: 'assets/rain_background.mov',
    audio: 'rain-music',
    overlay: 'snow-overlay',
    zIndex: '10'
  },
  {
    id: 'anime-theme',
    className: 'anime-theme',
    color: '#DC2626',
    video: 'assets/anime_background.mp4',
    audio: 'anime-music',
    overlay: null,
    zIndex: '20'
  },
  {
    id: 'car-theme',
    className: 'car-theme',
    color: '#EAB308',
    video: 'assets/car_background.mp4',
    audio: 'car-music',
    overlay: null,
    zIndex: '20'
  }
];

describe('theme switching', () => {
  it.each(themes)('switches to $className on click', async (theme) => {
    const { gsap, play, pause } = await loadScript();
    const oldAudio = document.getElementById('background-music');
    const newAudio = document.getElementById(theme.audio);
    const video = document.getElementById('background');
    const profile = document.getElementById('profile-block');
    const skills = document.getElementById('skills-block');
    const results = document.getElementById('results-button-container');
    const hint = document.getElementById('results-hint');
    const profileContainer = document.querySelector('.profile-container');

    oldAudio.currentTime = 12;
    const slider = document.getElementById('volume-slider');
    slider.value = '0.42';
    fireInput(slider);
    fireClick(document.getElementById(theme.id));

    expect(document.documentElement.style.getPropertyValue('--primary-color'))
      .toBe(theme.color);
    const fadeOut = gsap.calls.at(-1);
    expect(fadeOut.vars.opacity).toBe(0);
    gsap.complete(fadeOut);
    expect(video.src).toContain(theme.video);
    expect(oldAudio.currentTime).toBe(0);
    expect(pause).toHaveBeenCalled();
    expect(newAudio.volume).toBeCloseTo(0.42);
    expect(newAudio.muted).toBe(false);
    expect(play).toHaveBeenCalledTimes(2);

    fireClick(document.getElementById('volume-icon'));
    expect(newAudio.muted).toBe(true);
    fireClick(document.getElementById(theme.id));
    const secondFadeOut = gsap.calls.at(-1);
    gsap.complete(secondFadeOut);
    expect(newAudio.muted).toBe(true);

    expect(document.body.className).toContain(theme.className);
    themes
      .filter(({ className }) => className !== theme.className)
      .forEach(({ className }) => {
        expect(document.body.classList.contains(className)).toBe(false);
      });
    expect(profile.style.zIndex).toBe(theme.zIndex);
    expect(skills.style.zIndex).toBe(theme.zIndex);
    ['hacker-overlay', 'snow-overlay'].forEach((overlay) => {
      expect(document.getElementById(overlay).classList.contains('hidden'))
        .toBe(overlay !== theme.overlay);
    });
    expect(results.classList.contains('hidden')).toBe(theme.className !== 'hacker-theme');
    if (theme.className === 'hacker-theme') {
      expect(profile.classList.contains('hidden')).toBe(false);
    } else {
      expect(skills.classList.contains('hidden')).toBe(true);
      expect(hint.classList.contains('hidden')).toBe(true);
      expect(profile.classList.contains('hidden')).toBe(false);
    }

    const fadeIn = gsap.calls.at(-1);
    gsap.complete(fadeIn);
    expect(profileContainer.classList.contains('orbit')).toBe(true);
  });

  it.each(themes)('switches to $className on touchstart', async (theme) => {
    const { gsap } = await loadScript({ touch: true });
    const button = document.getElementById(theme.id);

    fireTouchStart(button);
    const fadeOut = gsap.calls.at(-1);
    gsap.complete(fadeOut);
    expect(document.body.classList.contains(theme.className)).toBe(true);
  });
});

describe('tilt interactions', () => {
  it('tilts both blocks from pointer movement and resets them', async () => {
    const { gsap } = await loadScript();
    const profile = document.getElementById('profile-block');
    const skills = document.getElementById('skills-block');
    [profile, skills].forEach((element) => {
      element.getBoundingClientRect = () => ({
        left: 10,
        top: 20,
        width: 200,
        height: 100
      });
    });

    profile.dispatchEvent(new MouseEvent('mousemove', {
      clientX: 160,
      clientY: 70,
      bubbles: true
    }));
    let tilt = gsap.calls.at(-1).vars;
    expect(tilt.rotationX).toBeCloseTo(0);
    expect(tilt.rotationY).toBeCloseTo(-3.75);
    skills.dispatchEvent(new MouseEvent('mousemove', {
      clientX: 60,
      clientY: 95,
      bubbles: true
    }));
    tilt = gsap.calls.at(-1).vars;
    expect(tilt.rotationX).toBeCloseTo(3.75);
    expect(tilt.rotationY).toBeCloseTo(3.75);

    profile.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
    skills.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
    expect(gsap.calls.at(-2).vars.rotationX).toBe(0);
    expect(gsap.calls.at(-1).vars.rotationY).toBe(0);
  });

  it('tilts both blocks from touch movement and resets them', async () => {
    const { gsap } = await loadScript({ touch: true });
    const profile = document.getElementById('profile-block');
    const skills = document.getElementById('skills-block');
    [profile, skills].forEach((element) => {
      element.getBoundingClientRect = () => ({
        left: 0,
        top: 0,
        width: 100,
        height: 100
      });
    });

    dispatchTouch(profile, 'touchmove', 100, 100);
    expect(gsap.calls.at(-1).vars.rotationX).toBeCloseTo(7.5);
    expect(gsap.calls.at(-1).vars.rotationY).toBeCloseTo(-7.5);
    dispatchTouch(skills, 'touchmove', 0, 0);
    expect(gsap.calls.at(-1).vars.rotationX).toBeCloseTo(-7.5);
    expect(gsap.calls.at(-1).vars.rotationY).toBeCloseTo(7.5);
    dispatchTouch(profile, 'touchend');
    dispatchTouch(skills, 'touchend');
    expect(gsap.calls.at(-2).vars.rotationX).toBe(0);
    expect(gsap.calls.at(-1).vars.rotationY).toBe(0);
  });
});

describe('profile picture interactions', () => {
  it('flashes the glitch overlay and returns from fast orbit on click', async () => {
    await loadScript();
    const picture = document.querySelector('.profile-picture');
    const overlay = document.querySelector('.glitch-overlay');
    const container = document.querySelector('.profile-container');

    picture.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    expect(overlay.style.opacity).toBe('1');
    vi.advanceTimersByTime(500);
    expect(overlay.style.opacity).toBe('0');

    fireClick(picture);
    expect(container.classList.contains('fast-orbit')).toBe(true);
    vi.advanceTimersByTime(500);
    expect(container.classList.contains('fast-orbit')).toBe(false);
    expect(container.classList.contains('orbit')).toBe(true);
  });

  it('restarts orbit from touchstart', async () => {
    await loadScript({ touch: true });
    const picture = document.querySelector('.profile-picture');
    const container = document.querySelector('.profile-container');

    fireTouchStart(picture);
    expect(container.classList.contains('fast-orbit')).toBe(true);
    vi.advanceTimersByTime(500);
    expect(container.classList.contains('fast-orbit')).toBe(false);
    expect(container.classList.contains('orbit')).toBe(true);
  });
});

describe('results button', () => {
  it('shows skills and reverses to the profile on click', async () => {
    const { gsap } = await loadScript();
    const button = document.getElementById('results-theme');
    const profile = document.getElementById('profile-block');
    const skills = document.getElementById('skills-block');
    const hint = document.getElementById('results-hint');

    fireClick(button);
    expect(hint.classList.contains('hidden')).toBe(false);
    const profileOut = gsap.calls.at(-1);
    gsap.complete(profileOut);
    expect(profile.classList.contains('hidden')).toBe(true);
    expect(skills.classList.contains('hidden')).toBe(false);
    expect(gsap.calls.some((call) => (
      call.target === document.getElementById('python-bar') &&
      call.vars.width === '87%'
    ))).toBe(true);
    expect(gsap.calls.some((call) => (
      call.target === document.getElementById('cpp-bar') &&
      call.vars.width === '75%'
    ))).toBe(true);
    expect(gsap.calls.some((call) => (
      call.target === document.getElementById('csharp-bar') &&
      call.vars.width === '80%'
    ))).toBe(true);

    fireClick(button);
    expect(hint.classList.contains('hidden')).toBe(true);
    const skillsOut = gsap.calls.at(-1);
    gsap.complete(skillsOut);
    expect(skills.classList.contains('hidden')).toBe(true);
    expect(profile.classList.contains('hidden')).toBe(false);
  });

  it('shows and hides skills from touchstart', async () => {
    const { gsap } = await loadScript({ touch: true });
    const button = document.getElementById('results-theme');
    const profile = document.getElementById('profile-block');
    const skills = document.getElementById('skills-block');

    fireTouchStart(button);
    gsap.complete(gsap.calls.at(-1));
    expect(profile.classList.contains('hidden')).toBe(true);
    expect(skills.classList.contains('hidden')).toBe(false);
    fireTouchStart(button);
    gsap.complete(gsap.calls.at(-1));
    expect(profile.classList.contains('hidden')).toBe(false);
    expect(skills.classList.contains('hidden')).toBe(true);
  });
});
