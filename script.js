// Icons
// Initialize Lucide icons after the HTML is loaded
function initializeIcons() {
    if (window.lucide) {
        lucide.createIcons();
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeIcons);
} else {
    initializeIcons();
}

// Sticky header
const header = document.querySelector(".site-header");
const updateHeader = () => header?.classList.toggle("scrolled", window.scrollY > 12);
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  menuToggle.innerHTML = isOpen ? '<i data-lucide="x"></i>' : '<i data-lucide="menu"></i>';
  if (window.lucide) lucide.createIcons();
});
navLinks?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
  if (menuToggle) {
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.innerHTML = '<i data-lucide="menu"></i>';
    if (window.lucide) lucide.createIcons();
  }
}));

// Scroll reveal, with a graceful fallback for older browsers
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add("visible"));
}


const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach(function(button) {
    button.addEventListener("click", function() {

        // Get the category selected by the user
        const selectedCategory = button.dataset.filter;

        // Highlight the selected button
        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        // Show matching projects
        projectCards.forEach(function(card) {
            const categories = card.dataset.category.split(" ");

            if (
                selectedCategory === "all" ||
                categories.includes(selectedCategory)
            ) {
                card.hidden = false;
            } else {
                card.hidden = true;
            }
        });
    });
});


// Project screenshot lightbox
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxTitle = document.getElementById("lightboxTitle");
const closeLightboxButton = document.getElementById("lightboxClose");
function openLightbox(src, title) {
  if (!lightbox || !lightboxImage) return;
  lightboxImage.src = src;
  lightboxImage.alt = title || "Project screenshot";
  lightboxTitle.textContent = title || "Project screenshot";
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lock-scroll");
  closeLightboxButton?.focus();
}
function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lock-scroll");
  lightboxImage.src = "";
}
document.querySelectorAll(".zoom-button").forEach(button => {
  button.addEventListener("click", () => openLightbox(button.dataset.preview, button.dataset.title));
});
closeLightboxButton?.addEventListener("click", closeLightbox);
lightbox?.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeLightbox(); });

// Current year
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const cards = document.querySelectorAll(".certificate-card");
const previousButton = document.getElementById("prevCertificate");
const nextButton = document.getElementById("nextCertificate");
const dotsContainer = document.getElementById("certificateDots");
const countElement = document.getElementById("certificateCount");

let currentIndex = 0;
const total = cards.length;

if (countElement) {
    countElement.textContent = total;
}

if (total > 0 && previousButton && nextButton && dotsContainer) {

    // Create one dot for each certificate
    cards.forEach(function (card, index) {
        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "certificate-dot";
        dot.setAttribute("aria-label", "Show certificate " + (index + 1));

        dot.addEventListener("click", function () {
            currentIndex = index;
            showCertificates();
        });

        dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll(".certificate-dot");

    function showCertificates() {
        cards.forEach(function (card, index) {
            card.classList.remove(
                "pos-center",
                "pos-left",
                "pos-right",
                "pos-far-left",
                "pos-far-right"
            );

            const position = (index - currentIndex + total) % total;

            if (position === 0) {
                card.classList.add("pos-center");
            } else if (position === 1) {
                card.classList.add("pos-right");
            } else if (position === total - 1) {
                card.classList.add("pos-left");
            } else if (position === 2) {
                card.classList.add("pos-far-right");
            } else if (position === total - 2) {
                card.classList.add("pos-far-left");
            }
        });

        dots.forEach(function (dot, index) {
            dot.classList.toggle("active", index === currentIndex);
        });
    }

    previousButton.addEventListener("click", function () {
        currentIndex = (currentIndex - 1 + total) % total;
        showCertificates();
    });

    nextButton.addEventListener("click", function () {
        currentIndex = (currentIndex + 1) % total;
        showCertificates();
    });

    // Click a side card to bring it to the center
    cards.forEach(function (card, index) {
        card.addEventListener("click", function (event) {
            if (event.target.closest("a")) {
                return;
            }

            currentIndex = index;
            showCertificates();
        });
    });

    // Swipe support on touchscreens
    const stage = document.getElementById("certificateStage");
    let touchStartX = 0;

    stage.addEventListener("touchstart", function (event) {
        touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });

    stage.addEventListener("touchend", function (event) {
        const touchEndX = event.changedTouches[0].screenX;
        const distance = touchEndX - touchStartX;

        if (Math.abs(distance) > 50) {
            currentIndex = distance < 0
                ? (currentIndex + 1) % total
                : (currentIndex - 1 + total) % total;

            showCertificates();
        }
    }, { passive: true });

    showCertificates();
}

