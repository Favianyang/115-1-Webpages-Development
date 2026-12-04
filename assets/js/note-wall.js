document.querySelectorAll(".note-wall").forEach(wall => {
    const noteDialog = wall.querySelector("dialog");
    const openNoteDialog = wall.querySelector(".open-note-dialog");
    const noteError = wall.querySelector(".note-error");
    const noteForm = wall.querySelector(".note-form");
    const noteInput = noteForm.elements.keywords;
    const noteList = wall.querySelector(".note-grid");
    const notePlacement = wall.querySelector(".note-placement");
    const noteStorageKey = `four-arts-${wall.id}-notes`;
    let notes = [];
    let draft = "";
    function saveNotes() {
        try {
            localStorage.setItem(noteStorageKey, JSON.stringify(notes));
        } catch {
            return;
        }
    }
    function setPosition(card, note, x, y) {
        note.x = Math.max(0, Math.min(x, 1));
        note.y = Math.max(0, Math.min(y, 1));
        card.style.setProperty("--note-x", `${note.x * 100}%`);
        card.style.setProperty("--note-y", `${note.y * 100}%`);
    }
    function moveTo(card, note, clientX, clientY, offsetX, offsetY) {
        const wall = noteList.getBoundingClientRect();
        setPosition(card, note,
            (clientX - wall.left - offsetX) / Math.max(1, wall.width - card.offsetWidth),
            (clientY - wall.top - offsetY) / Math.max(1, wall.height - card.offsetHeight));
    }
    function addNote(note) {
        const card = document.createElement("li");
        card.textContent = note.text;
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "note-delete";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", `刪除便利貼：${note.text}`);
        removeButton.addEventListener("click", event => {
            event.stopPropagation();
            const nextCard = card.nextElementSibling || card.previousElementSibling;
            notes = notes.filter(item => item !== note);
            card.remove();
            saveNotes();
            (nextCard || (draft ? noteList : openNoteDialog)).focus({ preventScroll: true });
        });
        card.append(removeButton);
        card.tabIndex = 0;
        setPosition(card, note, note.x, note.y);
        noteList.append(card);
        let drag;
        card.addEventListener("pointerdown", event => {
            if (draft || drag || event.target === removeButton || event.button !== 0) return;
            const bounds = card.getBoundingClientRect();
            drag = { id: event.pointerId, x: event.clientX - bounds.left, y: event.clientY - bounds.top };
            card.setPointerCapture(drag.id);
            card.classList.add("is-dragging");
        });
        card.addEventListener("pointermove", event => {
            if (drag?.id === event.pointerId) moveTo(card, note, event.clientX, event.clientY, drag.x, drag.y);
        });
        card.addEventListener("lostpointercapture", event => {
            if (drag?.id !== event.pointerId) return;
            drag = undefined;
            card.classList.remove("is-dragging");
            saveNotes();
        });
        card.addEventListener("keydown", event => {
            const step = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[event.key];
            if (draft || event.target === removeButton || !step) return;
            event.preventDefault();
            setPosition(card, note, note.x + step[0], note.y + step[1]);
            saveNotes();
        });
        return card;
    }
    try {
        const stored = JSON.parse(localStorage.getItem(noteStorageKey) || "[]");
        if (Array.isArray(stored)) {
            notes = stored.map((note, i) => typeof note === "string"
                ? { text: note, x: (i % 5) / 4, y: (Math.floor(i / 5) % 5) / 4 }
                : note).filter(note => typeof note?.text === "string" && Number.isFinite(note.x) && Number.isFinite(note.y));
        }
    } catch {
        notes = [];
    }
    notes.forEach(addNote);
    function setDraft(text) {
        draft = text;
        notePlacement.hidden = !draft;
        noteList.classList.toggle("is-placing", Boolean(draft));
    }
    openNoteDialog.addEventListener("click", () => {
        noteInput.value = draft;
        setDraft("");
        noteError.textContent = "";
        noteDialog.showModal();
    });
    wall.querySelector(".cancel-note").addEventListener("click", () => noteDialog.close());
    noteForm.addEventListener("submit", event => {
        event.preventDefault();
        const text = noteInput.value.trim();
        if (!text) {
            noteError.textContent = "請輸入至少一個關鍵詞。";
            noteInput.focus();
            return;
        }
        setDraft(wall.id === "post-exhibition" && !text.startsWith("#") ? `#${text}` : text);
        noteForm.reset();
        noteDialog.close();
        noteList.focus({ preventScroll: true });
    });
    function placeNote(clientX, clientY) {
        const note = { text: draft, x: 0.5, y: 0.5 };
        const card = addNote(note);
        if (clientX !== undefined) moveTo(card, note, clientX, clientY, card.offsetWidth / 2, card.offsetHeight / 2);
        notes.push(note);
        setDraft("");
        saveNotes();
        card.focus({ preventScroll: true });
    }
    noteList.addEventListener("click", event => {
        if (draft) placeNote(event.clientX, event.clientY);
    });
    noteList.addEventListener("keydown", event => {
        if (!draft) return;
        if (event.key === "Escape") {
            setDraft("");
            openNoteDialog.focus();
        }
        if ((event.key === "Enter" || event.key === " ") && !event.target.closest(".note-delete")) {
            event.preventDefault();
            placeNote();
        }
    });
});
