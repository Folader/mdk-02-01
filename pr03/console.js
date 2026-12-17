// 3.1. Выполнять на исходном стенде pr02/library.html.
{
  const tbody = document.querySelector("#books tbody");
  tbody.prepend(tbody.lastElementChild);
  console.log(tbody.firstElementChild.dataset.id);
  const rows = [...tbody.rows];
  rows.sort((a, b) => a.cells[0].textContent.localeCompare(b.cells[0].textContent, "ru"));
  tbody.append(...rows);

  const template = document.createElement("template");
  template.innerHTML = '<li><span class="title"></span> <span class="due"></span></li>';
  for (const [id, title, due] of [[1, "Война и мир", "12.12"], [5, "Собачье сердце", "15.12"]]) {
    const copy = template.content.cloneNode(true);
    copy.querySelector("li").dataset.bookId = id;
    copy.querySelector(".title").textContent = title;
    copy.querySelector(".due").textContent = "вернуть до " + due;
    document.getElementById("my-list").append(copy);
  }
}

// 3.2. На том же стенде.
{
  const btn = document.getElementById("login-btn");
  const section = document.getElementById("login");
  btn.addEventListener("click", () => {
    const hidden = section.classList.toggle("hidden");
    btn.textContent = hidden ? "Войти" : "Закрыть";
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      section.classList.add("hidden");
      btn.textContent = "Войти";
    }
  });

  const heading = document.querySelector("h1");
  function first() { console.log("Первый обработчик"); }
  function second() { console.log("Второй обработчик"); }
  heading.addEventListener("click", first);
  heading.addEventListener("click", second);
  heading.removeEventListener("click", first);
  document.addEventListener("click", event => {
    console.log(event.type, event.target.tagName, event.clientX, event.clientY);
  });
}

// 3.3. Для этого блока открыть pr03/library.html.
{
  console.log(library.find().length);
  console.log(library.find({ query: "БУЛ" }).map(b => b.title));
  console.log(library.find({ genre: "Повесть" }).length);
  console.log(library.find({ query: "гипер", genre: "Роман" }).length);
  console.log(library.find({ sortKey: "title" }).map(b => b.title));
  console.log(library.find({ sortKey: "year", sortDir: -1 })[0].title);
  console.log(library.books[0].title);
}
