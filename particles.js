/**
 * Particle/Constellation Animation System
 * Canvas-based animated background with connected dots
 * 
 * CONFIGURATION - Customize these values to adjust the animation
 */

const CONFIG = {
    // Particle settings
    particleCount: 120,          // Number of particles (reduce for mobile)
    particleMinRadius: 1,        // Minimum particle size
    particleMaxRadius: 2.5,      // Maximum particle size
    particleColor: 'rgba(255, 255, 255, 0.8)',  // Particle color
    
    // Movement settings
    minSpeed: 0.2,               // Minimum movement speed
    maxSpeed: 0.5,               // Maximum movement speed
    
    // Connection lines
    connectionDistance: 150,     // Max distance for line connections
    lineColor: 'rgba(255, 255, 255, 0.15)',  // Line color
    lineWidth: 0.5,              // Line thickness
    
    // Mouse interaction
    mouseRadius: 120,            // Radius of mouse influence
    mouseRepelStrength: 0.02,    // How strongly particles avoid mouse
    
    // Performance
    mobileParticleCount: 60,     // Reduced particles for mobile
    mobileConnectionDistance: 100 // Reduced connection distance for mobile
};

class Particle {
    constructor(canvas) {
        this.canvas = canvas;
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.radius = CONFIG.particleMinRadius + Math.random() * (CONFIG.particleMaxRadius - CONFIG.particleMinRadius);
        
        // Random velocity
        const angle = Math.random() * Math.PI * 2;
        const speed = CONFIG.minSpeed + Math.random() * (CONFIG.maxSpeed - CONFIG.minSpeed);
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        // Opacity variation for depth effect
        this.opacity = 0.3 + Math.random() * 0.7;
    }
    
    update(mouse, isMobile) {
        // Move particle
        this.x += this.vx;
        this.y += this.vy;
        
        // Bounce off edges with smooth transition
        if (this.x < 0 || this.x > this.canvas.width) {
            this.vx *= -1;
            this.x = Math.max(0, Math.min(this.canvas.width, this.x));
        }
        if (this.y < 0 || this.y > this.canvas.height) {
            this.vy *= -1;
            this.y = Math.max(0, Math.min(this.canvas.height, this.y));
        }
        
        // Mouse repulsion (desktop only for performance)
        if (!isMobile && mouse.x !== null && mouse.y !== null) {
            const dx = this.x - mouse.x;
            const dy = this.y - mouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < CONFIG.mouseRadius) {
                const force = (CONFIG.mouseRadius - distance) / CONFIG.mouseRadius;
                this.vx += (dx / distance) * force * CONFIG.mouseRepelStrength;
                this.vy += (dy / distance) * force * CONFIG.mouseRepelStrength;
                
                // Limit velocity
                const maxVel = CONFIG.maxSpeed * 2;
                this.vx = Math.max(-maxVel, Math.min(maxVel, this.vx));
                this.vy = Math.max(-maxVel, Math.min(maxVel, this.vy));
            }
        }
    }
    
    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = CONFIG.particleColor.replace('0.8', this.opacity.toString());
        ctx.fill();
    }
}

class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: null, y: null };
        this.isMobile = window.innerWidth <= 768;
        this.animationId = null;
        
        this.init();
        this.bindEvents();
        this.animate();
    }
    
    init() {
        this.resize();
        this.createParticles();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.isMobile = window.innerWidth <= 768;
    }
    
    createParticles() {
        this.particles = [];
        const count = this.isMobile ? CONFIG.mobileParticleCount : CONFIG.particleCount;
        
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(this.canvas));
        }
    }
    
    bindEvents() {
        // Resize handler with debounce
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.resize();
                this.createParticles();
            }, 200);
        });
        
        // Mouse movement
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        
        // Mouse leave
        window.addEventListener('mouseleave', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
        
        // Touch support
        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                this.mouse.x = e.touches[0].clientX;
                this.mouse.y = e.touches[0].clientY;
            }
        });
        
        window.addEventListener('touchend', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
        
        // Visibility change - pause when tab is hidden
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                cancelAnimationFrame(this.animationId);
            } else {
                this.animate();
            }
        });
    }
    
    drawConnections() {
        const connectionDist = this.isMobile ? CONFIG.mobileConnectionDistance : CONFIG.connectionDistance;
        
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < connectionDist) {
                    // Opacity based on distance
                    const opacity = (1 - distance / connectionDist) * 0.15;
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
                    this.ctx.lineWidth = CONFIG.lineWidth;
                    this.ctx.stroke();
                }
            }
        }
    }
    
    animate() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update and draw particles
        for (const particle of this.particles) {
            particle.update(this.mouse, this.isMobile);
            particle.draw(this.ctx);
        }
        
        // Draw connections
        this.drawConnections();
        
        // Next frame
        this.animationId = requestAnimationFrame(() => this.animate());
    }
}

// Initialize particle system when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ParticleSystem('particleCanvas');
});
