import { sound } from "./audio";
const TRACK_KEY = "portfolio-audio-track";
const VOLUME_KEY = "portfolio-audio-volume";
const PASSWORD_ITERATIONS = 310_000;
const PAGE_PASSWORDS = {
  1: { salt: "30cc7e6518e667b64feb7c3d48090e0a", hash: "22cbf07423002f7e09c6c391897c28e6f71131a1968f1f045c818433c572df63", key: "portfolio-music-page-1-password-hash" },
  2: { salt: "00e06af37e96e31eb6ded5664b6d9c89", hash: "bb336efd6ad4234b80e80993977887a0ef02fcb17d4eaf6d19eb0f3b66204956", key: "portfolio-music-page-2-password-hash" },
} as const;

type MusicPage = 1 | 2;
let memoryPasswordHashes: Record<MusicPage, string> = {
  1: PAGE_PASSWORDS[1].hash,
  2: PAGE_PASSWORDS[2].hash,
};

const MUSIC_TRACKS = [
  { id: "digital-clouds", title: "Digital Clouds", subtitle: "Chill electronic", artist: "Alejandro Magana (A. M.)", duration: "1:41", file: "digital-clouds", mime: "audio/wav", page: 1 },
  { id: "vastness", title: "Vastness", subtitle: "Ambient electronica", artist: "Andrew Ev", duration: "3:50", file: "vastness", mime: "audio/wav", page: 1 },
  { id: "driving-ambition", title: "Driving Ambition", subtitle: "Uplifting film score", artist: "Ahjay Stelino", duration: "1:42", file: "driving-ambition", mime: "audio/wav", page: 1 },
  { id: "valley-sunset", title: "Valley Sunset", subtitle: "Atmospheric synth", artist: "Alejandro Magana (A. M.)", duration: "2:14", file: "valley-sunset", mime: "audio/wav", page: 1 },
  { id: "china-chinese-asian", title: "China Chinese Asian Music", subtitle: "Epic Chinese cinematic", artist: "Tunetank", duration: "1:41", file: "china-chinese-asian", mime: "audio/wav", page: 1 },
  { id: "china-traditional-cinematic", title: "China Traditional Cinematic", subtitle: "Serene Chinese folk score", artist: "Tunetank", duration: "1:50", file: "china-traditional-cinematic", mime: "audio/wav", page: 1 },
  { id: "theme", title: "Theme", subtitle: "Personal theme", artist: "Custom audio", duration: "4:06", file: "Theme", mime: "audio/wav", page: 2 },
  { id: "angel-piano", title: "Angel Piano", subtitle: "Piano instrumental", artist: "good_b_music", duration: "2:12", file: "good_b_music-angel-piano-main-9625", mime: "audio/mpeg", page: 2 },
  { id: "two-hearts-one-promise", title: "Two Hearts, One Promise", subtitle: "Romantic song", artist: "jddprostudio", duration: "3:43", file: "jddprostudio-two-hearts-one-promise-453822", mime: "audio/mpeg", page: 2 },
  { id: "you-are-the-one", title: "You Are the One", subtitle: "Pop love song", artist: "jumadiharyanto07", duration: "5:56", file: "jumadiharyanto07-you-are-the-one-509445", mime: "audio/mpeg", page: 2 },
  { id: "mornings-whisper", title: "Morning's Whisper", subtitle: "Indie folk love song", artist: "kaazoom", duration: "2:57", file: "kaazoom-mornings-whisper-indie-folk-love-song-male-vocal-509675", mime: "audio/mpeg", page: 2 },
  { id: "snow-on-the-windowsill", title: "Snow on the Windowsill", subtitle: "Romantic Christmas song", artist: "kaazoom", duration: "3:23", file: "kaazoom-snow-on-the-windowsill-romantic-christmas-song-437856", mime: "audio/mpeg", page: 2 },
  { id: "reflected-light", title: "Reflected Light", subtitle: "Cinematic score", artist: "sergepavkinmusic", duration: "3:45", file: "sergepavkinmusic-reflected-light-147979", mime: "audio/mpeg", page: 2 },
  { id: "pop-vocal", title: "Pop Vocal", subtitle: "Pop song", artist: "the_mountain", duration: "2:34", file: "the_mountain-pop-vocal-246791", mime: "audio/mpeg", page: 2 },
  { id: "original-song", title: "Original Song", subtitle: "Original music", artist: "u_kg70d7oels", duration: "2:39", file: "u_kg70d7oels-original-song-239607", mime: "audio/mpeg", page: 2 },
] as const;

type MusicTrackId = (typeof MUSIC_TRACKS)[number]["id"];

async function hashPassword(value: string, page: MusicPage) {
  const saltHex = PAGE_PASSWORDS[page].salt;
  const salt = Uint8Array.from(saltHex.match(/.{2}/g) ?? [], (part) => Number.parseInt(part, 16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(value), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: PASSWORD_ITERATIONS }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function savedPasswordHash(page: MusicPage) {
  try { return localStorage.getItem(PAGE_PASSWORDS[page].key) ?? memoryPasswordHashes[page]; }
  catch { return memoryPasswordHashes[page]; }
}

function setPasswordHash(page: MusicPage, hash: string) {
  memoryPasswordHashes[page] = hash;
  try { localStorage.setItem(PAGE_PASSWORDS[page].key, hash); } catch {}
}

const icon = {
  close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7V5Z" fill="currentColor"/></svg>`,
  stop: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>`,
  check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

export function initMusicPicker(root: HTMLElement) {
  const trigger = root.querySelector<HTMLButtonElement>("[data-music-picker]");
  if (!trigger) return;
  try {
    const legacyPageOneHash = localStorage.getItem("portfolio-music-password-hash-v2");
    if (legacyPageOneHash && !localStorage.getItem(PAGE_PASSWORDS[1].key)) {
      localStorage.setItem(PAGE_PASSWORDS[1].key, legacyPageOneHash);
    }
    localStorage.removeItem("portfolio-music-password-hash-v2");
    localStorage.removeItem("portfolio-music-password");
  } catch {}
  sound.setMusicEnabled(true);
  sound.setExternalMusicActive(false);
  trigger.hidden = true;
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-hidden", "true");

  const storedTrack = (() => { try { return localStorage.getItem(TRACK_KEY); } catch { return null; } })();
  let selectedTrack = MUSIC_TRACKS.find((track) => track.id === storedTrack && track.page === 1)?.id ?? null;
  const storedVolume = (() => { try { return Number(localStorage.getItem(VOLUME_KEY)); } catch { return NaN; } })();
  let musicVolume = Number.isFinite(storedVolume) ? Math.min(1, Math.max(0, storedVolume)) : 0.34;
  const audio = new Audio();
  audio.loop = true;
  audio.preload = "metadata";
  audio.volume = musicVolume;
  let activePage: MusicPage = 1;
  let nextPageRevealed = false;
  let activeAudioTrack: MusicTrackId | null = null;
  let pageUnlocked: Record<MusicPage, boolean> = { 1: false, 2: false };

  const dialog = document.createElement("dialog");
  dialog.className = "music-dialog";
  dialog.setAttribute("aria-labelledby", "music-dialog-player-title");
  dialog.innerHTML = `
    <div class="music-panel">
      <button type="button" class="music-close" data-music-close aria-label="Close music window">${icon.close}</button>
      <div class="music-eyebrow"><span></span> PERSONAL SOUNDTRACK</div>

      <section class="music-page-gate" data-password-gate="1">
        <h2 id="music-gate-title">Unlock page 1</h2>
        <p class="music-intro">Enter the page 1 password to choose a background track.</p>
        <form class="music-form" data-password-form="1">
          <label for="music-page-one-password">Password</label>
          <input id="music-page-one-password" type="password" autocomplete="current-password" required />
          <button class="music-primary" type="submit">Continue</button>
          <p class="music-message" data-password-message="1" role="status" aria-live="polite"></p>
        </form>
      </section>

      <section class="music-page-gate" data-password-gate="2" hidden>
        <h2 id="music-page-two-gate-title">Unlock page 2</h2>
        <p class="music-intro">Enter the separate page 2 password to view those tracks.</p>
        <form class="music-form" data-password-form="2">
          <label for="music-page-two-password">Password</label>
          <input id="music-page-two-password" type="password" autocomplete="current-password" required />
          <button class="music-primary" type="submit">Continue</button>
          <p class="music-message" data-password-message="2" role="status" aria-live="polite"></p>
        </form>
      </section>

      <section data-music-player hidden>
        <div class="music-player-heading">
          <div><h2 id="music-dialog-player-title">Choose your music</h2><p class="music-intro">Select a track to start streaming.</p></div>
          <button type="button" class="music-play-toggle" data-music-play aria-label="Play selected music"></button>
        </div>
        <div class="music-tracks" role="group" aria-label="Background music choices">
          ${([1, 2] as const).map((page) => `
            <div class="music-track-page" data-track-page="${page}"${page === 2 ? " hidden" : ""}>
              ${MUSIC_TRACKS.filter((track) => track.page === page).map((track, index) => `
                <button type="button" class="music-track" data-music-track="${track.id}" aria-pressed="false">
                  <span class="music-art music-art-${index + 1}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                  <span class="music-track-copy"><strong>${track.title}</strong><small>${track.subtitle} <span>&middot;</span> ${track.duration}</small><small class="music-artist">${track.artist}</small></span>
                  <span class="music-selected" aria-hidden="true">${icon.check}</span>
                </button>`).join("")}
            </div>`).join("")}
        </div>
        <label class="music-volume" for="music-volume-range"><span>Volume</span><input id="music-volume-range" type="range" min="0" max="1" step="0.01" /><output data-music-volume></output></label>
        <p class="music-message" data-music-player-message role="status" aria-live="polite"></p>
        <button type="button" class="music-change-link" data-music-change>Change page 1 password</button>
        <form class="music-form music-password-form" data-music-password-form hidden>
          <label for="music-current-password">Current password</label>
          <input id="music-current-password" type="password" autocomplete="current-password" required />
          <label for="music-new-password">New password</label>
          <input id="music-new-password" type="password" autocomplete="new-password" minlength="8" required />
          <label for="music-confirm-password">Confirm new password</label>
          <input id="music-confirm-password" type="password" autocomplete="new-password" minlength="8" required />
          <div class="music-form-actions"><button type="button" class="music-secondary" data-music-cancel-password>Cancel</button><button type="submit" class="music-primary">Save page password</button></div>
          <p class="music-message" data-music-password-message role="status" aria-live="polite"></p>
        </form>
      </section>
      <nav class="music-pagination" data-music-pagination aria-label="Music pages" hidden>
        <button type="button" class="music-secondary" data-music-prev hidden>Previous</button>
        <span data-music-page-label>Page 1 of 2</span>
        <button type="button" class="music-primary" data-music-next hidden>Next page</button>
      </nav>
    </div>
  `;
  document.body.append(dialog);

  const passwordGates = [...dialog.querySelectorAll<HTMLElement>("[data-password-gate]")];
  const passwordForms = [...dialog.querySelectorAll<HTMLFormElement>("[data-password-form]")];
  const passwordInputs: Record<MusicPage, HTMLInputElement> = {
    1: dialog.querySelector<HTMLInputElement>("#music-page-one-password")!,
    2: dialog.querySelector<HTMLInputElement>("#music-page-two-password")!,
  };
  const passwordMessages: Record<MusicPage, HTMLElement> = {
    1: dialog.querySelector<HTMLElement>('[data-password-message="1"]')!,
    2: dialog.querySelector<HTMLElement>('[data-password-message="2"]')!,
  };
  const player = dialog.querySelector<HTMLElement>("[data-music-player]")!;
  const playerMessage = dialog.querySelector<HTMLElement>("[data-music-player-message]")!;
  const volume = dialog.querySelector<HTMLInputElement>("#music-volume-range")!;
  const volumeOutput = dialog.querySelector<HTMLOutputElement>("[data-music-volume]")!;
  const playButton = dialog.querySelector<HTMLButtonElement>("[data-music-play]")!;
  const musicPageGroups = [...dialog.querySelectorAll<HTMLElement>("[data-track-page]")];
  const musicPagination = dialog.querySelector<HTMLElement>("[data-music-pagination]")!;
  const nextPageButton = dialog.querySelector<HTMLButtonElement>("[data-music-next]")!;
  const previousPageButton = dialog.querySelector<HTMLButtonElement>("[data-music-prev]")!;
  const musicPageLabel = dialog.querySelector<HTMLElement>("[data-music-page-label]")!;
  const passwordLink = dialog.querySelector<HTMLButtonElement>("[data-music-change]")!;
  const passwordForm = dialog.querySelector<HTMLFormElement>("[data-music-password-form]")!;
  const passwordChangeMessage = dialog.querySelector<HTMLElement>("[data-music-password-message]")!;

  const message = (el: HTMLElement, text: string, error = false) => {
    el.textContent = text;
    el.classList.toggle("is-error", error);
    el.classList.toggle("is-success", !!text && !error);
  };

  const getTrackUrl = (track: (typeof MUSIC_TRACKS)[number]) =>
    new URL(`MC/individual/${encodeURIComponent(track.file)}`, document.baseURI).href;

  const renderPages = () => {
    musicPagination.hidden = !nextPageRevealed;
    nextPageButton.hidden = !nextPageRevealed || activePage !== 1;
    previousPageButton.hidden = !nextPageRevealed || activePage !== 2;
    musicPageLabel.textContent = activePage === 1 ? "Page 1 of 2" : "Page 2 of 2";
    const pageIsUnlocked = pageUnlocked[activePage];
    player.hidden = !pageIsUnlocked;
    dialog.setAttribute("aria-labelledby", pageIsUnlocked ? "music-dialog-player-title" : activePage === 1 ? "music-gate-title" : "music-page-two-gate-title");
    passwordGates.forEach((gate) => {
      gate.hidden = Number(gate.dataset.passwordGate) !== activePage || pageIsUnlocked;
    });
    passwordLink.textContent = `Change page ${activePage} password`;
    musicPageGroups.forEach((group) => {
      group.hidden = Number(group.dataset.trackPage) !== activePage;
    });
    playButton.hidden = !pageIsUnlocked;
  };

  const render = () => {
    renderPages();
    dialog.querySelectorAll<HTMLButtonElement>("[data-music-track]").forEach((button) => {
      const selected = button.dataset.musicTrack === selectedTrack;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-selected", selected);
    });
    const isPlaying = !audio.paused && !audio.ended;
    playButton.innerHTML = isPlaying ? icon.stop : icon.play;
    playButton.setAttribute("aria-label", isPlaying ? "Stop selected music" : "Play selected music");
    playButton.title = isPlaying ? "Stop selected music" : "Play selected music";
    volume.value = String(musicVolume);
    volumeOutput.value = `${Math.round(musicVolume * 100)}%`;
  };

  const resetPicker = () => {
    pageUnlocked = { 1: false, 2: false };
    activePage = 1;
    nextPageRevealed = false;
    passwordForms.forEach((form) => form.reset());
    message(passwordMessages[1], "");
    message(passwordMessages[2], "");
    passwordForm.reset();
    passwordForm.hidden = true;
    passwordLink.hidden = false;
    message(passwordChangeMessage, "");
    renderPages();
    message(playerMessage, "");
  };

  trigger.addEventListener("click", () => {
    resetPicker();
    if (!dialog.open) dialog.showModal();
    const cursor = document.querySelector<HTMLElement>(".cursor");
    if (cursor) dialog.append(cursor);
    trigger.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => passwordInputs[1].focus());
  });
  dialog.querySelector<HTMLButtonElement>("[data-music-close]")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    resetPicker();
    trigger.setAttribute("aria-expanded", "false");
    const cursor = dialog.querySelector<HTMLElement>(".cursor");
    if (cursor) document.body.append(cursor);
  });

  document.addEventListener("keydown", (event) => {
    if (!event.shiftKey || !event.altKey || event.key.toLowerCase() !== "j" || event.repeat) return;
    event.preventDefault();
    const show = trigger.hidden;
    trigger.hidden = !show;
    trigger.setAttribute("aria-hidden", String(!show));
    if (!show && dialog.open) dialog.close();
    else if (show) trigger.focus();
  });

  window.addEventListener("keydown", (event) => {
    if (!event.shiftKey || !event.altKey || (event.code !== "KeyY" && event.key.toLowerCase() !== "y") || event.repeat || !dialog.open) return;
    event.preventDefault();
    event.stopPropagation();
    nextPageRevealed = true;
    renderPages();
  }, true);

  nextPageButton.addEventListener("click", () => {
    activePage = 2;
    render();
    if (!pageUnlocked[2]) requestAnimationFrame(() => passwordInputs[2].focus());
  });

  previousPageButton.addEventListener("click", () => {
    activePage = 1;
    render();
    if (!pageUnlocked[1]) requestAnimationFrame(() => passwordInputs[1].focus());
  });

  passwordForms.forEach((form) => {
    const page = Number(form.dataset.passwordForm) as MusicPage;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const enteredHash = await hashPassword(passwordInputs[page].value, page);
      if (enteredHash !== savedPasswordHash(page)) {
        message(passwordMessages[page], "That password doesn't match. Try again.", true);
        passwordInputs[page].select();
        return;
      }
      pageUnlocked[page] = true;
      passwordInputs[page].value = "";
      message(passwordMessages[page], "");
      render();
      requestAnimationFrame(() => playButton.focus());
    });
  });

  const playTrack = async (id: MusicTrackId) => {
    const track = MUSIC_TRACKS.find((item) => item.id === id);
    if (!track) return;
    sound.toggle(true);
    sound.setExternalMusicActive(true);
    message(playerMessage, `Starting ${track.title}...`);
    if (selectedTrack !== id) {
      audio.pause();
      selectedTrack = id;
      try { localStorage.setItem(TRACK_KEY, id); } catch {}
    }
    audio.volume = musicVolume;
    if (activeAudioTrack !== id) {
      const source = document.createElement("source");
      source.src = getTrackUrl(track);
      source.type = track.mime;
      audio.replaceChildren(source);
      activeAudioTrack = id;
      audio.load();
    }
    try {
      await audio.play();
      message(playerMessage, `Now playing ${track.title}.`);
    } catch {
      sound.setExternalMusicActive(false);
      message(playerMessage, "This track couldn't start. Try another song.", true);
    }
    render();
  };

  sound.onChange((enabled) => {
    if (enabled || audio.paused) return;
    audio.pause();
    audio.currentTime = 0;
    sound.setExternalMusicActive(false);
    message(playerMessage, "Selected music stopped.");
    render();
  });

  dialog.querySelectorAll<HTMLButtonElement>("[data-music-track]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.musicTrack as MusicTrackId | undefined;
      if (!id) return;
      void playTrack(id);
    });
  });

  playButton.addEventListener("click", () => {
    if (!audio.paused && !audio.ended) {
      audio.pause();
      audio.currentTime = 0;
      sound.setExternalMusicActive(false);
      message(playerMessage, "Selected music stopped. Original soundtrack resumed.");
      return;
    }
    const id = selectedTrack && MUSIC_TRACKS.some((track) => track.id === selectedTrack && track.page === activePage)
      ? selectedTrack
      : MUSIC_TRACKS.find((track) => track.page === activePage)!.id;
    void playTrack(id);
  });

  volume.addEventListener("input", () => {
    musicVolume = Number(volume.value);
    audio.volume = musicVolume;
    try { localStorage.setItem(VOLUME_KEY, String(musicVolume)); } catch {}
    render();
  });

  passwordLink.addEventListener("click", () => {
    passwordForm.hidden = false;
    passwordLink.hidden = true;
    message(passwordChangeMessage, "");
    dialog.querySelector<HTMLInputElement>("#music-current-password")!.focus();
  });
  dialog.querySelector<HTMLButtonElement>("[data-music-cancel-password]")!.addEventListener("click", () => {
    passwordForm.reset();
    passwordForm.hidden = true;
    passwordLink.hidden = false;
    message(passwordChangeMessage, "");
  });
  passwordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const current = dialog.querySelector<HTMLInputElement>("#music-current-password")!.value;
    const next = dialog.querySelector<HTMLInputElement>("#music-new-password")!.value;
    const confirm = dialog.querySelector<HTMLInputElement>("#music-confirm-password")!.value;
    if (await hashPassword(current, activePage) !== savedPasswordHash(activePage)) {
      message(passwordChangeMessage, "Current page password is incorrect.", true);
      return;
    }
    if (next.length < 8) {
      message(passwordChangeMessage, "Use at least 8 characters for the new password.", true);
      return;
    }
    const [nextHash, confirmHash] = await Promise.all([
      hashPassword(next, activePage),
      hashPassword(confirm, activePage),
    ]);
    if (nextHash !== confirmHash) {
      message(passwordChangeMessage, "The new passwords don't match.", true);
      return;
    }
    setPasswordHash(activePage, nextHash);
    passwordForm.reset();
    passwordForm.hidden = true;
    passwordLink.hidden = false;
    message(playerMessage, `Page ${activePage} password updated.`);
  });

  audio.addEventListener("play", render);
  audio.addEventListener("pause", render);
  audio.addEventListener("ended", render);
  audio.addEventListener("error", () => {
    sound.setExternalMusicActive(false);
    message(playerMessage, "The audio file couldn't be loaded.", true);
  });
  window.addEventListener("pagehide", () => { audio.pause(); }, { once: true });
  render();
}
