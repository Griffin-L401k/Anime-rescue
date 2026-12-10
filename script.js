/* ===========================================================
   Twin Cities Animal Rescue — Interactivity & Client-Side Data
   Touchstone 4
   =========================================================== */

const INTERESTS_KEY = "tcarInterests";

/* Maps the data-interest value used on services.html to the
   matching <option> value in the contact.html select, and to a
   friendly label used in the "My Interests" summary list. */
const INTEREST_INFO = {
  adoption: { label: "Adoption", selectValue: "adoption" },
  foster: { label: "Foster", selectValue: "foster" },
  volunteer: { label: "Volunteer", selectValue: "volunteer" }
};

/* ---------- Shared storage helpers ---------- */

function getSavedInterests() {
  const raw = localStorage.getItem(INTERESTS_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveInterests(interests) {
  localStorage.setItem(INTERESTS_KEY, JSON.stringify(interests));
}

function toggleInterest(key) {
  const current = getSavedInterests();
  const index = current.indexOf(key);
  if (index === -1) {
    current.push(key);
  } else {
    current.splice(index, 1);
  }
  saveInterests(current);
  return current;
}

/* ---------- services.html: interest buttons + summary ---------- */

function updateInterestButtons(savedInterests) {
  const buttons = document.querySelectorAll(".interest-btn");
  buttons.forEach((button) => {
    const key = button.dataset.interest;
    const isSaved = savedInterests.includes(key);
    button.classList.toggle("is-saved", isSaved);
    button.setAttribute("aria-pressed", isSaved ? "true" : "false");
    button.textContent = isSaved ? "✓ Saved to My Interests" : "+ Add to My Interests";
  });
}

function renderInterestsSummary() {
  const list = document.getElementById("interests-summary-list");
  const emptyMessage = document.getElementById("interests-empty-message");
  if (!list || !emptyMessage) {
    return;
  }

  const savedInterests = getSavedInterests();
  list.innerHTML = "";

  if (savedInterests.length === 0) {
    emptyMessage.hidden = false;
  } else {
    emptyMessage.hidden = true;
    savedInterests.forEach((key) => {
      const info = INTEREST_INFO[key];
      if (!info) {
        return;
      }
      const item = document.createElement("li");

      const text = document.createElement("span");
      text.textContent = info.label;

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "remove-interest-btn";
      removeButton.setAttribute("aria-label", `Remove ${info.label} from My Interests`);
      removeButton.textContent = "Remove";
      removeButton.addEventListener("click", () => {
        const updated = toggleInterest(key);
        updateInterestButtons(updated);
        renderInterestsSummary();
      });

      item.appendChild(text);
      item.appendChild(removeButton);
      list.appendChild(item);
    });
  }

  updateInterestButtons(savedInterests);
}

function initInterestButtons() {
  const buttons = document.querySelectorAll(".interest-btn");
  if (buttons.length === 0) {
    return;
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.interest;
      toggleInterest(key);
      renderInterestsSummary();
    });
  });

  renderInterestsSummary();
}

/* ---------- contact.html: pre-fill from saved interests ---------- */

function prefillInterestType() {
  const select = document.getElementById("interest-type");
  const note = document.getElementById("prefill-note");
  if (!select) {
    return;
  }

  const savedInterests = getSavedInterests();
  if (savedInterests.length !== 1) {
    return;
  }

  const info = INTEREST_INFO[savedInterests[0]];
  if (!info) {
    return;
  }

  select.value = info.selectValue;

  if (note) {
    note.textContent = `We pre-filled this based on the "${info.label}" interest you saved on the Programs & Services page.`;
    note.hidden = false;
  }
}

/* ---------- contact.html: form validation ---------- */

function showFieldError(input, message) {
  input.classList.add("has-error");
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearFieldError(input) {
  input.classList.remove("has-error");
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) {
    errorEl.textContent = "";
  }
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateContactForm(form) {
  const fields = [
    { input: form.elements.fullName, check: (v) => v.trim().length >= 2, message: "Please enter your full name (at least 2 characters)." },
    { input: form.elements.email, check: (v) => v.trim().length > 0 && isValidEmail(v.trim()), message: "Please enter a valid email address, like you@example.com." },
    { input: form.elements.interestType, check: (v) => v !== "", message: "Please choose how you'd like to get involved." },
    { input: form.elements.availability, check: (v) => v.trim().length >= 3, message: "Please tell us a bit about your availability." },
    { input: form.elements.petExperience, check: (v) => v.trim().length > 0, message: "Please share your experience with pets, even briefly." }
  ];

  let firstInvalidInput = null;

  fields.forEach(({ input, check, message }) => {
    if (!input) {
      return;
    }
    if (check(input.value)) {
      clearFieldError(input);
    } else {
      showFieldError(input, message);
      if (!firstInvalidInput) {
        firstInvalidInput = input;
      }
    }
  });

  return firstInvalidInput;
}

function initContactForm() {
  const form = document.querySelector("form");
  const successMessage = document.getElementById("form-success-message");
  if (!form || !form.elements.fullName) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const firstInvalidInput = validateContactForm(form);

    if (firstInvalidInput) {
      firstInvalidInput.focus();
      if (successMessage) {
        successMessage.hidden = true;
      }
      return;
    }

    if (successMessage) {
      successMessage.hidden = false;
    }
    form.reset();
    prefillInterestType();
  });

  /* Clear a field's error as soon as the user starts correcting it,
     so they are not stuck staring at a stale message. */
  ["fullName", "email", "interestType", "availability", "petExperience"].forEach((name) => {
    const input = form.elements[name];
    if (input) {
      input.addEventListener("input", () => clearFieldError(input));
      input.addEventListener("change", () => clearFieldError(input));
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initInterestButtons();
  prefillInterestType();
  initContactForm();
});
