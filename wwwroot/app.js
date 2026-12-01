(() => {
    const apiUrl = "/book";
    const grid = document.getElementById("book-grid");
    const count = document.getElementById("book-count");
    const notice = document.getElementById("notice");
    const search = document.getElementById("search");
    const dialog = document.getElementById("book-dialog");
    const form = document.getElementById("book-form");
    const titleInput = document.getElementById("book-name");
    const authorInput = document.getElementById("book-author");
    const lengthInput = document.getElementById("book-length");
    const formError = document.getElementById("form-error");
    const saveButton = document.getElementById("save-book");
    let books = [];
    let editingName = null;

    const icons = {
        book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8"/></svg>',
        pages: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20"/></svg>',
        edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>',
        delete: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></svg>',
        empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8"/></svg>'
    };

    function escapeHtml(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[character]);
    }

    function showNotice(message) {
        notice.textContent = message;
        notice.hidden = !message;
    }

    async function getErrorMessage(response) {
        const text = await response.text();
        if (!text) return `Request failed (${response.status}).`;
        try {
            const body = JSON.parse(text);
            return body.title || body.message || body.detail || text;
        } catch {
            return text;
        }
    }

    function renderBooks() {
        const query = search.value.trim().toLocaleLowerCase();
        const visibleBooks = books.filter(book =>
            `${book.name || ""} ${book.auther || ""}`.toLocaleLowerCase().includes(query)
        );
        count.textContent = `${books.length} ${books.length === 1 ? "book" : "books"}`;

        if (visibleBooks.length === 0) {
            const title = books.length === 0 ? "Your shelves are waiting." : "No books found.";
            const message = books.length === 0
                ? "Add your first book and start building your collection."
                : "Try searching with a different title or author.";
            grid.innerHTML = `<div class="empty-state">${icons.empty}<h3>${title}</h3><p>${message}</p></div>`;
            return;
        }

        grid.innerHTML = visibleBooks.map((book, index) => {
            const name = escapeHtml(book.name);
            const author = escapeHtml(book.auther || "Unknown author");
            const pages = Number(book.length);
            return `<article class="book-card">
                <div class="card-top">
                    <span class="book-symbol" aria-hidden="true">${icons.book}</span>
                    <div class="card-actions">
                        <button class="icon-button" type="button" data-action="edit" data-name="${escapeHtml(book.name)}" aria-label="Edit ${name}" title="Edit book">${icons.edit}</button>
                        <button class="icon-button delete" type="button" data-action="delete" data-name="${escapeHtml(book.name)}" aria-label="Delete ${name}" title="Delete book">${icons.delete}</button>
                    </div>
                </div>
                <h3 class="book-title">${name}</h3>
                <p class="book-author">by ${author}</p>
                <div class="card-meta">
                    <span class="page-count">${icons.pages}${Number.isFinite(pages) ? pages.toLocaleString() : 0} pages</span>
                    <span class="book-number">${String(index + 1).padStart(2, "0")}</span>
                </div>
            </article>`;
        }).join("");
    }

    async function loadBooks() {
        grid.innerHTML = '<div class="loading">Finding your books…</div>';
        showNotice("");
        try {
            const response = await fetch(apiUrl, { headers: { Accept: "application/json" } });
            if (!response.ok) throw new Error(await getErrorMessage(response));
            const result = await response.json();
            if (!Array.isArray(result)) throw new Error("The books service returned an unexpected response.");
            books = result;
            renderBooks();
        } catch (error) {
            grid.innerHTML = '<div class="empty-state"><h3>We couldn’t load your collection.</h3><p>Check that the books service is running, then try again.</p></div>';
            showNotice(error.message || "Unable to load books.");
        }
    }

    function openForm(book) {
        editingName = book ? book.name : null;
        form.reset();
        formError.textContent = "";
        document.getElementById("dialog-title").textContent = book ? "Edit this book" : "Add a book";
        document.getElementById("dialog-subtitle").textContent = book ? "Update the details in your collection." : "Add another story to your shelves.";
        saveButton.textContent = book ? "Save changes" : "Save book";
        if (book) {
            titleInput.value = book.name || "";
            authorInput.value = book.auther || "";
            lengthInput.value = book.length ?? "";
        }
        dialog.showModal();
        titleInput.focus();
    }

    async function saveBook(event) {
        event.preventDefault();
        formError.textContent = "";
        saveButton.disabled = true;
        saveButton.textContent = "Saving…";
        const payload = {
            name: titleInput.value.trim(),
            auther: authorInput.value.trim(),
            length: Number(lengthInput.value)
        };
        const editing = editingName !== null;
        const url = editing ? `${apiUrl}/${encodeURIComponent(editingName)}` : apiUrl;

        try {
            const response = await fetch(url, {
                method: editing ? "PUT" : "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(payload)
            });
            if (!response.ok) throw new Error(await getErrorMessage(response));
            dialog.close();
            await loadBooks();
        } catch (error) {
            formError.textContent = error.message || "Unable to save this book.";
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = editing ? "Save changes" : "Save book";
        }
    }

    async function deleteBook(name) {
        if (!window.confirm(`Remove “${name}” from your collection?`)) return;
        showNotice("");
        try {
            const response = await fetch(`${apiUrl}/${encodeURIComponent(name)}`, { method: "DELETE" });
            if (!response.ok) throw new Error(await getErrorMessage(response));
            await loadBooks();
        } catch (error) {
            showNotice(error.message || "Unable to delete this book.");
        }
    }

    document.getElementById("add-book").addEventListener("click", () => openForm(null));
    document.getElementById("close-dialog").addEventListener("click", () => dialog.close());
    document.getElementById("cancel-dialog").addEventListener("click", () => dialog.close());
    form.addEventListener("submit", saveBook);
    search.addEventListener("input", renderBooks);
    grid.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const book = books.find(item => item.name === button.dataset.name);
        if (!book) return;
        if (button.dataset.action === "edit") openForm(book);
        if (button.dataset.action === "delete") deleteBook(book.name);
    });

    loadBooks();
})();

