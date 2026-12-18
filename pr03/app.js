const library = new Library({ books, users, loans });
library.currentUser = users[0];
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };
const search = document.getElementById("search-form");

function createRow(book) {
  const row = document.createElement("tr");
  row.className = "book";
  Object.assign(row.dataset, { id: book.id, available: book.available, genre: book.genre });
  for (const key of ["title", "author", "year", "genre", "rating"]) {
    const cell = row.insertCell();
    cell.className = key;
    cell.textContent = book[key] || "—";
  }
  const button = document.createElement("button");
  button.type = "button";
  button.className = "take";
  button.disabled = !book.available;
  button.textContent = book.available ? "Взять" : "Выдана";
  button.addEventListener("click", () => take(book.id));
  row.insertCell().append(button);
  return row;
}

function renderCatalog(list) {
  document.querySelector("#books tbody").replaceChildren(...list.map(createRow));
  document.getElementById("count").textContent = list.length ? "Книг в списке: " + list.length : "Книги не найдены";
  for (const th of document.querySelectorAll("th[data-sort]")) {
    const active = th.dataset.sort === state.sortKey;
    th.setAttribute("aria-sort", active ? (state.sortDir === 1 ? "ascending" : "descending") : "none");
  }
}

function renderMyBooks() {
  const list = document.getElementById("my-list");
  list.replaceChildren();
  if (!library.currentUser) return;
  for (const loan of library.getActiveLoans(library.currentUser.id)) {
    const li = document.createElement("li");
    li.dataset.bookId = loan.bookId;
    const book = library.books.find(b => b.id === loan.bookId);
    li.textContent = book.title + " — взята " + loan.takenAt;
    list.append(li);
  }
}

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks();
}

function take(id) {
  try {
    library.takeBook(id);
    refresh();
  } catch (e) {
    alert(e.message);
  }
}

function sortBy(key) {
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key;
  refresh();
}

search.addEventListener("submit", event => {
  event.preventDefault();
  refresh();
});
search.elements.q.addEventListener("input", event => {
  state.query = event.target.value;
  refresh();
});
search.elements.genre.addEventListener("change", event => {
  state.genre = event.target.value;
  refresh();
});
for (const th of document.querySelectorAll("th[data-sort]")) {
  th.addEventListener("click", () => sortBy(th.dataset.sort));
}

refresh();
