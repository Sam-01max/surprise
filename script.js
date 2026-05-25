// Dynamic Proposal Interactivity - Sam & Amanat

// Global State
let currentSlide = '1';
let selectedChoice = '';
let musicStarted = false;
let pendingChoice = '';

// 1. Audio Control Logic
const bgMusic = document.getElementById('bgMusic');
const audioToggle = document.getElementById('audioToggle');
const audioWaves = document.getElementById('audioWaves');
const audioIcon = document.getElementById('audioIcon');

function toggleAudio() {
    if (bgMusic.paused) {
        bgMusic.play().then(() => {
            musicStarted = true;
            audioToggle.classList.remove('muted');
            audioIcon.style.display = 'none';
            audioWaves.style.display = 'flex';
        }).catch(err => {
            console.log("Audio play blocked by browser. Will play on interaction.", err);
        });
    } else {
        bgMusic.pause();
        audioToggle.classList.add('muted');
        audioIcon.style.display = 'block';
        audioWaves.style.display = 'none';
    }
}

// 2. Slide Navigation Logic
function goToSlide(slideId) {
    const currentCard = document.getElementById(`slide${currentSlide}`);
    const nextCard = document.getElementById(`slide${slideId}`);

    // If entering Slide 4, trigger the Radha Krishna Theme Reveal!
    if (slideId === '4') {
        document.body.classList.add('radha-krishna');
        
        // Auto-start music
        if (!musicStarted) {
            bgMusic.play().then(() => {
                musicStarted = true;
                audioToggle.classList.remove('muted');
                audioIcon.style.display = 'none';
                audioWaves.style.display = 'flex';
            }).catch(err => {
                console.log("Auto-music play blocked:", err);
            });
        }
    }

    if (currentCard && nextCard) {
        // Fade out current slide
        currentCard.style.opacity = 0;
        currentCard.style.transform = 'translateY(-20px) rotateX(5deg)';
        
        setTimeout(() => {
            currentCard.classList.remove('active');
            
            // Prepare next slide
            nextCard.classList.add('active');
            // Small trigger delay for browser reflow
            setTimeout(() => {
                nextCard.style.opacity = 1;
                nextCard.style.transform = 'translateY(0) rotateX(0deg)';
            }, 50);
            
            currentSlide = slideId;
        }, 400); // matches transition time
    }
}

// 3. New Routing Logic for Option 3 / 4
function handleInitialResponse(choice) {
    pendingChoice = choice;
    
    if (choice === 'likeToo' || choice === 'needThink') {
        // Positive or neutral goes straight to submit
        selectResponse(choice);
    } else {
        // Negative goes to "Are you sure?"
        goToSlide('4b');
    }
}

function handleAreYouSure(answer) {
    if (answer === 'YES') {
        // She is sure she wants to reject, so beg her to think one more time
        goToSlide('4c');
    } else {
        // She is not sure, so take her back to the options
        goToSlide('4');
    }
}

function handleThinkMore(answer) {
    if (answer === 'OK') {
        // She wants to think more and go back to options
        goToSlide('4');
    } else {
        // She said NO to thinking one more time, proceed with rejection.
        selectResponse(pendingChoice);
    }
}


// 4. Response Selection and Delivery
function selectResponse(choice) {
    selectedChoice = choice;
    
    // We only show loader on slide 4 (the main one) or whichever slide we are on currently.
    // To be safe we'll grab the loader and attach it to the current active slide, or just use a global overlay.
    // We already have submitLoader in slide4. Let's make sure it shows up.
    const loader = document.getElementById('submitLoader');
    if (loader) {
        loader.classList.add('active');
    }

    // Resolve choice labels
    const responseLabels = {
        likeToo: "1. I LIKE YOU TOO 💖",
        needThink: "2. WE NEED TO KNOW EACH OTHER MORE / I NEED TO THINK 🤔",
        sorry: "3. 🙄😐I'm sorry Sam,🥺😓"
    };

    const choiceText = responseLabels[choice] || choice;
    const commentBoxValue = document.getElementById('commentBox').value || "No comment provided.";
    const timestamp = new Date().toLocaleString();

    // Prepare notification data
    const payload = {
        _subject: "Proposal response from AMANAT! 💖",
        Amanats_Response: choiceText,
        Amanats_Comment: commentBoxValue,
        Sent_At: timestamp,
        _honey: "" // anti-spam honeypot field
    };

    // Forward responses asynchronously to both configured emails using FormSubmit
    const emailPromises = CONFIG.emails.map(email => {
        return fetch(`https://formsubmit.co/ajax/${email}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .catch(err => {
            console.error(`Failed to notify ${email}:`, err);
            return { success: false, error: err };
        });
    });

    // Wait for notifications to dispatch, then go to final slide
    Promise.all(emailPromises).then(() => {
        // Configure final thank you slide content dynamically based on selected choice
        updateFinalSlideContent(choice);
        
        // Hide loader overlay and proceed
        if (loader) loader.classList.remove('active');
        goToSlide('5');
    });
}

function updateFinalSlideContent(choice) {
    const finalEmoji = document.getElementById('finalEmoji');
    const finalHeading = document.getElementById('finalHeading');
    const finalText = document.getElementById('finalText');

    if (choice === 'likeToo') {
        finalEmoji.textContent = '🥰💖🎉';
        finalHeading.textContent = 'Thank you! 💖';
        finalText.textContent = "My heart is full! I'm so glad we feel the same way! 🥰";
    } else if (choice === 'needThink') {
        finalEmoji.textContent = '⏰⏳🕰️';
        finalHeading.textContent = 'Take your time... ⏳';
        finalText.textContent = "OK YOU CAN TAKE YOUR TIME and response at your earliest.";
    } else if (choice === 'sorry') {
        finalEmoji.textContent = '🥺💔😔';
        finalHeading.textContent = 'ITS OK 🥺';
        finalText.textContent = "ITS OK, I understand. Thank you for your honesty. 💔😔";
    }
}


// 5. Interactive Floating Canvas Hearts Engine
const canvas = document.getElementById('heartCanvas');
const ctx = canvas.getContext('2d');

let particles = [];
const maxParticles = 65;

// Handle window resizing
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Heart Particle Template
class HeartParticle {
    constructor(x, y, isCursorTrail = false) {
        this.x = x || Math.random() * canvas.width;
        this.y = y || canvas.height + 20;
        this.size = Math.random() * 15 + 8; // Size of the heart
        this.speedX = isCursorTrail ? (Math.random() - 0.5) * 3 : (Math.random() - 0.5) * 1.5;
        this.speedY = isCursorTrail ? -(Math.random() * 2 + 1) : -(Math.random() * 1.5 + 0.8);
        this.opacity = 1;
        this.fadeSpeed = isCursorTrail ? 0.015 : 0.004;
        this.wobbleSpeed = Math.random() * 0.05 + 0.02;
        this.wobbleRange = Math.random() * 2 + 1;
        this.wobbleAngle = Math.random() * Math.PI * 2;
        this.isCursorTrail = isCursorTrail;
        
        // Use magical colors fitting the Radha Krishna theme: Gold, Teal, Rose
        const colors = [
            'rgba(243, 156, 18, ', // Gold
            'rgba(0, 180, 216, ', // Cyan/Teal
            'rgba(22, 160, 133, ', // Emerald
            'rgba(244, 114, 182, ', // Pink
            'rgba(255, 215, 0, ' // Pure Gold
        ];
        this.colorPrefix = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        this.x += this.speedX + Math.sin(this.wobbleAngle) * 0.5;
        this.y += this.speedY;
        this.wobbleAngle += this.wobbleSpeed;
        
        this.opacity -= this.fadeSpeed;
        if (this.opacity < 0) this.opacity = 0;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        
        // Draw elegant shape (still a heart but fits the magical theme)
        ctx.beginPath();
        const d = this.size;
        ctx.moveTo(0, -d / 4);
        
        // Left curve
        ctx.bezierCurveTo(-d / 2, -d * 0.7, -d, -d / 3, -d, 0);
        ctx.bezierCurveTo(-d, d / 3, -d / 3, d * 0.7, 0, d);
        
        // Right curve
        ctx.bezierCurveTo(d / 3, d * 0.7, d, d / 3, d, 0);
        ctx.bezierCurveTo(d, -d / 3, d / 2, -d * 0.7, 0, -d / 4);
        
        ctx.closePath();
        ctx.fillStyle = this.colorPrefix + this.opacity + ')';
        
        // Subtle glow for cursor trail hearts
        if (this.isCursorTrail) {
            ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
            ctx.shadowBlur = 6;
        }
        
        ctx.fill();
        ctx.restore();
    }
}

// Particle instantiation manager
function spawnHeart() {
    // Only spawn hearts if the theme is active!
    if (document.body.classList.contains('radha-krishna') && particles.length < maxParticles) {
        particles.push(new HeartParticle());
    }
}

// Animation loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Periodically spawn ambient rising hearts
    if (document.body.classList.contains('radha-krishna') && Math.random() < 0.1) {
        spawnHeart();
    }

    // Keep updating particles list
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        
        // Remove dead particles
        if (particles[i].opacity <= 0 || particles[i].y < -50) {
            particles.splice(i, 1);
        }
    }
    
    requestAnimationFrame(animate);
}

// Sparkle mouse movement handler
window.addEventListener('mousemove', (e) => {
    // Only spawn occasional trail particles on mouse move in theme
    if (document.body.classList.contains('radha-krishna') && Math.random() < 0.25) {
        particles.push(new HeartParticle(e.clientX, e.clientY, true));
    }
});

// Touch trail helper for mobile
window.addEventListener('touchmove', (e) => {
    if (document.body.classList.contains('radha-krishna') && e.touches && e.touches.length > 0 && Math.random() < 0.3) {
        const touch = e.touches[0];
        particles.push(new HeartParticle(touch.clientX, touch.clientY, true));
    }
});

// Initialize canvas background loop
animate();
