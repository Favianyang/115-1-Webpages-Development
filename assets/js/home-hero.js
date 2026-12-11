const slides = document.querySelectorAll(".carousel-slide");
const prevBtn = document.querySelector(".carousel-btn.prev");
const nextBtn = document.querySelector(".carousel-btn.next");
const dotsContainer = document.querySelector(".carousel-dots");
let currentSlide = 0;
let autoplay;
const dots = Array.from(slides, (_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `第 ${index + 1} 張`);
    dot.addEventListener("click", () => selectSlide(index));
    dotsContainer.append(dot);
    return dot;
});
function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
        const active = i === currentSlide;
        slide.classList.toggle("active", active);
        slide.setAttribute("aria-hidden", !active);
        dots[i].setAttribute("aria-current", active);
    });
}
function selectSlide(index) {
    showSlide(index);
    clearInterval(autoplay);
    if (slides.length > 1) autoplay = setInterval(() => showSlide(currentSlide + 1), 3000);
}
if (slides.length) selectSlide(0);
prevBtn.addEventListener("click", () => selectSlide(currentSlide - 1));
nextBtn.addEventListener("click", () => selectSlide(currentSlide + 1));
