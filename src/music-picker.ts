import { MUSIC_TRACKS, sound, type MusicTrackId } from "./audio";

const DEFAULT_PASSWORD = "AJEy^^123";
const PASSWORD_KEY = "portfolio-music-password";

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
  pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM15 5h4v14h-4z" fill="currentColor"/></svg>`,
  check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

export function initMusicPicker(root: HTMLElement) {
  const trigger = root.querySelector<HTMLButtonElement>("[data-music-picker]");
  if (!trigger) return;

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
          <div><h2 id="music-dialog-player-title">Choose your music</h2><p class="music-intro">Original instrumental loops generated in your browser.</p></div>
          <button type="button" class="music-play-toggle" data-music-play aria-label="Pause music"></button>
        </div>
        <div class="music-tracks" role="group" aria-label="Background music choices">
          ${MUSIC_TRACKS.map((track, index) => `
            <button type="button" class="music-track" data-music-track="${track.id}" aria-pressed="false">
              <span class="music-art music-art-${index + 1}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
              <span class="music-track-copy"><strong>${track.title}</strong><small>${track.mood} <span>·</span> ${track.bpm} BPM</small></span>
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
    const isPlaying = sound.enabled && sound.musicEnabled;
    dialog.querySelectorAll<HTMLButtonElement>("[data-music-track]").forEach((button) => {
      const selected = button.dataset.musicTrack === sound.trackId;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-selected", selected);
    });
    playButton.innerHTML = isPlaying ? icon.pause : icon.play;
    playButton.setAttribute("aria-label", isPlaying ? "Pause music" : "Play music");
    playButton.title = isPlaying ? "Pause music" : "Play music";
    volume.value = String(sound.musicVolume);
    volumeOutput.value = `${Math.round(sound.musicVolume * 100)}%`;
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
    requestAnimationFrame(() => gateInput.focus());
  });
  dialog.querySelector<HTMLButtonElement>("[data-music-close]")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", resetGate);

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

  dialog.querySelectorAll<HTMLButtonElement>("[data-music-track]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.musicTrack as MusicTrackId | undefined;
      if (!id) return;
      sound.unlock();
      if (!sound.enabled) sound.toggle(true);
      sound.setTrack(id);
      sound.setMusicEnabled(true);
      render();
      const track = MUSIC_TRACKS.find((item) => item.id === id);
      message(playerMessage, `Now playing ${track?.title ?? "selected music"}.`);
    });
  });

  playButton.addEventListener("click", () => {
    if (sound.enabled && sound.musicEnabled) {
      sound.setMusicEnabled(false);
      message(playerMessage, "Music paused.");
      return;
    }
    sound.unlock();
    if (!sound.enabled) sound.toggle(true);
    sound.setMusicEnabled(true);
    message(playerMessage, "Music playing.");
  });

  volume.addEventListener("input", () => {
    sound.setMusicVolume(Number(volume.value));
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

  sound.onChange(render);
  sound.onMusicChange(render);
  render();
}
