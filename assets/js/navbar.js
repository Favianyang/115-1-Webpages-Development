const rootURL = new URL("../../", document.currentScript.src);
async function loadPartial(containerId, path) {
    const container = document.getElementById(containerId);
    if (!container) return;
    try {
        const response = await fetch(new URL(path, rootURL));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        container.innerHTML = await response.text();
        container.querySelectorAll("[data-link]").forEach(link => {
            link.href = new URL(link.dataset.link, rootURL).href;
        });
        container.querySelectorAll("[data-src]").forEach(image => {
            image.addEventListener("load", () => {
                image.hidden = false;
                image.previousElementSibling.hidden = true;
            }, { once: true });
            image.src = new URL(image.dataset.src, rootURL).href;
        });
        if (containerId === "navbar") initNavbar(container);
    } catch (error) {
        console.error("Failed to load navbar:", error);
    }
}
function initNavbar(container) {
    const dropdown = container.querySelector(".nav-dropdown");
    const dropdownBtn = container.querySelector(".nav-dropdown-btn");
    const toggle = container.querySelector(".nav-toggle");
    const links = container.querySelector(".nav-links");
    function setDropdown(open) {
        dropdown.classList.toggle("open", open);
        dropdownBtn.setAttribute("aria-expanded", open);
    }
    function setMobileMenu(open) {
        links.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", open);
        if (!open) setDropdown(false);
    }
    dropdownBtn.addEventListener("click", () => {
        setDropdown(!dropdown.classList.contains("open"));
    });
    toggle.addEventListener("click", () => {
        setMobileMenu(!links.classList.contains("open"));
    });
    document.addEventListener("click", event => {
        if (!dropdown.contains(event.target)) setDropdown(false);
        if (!container.contains(event.target)) setMobileMenu(false);
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            setDropdown(false);
            setMobileMenu(false);
        }
    });
    links.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => setMobileMenu(false));
    });
}
loadPartial("navbar", "partial/navbar.html");
loadPartial("footer", "partial/footer.html");
