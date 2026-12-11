const lots = [
    ["第一籤", "不得貪勝", "求勝不可貪得無厭，否則恐落入對手的圈套。", "照著步調穩穩前進", "過度貪心", "世界紛紛擾擾，你只需走自己的路就好。"],
    ["第二籤", "入界宜緩", "進入對手領地時，應緩慢前行，觀察局勢。", "做決定前先行多方考量", "心浮氣躁", "懂得停下來的人，才知道如何更好地出發。"],
    ["第三籤", "攻彼顧我", "欲進攻對手時，需考量是否也會對己方造成影響。", "多替自己著想一點", "未三思而後行", "即使失去的再多，也別失去自己。"],
    ["第四籤", "棄子爭先", "不計較暫時性的得失，才有機會獲得更大的利益。", "包容自己或他人的小缺失", "鑽牛角尖", "其實人生就是個不斷得到與失去的過程，某個階段的失去，或許是為了下一次得到更好的。"],
    ["第五籤", "捨小就大", "行動時，應選擇價值較大的選項。", "將眼光放遠", "優柔寡斷", "不要執著過去，不要憂鬱未來，只要活在當下，便已足夠。"],
    ["第六籤", "逢危須棄", "當局勢已無法挽回時，應盡速捨棄而非執意搶救。", "顧全大局", "過度固執", "別總是回頭望向你離開的地方，記得要往前看，才撐得下去。"],
    ["第七籤", "慎勿輕速", "行動時應保持謹慎態度，切勿過於輕率或急迫。", "步步為營", "因慌張而亂了陣腳", "黑暗並不可怕，如果你願意凝視著它。"],
    ["第八籤", "動須相應", "每次行動皆應顧及全局，以免牽一髮而壞全身。", "保有理性縝密思考", "過於不拘小節", "若只專注眼前的沙粒，很可能會錯過遠方的海闊天空。"],
    ["第九籤", "彼強自保", "當對手能力明顯大於己方時，應先求完備的防守。", "臨機應變", "原地踏步或自我放棄", "別總是想著要贏過誰，有時撐住自己，就是最好的勝利。"],
    ["第十籤", "勢孤取和", "當局勢對己方不利，應以求和為主，非相互廝殺。", "放寬心", "得失心太重", "拚命不是唯一的答案，不妨以低頭握手的從容，換得下一次抬頭的笑容。"]
];
const drawButton = document.querySelector("#draw-lot");
const cabinet = document.querySelector(".lots-cabinet");
const result = document.querySelector("#lot-result");
const resultImage = document.querySelector("#lot-image");
const fields = ["number", "title", "meaning", "do", "avoid", "message"].map(field => document.querySelector(`#lot-${field}`));
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const drawers = lots.map(([number]) => {
    const drawer = document.createElement("div");
    drawer.className = "lot-drawer";
    const front = document.createElement("span");
    front.textContent = number;
    drawer.append(front);
    cabinet.append(drawer);
    return drawer;
});
drawButton.addEventListener("click", async () => {
    drawButton.disabled = true;
    const index = Math.floor(Math.random() * lots.length);
    const lot = lots[index];
    const drawer = drawers[index];
    fields.forEach((field, i) => { field.textContent = lot[i]; });
    resultImage.src = `../assets/img/draw-lots/籤詩${String(index + 1).padStart(2, "0")}.png`;
    resultImage.alt = `${lot[0]}・${lot[1]}`;
    drawer.scrollIntoView({ block: "nearest", behavior: "instant" });
    drawer.classList.add("is-open");
    if (reducedMotion.matches) {
        result.showModal();
        return;
    }
    const opening = drawer.firstElementChild.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(56%)" }],
        { duration: 430, easing: "cubic-bezier(.2,.7,.25,1)" }
    );
    await Promise.all([opening.finished, resultImage.decode().catch(() => {})]);
    const source = drawer.getBoundingClientRect();
    result.showModal();
    const target = resultImage.getBoundingClientRect();
    const x = source.left + source.width / 2 - target.left - target.width / 2;
    const y = source.top + source.height / 3 - target.top - target.height / 2;
    const timing = { duration: 360, easing: "cubic-bezier(.2,.7,.25,1)" };
    const flyingCard = resultImage.cloneNode();
    flyingCard.removeAttribute("id");
    flyingCard.alt = "";
    flyingCard.className = "lot-flying-card";
    Object.assign(flyingCard.style, {
        left: `${target.left}px`,
        top: `${target.top}px`,
        width: `${target.width}px`,
        height: `${target.height}px`
    });
    result.append(flyingCard);
    const flight = flyingCard.animate(
        [{ transform: `translate(${x}px, ${y}px) scale(.2)`, opacity: 0.65 }, { transform: "none", opacity: 1 }],
        timing
    );
    resultImage.animate([{ opacity: 0 }, { opacity: 0 }], timing);
    flight.finished.finally(() => flyingCard.remove());
    result.animate(
        [{ backgroundColor: "transparent", borderColor: "transparent" }, { backgroundColor: "", borderColor: "" }],
        timing
    );
    result.querySelector(".lot-copy").animate(
        [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
        { ...timing, delay: 90, fill: "backwards" }
    );
});
result.addEventListener("click", event => {
    if (event.target !== result) return;
    const { left, right, top, bottom } = result.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
        result.close();
    }
});
result.addEventListener("close", () => {
    cabinet.querySelector(".is-open").classList.remove("is-open");
    drawButton.disabled = false;
    drawButton.focus();
});
