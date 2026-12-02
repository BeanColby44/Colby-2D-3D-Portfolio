import { sound } from "./audio";
import { BlobReader, BlobWriter, ERR_HTTP_RANGE, HttpReader, ZipReader, type FileEntry } from "@zip.js/zip.js";

const PASSWORD_SALT = "30cc7e6518e667b64feb7c3d48090e0a";
const PASSWORD_HASH = "22cbf07423002f7e09c6c391897c28e6f71131a1968f1f045c818433c572df63";
const PASSWORD_ITERATIONS = 310_000;
const MUSIC_ARCHIVE_PASSWORD = PASSWORD_HASH;
const MUSIC_ARCHIVE_PATH = new URL("./MC/music.zip", document.baseURI).href;
const PASSWORD_KEY = "portfolio-music-password-hash-v2";
const LEGACY_PASSWORD_KEY = "portfolio-music-password";
const TRACK_KEY = "portfolio-audio-track";
const VOLUME_KEY = "portfolio-audio-volume";
const PAGE_TWO_ARCHIVE_PATH = new URL("./MC/2501.zip", document.baseURI).href;

type MusicPage = 1 | 2;

const MUSIC_TRACKS = [
  { id: "digital-clouds", title: "Digital Clouds", subtitle: "Chill electronic", artist: "Alejandro Magana (A. M.)", duration: "1:41", file: "digital-clouds.wav", page: 1 },
  { id: "vastness", title: "Vastness", subtitle: "Ambient electronica", artist: "Andrew Ev", duration: "3:50", file: "vastness.wav", page: 1 },
  { id: "driving-ambition", title: "Driving Ambition", subtitle: "Uplifting film score", artist: "Ahjay Stelino", duration: "1:42", file: "driving-ambition.wav", page: 1 },
  { id: "valley-sunset", title: "Valley Sunset", subtitle: "Atmospheric synth", artist: "Alejandro Magana (A. M.)", duration: "2:14", file: "valley-sunset.wav", page: 1 },
  { id: "china-chinese-asian", title: "China Chinese Asian Music", subtitle: "Epic Chinese cinematic", artist: "Tunetank", duration: "1:41", file: "china-chinese-asian.wav", page: 1 },
  { id: "china-traditional-cinematic", title: "China Traditional Cinematic", subtitle: "Serene Chinese folk score", artist: "Tunetank", duration: "1:50", file: "china-traditional-cinematic.wav", page: 1 },
  { id: "theme", title: "Theme", subtitle: "Personal theme", artist: "Custom audio", duration: "4:06", file: "Theme.wav", page: 2 },
  { id: "angel-piano", title: "Angel Piano", subtitle: "Piano instrumental", artist: "good_b_music", duration: "2:12", file: "good_b_music-angel-piano-main-9625.mp3", page: 2 },
  { id: "two-hearts-one-promise", title: "Two Hearts, One Promise", subtitle: "Romantic song", artist: "jddprostudio", duration: "3:43", file: "jddprostudio-two-hearts-one-promise-453822.mp3", page: 2 },
  { id: "you-are-the-one", title: "You Are the One", subtitle: "Pop love song", artist: "jumadiharyanto07", duration: "5:56", file: "jumadiharyanto07-you-are-the-one-509445.mp3", page: 2 },
  { id: "mornings-whisper", title: "Morning’s Whisper", subtitle: "Indie folk love song", artist: "kaazoom", duration: "2:57", file: "kaazoom-mornings-whisper-indie-folk-love-song-male-vocal-509675.mp3", page: 2 },
  { id: "snow-on-the-windowsill", title: "Snow on the Windowsill", subtitle: "Romantic Christmas song", artist: "kaazoom", duration: "3:23", file: "kaazoom-snow-on-the-windowsill-romantic-christmas-song-437856.mp3", page: 2 },
  { id: "reflected-light", title: "Reflected Light", subtitle: "Cinematic score", artist: "sergepavkinmusic", duration: "3:45", file: "sergepavkinmusic-reflected-light-147979.mp3", page: 2 },
  { id: "pop-vocal", title: "Pop Vocal", subtitle: "Pop song", artist: "the_mountain", duration: "2:34", file: "the_mountain-pop-vocal-246791.mp3", page: 2 },
  { id: "original-song", title: "Original Song", subtitle: "Original music", artist: "u_kg70d7oels", duration: "2:39", file: "u_kg70d7oels-original-song-239607.mp3", page: 2 },
] as const;

type MusicTrackId = (typeof MUSIC_TRACKS)[number]["id"];

let memoryPasswordHash = PASSWORD_HASH;

async function hashPassword(value: string) {
  const salt = Uint8Array.from(PASSWORD_SALT.match(/.{2}/g) ?? [], (part) => Number.parseInt(part, 16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(value), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: PASSWORD_ITERATIONS }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function savedPasswordHash() {
  try {
    return localStorage.getItem(PASSWORD_KEY) ?? PASSWORD_HASH;
  } catch {
    return memoryPasswordHash;
  }
}

function setPasswordHash(value: string) {
  memoryPasswordHash = value;
  try { localStorage.setItem(PASSWORD_KEY, value); } catch {}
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
  try { localStorage.removeItem(LEGACY_PASSWORD_KEY); } catch {}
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
  const archiveReaders: Partial<Record<MusicPage, ZipReader<Blob>>> = {};
  const archiveEntries: Record<MusicPage, Map<string, FileEntry>> = { 1: new Map(), 2: new Map() };
  const archiveLoads: Partial<Record<MusicPage, Promise<void>>> = {};
  let pageTwoArchivePassword: string | null = null;
  let pageTwoUnlocked = false;
  let activePage: MusicPage = 1;
  let nextPageRevealed = false;
  let activeAudioUrl: string | null = null;
  let activeAudioTrack: MusicTrackId | null = null;

  const dialog = document.createElement("dialog");
  dialog.className = "music-dialog";
  dialog.setAttribute("aria-labelledby", "music-dialog-title");
  dialog.innerHTML = `
    <div class="music-panel">
      <button type="button" class="music-close" data-music-close aria-label="Close music window">${icon.close}</button>
      <div class="music-eyebrow"><span></span> PERSONAL SOUNDTRACK</div>

      <section data-music-gate>
        <h2 id="music-dialog-title">Unlock the soundtrack</h2>
        <p class="music-intro">Enter your access password to choose a background score.</p>
        <form class="music-form" data-music-gate-form>
          <label for="music-access-password">Password</label>
          <input id="music-access-password" type="password" autocomplete="current-password" required />
          <button class="music-primary" type="submit">Continue <span aria-hidden="true">→</span></button>
          <p class="music-message" data-music-gate-message role="status" aria-live="polite"></p>
        </form>
      </section>

      <section data-music-player hidden>
        <div class="music-player-heading">
          <div><h2 id="music-dialog-player-title">Choose your music</h2><p class="music-intro">Recorded instrumentals for the portfolio.</p></div>
          <button type="button" class="music-play-toggle" data-music-play aria-label="Play selected music"></button>
        </div>
        <section class="music-archive-gate" data-page-two-gate hidden>
          <h3>Unlock page 2</h3>
          <p class="music-intro">Enter the password for the 2501 music archive.</p>
          <form class="music-form" data-page-two-password-form>
            <label for="music-page-two-password">ZIP password</label>
            <input id="music-page-two-password" type="password" autocomplete="current-password" required />
            <button class="music-primary" type="submit">Unlock tracks</button>
            <p class="music-message" data-page-two-password-message role="status" aria-live="polite"></p>
          </form>
        </section>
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
        <nav class="music-pagination" data-music-pagination aria-label="Music pages" hidden>
          <button type="button" class="music-secondary" data-music-prev hidden>Previous</button>
          <span data-music-page-label>Page 1 of 2</span>
          <button type="button" class="music-primary" data-music-next hidden>Next page</button>
        </nav>
        <p class="music-page-hint" data-music-page-hint>Press Shift+Alt+Y to reveal page 2</p>
        <label class="music-volume" for="music-volume-range"><span>Volume</span><input id="music-volume-range" type="range" min="0" max="1" step="0.01" /><output data-music-volume></output></label>
        <p class="music-message" data-music-player-message role="status" aria-live="polite"></p>
        <button type="button" class="music-change-link" data-music-change>Change password</button>
        <form class="music-form music-password-form" data-music-password-form hidden>
          <label for="music-current-password">Current password</label>
          <input id="music-current-password" type="password" autocomplete="current-password" required />
          <label for="music-new-password">New password</label>
          <input id="music-new-password" type="password" autocomplete="new-password" minlength="8" required />
          <label for="music-confirm-password">Confirm new password</label>
          <input id="music-confirm-password" type="password" autocomplete="new-password" minlength="8" required />
          <div class="music-form-actions"><button type="button" class="music-secondary" data-music-cancel-password>Cancel</button><button type="submit" class="music-primary">Save password</button></div>
          <p class="music-message" data-music-password-message role="status" aria-live="polite"></p>
        </form>
        <p class="music-footnote">Music and password settings are saved in this browser.</p>
      </section>
    </div>
  `;
  document.body.append(dialog);

  const gate = dialog.querySelector<HTMLElement>("[data-music-gate]")!;
  const player = dialog.querySelector<HTMLElement>("[data-music-player]")!;
  const gateForm = dialog.querySelector<HTMLFormElement>("[data-music-gate-form]")!;
  const gateInput = dialog.querySelector<HTMLInputElement>("#music-access-password")!;
  const gateMessage = dialog.querySelector<HTMLElement>("[data-music-gate-message]")!;
  const playerMessage = dialog.querySelector<HTMLElement>("[data-music-player-message]")!;
  const passForm = dialog.querySelector<HTMLFormElement>("[data-music-password-form]")!;
  const passMessage = dialog.querySelector<HTMLElement>("[data-music-password-message]")!;
  const volume = dialog.querySelector<HTMLInputElement>("#music-volume-range")!;
  const volumeOutput = dialog.querySelector<HTMLOutputElement>("[data-music-volume]")!;
  const playButton = dialog.querySelector<HTMLButtonElement>("[data-music-play]")!;
  const passwordLink = dialog.querySelector<HTMLButtonElement>("[data-music-change]")!;
  const pageTwoGate = dialog.querySelector<HTMLElement>("[data-page-two-gate]")!;
  const pageTwoPasswordForm = dialog.querySelector<HTMLFormElement>("[data-page-two-password-form]")!;
  const pageTwoPasswordInput = dialog.querySelector<HTMLInputElement>("#music-page-two-password")!;
  const pageTwoPasswordMessage = dialog.querySelector<HTMLElement>("[data-page-two-password-message]")!;
  const musicTrackList = dialog.querySelector<HTMLElement>(".music-tracks")!;
  const musicPageGroups = [...dialog.querySelectorAll<HTMLElement>("[data-track-page]")];
  const musicPagination = dialog.querySelector<HTMLElement>("[data-music-pagination]")!;
  const nextPageButton = dialog.querySelector<HTMLButtonElement>("[data-music-next]")!;
  const previousPageButton = dialog.querySelector<HTMLButtonElement>("[data-music-prev]")!;
  const musicPageLabel = dialog.querySelector<HTMLElement>("[data-music-page-label]")!;
  const musicPageHint = dialog.querySelector<HTMLElement>("[data-music-page-hint]")!;

  const message = (el: HTMLElement, text: string, error = false) => {
    el.textContent = text;
    el.classList.toggle("is-error", error);
    el.classList.toggle("is-success", !!text && !error);
  };

  const errorText = (error: unknown) => {
    if (error instanceof Error) return error.message;
    if (error && typeof error === "object" && "message" in error) return String(error.message);
    return String(error || "Unknown audio error");
  };

  const getArchiveEntries = async (page: MusicPage) => {
    if (archiveEntries[page].size) return archiveEntries[page];
    if (!archiveLoads[page]) {
      const password = page === 1 ? MUSIC_ARCHIVE_PASSWORD : pageTwoArchivePassword;
      if (!password) throw new Error("Enter the ZIP password to open page 2.");
      archiveLoads[page] = (async () => {
        const archivePath = page === 1 ? MUSIC_ARCHIVE_PATH : PAGE_TWO_ARCHIVE_PATH;
        const readerOptions = { password, useWebWorkers: false } as const;
        let reader: ZipReader<any> = new ZipReader(new HttpReader(archivePath, { useRangeHeader: true, combineSizeEocd: true }), readerOptions);
        let entries;
        try {
          entries = await reader.getEntries();
        } catch (error) {
          await reader.close();
          if (!(error instanceof Error) || error.message !== ERR_HTTP_RANGE) throw error;
          const response = await fetch(archivePath);
          if (!response.ok) throw new Error("The protected music archive could not be loaded.");
          reader = new ZipReader(new BlobReader(await response.blob()), readerOptions);
          entries = await reader.getEntries();
        }
        archiveReaders[page] = reader;
        archiveEntries[page] = new Map(entries.filter((entry): entry is FileEntry => entry.directory === false).map((entry) => [entry.filename, entry] as const));
      })();
    }
    try {
      await archiveLoads[page];
    } catch (error) {
      archiveLoads[page] = undefined;
      throw error;
    }
    return archiveEntries[page];
  };

  const getTrackUrl = async (track: (typeof MUSIC_TRACKS)[number]) => {
    if (activeAudioUrl && activeAudioTrack === track.id) return activeAudioUrl;
    const entries = await getArchiveEntries(track.page);
    const entry = entries.get(track.file);
    if (!entry) throw new Error(`Track ${track.title} is missing from the music archive.`);
    const mimeType = track.file.toLowerCase().endsWith(".mp3") ? "audio/mpeg" : "audio/wav";
    let lastPercent = -1;
    const blob = await entry.getData(new BlobWriter(mimeType), {
      onstart: (total) => message(playerMessage, `Loading ${track.title}: 0% (${Math.ceil(total / 1024 / 1024)} MB)`),
      onprogress: (progress, total) => {
        const percent = Math.min(100, Math.floor(progress / Math.max(total, 1) * 100));
        if (percent !== lastPercent) {
          lastPercent = percent;
          message(playerMessage, `Loading ${track.title}: ${percent}%`);
        }
      },
    });
    const nextUrl = URL.createObjectURL(blob);
    if (activeAudioUrl) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      URL.revokeObjectURL(activeAudioUrl);
    }
    activeAudioUrl = nextUrl;
    activeAudioTrack = track.id;
    return nextUrl;
  };

  const renderPages = () => {
    musicPagination.hidden = !nextPageRevealed;
    musicPageHint.hidden = nextPageRevealed || activePage !== 1;
    nextPageButton.hidden = !nextPageRevealed || activePage !== 1;
    previousPageButton.hidden = !nextPageRevealed || activePage !== 2;
    musicPageLabel.textContent = activePage === 1 ? "Page 1 of 2" : pageTwoUnlocked ? "Page 2 of 2" : "Password required for page 2";
    pageTwoGate.hidden = activePage !== 2 || pageTwoUnlocked;
    musicTrackList.hidden = activePage === 2 && !pageTwoUnlocked;
    musicPageGroups.forEach((group) => {
      group.hidden = Number(group.dataset.trackPage) !== activePage || (activePage === 2 && !pageTwoUnlocked);
    });
    playButton.hidden = activePage === 2 && !pageTwoUnlocked;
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

  const resetGate = () => {
    gate.hidden = false;
    player.hidden = true;
    activePage = 1;
    nextPageRevealed = false;
    dialog.setAttribute("aria-labelledby", "music-dialog-title");
    passForm.hidden = true;
    passwordLink.hidden = false;
    gateInput.value = "";
    passForm.reset();
    pageTwoPasswordForm.reset();
    pageTwoPasswordMessage.textContent = "";
    pageTwoPasswordMessage.classList.remove("is-error", "is-success");
    renderPages();
    message(gateMessage, "");
    message(playerMessage, "");
    message(passMessage, "");
  };

  trigger.addEventListener("click", () => {
    resetGate();
    if (!dialog.open) dialog.showModal();
    const cursor = document.querySelector<HTMLElement>(".cursor");
    if (cursor) dialog.append(cursor);
    trigger.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => gateInput.focus());
  });
  dialog.querySelector<HTMLButtonElement>("[data-music-close]")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    resetGate();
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
    if (!pageTwoUnlocked) requestAnimationFrame(() => pageTwoPasswordInput.focus());
  });

  previousPageButton.addEventListener("click", () => {
    activePage = 1;
    render();
  });

  pageTwoPasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = pageTwoPasswordInput.value;
    pageTwoArchivePassword = password;
    pageTwoPasswordMessage.textContent = "Checking the archive password…";
    pageTwoPasswordMessage.classList.remove("is-error");
    try {
      const entries = await getArchiveEntries(2);
      const sampleTrack = MUSIC_TRACKS.find((track) => track.page === 2 && track.file.toLowerCase().endsWith(".mp3"))!;
      const sampleEntry = entries.get(sampleTrack.file);
      if (!sampleEntry) throw new Error("The 2501 archive is missing its music files.");
      await sampleEntry.getData(new BlobWriter("audio/mpeg"));
      pageTwoUnlocked = true;
      pageTwoPasswordInput.value = "";
      pageTwoPasswordMessage.textContent = "";
      activePage = 2;
      render();
    } catch {
      pageTwoArchivePassword = null;
      pageTwoPasswordMessage.textContent = "";
      pageTwoPasswordMessage.classList.remove("is-error", "is-success");
      archiveEntries[2] = new Map();
      archiveLoads[2] = undefined;
      await archiveReaders[2]?.close();
      archiveReaders[2] = undefined;
      pageTwoPasswordMessage.textContent = "That ZIP password could not open the archive. Try again.";
      pageTwoPasswordMessage.classList.add("is-error");
      pageTwoPasswordInput.select();
    }
  });

  gateForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (await hashPassword(gateInput.value) !== await savedPasswordHash()) {
      message(gateMessage, "That password doesn't match. Try again.", true);
      gateInput.select();
      return;
    }
    gate.hidden = true;
    player.hidden = false;
    dialog.setAttribute("aria-labelledby", "music-dialog-player-title");
    message(gateMessage, "");
    render();
    void getArchiveEntries(1).catch((error) => message(playerMessage, errorText(error), true));
    requestAnimationFrame(() => playButton.focus());
  });

  const playTrack = async (id: MusicTrackId) => {
    const track = MUSIC_TRACKS.find((item) => item.id === id);
    if (!track) return;
    sound.toggle(true);
    sound.setExternalMusicActive(true);
    message(playerMessage, `Unlocking ${track.title}…`);
    if (selectedTrack !== id) {
      audio.pause();
      selectedTrack = id;
      try { localStorage.setItem(TRACK_KEY, id); } catch {}
    }
    audio.volume = musicVolume;
    render();
    try {
      const trackUrl = await getTrackUrl(track);
      if (audio.src !== trackUrl) {
        audio.src = trackUrl;
        audio.load();
      }
      await audio.play();
      message(playerMessage, `Now playing ${track.title}.`);
    } catch (error) {
      sound.setExternalMusicActive(false);
      message(playerMessage, `This track couldn't start: ${errorText(error)}`, true);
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
    passForm.hidden = false;
    passwordLink.hidden = true;
    message(passMessage, "");
    dialog.querySelector<HTMLInputElement>("#music-current-password")!.focus();
  });
  dialog.querySelector<HTMLButtonElement>("[data-music-cancel-password]")!.addEventListener("click", () => {
    passForm.reset();
    passForm.hidden = true;
    passwordLink.hidden = false;
    message(passMessage, "");
  });
  passForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const current = dialog.querySelector<HTMLInputElement>("#music-current-password")!.value;
    const next = dialog.querySelector<HTMLInputElement>("#music-new-password")!.value;
    const confirm = dialog.querySelector<HTMLInputElement>("#music-confirm-password")!.value;
    if (await hashPassword(current) !== await savedPasswordHash()) {
      message(passMessage, "Current password is incorrect.", true);
      return;
    }
    if (next.length < 8) {
      message(passMessage, "Use at least 8 characters for the new password.", true);
      return;
    }
    const [nextHash, confirmHash] = await Promise.all([hashPassword(next), hashPassword(confirm)]);
    if (nextHash !== confirmHash) {
      message(passMessage, "The new passwords don't match.", true);
      return;
    }
    setPasswordHash(nextHash);
    passForm.reset();
    passForm.hidden = true;
    passwordLink.hidden = false;
    message(playerMessage, "Password updated in this browser.");
  });

  audio.addEventListener("play", render);
  audio.addEventListener("pause", render);
  audio.addEventListener("ended", render);
  audio.addEventListener("error", () => {
    sound.setExternalMusicActive(false);
    message(playerMessage, "The audio file couldn't be loaded.", true);
  });
  window.addEventListener("pagehide", () => {
    if (activeAudioUrl) URL.revokeObjectURL(activeAudioUrl);
    Object.values(archiveReaders).forEach((reader) => { void reader?.close(); });
  }, { once: true });
  render();
}
