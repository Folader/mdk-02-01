// 5.2. Запускать через локальный HTTP-сервер.
(async () => {
  const response = await fetch("seed.json");
  const data = await response.json();
  console.log(response.status, response.ok, data.books.length, data.users.map(user => user.login));

  const missing = await fetch("nothing.json");
  console.log(missing.status, missing.ok);
  try {
    await fetch("http://localhost:9/x.json");
  } catch (e) {
    console.log(e.name);
  }
})();
