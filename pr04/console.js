{
  library.currentUser = null;
  document.body.addEventListener("click", () => console.log("BODY"));
  document.getElementById("books").addEventListener("click", () => console.log("books"));
  document.querySelector("#books tbody").addEventListener("click", () => console.log("TBODY"));
  const catalog = document.getElementById("catalog");
  catalog.addEventListener("click", () => console.log("catalog"));
  catalog.addEventListener("click", () => console.log("catalog capture"), true);
}

{
  library.currentUser = null;
  document.body.addEventListener("click", () => console.log("BODY"));
  document.querySelector("#books tbody").addEventListener("click", event => {
    console.log("TBODY");
    event.stopPropagation();
  });
}
