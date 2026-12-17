// 1.1
{
  console.log(location.href, location.pathname.split("/").pop(), navigator.language,
    window.innerWidth, window.innerHeight, navigator.onLine);
  console.log(prompt("Как вас зовут?") ?? "Аноним");
  setTimeout(() => {
    location.hash = "#my";
    setTimeout(() => { location.hash = "#catalog"; }, 3000);
  }, 3000);

  let seconds = 0;
  const timer = setInterval(() => {
    seconds++;
    console.log("Вы на странице " + seconds + " с");
    if (seconds === 10) clearInterval(timer);
  }, 1000);
}

// 1.2
{
  // В childNodes входят в том числе текстовые узлы с отступами и переносами.
  // В children попадают только элементы.
  for (const selector of ["nav", "#my-list", "#my", "main"]) {
    const node = document.querySelector(selector);
    console.log(selector, node.childNodes.length, node.children.length);
  }
  const list = document.getElementById("my-list");
  console.log(list.firstChild.nodeType, list.lastChild.nodeType);

  function countNodes(node) {
    const counts = { [node.nodeType]: 1 };
    for (const child of node.childNodes) {
      for (const [type, count] of Object.entries(countNodes(child))) {
        counts[type] = (counts[type] || 0) + count;
      }
    }
    return counts;
  }
  console.log(countNodes(list));
}

// 1.3
{
  const table = document.getElementById("books");
  const body = table.tBodies[0];
  console.log(Array.from(table.tHead.rows[0].cells, cell => cell.textContent));
  console.log(body.rows[2].cells[1].textContent);
  let oldest = body.rows[0];
  for (const row of body.rows) {
    console.log(row.cells[0].textContent + " — " + row.cells[2].textContent);
    if (Number(row.cells[2].textContent) < Number(oldest.cells[2].textContent)) oldest = row;
  }
  console.log(body.lastElementChild.cells[0].textContent);
  let current = body.firstElementChild;
  while (current) {
    console.log(current.dataset.id);
    current = current.nextElementSibling;
  }
  console.log(oldest.cells[0].textContent + " (" + oldest.cells[2].textContent + ")");
}

// 1.4
{
  const titles = selector => Array.from(document.querySelectorAll(selector), el => el.textContent);
  console.log(titles(".book .title"));
  console.log(document.querySelectorAll('.book[data-available="true"]').length);
  console.log(titles('.book[data-available="false"] .title'));
  console.log(document.querySelectorAll('.book[data-genre="Фантастика"]'));
  console.log([...document.querySelectorAll(".book")]
    .filter(row => row.querySelector(".author").textContent.includes("Булгаков"))
    .map(row => row.querySelector(".title").textContent));
  console.log(document.querySelector("#books tbody tr:last-child"));
  console.log(document.querySelectorAll("#books tbody tr:nth-child(even)"));
  console.log(document.querySelectorAll("th[data-sort]"));
  console.log(document.querySelectorAll('a[href^="#"]'));
  console.log(document.querySelectorAll("#add-form [required]"));

  function titlesByGenre(genre) {
    return [...document.querySelectorAll(".book")]
      .filter(row => row.dataset.genre === genre)
      .map(row => row.querySelector(".title").textContent);
  }
  for (const genre of ["Роман", "Фантастика", "Повесть"]) console.log(genre, titlesByGenre(genre));
}

// 1.5. Первый способ. Запускать каждый способ отдельно после F5.
{
  const rows = document.getElementsByClassName("book");
  while (rows.length) rows[0].remove();
  console.log(document.getElementsByClassName("book").length);
}

// 1.5. Второй способ. Обновить страницу перед выполнением этого блока.
{
  document.querySelector("#books tbody").replaceChildren();
  console.log(document.getElementsByClassName("book").length);
}

// 1.6. Функции подключены из scout.js. Проверять на полной таблице после F5.
