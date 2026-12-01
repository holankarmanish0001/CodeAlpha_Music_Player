
const audio = document.getElementById("audio");
const folderInput = document.getElementById("folderInput");
const chooseFolder = document.getElementById("chooseFolder");

const trackList = document.getElementById("trackList");
const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const heroPlay = document.getElementById("heroPlay");

const currentTitle = document.getElementById("currentTitle");
const currentArtist = document.getElementById("currentArtist");
const heroTitle = document.getElementById("heroTitle");
const heroArtist = document.getElementById("heroArtist");

const progress = document.getElementById("progress");
const volume = document.getElementById("volume");
const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");
const songCount = document.getElementById("songCount");

let songs = [];
let currentIndex = 0;
let isPlaying = false;

function cleanTitle(filename) {
  return filename
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${mins}:${String(secs).padStart(2, "0")}`;
}

// Select existing music folder
chooseFolder.addEventListener("click", () => {
  folderInput.click();
});

folderInput.addEventListener("change", () => {
  const files = Array.from(folderInput.files)
    .filter(file => file.type.startsWith("audio/") ||
                    file.name.toLowerCase().endsWith(".mp3"))
    .sort((a, b) => a.name.localeCompare(b.name));

  if (!files.length) {
    alert("No audio files found. Please select your songs folder.");
    return;
  }

  songs.forEach(song => URL.revokeObjectURL(song.url));

  songs = files.map(file => ({
    name: cleanTitle(file.name),
    artist: "Your Music Collection",
    url: URL.createObjectURL(file)
  }));

  currentIndex = 0;
  songCount.textContent = `${songs.length} tracks`;

  renderPlaylist();
  loadSong(currentIndex);
});

// Display playlist
function renderPlaylist() {
  trackList.innerHTML = "";

  songs.forEach((song, index) => {
    const item = document.createElement("div");
    item.className = "track";
    item.dataset.index = index;

    const number = document.createElement("span");
    number.className = "track-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const art = document.createElement("div");
    art.className = "track-art";
    art.textContent = "♫";

    const info = document.createElement("div");
    info.className = "track-info";

    const title = document.createElement("h4");
    title.textContent = song.name;

    const artist = document.createElement("p");
    artist.textContent = song.artist;

    const time = document.createElement("span");
    time.className = "track-duration";
    time.textContent = "MP3";

    info.append(title, artist);
    item.append(number, art, info, time);

    item.addEventListener("click", () => {
      currentIndex = index;
      loadSong(currentIndex);
      playSong();
    });

    trackList.appendChild(item);
  });

  updateActiveTrack();
}

// Load selected song
function loadSong(index) {
  if (!songs.length) return;

  const song = songs[index];

  audio.src = song.url;
  currentTitle.textContent = song.name;
  currentArtist.textContent = song.artist;

  heroTitle.textContent = song.name;
  heroArtist.textContent = "Your personal music collection";

  progress.value = 0;
  currentTime.textContent = "0:00";
  duration.textContent = "0:00";

  updateActiveTrack();
}

// Play music
async function playSong() {
  if (!songs.length) {
    alert("Please add your songs folder first.");
    return;
  }

  try {
    await audio.play();
    isPlaying = true;
    playBtn.textContent = "Ⅱ";
    heroPlay.textContent = "Ⅱ Pause Music";
  } catch (error) {
    console.error("Playback error:", error);
    alert("Unable to play this track. Please try another song.");
  }
}

// Pause music
function pauseSong() {
  audio.pause();
  isPlaying = false;
  playBtn.textContent = "▶";
  heroPlay.textContent = "▶ Play Music";
}

// Play/Pause buttons
playBtn.addEventListener("click", () => {
  isPlaying ? pauseSong() : playSong();
});

heroPlay.addEventListener("click", () => {
  isPlaying ? pauseSong() : playSong();
});

// Next song
function nextSong() {
  if (!songs.length) return;

  currentIndex = (currentIndex + 1) % songs.length;
  loadSong(currentIndex);
  playSong();
}

// Previous song
function previousSong() {
  if (!songs.length) return;

  currentIndex = (currentIndex - 1 + songs.length) % songs.length;
  loadSong(currentIndex);
  playSong();
}

nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", previousSong);

// Automatically play next song
audio.addEventListener("ended", nextSong);

// Update progress and duration
audio.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;

  progress.value = (audio.currentTime / audio.duration) * 100;
  currentTime.textContent = formatTime(audio.currentTime);
});

// Seek through song
progress.addEventListener("input", () => {
  if (audio.duration) {
    audio.currentTime = (progress.value / 100) * audio.duration;
  }
});

// Volume control
volume.addEventListener("input", () => {
  audio.volume = Number(volume.value);
});

audio.volume = Number(volume.value);

// Highlight active song
function updateActiveTrack() {
  document.querySelectorAll(".track").forEach((track, index) => {
    track.classList.toggle(
      "playing",
      index === currentIndex
    );
  });
}
