import { sound } from "./audio";

const DEFAULT_PASSWORD = "AJEy^^123";
const PASSWORD_KEY = "portfolio-music-password";
const TRACK_KEY = "portfolio-audio-track";
const VOLUME_KEY = "portfolio-audio-volume";

const MUSIC_TRACKS = [
  { id: "digital-clouds", title: "Digital Clouds", subtitle: "Chill electronic", artist: "Alejandro Magana (A. M.)", duration: "1:41", src: "/music/digital-clouds.mp3" },
  { id: "vastness", title: "Vastness", subtitle: "Ambient electronica", artist: "Andrew Ev", duration: "3:50", src: "/music/vastness.mp3" },
  { id: "driving-ambition", title: "Driving Ambition", subtitle: "Uplifting film score", artist: "Ahjay Stelino", duration: "1:42", src: "/music/driving-ambition.mp3" },
  { id: "valley-sunset", title: "Valley Sunset", subtitle: "Atmospheric synth", artist: "Alejandro Magana (A. M.)", duration: "2:14", src: "/music/valley-sunset.mp3" },
  { id: "china-chinese-asian", title: "China Chinese Asian Music", subtitle: "Epic Chinese cinematic", artist: "Tunetank", duration: "1:41", src: "/music/china-chinese-asian.mp3" },
  { id: "china-traditional-cinematic", title: "China Traditional Cinematic", subtitle: "Serene Chinese folk score", artist: "Tunetank", duration: "1:50", src: "/music/china-traditional-cinematic.mp3" },
] as const;

type MusicTrackId = (typeof MUSIC_TRACKS)[number]["id"];

let memoryPassword = DEFAULT_PASSWORD;

function savedPassword() {
  try {
    return localStorage.getItem(PASSWORD_KEY) ?? DEFAULT_PASSWORD;
  } catch {
    return memoryPassword;
  }
}

function setPassword(value: string) {
  memoryPassword = value;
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
  sound.setMusicEnabled(true);
  sound.setExternalMusicActive(false);
  trigger.hidden = true;
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-hidden", "true");

  const storedTrack = (() => { try { return localStorage.getItem(TRACK_KEY); } catch { return null; } })();
  let selectedTrack = MUSIC_TRACKS.find((track) => track.id === storedTrack)?.id ?? null;
  const storedVolume = (() => { try { return Number(localStorage.getItem(VOLUME_KEY)); } catch { return NaN; } })();
  let musicVolume = Number.isFinite(storedVolume) ? Math.min(1, Math.max(0, storedVolume)) : 0.34;
  const audio = new Audio();
  audio.loop = true;
  audio.preload = "metadata";
  audio.volume = musicVolume;
  if (selectedTrack) audio.src = MUSIC_TRACKS.find((track) => track.id === selectedTrack)!.src;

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
        <div class="music-tracks" role="group" aria-label="Background music choices">
          ${MUSIC_TRACKS.map((track, index) => `
            <button type="button" class="music-track" data-music-track="${track.id}" aria-pressed="false">
              <span class="music-art music-art-${index + 1}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
              <span class="music-track-copy"><strong>${track.title}</strong><small>${track.subtitle} <span>&middot;</span> ${track.duration}</small><small class="music-artist">${track.artist}</small></span>
              <span class="music-selected" aria-hidden="true">${icon.check}</span>
            </button>`).join("")}
        </div>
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

  const message = (el: HTMLElement, text: string, error = false) => {
    el.textContent = text;
    el.classList.toggle("is-error", error);
    el.classList.toggle("is-success", !!text && !error);
  };

  const render = () => {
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
    dialog.setAttribute("aria-labelledby", "music-dialog-title");
    passForm.hidden = true;
    passwordLink.hidden = false;
    gateInput.value = "";
    passForm.reset();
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

  gateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (gateInput.value !== savedPassword()) {
      message(gateMessage, "That password doesn't match. Try again.", true);
      gateInput.select();
      return;
    }
    gate.hidden = true;
    player.hidden = false;
    dialog.setAttribute("aria-labelledby", "music-dialog-player-title");
    message(gateMessage, "");
    render();
    requestAnimationFrame(() => playButton.focus());
  });

  const playTrack = async (id: MusicTrackId) => {
    const track = MUSIC_TRACKS.find((item) => item.id === id);
    if (!track) return;
    sound.toggle(true);
    if (selectedTrack !== id) {
      audio.pause();
      selectedTrack = id;
      audio.src = track.src;
      audio.load();
      try { localStorage.setItem(TRACK_KEY, id); } catch {}
    }
    sound.setExternalMusicActive(true);
    audio.volume = musicVolume;
    render();
    try {
      await audio.play();
      message(playerMessage, `Now playing ${track.title}.`);
    } catch {
      sound.setExternalMusicActive(false);
      message(playerMessage, "This track couldn't start. Press Play music to try again.", true);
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
    const id = selectedTrack ?? MUSIC_TRACKS[0].id;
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
  passForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const current = dialog.querySelector<HTMLInputElement>("#music-current-password")!.value;
    const next = dialog.querySelector<HTMLInputElement>("#music-new-password")!.value;
    const confirm = dialog.querySelector<HTMLInputElement>("#music-confirm-password")!.value;
    if (current !== savedPassword()) {
      message(passMessage, "Current password is incorrect.", true);
      return;
    }
    if (next.length < 8) {
      message(passMessage, "Use at least 8 characters for the new password.", true);
      return;
    }
    if (next !== confirm) {
      message(passMessage, "The new passwords don't match.", true);
      return;
    }
    setPassword(next);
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
  render();
}
