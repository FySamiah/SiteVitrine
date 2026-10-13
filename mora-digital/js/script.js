// ---------- Menu mobile ----------
const menuButton = document.getElementById("menu-button");
const mobileMenu = document.getElementById("mobile-menu");
const iconOpen = document.getElementById("icon-open");
const iconClose = document.getElementById("icon-close");

function setMenu(open) {
  mobileMenu.classList.toggle("hidden", !open);   // affiche / cache le menu
  iconOpen.classList.toggle("hidden", open);      // hamburger visible quand fermé
  iconClose.classList.toggle("hidden", !open);    // croix visible quand ouvert
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

// Clic sur le bouton : on inverse l'état
menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  setMenu(!isOpen);
});

// Clic sur un lien du menu : on referme
mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

// Touche Échap : on referme et on rend le focus au bouton
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});

// ---------- Apparition des éléments au scroll ----------
const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible"); // déclenche l'animation CSS
          observer.unobserve(entry.target);         // une seule fois par élément
        }
      });
    },
    { threshold: 0.15 } // visible quand 15 % de l'élément est à l'écran
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  // Très vieux navigateur : on affiche tout directement
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// ---------- Année automatique dans le footer ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Validation du formulaire de contact ----------
const form = document.getElementById("contact-form");
const statusBox = document.getElementById("form-status");

// Chaque champ : son élément, son message d'erreur, et sa règle.
// La règle renvoie un texte d'erreur, ou "" si tout est correct.
const fields = {
  name: {
    input: document.getElementById("name"),
    error: document.getElementById("name-error"),
    validate: (value) => {
      if (value.length === 0) return "Please enter your name.";
      if (value.length < 2) return "Your name must contain at least 2 characters.";
      return "";
    },
  },
  email: {
    input: document.getElementById("email"),
    error: document.getElementById("email-error"),
    validate: (value) => {
      if (value.length === 0) return "Please enter your email address.";
      // Règle simple : du texte, un @, du texte, un point, du texte
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(value)) return "Please enter a valid email address, like name@example.com.";
      return "";
    },
  },
  message: {
    input: document.getElementById("message"),
    error: document.getElementById("message-error"),
    validate: (value) => {
      if (value.length === 0) return "Please write a message.";
      if (value.length < 10) return "Your message must contain at least 10 characters.";
      return "";
    },
  },
};

// Vérifie un champ, affiche ou efface son erreur. Renvoie true si valide.
function validateField(field) {
  const message = field.validate(field.input.value.trim());
  const isValid = message === "";

  field.error.textContent = message;
  field.error.classList.toggle("hidden", isValid);
  field.input.setAttribute("aria-invalid", String(!isValid));
  return isValid;
}

// Quand on quitte un champ : on le vérifie
Object.values(fields).forEach((field) => {
  field.input.addEventListener("blur", () => validateField(field));

  // Pendant la saisie : on corrige l'erreur en direct, seulement si elle est déjà affichée
  field.input.addEventListener("input", () => {
    if (field.input.getAttribute("aria-invalid") === "true") validateField(field);
  });
});

// Envoi du formulaire
form.addEventListener("submit", (event) => {
  event.preventDefault(); // empêche le rechargement de la page
  statusBox.classList.add("hidden");

  let firstInvalidInput = null;

  Object.values(fields).forEach((field) => {
    const isValid = validateField(field);
    if (!isValid && !firstInvalidInput) firstInvalidInput = field.input;
  });

  // Au moins une erreur : on met le focus sur le premier champ à corriger
  if (firstInvalidInput) {
    firstInvalidInput.focus();
    return;
  }

  // Tout est valide. Aucun envoi réel : il n'y a pas de backend.
  statusBox.textContent =
    "Thank you! Your message is valid, but this is a demo site: no message was sent because the form is not connected to any email service.";
  statusBox.classList.remove("hidden");
  form.reset();
  Object.values(fields).forEach((field) => field.input.removeAttribute("aria-invalid"));
});