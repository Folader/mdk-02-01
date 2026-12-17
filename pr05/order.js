function record(name) {
  console.log(name);
  const li = document.createElement("li");
  li.textContent = name;
  document.getElementById("events").append(li);
}
record("order.js");
document.addEventListener("DOMContentLoaded", () => record("DOMContentLoaded"));
window.addEventListener("load", () => record("load"));
