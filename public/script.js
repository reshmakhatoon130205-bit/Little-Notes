const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const saveBtn = document.getElementById("saveBtn");
const notesList = document.getElementById("notesList");
const searchInput = document.getElementById("search");

let notes = [];
let editingId = null;

// Load notes from backend
async function loadNotes() {
    try {
        const response = await fetch("/api/notes");
        if (!response.ok) throw new Error("Failed to load notes");

        notes = await response.json();
        displayNotes();
    } catch (error) {
        notesList.textContent = "Could not load notes.";
        console.error(error);
    }
}

// Display notes
function displayNotes() {
    const searchText = searchInput.value.toLowerCase();

    const filteredNotes = notes.filter(note =>
        note.title.toLowerCase().includes(searchText) ||
        note.content.toLowerCase().includes(searchText)
    );

    notesList.replaceChildren();

    if (filteredNotes.length === 0) {
        notesList.textContent = "No notes found. Create your first note!";
        return;
    }

    filteredNotes.forEach(note => {
        const card = document.createElement("article");
        card.className = "note-card";

        const heading = document.createElement("h3");
        heading.textContent = note.title;

        const paragraph = document.createElement("p");
        paragraph.textContent = note.content;

        const actions = document.createElement("div");
        actions.className = "note-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editNote(note.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.addEventListener("click", () => deleteNote(note.id));

        actions.append(editBtn, deleteBtn);
        card.append(heading, paragraph, actions);
        notesList.appendChild(card);
    });
}

// Save or update note
saveBtn.addEventListener("click", async () => {
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title || !content) {
        alert("Please enter both title and content.");
        return;
    }

    const url = editingId
        ? `/api/notes/${editingId}`
        : "/api/notes";

    try {
        const response = await fetch(url, {
            method: editingId ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title, content })
        });

        if (!response.ok) throw new Error("Could not save note");

        titleInput.value = "";
        contentInput.value = "";
        editingId = null;
        saveBtn.textContent = "Save Note";

        await loadNotes();
    } catch (error) {
        alert(error.message);
    }
});

// Edit note
function editNote(id) {
    const note = notes.find(item => item.id === id);

    if (!note) return;

    titleInput.value = note.title;
    contentInput.value = note.content;
    editingId = id;
    saveBtn.textContent = "Update Note";

    titleInput.focus();
}

// Delete note
async function deleteNote(id) {
    if (!confirm("Are you sure you want to delete this note?")) {
        return;
    }

    try {
        const response = await fetch(`/api/notes/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Could not delete note");

        await loadNotes();
    } catch (error) {
        alert(error.message);
    }
}

// Search notes
searchInput.addEventListener("input", displayNotes);

// Start application
loadNotes();