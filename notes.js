// =====================================
// MY NOTES - FULL FUNCTIONAL SYSTEM
// =====================================


// ---------- LOAD NOTES ----------

let notes = JSON.parse(localStorage.getItem("notes")) || [];

let editingNoteId = null;


// =====================================
// INDEXEDDB FOR FILE STORAGE
// =====================================

let db;

const request = indexedDB.open("MyNotesDatabase", 1);


request.onupgradeneeded = function (event) {
    db = event.target.result;

    if (!db.objectStoreNames.contains("files")) {
        db.createObjectStore("files");
    }
};


request.onsuccess = function (event) {
    db = event.target.result;
};


request.onerror = function () {
    console.error("Could not open file database.");
};


// =====================================
// SAVE FILE
// =====================================

function saveFile(fileId, file) {

    return new Promise(function (resolve, reject) {

        if (!db) {
            reject("Database is not ready.");
            return;
        }

        const transaction =
            db.transaction("files", "readwrite");

        const store =
            transaction.objectStore("files");

        const request =
            store.put(file, fileId);

        request.onsuccess = function () {
            resolve();
        };

        request.onerror = function () {
            reject("Could not save file.");
        };
    });
}


// =====================================
// GET FILE
// =====================================

function getFile(fileId) {

    return new Promise(function (resolve, reject) {

        if (!db) {
            reject("Database is not ready.");
            return;
        }

        const transaction =
            db.transaction("files", "readonly");

        const store =
            transaction.objectStore("files");

        const request =
            store.get(fileId);

        request.onsuccess = function () {
            resolve(request.result);
        };

        request.onerror = function () {
            reject("Could not get file.");
        };
    });
}


// =====================================
// DELETE FILE
// =====================================

function deleteFile(fileId) {

    return new Promise(function (resolve, reject) {

        if (!db || !fileId) {
            resolve();
            return;
        }

        const transaction =
            db.transaction("files", "readwrite");

        const store =
            transaction.objectStore("files");

        const request =
            store.delete(fileId);

        request.onsuccess = function () {
            resolve();
        };

        request.onerror = function () {
            reject("Could not delete file.");
        };
    });
}


// =====================================
// SAVE NOTES
// =====================================

function saveNotes() {
    localStorage.setItem(
        "notes",
        JSON.stringify(notes)
    );
}


// =====================================
// SAFE HTML DISPLAY
// =====================================

function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}


// =====================================
// ADD OR UPDATE NOTE
// =====================================

async function addNote() {

    const subject =
        document.getElementById("noteSubject");

    const title =
        document.getElementById("noteTitle");

    const content =
        document.getElementById("noteContent");

    const fileInput =
        document.getElementById("noteFile");


    // Check form

    if (!subject || !title || !content) {
        alert("Notes form was not found.");
        return;
    }


    const file =
        fileInput && fileInput.files.length > 0
            ? fileInput.files[0]
            : null;


    // Validate subject

    if (subject.value === "") {
        alert("Please select a subject.");
        return;
    }


    // Validate note

    if (
        title.value.trim() === "" &&
        content.value.trim() === "" &&
        !file
    ) {
        alert("Please add a title, some content, or a file.");
        return;
    }


    if (editingNoteId) {

        // ---- UPDATE EXISTING NOTE ----

        const note = notes.find(n => n.id === editingNoteId);

        if (note) {

            note.subject = subject.value;
            note.title = title.value.trim();
            note.content = content.value.trim();

            if (file) {

                if (note.fileId) {
                    await deleteFile(note.fileId);
                }

                const newFileId = "file_" + Date.now();

                await saveFile(newFileId, file);

                note.fileId = newFileId;
                note.fileName = file.name;
            }
        }

        editingNoteId = null;

    } else {

        // ---- CREATE NEW NOTE ----

        const newNote = {
            id: Date.now(),
            subject: subject.value,
            title: title.value.trim(),
            content: content.value.trim(),
            fileId: null,
            fileName: null
        };

        if (file) {

            const newFileId = "file_" + Date.now();

            await saveFile(newFileId, file);

            newNote.fileId = newFileId;
            newNote.fileName = file.name;
        }

        notes.push(newNote);
    }

    saveNotes();

    subject.value = "";
    title.value = "";
    content.value = "";

    if (fileInput) {
        fileInput.value = "";
    }

    const saveBtn = document.getElementById("saveNoteButton");

    if (saveBtn) {
        saveBtn.textContent = "💾 Save Note";
    }

    displayNotes();
}


// =====================================
// EDIT NOTE
// =====================================

function editNote(id) {

    const note = notes.find(n => n.id === id);

    if (!note) return;

    document.getElementById("noteSubject").value = note.subject;
    document.getElementById("noteTitle").value = note.title;
    document.getElementById("noteContent").value = note.content;

    editingNoteId = id;

    const saveBtn = document.getElementById("saveNoteButton");

    if (saveBtn) {
        saveBtn.textContent = "✏️ Update Note";
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}


// =====================================
// CANCEL EDIT
// =====================================

function cancelEdit() {

    editingNoteId = null;

    document.getElementById("noteSubject").value = "";
    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";

    const fileInput = document.getElementById("noteFile");

    if (fileInput) {
        fileInput.value = "";
    }

    const saveBtn = document.getElementById("saveNoteButton");

    if (saveBtn) {
        saveBtn.textContent = "💾 Save Note";
    }
}


// =====================================
// DELETE NOTE
// =====================================

async function deleteNote(id) {

    const confirmDelete = confirm("Delete this note?");

    if (!confirmDelete) return;

    const note = notes.find(n => n.id === id);

    if (note && note.fileId) {
        await deleteFile(note.fileId);
    }

    notes = notes.filter(n => n.id !== id);

    saveNotes();
    displayNotes();
}


// =====================================
// OPEN ATTACHED FILE
// =====================================

async function openFile(fileId) {

    try {

        const file = await getFile(fileId);

        if (!file) {
            alert("File not found.");
            return;
        }

        const url = URL.createObjectURL(file);

        window.open(url, "_blank");

    } catch (err) {
        alert("Could not open file.");
    }
}


// =====================================
// SEARCH + FILTER + DISPLAY
// =====================================

function displayNotes() {

    const list = document.getElementById("notesList");

    if (!list) return;

    const searchInput = document.getElementById("searchNotes");
    const filterSelect = document.getElementById("filterNotes");

    const searchText =
        searchInput ? searchInput.value.trim().toLowerCase() : "";

    const selectedSubject =
        filterSelect ? filterSelect.value : "All";

    let filteredNotes = notes;

    if (selectedSubject !== "All") {
        filteredNotes = filteredNotes.filter(
            note => note.subject === selectedSubject
        );
    }

    if (searchText !== "") {
        filteredNotes = filteredNotes.filter(note =>
            note.title.toLowerCase().includes(searchText) ||
            note.content.toLowerCase().includes(searchText) ||
            note.subject.toLowerCase().includes(searchText)
        );
    }

    list.innerHTML = "";

    if (filteredNotes.length === 0) {
        list.innerHTML =
            '<p class="empty-message">No notes found. Create your first note above! 📝</p>';
        return;
    }

    filteredNotes.forEach(note => {

        list.innerHTML += `
            <div class="note-card">
                <h3>${escapeHTML(note.title) || "(Untitled)"}</h3>
                <p class="note-subject">📚 ${escapeHTML(note.subject)}</p>
                <p class="note-content">${escapeHTML(note.content)}</p>
                ${note.fileName
                    ? `<small>📎 ${escapeHTML(note.fileName)}</small>`
                    : ""
                }
                ${note.fileId
                    ? `<button onclick="openFile('${note.fileId}')">📂 Open File</button>`
                    : ""
                }
                <button onclick="editNote(${note.id})">✏️ Edit</button>
                <button onclick="deleteNote(${note.id})">🗑 Delete</button>
            </div>
        `;
    });
}


// Load notes when page opens
displayNotes();
