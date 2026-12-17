// 4.1. Открыть pr03/library.html. Запускать опыты по отдельности.
// Опыт 1. После вставки нажать «Взять» рядом с «Мастером и Маргаритой».
{
  library.currentUser = null;
  document.body.addEventListener("click", () => console.log("BODY"));
  document.getElementById("books").addEventListener("click", () => console.log("books"));
  document.querySelector("#books tbody").addEventListener("click", () => console.log("TBODY"));
  const catalog = document.getElementById("catalog");
  catalog.addEventListener("click", () => console.log("catalog"));
  catalog.addEventListener("click", () => console.log("catalog capture"), true);
}
// Перехват: catalog capture. На кнопке сработает alert. Затем TBODY, books, catalog, BODY.

// Опыт 2. Обновить страницу, выполнить блок и нажать ту же кнопку.
{
  library.currentUser = null;
  document.body.addEventListener("click", () => console.log("BODY"));
  document.querySelector("#books tbody").addEventListener("click", event => {
    console.log("TBODY");
    event.stopPropagation();
  });
}
// После alert появится только TBODY. Событие не дойдёт до body.
