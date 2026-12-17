// Вставить data.js в консоль, затем выполнять блоки на исходной странице.
// 2.1
{
  document.querySelector("h1").textContent = "Библиотека колледжа";
  document.getElementById("year").textContent = new Date().getFullYear();
  const auth = document.getElementById("auth");
  const link = ' <a href="#">Выйти</a>';
  auth.textContent = "Здравствуйте, Анна!";
  auth.insertAdjacentHTML("beforeend", link);

  const name = "<b>Анна</b>";
  auth.textContent = "Здравствуйте, " + name + "!";
  auth.insertAdjacentHTML("beforeend", link);
  console.log(auth.textContent); // Теги видны как часть имени.
  auth.innerHTML = "Здравствуйте, " + name + "!";
  auth.insertAdjacentHTML("beforeend", link);
  console.log(auth.textContent); // Браузер разобрал разметку и выделил имя жирным.
  // Для текста из формы используем textContent.
}

// 2.2
{
  document.querySelectorAll("th[data-sort]").forEach(th => console.log(th.dataset.sort));
  for (const btn of document.querySelectorAll(".take")) {
    btn.setAttribute("title", btn.disabled ? "Книга выдана" : "Взять книгу");
  }
  const row = document.querySelector('.book[data-id="6"]');
  row.dataset.available = "true";
  const button = row.querySelector(".take");
  button.disabled = false;
  button.textContent = "Взять";
  button.title = "Взять книгу";

  function convertTypes(data) {
    const result = {};
    for (const [key, value] of Object.entries(data)) {
      if (value === "true" || value === "false") result[key] = value === "true";
      else if (value.trim() && Number.isFinite(Number(value))) result[key] = Number(value);
      else result[key] = value;
    }
    return result;
  }
  for (const bookRow of document.querySelectorAll(".book")) {
    const data = { ...bookRow.dataset };
    console.log(data, convertTypes(data));
  }
}

// 2.3
{
  const rows = document.querySelectorAll(".book");
  rows.forEach((row, i) => {
    if (Number(row.querySelector(".rating").textContent) >= 4.5) row.classList.add("highlight");
    if (i % 2 === 0) row.classList.add("odd");
  });
  const login = document.getElementById("login");
  login.classList.remove("hidden");
  login.classList.add("hidden");
  console.log(rows[0].classList.contains("highlight"), rows[0].className);
  const unavailable = document.querySelectorAll('.book[data-available="false"]');
  unavailable.forEach(row => { row.style.opacity = "0.5"; });
  unavailable.forEach(row => row.style.removeProperty("opacity"));
  const style = document.createElement("style");
  style.textContent = ".odd { background: #f4f4f4 }";
  document.head.append(style);
}

// 2.4. Уровень A
{
  const list = document.getElementById("my-list");
  function item(title) {
    const li = document.createElement("li");
    li.textContent = title;
    return li;
  }
  list.append(item("Гиперион"));
  list.prepend(item("Война и мир"));
  list.firstElementChild.after(item("Собачье сердце"));
  list.lastElementChild.remove();
  list.children[1].replaceWith(item("Солярис"));

  const copy = document.querySelector("tr.book").cloneNode(true);
  copy.dataset.id = 7;
  copy.querySelector(".title").textContent = "Копия";
  document.querySelector("#books tbody").append(copy);
}

// 2.4. Уровень B. Выполнить отдельно после F5.
{
  const list = document.getElementById("my-list");
  list.insertAdjacentHTML("beforebegin", "<p>Книги на руках</p>");
  list.insertAdjacentHTML("afterbegin", "<li>Война и мир</li>");
  list.insertAdjacentHTML("beforeend", "<li>Гиперион</li>");
  list.insertAdjacentHTML("afterend", "<p>Конец списка</p>");
  list.firstElementChild.insertAdjacentHTML("afterend", "<li>Собачье сердце</li>");
  list.lastElementChild.remove();
  list.children[1].insertAdjacentHTML("beforebegin", "<li>Солярис</li>");
  list.children[2].remove();
  const copy = document.querySelector("tr.book").cloneNode(true);
  copy.dataset.id = 7;
  copy.querySelector(".title").textContent = "Копия";
  document.querySelector("#books tbody").insertAdjacentHTML("beforeend", copy.outerHTML);
}

// 2.5
function stars(value) {
  const full = Math.round(value);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function createRow(book) {
  const row = document.createElement("tr");
  row.className = "book";
  Object.assign(row.dataset, { id: book.id, available: book.available, genre: book.genre });
  for (const key of ["title", "author", "year", "genre", "rating"]) {
    const cell = row.insertCell();
    cell.className = key;
    cell.textContent = book[key];
    if (key === "rating") {
      cell.dataset.value = book.rating;
      cell.title = book.rating;
      cell.textContent = stars(book.rating);
      if (book.rating >= 4.7) cell.classList.add("top");
    }
  }
  const button = document.createElement("button");
  button.type = "button";
  button.className = "take";
  button.disabled = !book.available;
  button.textContent = book.available ? "Взять" : "Выдана";
  row.insertCell().append(button);
  return row;
}

function renderCatalog(list) {
  document.querySelector("#books tbody").replaceChildren(...list.map(createRow));
}

renderCatalog(books);
renderCatalog(books.filter(b => b.available));
renderCatalog(books.filter(b => b.genre === "Роман"));
renderCatalog([...books].sort((a, b) => b.year - a.year));
renderCatalog([]);
renderCatalog([{ ...books[0], title: "<i>Тест</i>" }]);
console.log(document.querySelector(".title").textContent);
renderCatalog(books);

// 2.6
function renderMyBooks(userId) {
  const list = document.getElementById("my-list");
  let historyList = document.getElementById("history");
  if (!historyList) {
    const heading = document.createElement("h3");
    heading.textContent = "История";
    historyList = document.createElement("ul");
    historyList.id = "history";
    list.after(heading, historyList);
  }
  list.replaceChildren();
  historyList.replaceChildren();
  for (const loan of loans.filter(item => item.userId === userId)) {
    const book = books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.bookId = book.id;
    if (loan.returnedAt) {
      li.textContent = book.title + " — " + "★".repeat(loan.rating) + "☆".repeat(5 - loan.rating);
      historyList.append(li);
    } else {
      li.textContent = book.title + " — взята " + loan.takenAt;
      list.append(li);
    }
  }
}

renderMyBooks(1);
renderMyBooks(2);
renderMyBooks(99);
renderMyBooks(1);
