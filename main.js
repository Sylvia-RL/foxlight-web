// Helper functions for Cookies
function setCookie(name, value, maxAge) {
    const d = new Date();
    d.setTime(d.getTime() + (maxAge * 60 * 1000));
    const expires = "expires=" + d.toUTCString();
    document.cookie = name + "=" + value + "; path=/; SameSite=Strict";
}

function getCookie(name) {
    const nameEQ = name + "=" + encodeURIComponent(name);
    const ca = document.cookie.split(';');
    for(let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) == ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) == 0) return decodeURIComponent(c.substring(name.length + 1, c.length));
    }
    return null;
}

document.addEventListener('DOMContentLoaded', () => {
    console.log("Bionic Script Initialized");

    // --- Theme Logic ---
    const themeToggle = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme') || getCookie('theme') || 'light';

    if (currentTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.querySelector('html').setAttribute('data-theme', 'dark');
        themeToggle.style.borderColor = 'var(--border-color)';
        themeToggle.style.color = 'var(--text-color)';
        themeToggle.style.backgroundColor = 'var(--card-bg)';
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        document.querySelector('html').setAttribute('data-theme', 'light');
        themeToggle.style.borderColor = 'var(--border-color)';
        themeToggle.style.color = 'var(--text-color)';
        themeToggle.style.backgroundColor = 'var(--card-bg)';
    }
    
    if (themeToggle) {
        themeToggle.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
        themeToggle.addEventListener('click', () => {
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            const newTheme = isDark ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            document.querySelector('html').setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            setCookie('theme', newTheme, 31536000);
            
            themeToggle.textContent = newTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
            console.log("Theme switched to:", newTheme);
        });
    }

    // --- Cookie Banner ---
    const cookieBanner = document.getElementById('cookie-banner');
    const acceptCookiesBtn = document.getElementById('accept-cookies');

    if (cookieBanner) {
        const cookiesAccepted = getCookie('cookies_accepted') === 'true' || localStorage.getItem('cookies_accepted') === 'true';
        cookieBanner.style.display = cookiesAccepted ? "none" : "flex";
    }

    if (acceptCookiesBtn) {
        acceptCookiesBtn.onclick = () => {
            setCookie('cookies_accepted', 'true', 31536000);
            localStorage.setItem('cookies_accepted', 'true');
            if (cookieBanner) cookieBanner.style.display = "none";
        };
    }

    // --- Booking Form Logic ---
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = bookingForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.textContent;
            
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';
            
            const formData = new FormData(bookingForm);
            const data = Object.fromEntries(formData.entries());
            console.log('Booking data:', data);

            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
                bookingForm.innerHTML = `
                    <div style="text-align: center; padding: 3rem;">
                        <h2 style="color: var(--primary-color);">Thank You!</h2>
                        <p>Your booking request for ${data.service} has been received. I'll be in touch via email soon to confirm the details.</p>
                        <a href="index.html" class="btn">Back to Home</a>
                    </div>
                `;
            }, 1500);
        });
    }

    // --- Portfolio Logic ---
    const portfolioGrid = document.getElementById('portfolio-grid');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const closeModal = document.querySelector('.close-modal');

    if (portfolioGrid && lightbox) {
        // Fetch the manifest file which contains the list of images
        fetch('portfolio/manifest.json')
            .then(response => response.json())
            .then(images => {
                images.forEach(async (imgName) => {
                    try {
                        const response = await fetch(`portfolio/${encodeURIComponent(imgName)}.json`);
                        const metadata = await response.json();
                        
                        const div = document.createElement('div');
                        div.className = 'portfolio-item';
                        
                        const location = metadata.location || "";
                        const description = metadata.description || "";
                        const date = metadata.date || "Date unknown";

                        let infoHtml = "";
                        const hasLocation = location && location.trim() !== "";
                        const hasDescription = description && description.trim() !== "";

                        if (hasLocation) infoHtml += `<p><strong class="location">${location}</strong></p>`;
                        if (hasDescription) infoHtml += `<p class="description">${description}</p>`;
                        
                        if (!hasLocation && !hasDescription) {
                            infoHtml += `<p class="date large-date">${date}</p>`;
                        } else {
                            infoHtml += `<p><small class="date">${date}</small></p>`;
                        }

                        div.innerHTML = `
                            <img src="portfolio/${encodeURIComponent(imgName)}" alt="${description || imgName}" class="portfolio-img">
                            <div class="portfolio-info">
                                ${infoHtml}
                            </div>
                        `;

                        div.addEventListener('click', () => {
                            lightbox.style.display = "block";
                            lightboxImg.src = `portfolio/${encodeURIComponent(imgName)}`;
                            lightboxCaption.innerText = description || location || imgName;
                        });

                        portfolioGrid.appendChild(div);
                    } catch (error) {
                        console.error(`Error loading metadata for ${imgName}:`, error);
                    }
                });
            })
            .catch(err => console.error("Error loading manifest.json:", err));

        if (closeModal) {
            closeModal.onclick = () => {
                lightbox.style.display = "none";
            };
        }

        lightbox.onclick = (e) => {
            if (e.target === lightbox || e.target === closeModal) {
                lightbox.style.display = "none";
            }
        };
    }

    // Global Interactivity
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox) {
            lightbox.style.display = "none";
        }
    });

    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });

    document.querySelectorAll('img').forEach(img => {
        img.draggable = false;
        img.onmousedown = (e) => {
            if (e.button === 2) e.preventDefault();
        };
    });
});