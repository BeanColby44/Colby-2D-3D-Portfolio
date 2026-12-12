import { sound } from "./audio";
const TRACK_KEY = "portfolio-audio-track";
const VOLUME_KEY = "portfolio-audio-volume";

type MusicPage = 1 | 2;

const MUSIC_TRACKS = [
  { id: "digital-clouds", title: "Theme 1", subtitle: "Chill electronic", duration: "1:41", file: "Theme 1.wav", mime: "audio/wav", page: 1 },
  { id: "vastness", title: "Theme 2", subtitle: "Ambient electronica", duration: "3:50", file: "Theme 2.wav", mime: "audio/wav", page: 1 },
  { id: "driving-ambition", title: "Theme 3", subtitle: "Uplifting film score", duration: "1:42", file: "Theme 3.wav", mime: "audio/wav", page: 1 },
  { id: "valley-sunset", title: "Theme 4", subtitle: "Atmospheric synth", duration: "2:14", file: "Theme 4.wav", mime: "audio/wav", page: 1 },
  { id: "china-chinese-asian", title: "Theme 5", subtitle: "Epic Chinese cinematic", duration: "1:41", file: "Theme 5.wav", mime: "audio/wav", page: 1 },
  { id: "china-traditional-cinematic", title: "Theme 6", subtitle: "Serene Chinese folk score", duration: "1:50", file: "Theme 6.wav", mime: "audio/wav", page: 1 },
  { id: "theme", title: "Theme 7", subtitle: "Personal theme", duration: "4:06", file: "Theme 7.wav", mime: "audio/wav", page: 2 },
  { id: "angel-piano", title: "Theme 8", subtitle: "Piano instrumental", duration: "2:12", file: "Theme 8.mp3", mime: "audio/mpeg", page: 2 },
  { id: "two-hearts-one-promise", title: "Theme 9", subtitle: "Romantic song", duration: "3:43", file: "Theme 9.mp3", mime: "audio/mpeg", page: 2 },
  { id: "you-are-the-one", title: "Theme 10", subtitle: "Pop love song", duration: "5:56", file: "Theme 10.mp3", mime: "audio/mpeg", page: 2 },
  { id: "mornings-whisper", title: "Theme 11", subtitle: "Indie folk love song", duration: "2:57", file: "Theme 11.mp3", mime: "audio/mpeg", page: 2 },
  { id: "snow-on-the-windowsill", title: "Theme 12", subtitle: "Romantic Christmas song", duration: "3:23", file: "Theme 12.mp3", mime: "audio/mpeg", page: 2 },
  { id: "reflected-light", title: "Theme 13", subtitle: "Cinematic score", duration: "3:45", file: "Theme 13.mp3", mime: "audio/mpeg", page: 2 },
  { id: "pop-vocal", title: "Theme 14", subtitle: "Pop song", duration: "2:34", file: "Theme 14.mp3", mime: "audio/mpeg", page: 2 },
  { id: "original-song", title: "Theme 15", subtitle: "Original song", duration: "2:39", file: "Theme 15.mp3", mime: "audio/mpeg", page: 2 },
] as const;

type MusicTrackId = (typeof MUSIC_TRACKS)[number]["id"];

async function passwordRequest(action: "verify" | "change", page: MusicPage, password: string, newPassword?: string) {
  const response = await fetch("/api/music-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, page, password, newPassword }),
  });
  const result = await response.json().catch(() => null) as { ok?: boolean; error?: string } | null;
  if (!response.ok) throw new Error(result?.error || "Password service is unavailable. Try again.");
  return result?.ok === true;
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
  let passwordEntryActive = false;
  let preserveStateOnClose = false;

  const dialog = document.createElement("dialog");
  dialog.className = "music-dialog";
  dialog.setAttribute("aria-labelledby", "music-dialog-player-title");
  dialog.innerHTML = `
    <div class="music-panel">
      <button type="button" class="music-close" data-music-close aria-label="Close theme window">${icon.close}</button>
      <div class="music-eyebrow"><span></span> PERSONAL THEME</div>

      <section data-music-player hidden>
        <div class="music-player-heading">
          <div><h2 id="music-dialog-player-title">Choose a theme</h2><p class="music-intro">Select a theme to start playback.</p></div>
          <button type="button" class="music-play-toggle" data-music-play aria-label="Play selected theme"></button>
        </div>
        <div class="music-tracks" role="group" aria-label="Theme choices">
          ${([1, 2] as const).map((page) => `
            <div class="music-track-page" data-track-page="${page}"${page === 2 ? " hidden" : ""}>
              ${MUSIC_TRACKS.filter((track) => track.page === page).map((track, index) => `
                <button type="button" class="music-track" data-music-track="${track.id}" aria-pressed="false">
                  <span class="music-art music-art-${index + 1}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                  <span class="music-track-copy"><strong>${track.title}</strong><small>${track.subtitle} <span>&middot;</span> ${track.duration}</small></span>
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
      <nav class="music-pagination" data-music-pagination aria-label="Theme pages" hidden>
        <button type="button" class="music-secondary" data-music-prev hidden>Previous</button>
        <span data-music-page-label>Page 1 of 2</span>
        <button type="button" class="music-primary" data-music-next hidden>Next page</button>
      </nav>
    </div>
  `;
  document.body.append(dialog);

  const passwordInput = document.createElement("input");
  passwordInput.className = "theme-password-capture";
  passwordInput.type = "password";
  passwordInput.autocomplete = "off";
  passwordInput.tabIndex = -1;
  passwordInput.setAttribute("aria-label", "Theme password entry. Type the password and press Enter.");
  document.body.append(passwordInput);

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
  const passwordChangeForm = dialog.querySelector<HTMLFormElement>("[data-music-password-form]")!;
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
    dialog.setAttribute("aria-labelledby", "music-dialog-player-title");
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
    playButton.setAttribute("aria-label", isPlaying ? "Stop selected theme" : "Play selected theme");
    playButton.title = isPlaying ? "Stop selected theme" : "Play selected theme";
    volume.value = String(musicVolume);
    volumeOutput.value = `${Math.round(musicVolume * 100)}%`;
  };

  const resetPicker = () => {
    pageUnlocked = { 1: false, 2: false };
    activePage = 1;
    nextPageRevealed = false;
    passwordEntryActive = false;
    passwordInput.value = "";
    passwordInput.blur();
    trigger.classList.remove("is-password-active", "is-password-error");
    trigger.setAttribute("aria-pressed", "false");
    trigger.setAttribute("aria-label", "Choose a theme");
    passwordChangeForm.reset();
    passwordChangeForm.hidden = true;
    passwordLink.hidden = false;
    message(passwordChangeMessage, "");
    renderPages();
    message(playerMessage, "");
  };

  const finishPasswordEntry = (error = false) => {
    passwordEntryActive = false;
    passwordInput.value = "";
    passwordInput.blur();
    trigger.classList.remove("is-password-active");
    trigger.classList.toggle("is-password-error", error);
    trigger.setAttribute("aria-pressed", "false");
    trigger.setAttribute("aria-label", error ? "Password not accepted. Choose a theme to try again." : "Choose a theme");
    if (error) window.setTimeout(() => {
      trigger.classList.remove("is-password-error");
      trigger.setAttribute("aria-label", "Choose a theme");
    }, 700);
  };

  const startPasswordEntry = (page: MusicPage) => {
    if (dialog.open) {
      preserveStateOnClose = true;
      dialog.close();
    }
    activePage = page;
    if (page === 2) nextPageRevealed = true;
    passwordInput.value = "";
    passwordEntryActive = true;
    trigger.classList.remove("is-password-error");
    trigger.classList.add("is-password-active");
    trigger.setAttribute("aria-pressed", "true");
    trigger.setAttribute("aria-label", "Theme password entry active. Type password and press Enter; click elsewhere to cancel.");
    requestAnimationFrame(() => passwordInput.focus());
  };

  const switchPage = (page: MusicPage) => {
    if (!pageUnlocked[page]) {
      startPasswordEntry(page);
      return;
    }
    activePage = page;
    passwordChangeForm.reset();
    passwordChangeForm.hidden = true;
    passwordLink.hidden = false;
    message(passwordChangeMessage, "");
    render();
    if (!pageUnlocked[page]) requestAnimationFrame(() => passwordInput.focus());
  };

  trigger.addEventListener("click", () => {
    if (passwordEntryActive) {
      finishPasswordEntry();
      return;
    }
    resetPicker();
    startPasswordEntry(1);
  });
  dialog.querySelector<HTMLButtonElement>("[data-music-close]")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    if (preserveStateOnClose) preserveStateOnClose = false;
    else {
      finishPasswordEntry();
      resetPicker();
    }
    trigger.setAttribute("aria-expanded", "false");
    const cursor = dialog.querySelector<HTMLElement>(".cursor");
    if (cursor) document.body.append(cursor);
  });

  document.addEventListener("pointerdown", (event) => {
    if (!passwordEntryActive || trigger.contains(event.target as Node)) return;
    finishPasswordEntry();
  }, true);

  passwordInput.addEventListener("keydown", (event) => {
    if (!passwordEntryActive) return;
    if (event.key === "Escape") {
      event.preventDefault();
      finishPasswordEntry();
    } else if (event.key === "Enter") {
      event.preventDefault();
      void unlockTypedPassword();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!event.shiftKey || !event.altKey || event.key.toLowerCase() !== "j" || event.repeat) return;
    event.preventDefault();
    if (passwordEntryActive) finishPasswordEntry();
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
    switchPage(2);
  }, true);

  nextPageButton.addEventListener("click", () => {
    switchPage(2);
  });

  previousPageButton.addEventListener("click", () => {
    switchPage(1);
  });

  const unlockTypedPassword = async () => {
    if (!passwordEntryActive || !passwordInput.value) return;
    let unlockedPage = activePage;
    let matches = false;
    try {
      matches = await passwordRequest("verify", unlockedPage, passwordInput.value);
      if (!matches) {
        const otherPage: MusicPage = unlockedPage === 1 ? 2 : 1;
        matches = await passwordRequest("verify", otherPage, passwordInput.value);
        if (matches) unlockedPage = otherPage;
      }
    } catch (error) {
      finishPasswordEntry(true);
      return;
    }
    if (!matches) {
      finishPasswordEntry(true);
      return;
    }
    pageUnlocked[unlockedPage] = true;
    activePage = unlockedPage;
    if (unlockedPage === 2) nextPageRevealed = true;
    finishPasswordEntry();
    render();
    if (!dialog.open) dialog.showModal();
    const cursor = document.querySelector<HTMLElement>(".cursor");
    if (cursor) dialog.append(cursor);
    trigger.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => playButton.focus());
  };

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
      message(playerMessage, "This theme couldn't start. Try another.", true);
    }
    render();
  };

  sound.onChange((enabled) => {
    if (enabled || audio.paused) return;
    audio.pause();
    audio.currentTime = 0;
    sound.setExternalMusicActive(false);
    message(playerMessage, "Selected theme stopped.");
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
      message(playerMessage, "Selected theme stopped. Original theme resumed.");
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
    passwordChangeForm.hidden = false;
    passwordLink.hidden = true;
    message(passwordChangeMessage, "");
    dialog.querySelector<HTMLInputElement>("#music-current-password")!.focus();
  });
  dialog.querySelector<HTMLButtonElement>("[data-music-cancel-password]")!.addEventListener("click", () => {
    passwordChangeForm.reset();
    passwordChangeForm.hidden = true;
    passwordLink.hidden = false;
    message(passwordChangeMessage, "");
  });
  passwordChangeForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const current = dialog.querySelector<HTMLInputElement>("#music-current-password")!.value;
    const next = dialog.querySelector<HTMLInputElement>("#music-new-password")!.value;
    const confirm = dialog.querySelector<HTMLInputElement>("#music-confirm-password")!.value;
    if (next.length < 8) {
      message(passwordChangeMessage, "Use at least 8 characters for the new password.", true);
      return;
    }
    if (next !== confirm) {
      message(passwordChangeMessage, "The new passwords don't match.", true);
      return;
    }
    try {
      const changed = await passwordRequest("change", activePage, current, next);
      if (!changed) {
        message(passwordChangeMessage, "Current page password is incorrect.", true);
        return;
      }
    } catch (error) {
      message(passwordChangeMessage, error instanceof Error ? error.message : "Password service is unavailable. Try again.", true);
      return;
    }
    passwordChangeForm.reset();
    passwordChangeForm.hidden = true;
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
