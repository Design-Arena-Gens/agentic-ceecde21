/**
 * Main JavaScript - Audio System & Interactions
 * Background music player with autoplay and controls
 */

// ========================================
// CONFIGURATION - Easy to customize
// ========================================
const AUDIO_CONFIG = {
    defaultVolume: 0.3,          // Default volume (0-1)
    fadeInDuration: 2000,        // Fade in duration in ms
    autoplayEnabled: true,       // Enable autoplay
    // To change the music, replace the audio file in /audio/background.mp3
    // Or update the source in index.html
};

// ========================================
// AUDIO CONTROLLER
// ========================================
class AudioController {
    constructor() {
        this.audio = document.getElementById('bgMusic');
        this.muteBtn = document.getElementById('muteBtn');
        this.soundOnIcon = document.getElementById('soundOn');
        this.soundOffIcon = document.getElementById('soundOff');
        this.volumeSlider = document.getElementById('volumeSlider');
        
        this.isMuted = false;
        this.currentVolume = AUDIO_CONFIG.defaultVolume;
        
        this.init();
    }
    
    init() {
        // Set initial volume
        this.audio.volume = 0; // Start at 0 for fade in
        this.volumeSlider.value = this.currentVolume * 100;
        
        // Bind events
        this.bindEvents();
        
        // Attempt autoplay
        if (AUDIO_CONFIG.autoplayEnabled) {
            this.attemptAutoplay();
        }
    }
    
    bindEvents() {
        // Mute button click
        this.muteBtn.addEventListener('click', () => this.toggleMute());
        
        // Volume slider change
        this.volumeSlider.addEventListener('input', (e) => {
            this.setVolume(e.target.value / 100);
        });
        
        // Handle user interaction to enable audio (required by browsers)
        document.addEventListener('click', () => this.handleUserInteraction(), { once: true });
        document.addEventListener('touchstart', () => this.handleUserInteraction(), { once: true });
        document.addEventListener('keydown', () => this.handleUserInteraction(), { once: true });
    }
    
    attemptAutoplay() {
        // Try to play immediately (may fail due to autoplay policies)
        const playPromise = this.audio.play();
        
        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    // Autoplay started, fade in
                    this.fadeIn();
                })
                .catch(() => {
                    // Autoplay was prevented, will play on user interaction
                    console.log('Autoplay prevented - will play on first interaction');
                });
        }
    }
    
    handleUserInteraction() {
        if (this.audio.paused && !this.isMuted) {
            this.audio.play()
                .then(() => this.fadeIn())
                .catch(err => console.log('Audio play failed:', err));
        }
    }
    
    fadeIn() {
        const startVolume = 0;
        const targetVolume = this.currentVolume;
        const duration = AUDIO_CONFIG.fadeInDuration;
        const startTime = performance.now();
        
        const fade = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease out curve for smooth fade
            const easeOut = 1 - Math.pow(1 - progress, 3);
            this.audio.volume = startVolume + (targetVolume - startVolume) * easeOut;
            
            if (progress < 1) {
                requestAnimationFrame(fade);
            }
        };
        
        requestAnimationFrame(fade);
    }
    
    toggleMute() {
        this.isMuted = !this.isMuted;
        
        if (this.isMuted) {
            this.audio.volume = 0;
            this.soundOnIcon.classList.add('hidden');
            this.soundOffIcon.classList.remove('hidden');
        } else {
            this.audio.volume = this.currentVolume;
            this.soundOnIcon.classList.remove('hidden');
            this.soundOffIcon.classList.add('hidden');
            
            // Resume playback if paused
            if (this.audio.paused) {
                this.audio.play().catch(() => {});
            }
        }
    }
    
    setVolume(volume) {
        this.currentVolume = Math.max(0, Math.min(1, volume));
        
        if (!this.isMuted) {
            this.audio.volume = this.currentVolume;
        }
        
        // Update mute state based on volume
        if (this.currentVolume === 0) {
            this.isMuted = true;
            this.soundOnIcon.classList.add('hidden');
            this.soundOffIcon.classList.remove('hidden');
        } else if (this.isMuted && this.currentVolume > 0) {
            this.isMuted = false;
            this.soundOnIcon.classList.remove('hidden');
            this.soundOffIcon.classList.add('hidden');
        }
    }
}

// ========================================
// SOCIAL LINKS HOVER EFFECTS
// ========================================
class SocialLinksEnhancer {
    constructor() {
        this.links = document.querySelectorAll('.social-link');
        this.init();
    }
    
    init() {
        this.links.forEach(link => {
            // Add subtle pulse animation on hover
            link.addEventListener('mouseenter', () => {
                link.style.animation = 'none';
                setTimeout(() => {
                    link.style.animation = '';
                }, 10);
            });
        });
    }
}

// ========================================
// SMOOTH SCROLL PREVENTION
// ========================================
function preventScroll() {
    // Prevent all scrolling for single-page experience
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    
    // Prevent touch scroll on mobile
    document.addEventListener('touchmove', (e) => {
        // Allow scrolling on volume slider
        if (e.target.classList.contains('volume-slider')) {
            return;
        }
        e.preventDefault();
    }, { passive: false });
}

// ========================================
// INITIALIZE ON DOM READY
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize audio controller
    new AudioController();
    
    // Enhance social links
    new SocialLinksEnhancer();
    
    // Prevent scrolling
    preventScroll();
    
    // Log ready state
    console.log('🎮 Landing page initialized');
    console.log('💡 Tip: Click anywhere to enable audio if autoplay is blocked');
});

// ========================================
// CUSTOMIZATION HELPER
// ========================================
/*
 * HOW TO CUSTOMIZE THIS LANDING PAGE:
 * 
 * 1. CHANGE NAME/TITLE:
 *    - Edit index.html, find <h1 class="name">chief</h1>
 *    - Change "chief" to your desired name
 * 
 * 2. CHANGE SUBTITLE:
 *    - Edit index.html, find <p class="subtitle">digital presence</p>
 *    - Change "digital presence" to your subtitle
 * 
 * 3. UPDATE SOCIAL LINKS:
 *    - Edit index.html, find each <a href="..."> in the social-icons section
 *    - Replace the URLs with your actual profile links
 * 
 * 4. CHANGE MUSIC:
 *    - Place your audio file in /audio/ folder
 *    - Update the <source src="..."> in index.html
 *    - Supported formats: MP3, OGG, WAV
 * 
 * 5. ADJUST COLORS:
 *    - Edit styles.css, modify the :root variables at the top
 *    - --bg-color: background color
 *    - --text-color: text and icon color
 *    - --glow-color: glow effect color
 * 
 * 6. ADJUST PARTICLE ANIMATION:
 *    - Edit particles.js, modify the CONFIG object at the top
 *    - particleCount: number of dots
 *    - connectionDistance: how far lines connect
 *    - minSpeed/maxSpeed: movement speed
 * 
 * 7. CHANGE LOGO:
 *    - Edit the SVG in index.html inside <div class="logo">
 *    - Or replace with an <img> tag pointing to your logo file
 */
