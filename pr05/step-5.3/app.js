const library = new Library();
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
  const issued = library.loans.some(loan => loan.bookId === book.id && !loan.returnedAt);
  button.textContent = book.available ? "Взять" : issued ? "Выдана" : "Недоступна";
  row.insertCell().append(button);
  return row;
}

function renderCatalog(list) {
  document.querySelector("#books tbody").replaceChildren(...list.map(createRow));
  document.getElementById("count").textContent = list.length ? "Найдено книг: " + list.length : "Книги не найдены";
  for (const th of document.querySelectorAll("th[data-sort]")) {
    const active = th.dataset.sort === state.sortKey;
    th.setAttribute("aria-sort", active ? (state.sortDir === 1 ? "ascending" : "descending") : "none");
  }
}

const loginForm = document.getElementById("login-form");
const loginSection = document.getElementById("login");
const addForm = document.getElementById("add-form");

function renderAuth() {
  const auth = document.getElementById("auth");
  const button = document.createElement("button");
  button.type = "button";
  if (library.currentUser) {
    auth.textContent = "Здравствуйте, " + library.currentUser.name + "! ";
    button.id = "logout-btn";
    button.textContent = "Выйти";
  } else {
    auth.textContent = "Гость. ";
    button.id = "login-btn";
    button.textContent = loginSection.classList.contains("hidden") ? "Войти" : "Закрыть";
  }
  auth.append(button);
}

function showMessage(text) {
  document.getElementById("message").textContent = text;
}

function act(action, message) {
  try {
    action();
    refresh();
    showMessage(message);
  } catch (error) {
    showMessage(error.message);
  }
}

function renderMyBooks() {
  const list = document.getElementById("my-list");
  const historyList = document.getElementById("history");
  const user = library.currentUser;
  const note = document.getElementById("my-note");
  list.replaceChildren();
  historyList.replaceChildren();
  document.getElementById("history-title").hidden = !user;
  if (!user) {
    note.textContent = "Войдите, чтобы увидеть свои книги.";
    return;
  }
  const active = library.getActiveLoans(user.id);
  note.textContent = active.length ? "" : "На руках нет книг.";
  for (const loan of active) {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.bookId = book.id;
    li.textContent = book.title + " — взята " + loan.takenAt + " ";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "return";
    button.textContent = "Вернуть";
    li.append(button);
    list.append(li);
  }
  for (const loan of library.getHistory(user.id)) {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.textContent = book.title + " — возвращена " + loan.returnedAt + " ";
    const select = document.createElement("select");
    select.className = "rate";
    select.dataset.loanId = loan.id;
    select.setAttribute("aria-label", "Оценка книги «" + book.title + "»");
    select.add(new Option("Оценить", ""));
    select.options[0].disabled = true;
    for (let i = 1; i <= 5; i++) select.add(new Option("★".repeat(i), i));
    select.value = loan.rating ?? "";
    li.append(select);
    historyList.append(li);
  }
  document.getElementById("history-title").hidden = !historyList.children.length;
}

function refresh() {
  renderAuth();
  renderCatalog(library.find(state));
  renderMyBooks();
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
document.querySelector("#books thead").addEventListener("click", event => {
  const th = event.target.closest("th[data-sort]");
  if (!th) return;
  sortBy(th.dataset.sort);
});

document.querySelector("#books tbody").addEventListener("click", event => {
  const button = event.target.closest("button.take");
  if (!button) return;
  const id = Number(button.closest("tr").dataset.id);
  act(() => library.takeBook(id), "Книга добавлена в «Мои книги».");
});

function toggleLogin(open) {
  loginSection.classList.toggle("hidden", !open);
  document.getElementById("login-error").textContent = "";
  renderAuth();
  if (open) loginForm.elements.login.focus();
  else loginForm.reset();
}

document.getElementById("auth").addEventListener("click", event => {
  if (event.target.closest("#logout-btn")) act(() => library.logout(), "Вы вышли.");
  if (event.target.closest("#login-btn")) toggleLogin(loginSection.classList.contains("hidden"));
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !loginSection.classList.contains("hidden")) toggleLogin(false);
});
loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(loginForm);
  try {
    library.login(data.get("login").trim(), data.get("password"));
    toggleLogin(false);
    showMessage("");
    refresh();
  } catch (error) {
    document.getElementById("login-error").textContent = error.message;
  }
});

addForm.addEventListener("reset", () => {
  document.getElementById("add-error").textContent = "";
});
addForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(addForm));
  try {
    const book = library.addBook(data);
    addForm.reset();
    search.reset();
    state.query = state.genre = "";
    refresh();
    showMessage("В каталог добавлена книга «" + book.title + "».");
  } catch (error) {
    document.getElementById("add-error").textContent = error.message;
  }
});

document.getElementById("my-list").addEventListener("click", event => {
  const button = event.target.closest(".return");
  if (!button) return;
  const id = Number(button.closest("li").dataset.bookId);
  act(() => library.returnBook(id), "Книга возвращена.");
});
document.getElementById("history").addEventListener("change", event => {
  const select = event.target.closest(".rate");
  if (!select) return;
  act(() => library.rateLoan(Number(select.dataset.loanId), Number(select.value)), "Оценка сохранена.");
});

window.addEventListener("resize", () => console.log(window.innerWidth));
const originalTitle = document.title;
document.addEventListener("visibilitychange", () => {
  document.title = document.hidden ? "Вернись" : originalTitle;
});

async function init() {
  try {
    await library.load();
    refresh();
    document.querySelector("main").inert = false;
  } catch (error) {
    showMessage("Не удалось загрузить данные: " + error.message);
  }
}

init();
