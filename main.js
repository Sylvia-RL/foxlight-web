// Helper functions for Cookies
function setCookie(name, value, maxAgeSeconds) {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax${secure}`;
}

function getCookie(name) {
    const namePrefix = `${encodeURIComponent(name)}=`;
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i].trim();
        if (cookie.indexOf(namePrefix) === 0) {
            try {
                return decodeURIComponent(cookie.substring(namePrefix.length));
            } catch (error) {
                if (error instanceof URIError) return null;
                throw error;
            }
        }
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

    // --- Booking Form Validation ---
    const emailInput = document.getElementById('email');
    const emailFeedback = document.getElementById('email-feedback');
    if (emailInput && emailFeedback) {
        const updateEmailFeedback = () => {
            if (!emailInput.value && !emailInput.dataset.touched) return;

            emailInput.dataset.touched = 'true';
            const isValid = emailInput.validity.valid;
            emailInput.classList.toggle('is-valid', isValid);
            emailInput.classList.toggle('is-invalid', !isValid);
            emailInput.setAttribute('aria-invalid', String(!isValid));
            emailFeedback.classList.toggle('is-valid', isValid);
            emailFeedback.classList.toggle('is-invalid', !isValid);
            emailFeedback.textContent = isValid
                ? 'Email address format looks valid.'
                : emailInput.validity.valueMissing
                    ? 'Please enter your email address.'
                    : 'Please enter a valid email address.';
        };

        emailInput.addEventListener('input', updateEmailFeedback);
        emailInput.addEventListener('blur', () => {
            emailInput.dataset.touched = 'true';
            updateEmailFeedback();
        });
    }

    const dateInput = document.getElementById('date');
    const dateHelp = document.getElementById('date-help');
    if (dateInput && dateHelp) {
        const earliestDate = new Date();
        earliestDate.setHours(0, 0, 0, 0);
        earliestDate.setDate(earliestDate.getDate() + 21);

        const minDate = [
            earliestDate.getFullYear(),
            String(earliestDate.getMonth() + 1).padStart(2, '0'),
            String(earliestDate.getDate()).padStart(2, '0')
        ].join('-');
        dateInput.min = minDate;
        dateHelp.textContent = `Choose ${earliestDate.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })} or later (at least three weeks from today).`;

        dateInput.addEventListener('input', () => {
            dateInput.setCustomValidity(
                dateInput.validity.rangeUnderflow
                    ? 'Please choose a date at least three weeks from today.'
                    : ''
            );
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