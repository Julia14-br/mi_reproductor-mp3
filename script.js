
class MusicPlayer {
    constructor() {
        this.currentAudio = null;
        this.isPlaying = false;
        this.currentCard = null;

        this.initializeElements();
        this.bindEvents();
        this.setupAudioEvents();
    }

    initializeElements() {
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.progressBar = document.getElementById('progressBar');
        this.timeDisplay = document.getElementById('timeDisplay');
        this.volumeControl = document.getElementById('volumeControl');
        this.currentTitle = document.getElementById('current-title');
        this.musicCards = document.querySelectorAll('.music-card');
        this.audioElements = document.querySelectorAll('audio');
    }

    bindEvents() {
        this.musicCards.forEach(card => {
            card.addEventListener('click', () => {
                const audioId = card.getAttribute('data-audio');

                if (this.currentCard === card) {
                    this.togglePlayPause();
                } else {
                    this.selectSong(audioId, card);
                }
            });
        });

        this.playPauseBtn.addEventListener('click', () => {
            this.togglePlayPause();
        });

        this.nextBtn.addEventListener('click', () => {
            this.playNext();
        });

        this.prevBtn.addEventListener('click', () => {
            this.playPrevious();
        });

        this.progressBar.addEventListener('input', () => {
            this.seekTo();
        });

        this.volumeControl.addEventListener('input', () => {
            this.changeVolume();
        });
    }

    setupAudioEvents() {
        this.audioElements.forEach(audio => {
            audio.addEventListener('timeupdate', () => {
                if (audio === this.currentAudio) {
                    this.updateProgress();
                }
            });

            audio.addEventListener('ended', () => {
                if (audio === this.currentAudio) {
                    this.onSongEnd();
                }
            });

            audio.addEventListener('loadedmetadata', () => {
                if (audio === this.currentAudio) {
                    this.updateTimeDisplay();
                }
            });

            audio.addEventListener('play', () => {
                if (audio === this.currentAudio) {
                    this.isPlaying = true;
                    this.playPauseBtn.textContent = '⏸️';
                }
            });

            audio.addEventListener('pause', () => {
                if (audio === this.currentAudio) {
                    this.isPlaying = false;
                    this.playPauseBtn.textContent = '▶️';
                }
            });
        });
    }

    selectSong(audioId, card) {
        const newAudio = document.getElementById(audioId);

        if (!newAudio) {
            this.showMessage('No se encontró la canción');
            return;
        }

        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
        }

        if (this.currentCard) {
            this.currentCard.classList.remove('active');
        }

        this.currentAudio = newAudio;
        this.currentCard = card;
        this.currentCard.classList.add('active');

        const artist = card.querySelector('h3').textContent;
        const song = card.querySelector('p').textContent;

        this.currentTitle.textContent = `${artist} - ${song}`;

        this.currentAudio.volume = Number(this.volumeControl.value);
        this.progressBar.value = 0;

        this.updateTimeDisplay();
        this.play();
    }

    togglePlayPause() {
        if (!this.currentAudio) {
            this.playNext();
            return;
        }

        if (this.currentAudio.paused) {
            this.play();
        } else {
            this.pause();
        }
    }

    play() {
        if (!this.currentAudio) return;

        const audio = this.currentAudio;

        audio.play().then(() => {
            if (audio !== this.currentAudio) return;

            this.isPlaying = true;
            this.playPauseBtn.textContent = '⏸️';
            this.animatePlayButton();

        }).catch(error => {
            if (audio !== this.currentAudio) return;
            if (error.name === 'AbortError') return;

            this.isPlaying = false;
            this.playPauseBtn.textContent = '▶️';

            console.error('Error al reproducir:', error);

            this.showMessage(
                'Error: verifica el nombre y la ubicación del archivo MP3'
            );
        });
    }

    pause() {
        if (!this.currentAudio) return;

        this.currentAudio.pause();
        this.isPlaying = false;
        this.playPauseBtn.textContent = '▶️';
    }

    seekTo() {
        if (!this.currentAudio) return;

        const duration = this.currentAudio.duration;

        if (!Number.isFinite(duration)) return;

        this.currentAudio.currentTime =
            (this.progressBar.value / 100) * duration;
    }

    changeVolume() {
        this.audioElements.forEach(audio => {
            audio.volume = Number(this.volumeControl.value);
        });
    }

    updateProgress() {
        if (!this.currentAudio) return;

        const duration = this.currentAudio.duration;
        const currentTime = this.currentAudio.currentTime;

        if (Number.isFinite(duration) && duration > 0) {
            this.progressBar.value =
                (currentTime / duration) * 100;

            this.updateTimeDisplay();
        }
    }

    updateTimeDisplay() {
        if (!this.currentAudio) return;

        const currentTime =
            this.formatTime(this.currentAudio.currentTime);

        const duration =
            this.formatTime(this.currentAudio.duration);

        this.timeDisplay.textContent =
            `${currentTime} / ${duration}`;
    }

    formatTime(seconds) {
        if (!Number.isFinite(seconds)) return '0:00';

        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);

        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    onSongEnd() {
        this.isPlaying = false;
        this.playPauseBtn.textContent = '▶️';
        this.progressBar.value = 0;

        this.playNext();
    }

    playNext() {
        const cards = Array.from(this.musicCards);

        if (!cards.length) return;

        const currentIndex = cards.indexOf(this.currentCard);
        const nextIndex = (currentIndex + 1) % cards.length;
        const nextCard = cards[nextIndex];

        this.selectSong(
            nextCard.getAttribute('data-audio'),
            nextCard
        );
    }

    playPrevious() {
        const cards = Array.from(this.musicCards);

        if (!cards.length) return;

        const currentIndex = cards.indexOf(this.currentCard);

        const prevIndex = currentIndex < 0
            ? cards.length - 1
            : (currentIndex - 1 + cards.length) % cards.length;

        const prevCard = cards[prevIndex];

        this.selectSong(
            prevCard.getAttribute('data-audio'),
            prevCard
        );
    }

    animatePlayButton() {
        this.playPauseBtn.style.transform = 'scale(1.2)';

        setTimeout(() => {
            this.playPauseBtn.style.transform = 'scale(1)';
        }, 200);
    }

    showMessage(message) {
        const messageEl = document.createElement('div');

        messageEl.textContent = message;
        messageEl.className = 'message';

        document.body.appendChild(messageEl);

        setTimeout(() => {
            messageEl.remove();
        }, 3000);
    }
}

// Inicializar reproductor
document.addEventListener('DOMContentLoaded', () => {
    new MusicPlayer();
    createParticles();
});

// Partículas animadas en el fondo
function createParticles() {
    const particlesContainer = document.createElement('div');

    particlesContainer.className = 'particles';

    document.body.appendChild(particlesContainer);

    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');

        particle.className = 'particle';

        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;

        particle.style.animationDuration =
            `${Math.random() * 3 + 2}s`;

        particle.style.animationDelay =
            `${Math.random() * 2}s`;

        particlesContainer.appendChild(particle);
    }
}
