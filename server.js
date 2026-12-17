const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const notesFile = path.join(__dirname, "notes.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function getNotes() {
    if (!
        fs.existsSync(notesFiles)) {
        fs.writeFileSync(notesFile, "[]");
    }
    return
    JSON.parse(fs.readFileSync(notesFile, "utf8"));
}


function saveNotes(notes) {
    fs.writeFileSync(notesFile, JSON.stringify(notes, null, 2));
}

// Read all notes
app.get("/api/notes", (req, res) => {
    res.json(getNotes());
});

// Create a note
app.post("/api/notes", (req, res) => {
    const { title, content } = req.body;

    if (!title?.trim() || !content?.trim()) {
        return res.status(400).json({ error: "Both fields are required" });
    }

    const notes = getNotes();

    const note = {
        id: crypto.randomUUID(),
        title: title.trim(),
        content: content.trim()
    };

    notes.unshift(note);
    saveNotes(notes);

    res.status(201).json(note);
});

// Update a note
app.put("/api/notes/:id", (req, res) => {
    const notes = getNotes();
    const note = notes.find(n => n.id === req.params.id);

    if (!note) {
        return res.status(404).json({ error: "Note not found" });
    }

    const { title, content } = req.body;

    if (!title?.trim() || !content?.trim()) {
        return res.status(400).json({ error: "Both fields are required" });
    }

    note.title = title.trim();
    note.content = content.trim();

    saveNotes(notes);
    res.json(note);
});

// Delete a note
app.delete("/api/notes/:id", (req, res) => {
    const notes = getNotes();
    const updatedNotes = notes.filter(n => n.id !== req.params.id);

    if (updatedNotes.length === notes.length) {
        return res.status(404).json({ error: "Note not found" });
    }

    saveNotes(updatedNotes);
    res.json({ message: "Note deleted successfully" });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(Little Notes running on port ${ PORT });
});