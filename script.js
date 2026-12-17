
const canvas = document.getElementById("flower");
const ctx = canvas.getContext("2d");

let W, H, cx, cy;
let stars = [];
let particles = [];
let dust = [];
let shootingStars = [];
let planets = [];
let mouse = { x: -1000, y: -1000 };

const COUNT = 700;
const TAU = Math.PI * 2;
const random = (a, b) => Math.random() * (b - a) + a;

// RESIZE

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    W = innerWidth;
    H = innerHeight;

    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cx = W / 2;
    cy = H / 2;
}

window.addEventListener("resize", resize);
resize();

// TWINKLING STARS

class Star {
    constructor() {
        this.x = random(0, W);
        this.y = random(0, H);
        this.size = random(0.5, 1.8);
        this.alpha = random(0.3, 0.9);
        this.phase = random(0, TAU);
        this.speed = random(0.001, 0.003);
    }

    draw(time) {
        let dx = this.x - cx;
        let dy = this.y - cy;
        let distance = Math.hypot(dx, dy);

        let bend = Math.min(65 / Math.max(distance, 1), 0.16);

        let x = this.x + dx * bend;
        let y = this.y + dy * bend;

        const glow = this.alpha *
            (0.7 + Math.sin(time * this.speed + this.phase) * 0.3);

        ctx.fillStyle = `rgba(255,205,255,${glow})`;

        ctx.beginPath();
        ctx.arc(x, y, this.size, 0, TAU);
        ctx.fill();
    }
}

// FLOATING COSMIC DUST

class CosmicDust {
    constructor() {
        this.x = random(0, W);
        this.y = random(0, H);
        this.size = random(0.5, 2);
        this.speed = random(0.08, 0.35);
        this.alpha = random(0.1, 0.45);
        this.phase = random(0, TAU);
    }

    update(time) {
        this.y -= this.speed;
        this.x += Math.sin(time * 0.0005 + this.phase) * 0.2;

        if (this.y < -5) {
            this.y = H + 5;
            this.x = random(0, W);
        }
    }

    draw(time) {
        const opacity = this.alpha *
            (0.6 + Math.sin(time * 0.002 + this.phase) * 0.4);

        ctx.fillStyle = `rgba(210,150,255,${opacity})`;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, TAU);
        ctx.fill();
    }
}

// SHOOTING STARS

class ShootingStar {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = random(-W * 0.3, W);
        this.y = random(-H * 0.5, H * 0.5);
        this.length = random(70, 180);
        this.speed = random(9, 17);
        this.life = 0;
        this.maxLife = random(35, 65);
        this.active = false;
    }

    update() {
        if (!this.active) {
            if (Math.random() < 0.002) {
                this.active = true;
                this.life = 0;
            }
            return;
        }

        this.x += this.speed;
        this.y += this.speed * 0.45;
        this.life++;

        if (this.life > this.maxLife ||
            this.x > W + 200 ||
            this.y > H + 200) {
            this.reset();
        }
    }

    draw() {
        if (!this.active) return;

        const alpha = 1 - this.life / this.maxLife;

        const gradient = ctx.createLinearGradient(
            this.x, this.y,
            this.x - this.length,
            this.y - this.length * 0.45
        );

        gradient.addColorStop(0, `rgba(255,255,255,${alpha})`);
        gradient.addColorStop(0.3, `rgba(255,100,240,${alpha * 0.7})`);
        gradient.addColorStop(1, "rgba(160,50,255,0)");

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#ff40dc";

        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(
            this.x - this.length,
            this.y - this.length * 0.45
        );
        ctx.stroke();

        ctx.shadowBlur = 0;
    }
}

// DISTANT PLANETS

class Planet {
    constructor() {
        this.x = random(0, W);
        this.y = random(0, H);
        this.radius = random(7, 19);
        this.color = Math.random() > 0.5 ? "#a43aff" : "#ff43cf";
        this.phase = random(0, TAU);
    }

    draw(time) {
        const pulse = 1 + Math.sin(time * 0.001 + this.phase) * 0.05;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(pulse, pulse);

        const glow = ctx.createRadialGradient(
            -this.radius * 0.3,
            -this.radius * 0.3,
            1,
            0, 0,
            this.radius * 2.5
        );

        glow.addColorStop(0, "#ffffff");
        glow.addColorStop(0.2, this.color);
        glow.addColorStop(0.6, "#260044");
        glow.addColorStop(1, "rgba(0,0,0,0)");

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 2.5, 0, TAU);
        ctx.fill();

        ctx.fillStyle = this.color;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, TAU);
        ctx.fill();

        // Planet ring
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = "#ff8bea";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.radius * 1.8, this.radius * 0.5, -0.3, 0, TAU);
        ctx.stroke();

        ctx.restore();
    }
}

// CONSTELLATIONS

function constellations() {
    ctx.save();
    ctx.strokeStyle = "rgba(180,110,255,0.12)";
    ctx.lineWidth = 0.7;

    for (let i = 0; i < 12; i++) {
        const x = (i * 137) % W;
        const y = (i * 83) % H;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 65, y + 35);
        ctx.lineTo(x + 105, y - 10);
        ctx.stroke();

        ctx.fillStyle = "rgba(255,180,255,0.35)";

        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, TAU);
        ctx.fill();
    }

    ctx.restore();
}

// RANDOM COSMIC FLASHES

let nextFlash = 0;
let flashStrength = 0;

function supernova(time) {
    if (time > nextFlash) {
        flashStrength = random(0.08, 0.22);
        nextFlash = time + random(5000, 12000);
    }

    flashStrength *= 0.94;

    if (flashStrength < 0.003) return;

    const x = random(0, W);
    const y = random(0, H);

    const gradient = ctx.createRadialGradient(
        x, y, 0,
        x, y, 65
    );

    gradient.addColorStop(0, `rgba(255,180,255,${flashStrength})`);
    gradient.addColorStop(1, "rgba(180,0,255,0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(x - 65, y - 65, 130, 130);
}

// NUMERICAL STARDUST

class Digit {
    constructor() {
        this.reset(true);
    }

    reset() {
        this.angle = random(0, TAU);
        this.radius = random(105, Math.min(W, H) * 0.8);

        this.speed = random(0.0008, 0.002);
        this.size = random(9, 17);

        this.digit = Math.floor(random(0, 10));

        this.color = Math.random() > 0.5
            ? "#ff38d0"
            : "#b36aff";

        this.alpha = random(0.4, 0.95);
        this.oldX = 0;
        this.oldY = 0;
    }

    getPosition() {
        return {
            x: cx + Math.cos(this.angle) * this.radius,
            y: cy + Math.sin(this.angle) * this.radius * 0.43
        };
    }

    update() {
        const pos = this.getPosition();

        this.oldX = pos.x;
        this.oldY = pos.y;

        const gravity = 1 + 5000 /
            Math.max(this.radius * this.radius, 1000);

        this.radius -= 0.12 * gravity;
        this.angle += this.speed * gravity;

        const dx = mouse.x - pos.x;
        const dy = mouse.y - pos.y;
        const distance = Math.hypot(dx, dy);

        if (distance < 150 && distance > 0) {
            const force = (150 - distance) / 150;
            this.angle += force * 0.008;
            this.radius -= force * 0.8;
        }

        if (this.radius < 78) {
            this.reset();
        }
    }

    draw() {
        const pos = this.getPosition();

        ctx.save();

        ctx.globalAlpha = this.alpha * 0.45;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1.2;
        ctx.shadowBlur = 12;
        ctx.shadowColor = this.color;

        ctx.beginPath();
        ctx.moveTo(this.oldX, this.oldY);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

        ctx.globalAlpha = this.alpha;
        ctx.font = `${this.size}px monospace`;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;

        ctx.fillText(this.digit, pos.x, pos.y);

        ctx.restore();
    }
}

// CREATE GALAXY

for (let i = 0; i < 220; i++) stars.push(new Star());
for (let i = 0; i < COUNT; i++) particles.push(new Digit());
for (let i = 0; i < 100; i++) dust.push(new CosmicDust());
for (let i = 0; i < 4; i++) shootingStars.push(new ShootingStar());
for (let i = 0; i < 5; i++) planets.push(new Planet());

// COSMIC NEBULA

function nebula() {
    const radius = Math.min(W, H) * 0.65;

    const gradient = ctx.createRadialGradient(
        cx, cy, 60,
        cx, cy, radius
    );

    gradient.addColorStop(0, "rgba(70,0,110,0.10)");
    gradient.addColorStop(0.45, "rgba(140,0,190,0.12)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
}

// ACCRETION DISK

function accretionDisk(time) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.34);

    const rotation = time * 0.0002;
    ctx.rotate(rotation);

    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 110 + i * 22, 110 + i * 22, 0, 0, TAU);

        ctx.strokeStyle = i === 0
            ? "rgba(255,50,210,0.85)"
            : "rgba(160,60,255,0.35)";

        ctx.lineWidth = i === 0 ? 4 : 2;
        ctx.shadowBlur = 25;
        ctx.shadowColor = "#ff26d4";
        ctx.stroke();
    }

    for (let i = 0; i < 5; i++) {
        ctx.beginPath();

        const start = rotation + i * 1.25;

        ctx.arc(0, 0, 135 + i * 9, start, start + 0.7);

        ctx.strokeStyle = "rgba(255,120,240,0.8)";
        ctx.lineWidth = 5;
        ctx.shadowBlur = 25;
        ctx.shadowColor = "#ff00d4";

        ctx.stroke();
    }

    ctx.restore();
    ctx.shadowBlur = 0;
}

// BLACK HOLE

function blackHole(time) {
    const glow = ctx.createRadialGradient(
        cx, cy, 50,
        cx, cy, 190
    );

    glow.addColorStop(0, "#000000");
    glow.addColorStop(0.4, "#000000");
    glow.addColorStop(0.57, "rgba(130,0,190,0.28)");
    glow.addColorStop(0.8, "rgba(255,0,180,0.10)");
    glow.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 190, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.shadowBlur = 35;
    ctx.shadowColor = "#d000ff";
    ctx.fillStyle = "#000";

    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, TAU);
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(cx, cy, 72, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.4);

    ctx.beginPath();
    ctx.arc(0, 0, 90, Math.PI, TAU);

    ctx.strokeStyle = "#ff8bea";
    ctx.lineWidth = 3;
    ctx.shadowBlur = 22;
    ctx.shadowColor = "#ff00dd";
    ctx.stroke();

    ctx.restore();
}

// MAIN ANIMATION

function animate(time) {
    ctx.clearRect(0, 0, W, H);

    nebula();

    // Distant universe
    constellations();

    stars.forEach(star => star.draw(time));

    planets.forEach(planet => planet.draw(time));

    dust.forEach(p => {
        p.update(time);
        p.draw(time);
    });

    shootingStars.forEach(s => {
        s.update();
        s.draw();
    });

    supernova(time);

    // Black hole and numerical universe
    accretionDisk(time);

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    blackHole(time);

/* =================================
   BLACK HOLE / SECRET ENDING
================================= */

let endingStarted = false;

window.addEventListener("click", (e) => {
    if (endingStarted) return;

    const dx = e.clientX - cx;
    const dy = e.clientY - cy;

    // Only activate when the black hole itself is clicked
    if (Math.hypot(dx, dy) <= 78) {

        endingStarted = true;

        const endingScreen = document.getElementById("ending-screen");

        if (endingScreen) {
            document.body.style.overflow = "hidden";
            endingScreen.classList.add("active");
        }
    }
});

    requestAnimationFrame(animate);
}

// MOUSE INTERACTION

window.addEventListener("mousemove", e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

window.addEventListener("mouseout", () => {
    mouse.x = -1000;
    mouse.y = -1000;
});

requestAnimationFrame(animate);

// SCROLL REVEALS

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll("section:not(.hero), footer")
    .forEach(section => observer.observe(section));

// =====================================
// EQUiOM PLANET EXPLORER
// =====================================

const planetLore = {
    peace: {
        number: "WORLD 01 / PEACE",
        title: "A PLACE TO BREATHE",
        description: "Somewhere in this endless universe, there must be a place where everything is quiet. No expectations. No worries. No noise. Just peace. Perhaps it is not a place we find, but something we create within ourselves."
    },

    happiness: {
        number: "WORLD 02 / HAPPINESS",
        title: "THE LITTLE THINGS",
        description: "Happiness doesn't have to be something extraordinary. It can be a random laugh, a beautiful evening, a favourite song, or simply waking up to another day. Even on sad days, keep yourself happy and full of joy. That's what matters."
    },

    curiosity: {
        number: "WORLD 03 / CURIOSITY",
        title: "QUESTIONS WITHOUT END",
        description: "How did the universe come into existence? How did we come to exist? Why are we conscious? What happens when we no longer exist? So many questions, so few answers. And yet, I cannot stop wondering. Maybe curiosity is its own kind of universe."
    },

    soul: {
        number: "WORLD 04 / THE SOUL",
        title: "JUST HERE",
        description: "Who am I? I honestly don't know. I'm just here, existing somewhere in this enormous universe. Not the centre of anything. Not someone extraordinary. Just a little consciousness experiencing this strange thing called life."
    },

    love: {
        number: "WORLD 05 / THE ONES I LOVE",
        title: "MY LITTLE STARS",
        description: "In a universe this enormous, some people become your entire world. Every person I love and care about is a little star in my sky. I might never find the right words to explain what they mean to me, but I'm grateful they exist."
    },

    nothing: {
        number: "WORLD 06 / NOTHING",
        title: "AN EMPTY WORLD",
        description: "Nothing. No answers. No expectations. No meaning waiting to be discovered. Just emptiness. And perhaps that's okay. Not everything needs an explanation."
    }
};

// FIND ELEMENTS

const planetButtons = document.querySelectorAll(".planet, .space-planet");
const modal = document.getElementById("planet-modal");

const modalNumber = document.getElementById("modal-number");
const modalTitle = document.getElementById("modal-title");
const modalDescription = document.getElementById("modal-description");

const closeModal = document.getElementById("close-modal");

// OPEN PLANET

planetButtons.forEach(planet => {
    planet.addEventListener("click", () => {

        const name = planet.dataset.planet;
        const lore = planetLore[name];

        if (!lore) return;

        modalNumber.textContent = lore.number;
        modalTitle.textContent = lore.title;
        modalDescription.textContent = lore.description;

        modal.classList.add("active");

    });
});

// CLOSE PLANET

closeModal.addEventListener("click", () => {
    modal.classList.remove("active");
});

// CLOSE WHEN CLICKING OUTSIDE

modal.addEventListener("click", event => {
    if (event.target === modal) {
        modal.classList.remove("active");
    }
});

// CLOSE WITH ESCAPE KEY

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        modal.classList.remove("active");
    }
});
