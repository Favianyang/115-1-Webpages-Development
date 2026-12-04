document.querySelectorAll(".exhibition-grid img[data-src]").forEach(image => {
    image.addEventListener("load", () => {
        image.hidden = false;
        image.previousElementSibling.hidden = true;
    }, { once: true });
    image.src = image.dataset.src;
});
