const library = new Library();
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

function createRow(book) {
  const row = $("<tr>", { class: "book" }).attr({
    "data-id": book.id, "data-genre": book.genre, "data-available": book.available
  });
  for (const key of ["title", "author", "year", "genre", "rating"]) {
    row.append($("<td>", { class: key }).text(book[key] || "—"));
  }
  const issued = library.loans.some(loan => loan.bookId === book.id && !loan.returnedAt);
  const button = $("<button>", { type: "button", class: "take" })
    .prop("disabled", !book.available)
    .text(book.available ? "Взять" : issued ? "Выдана" : "Недоступна");
  return row.append($("<td>").append(button));
}

function renderCatalog(list) {
  const body = $("#books tbody").empty();
  for (const book of list) body.append(createRow(book));
  $("#count").text(list.length ? "Найдено книг: " + list.length : "Книги не найдены");
  $("th[data-sort]").each(function () {
    const active = $(this).data("sort") === state.sortKey;
    $(this).attr("aria-sort", active ? (state.sortDir === 1 ? "ascending" : "descending") : "none");
  });
}

function renderAuth() {
  const user = library.currentUser;
  const button = $("<button>", { type: "button" });
  if (user) {
    $("#auth").text("Здравствуйте, " + user.name + "! ");
    button.attr("id", "logout-btn").text("Выйти");
  } else {
    $("#auth").text("Гость. ");
    button.attr("id", "login-btn").text($("#login").hasClass("hidden") ? "Войти" : "Закрыть");
  }
  $("#auth").append(button);
}

function showMessage(text) {
  $("#message").text(text);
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
  const user = library.currentUser;
  const list = $("#my-list").empty();
  const historyList = $("#history").empty();
  $("#history-title").prop("hidden", true);
  if (!user) {
    $("#my-note").text("Войдите, чтобы увидеть свои книги.");
    return;
  }
  const active = library.getActiveLoans(user.id);
  $("#my-note").text(active.length ? "" : "На руках нет книг.");
  for (const loan of active) {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = $("<li>").attr("data-book-id", book.id).text(book.title + " — взята " + loan.takenAt + " ");
    li.append($("<button>", { type: "button", class: "return" }).text("Вернуть"));
    list.append(li);
  }
  for (const loan of library.getHistory(user.id)) {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = $("<li>").text(book.title + " — возвращена " + loan.returnedAt + " ");
    const select = $("<select>", { class: "rate" }).attr({
      "data-loan-id": loan.id, "aria-label": "Оценка книги «" + book.title + "»"
    });
    select.append($("<option>").val("").text("Оценить").prop("disabled", true));
    for (let i = 1; i <= 5; i++) select.append($("<option>").val(i).text("★".repeat(i)));
    select.val(loan.rating ?? "");
    historyList.append(li.append(select));
  }
  $("#history-title").prop("hidden", !historyList.children().length);
}

function refresh() {
  renderAuth();
  renderCatalog(library.find(state));
  renderMyBooks();
}

$("#search-form").on("submit", event => {
  event.preventDefault();
  refresh();
});
$("#search-form [name=q]").on("input", function () {
  state.query = $(this).val();
  refresh();
});
$("#search-form [name=genre]").on("change", function () {
  state.genre = $(this).val();
  refresh();
});
$("#books thead").on("click", "th[data-sort]", function () {
  const key = $(this).data("sort");
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key;
  refresh();
});
$("#books tbody").on("click", ".take", function () {
  const id = $(this).closest("tr").data("id");
  act(() => library.takeBook(id), "Книга добавлена в «Мои книги».");
});

function toggleLogin(open) {
  $("#login").toggleClass("hidden", !open);
  $("#login-error").text("");
  renderAuth();
  if (open) $("#login-form [name=login]").trigger("focus");
  else $("#login-form").trigger("reset");
}

$("#auth").on("click", "#login-btn", () => toggleLogin($("#login").hasClass("hidden")));
$("#auth").on("click", "#logout-btn", () => act(() => library.logout(), "Вы вышли."));
$(document).on("keydown", event => {
  if (event.key === "Escape" && !$("#login").hasClass("hidden")) toggleLogin(false);
});
$("#login-form").on("submit", function (event) {
  event.preventDefault();
  const login = $(this).find("[name=login]").val().trim();
  const password = $(this).find("[name=password]").val();
  try {
    library.login(login, password);
    toggleLogin(false);
    showMessage("");
    refresh();
  } catch (error) {
    $("#login-error").text(error.message);
  }
});

$("#add-form").on("reset", () => $("#add-error").text(""));
$("#add-form").on("submit", function (event) {
  event.preventDefault();
  const data = Object.fromEntries($(this).serializeArray().map(field => [field.name, field.value]));
  try {
    const book = library.addBook(data);
    $(this).trigger("reset");
    $("#search-form").trigger("reset");
    state.query = state.genre = "";
    refresh();
    showMessage("В каталог добавлена книга «" + book.title + "».");
  } catch (error) {
    $("#add-error").text(error.message);
  }
});

$("#my-list").on("click", ".return", function () {
  const id = $(this).closest("li").data("book-id");
  act(() => library.returnBook(id), "Книга возвращена.");
});
$("#history").on("change", ".rate", function () {
  const id = $(this).data("loan-id");
  const rating = Number($(this).val());
  act(() => library.rateLoan(id, rating), "Оценка сохранена.");
});

$(window).on("resize", () => console.log($(window).prop("innerWidth")));
const originalTitle = $(document).prop("title");
$(document).on("visibilitychange", () => {
  $(document).prop("title", $(document).prop("hidden") ? "Вернись" : originalTitle);
});

async function init() {
  try {
    await library.load();
    refresh();
    $("main").prop("inert", false);
  } catch (error) {
    showMessage("Не удалось загрузить данные: " + error.message);
  }
}

init();
