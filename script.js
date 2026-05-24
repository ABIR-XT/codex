const STORAGE_KEY = "aincrad_keys";

const menuButton = document.getElementById("menuButton");
const sideMenu = document.getElementById("sideMenu");
const navButtons = document.querySelectorAll(".nav-btn");
const pages = {
  storage: document.getElementById("storagePage"),
  manager: document.getElementById("managerPage"),
};

const keyForm = document.getElementById("keyForm");
const keysList = document.getElementById("keysList");
const managerList = document.getElementById("managerList");

const implementDialog = document.getElementById("implementDialog");
const closeDialog = document.getElementById("closeDialog");

function getKeys() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function setKeys(keys) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
}

function switchPage(pageName) {
  for (const [name, element] of Object.entries(pages)) {
    element.classList.toggle("active", name === pageName);
  }

  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === pageName);
  });

  sideMenu.classList.remove("open");
}

function copyText(text) {
  navigator.clipboard.writeText(text);
}

function removeKey(id) {
  const keys = getKeys().filter((key) => key.id !== id);
  setKeys(keys);
  renderKeys();
}

function renderKeys() {
  const keys = getKeys();

  if (!keys.length) {
    const emptyMsg = `<p class="hint">No keys yet. Go to Key Manager and upload one.</p>`;
    keysList.innerHTML = emptyMsg;
    managerList.innerHTML = emptyMsg;
    return;
  }

  const cards = keys
    .map(
      (key) => `
      <article class="key-item">
        <h4>${key.name}</h4>
        <p>${key.value}</p>
        <div class="key-actions">
          <button data-copy="${key.id}">Copy</button>
          <button class="delete-btn" data-delete="${key.id}">Delete</button>
        </div>
      </article>`
    )
    .join("");

  keysList.innerHTML = cards;
  managerList.innerHTML = cards;

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = keys.find((k) => k.id === btn.dataset.copy);
      if (key) copyText(key.value);
    });
  });

  document.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => removeKey(btn.dataset.delete));
  });
}

menuButton.addEventListener("click", () => {
  sideMenu.classList.toggle("open");
});

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchPage(btn.dataset.page));
});

keyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = keyForm.keyName.value.trim();
  const value = keyForm.keyValue.value.trim();

  if (!name || !value) return;

  const keys = getKeys();
  keys.unshift({
    id: crypto.randomUUID(),
    name,
    value,
  });

  setKeys(keys);
  keyForm.reset();
  renderKeys();
  switchPage("storage");
});

closeDialog.addEventListener("click", () => implementDialog.close());

renderKeys();
setTimeout(() => {
  if (!localStorage.getItem("asked_what_to_implement")) {
    implementDialog.showModal();
    localStorage.setItem("asked_what_to_implement", "yes");
  }
}, 800);
