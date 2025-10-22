// 1. Smooth Scrolling Function
document.getElementById('view-beats-btn').addEventListener('click', function() {
    document.getElementById('beats').scrollIntoView({ behavior: 'smooth' });
});

// 2. Menu Toggle Logic (Hamburger Menu Open/Close)
const menuToggle = document.getElementById('menu-toggle');
const sideNav = document.getElementById('side-nav');
const overlay = document.getElementById('overlay');
const body = document.body;

window.closeMenu = function() { 
    sideNav.classList.remove('open');
    menuToggle.classList.remove('open');
    overlay.style.display = 'none';
    body.style.overflow = 'auto'; // Restore scroll
}

function openMenu() {
    sideNav.classList.add('open');
    menuToggle.classList.add('open');
    overlay.style.display = 'block';
    body.style.overflow = 'hidden'; // Disable scroll when menu is open
}

if (menuToggle) {
    menuToggle.addEventListener('click', function() {
        if (sideNav.classList.contains('open')) {
            closeMenu();
        } else {
            openMenu();
        }
    });
}

if (overlay) {
    overlay.addEventListener('click', closeMenu);
}


// 3. Category Filtering Logic 
const allBeats = document.querySelectorAll('.beat-item');
const sideNavFilterLinks = document.querySelectorAll('.side-nav .filter-link');

sideNavFilterLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        // e.preventDefault(); 
        
        const selectedCategory = this.getAttribute('data-category');
        
        // --- 3.1 Update Active Classes ---
        sideNavFilterLinks.forEach(l => l.classList.remove('active'));
        this.classList.add('active'); 

        // --- 3.2 Filter Beats ---
        allBeats.forEach(beat => {
            const beatCategory = beat.getAttribute('data-category');
            
            if (selectedCategory === 'all' || beatCategory === selectedCategory) {
                beat.classList.remove('hidden'); 
            } else {
                beat.classList.add('hidden'); 
            }
        });
        
        // Close the menu after filtering/clicking
        closeMenu();
    });
});


// 4. Audio Playback Control 
const playButtons = document.querySelectorAll('.play-btn');
const statusBar = document.getElementById('player-status');
const currentTrackTitle = document.getElementById('current-track-title');
const globalStopBtn = document.getElementById('global-stop-btn');
let currentPlayingAudio = null; 

function setButtonTextAndIcon(button, isPlaying) {
    // Note: CSS handles hiding the 'span' text on mobile automatically
    if (isPlaying) {
        // Pause icon and STOP text
        button.innerHTML = '<i class="fas fa-pause"></i> <span>STOP</span>';
    } else {
        // Play icon and Play text
        button.innerHTML = '<i class="fas fa-play"></i> <span>Play</span>';
    }
}

function stopCurrentPlayback(isGlobalStop = false) {
    if (currentPlayingAudio) {
        currentPlayingAudio.pause();
        currentPlayingAudio.currentTime = 0;
        
        const prevButton = document.querySelector(`button[data-beat-id="${currentPlayingAudio.id.replace('audio-', '')}"]`);
        if (prevButton) {
            setButtonTextAndIcon(prevButton, false);
        }
        
        currentPlayingAudio = null;
    }
    
    statusBar.classList.add('hidden-player');
    currentTrackTitle.textContent = 'None';
}

globalStopBtn.addEventListener('click', function() {
    stopCurrentPlayback(true);
});

playButtons.forEach(button => {
    // Initialize button appearance
    setButtonTextAndIcon(button, false);

    button.addEventListener('click', function() {
        const beatId = this.getAttribute('data-beat-id');
        const audioId = `audio-${beatId}`;
        const beatItem = this.closest('.beat-item');
        const beatTitle = beatItem.querySelector('h4').textContent;
        const currentAudio = document.getElementById(audioId);
        
        if (!currentAudio) {
            console.error(`Audio file for "${beatTitle}" not found: ID ${audioId}`);
            currentTrackTitle.textContent = `Error loading: ${beatTitle}`;
            statusBar.classList.remove('hidden-player'); 
            return;
        }

        if (currentPlayingAudio === currentAudio) {
            // If already playing, stop it
            stopCurrentPlayback(false); 
            return;
        }

        if (currentPlayingAudio) {
            // Stop any currently playing track before starting new one
            stopCurrentPlayback(false);
        }

        // Play the new track
        currentAudio.play();
        currentPlayingAudio = currentAudio;
        setButtonTextAndIcon(this, true); // Set button to 'Stop' state
        
        // Update and show Player Status Bar
        currentTrackTitle.textContent = beatTitle;
        statusBar.classList.remove('hidden-player');

        // Handle when the track ends naturally
        currentAudio.onended = function() {
            stopCurrentPlayback(false);
        };
    });
});