/* Laboratory Work 11 - JavaScript Forms */
const feedbackForm = document.getElementById("feedback-form");
const feedbackFields = feedbackForm.querySelectorAll("input");
const submitFeedback = document.getElementById("submit-feedback");
const clearFeedback = document.getElementById("clear-feedback");
const feedbackResult = document.getElementById("feedback-result");
const feedbackValues = document.getElementById("feedback-values");
const feedbackAverage = document.getElementById("feedback-average");

// Format a Lithuanian mobile number as +370 6xx xxxxx.
function formatPhone(field) {
  let digits = field.value.replace(/\D/g, "");
  if (digits.startsWith("370")) {
    digits = digits.slice(3);
  }
  digits = digits.slice(0, 8);
  field.value = digits ? "+370 " + digits.slice(0, 3) : "";
  if (digits.length > 3) {
    field.value += " " + digits.slice(3);
  }
}

// Return an error message, or an empty string when the value is valid.
function feedbackError(field) {
  const value = field.value.trim();
  if (!value) return "This field is required.";

  if (field.name === "firstName" || field.name === "lastName") {
    if (!/^\p{L}+$/u.test(value)) return "Use letters only.";
  } else if (field.name === "email") {
    if (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return "Enter a valid email address.";
    }
  } else if (field.name === "phone") {
    if (!/^\+370 6\d{2} \d{5}$/.test(value)) {
      return "Enter a Lithuanian mobile number (+370 6xx xxxxx).";
    }
  } else if (field.name === "design" || field.name === "navigation" || field.name === "experience") {
    if (!/^(?:[1-9]|10)$/.test(value)) return "Enter a whole number from 1 to 10.";
  }
  return "";
}

function showFeedbackError(field, message) {
  document.getElementById(field.id + "-error").textContent = message;
  field.classList.toggle("invalid", message !== "");
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function updateFeedbackButton() {
  submitFeedback.disabled = Array.from(feedbackFields).some(field => feedbackError(field) !== "");
}

feedbackFields.forEach(field => {
  field.addEventListener("input", function () {
    if (field.name === "phone") formatPhone(field);
    showFeedbackError(field, feedbackError(field));
    updateFeedbackButton();
  });
  field.addEventListener("blur", function () {
    showFeedbackError(field, feedbackError(field));
    updateFeedbackButton();
  });
});

feedbackForm.addEventListener("submit", function (event) {
  event.preventDefault();
  feedbackFields.forEach(field => showFeedbackError(field, feedbackError(field)));
  updateFeedbackButton();
  if (submitFeedback.disabled) return;

  const data = {
    firstName: feedbackForm.elements.firstName.value.trim(),
    lastName: feedbackForm.elements.lastName.value.trim(),
    email: feedbackForm.elements.email.value.trim(),
    phone: feedbackForm.elements.phone.value,
    address: feedbackForm.elements.address.value.trim(),
    design: Number(feedbackForm.elements.design.value),
    navigation: Number(feedbackForm.elements.navigation.value),
    experience: Number(feedbackForm.elements.experience.value)
  };
  console.log(data);

  const labels = {
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    phone: "Phone number",
    address: "Address",
    design: "Website design",
    navigation: "Navigation",
    experience: "Overall experience"
  };
  feedbackValues.textContent = "";
  for (const key in data) {
    const line = document.createElement("p");
    line.textContent = labels[key] + ": " + data[key];
    feedbackValues.appendChild(line);
  }
  const average = (data.design + data.navigation + data.experience) / 3;
  feedbackAverage.textContent = data.firstName + " " + data.lastName + ": " + average.toFixed(2);
  feedbackResult.hidden = false;
});

clearFeedback.addEventListener("click", function () {
  feedbackForm.reset();
  feedbackFields.forEach(field => showFeedbackError(field, ""));
  feedbackValues.textContent = "";
  feedbackAverage.textContent = "";
  feedbackResult.hidden = true;
  updateFeedbackButton();
});

updateFeedbackButton();

/* Laboratory Work 12 - Interactive Skill Progress */
const skillStatuses = ["Planned", "In Progress", "Completed"];
const skills = [
  { name: "Artificial Intelligence", status: "Planned", xp: 80 },
  { name: "Embedded Systems", status: "Planned", xp: 60 },
  { name: "JavaScript", status: "In Progress", xp: 50 },
  { name: "Python", status: "In Progress", xp: 50 },
  { name: "HTML & CSS", status: "Completed", xp: 60 },
  { name: "MATLAB", status: "Completed", xp: 60 }
];
const skillStorageKey = "cvSkillStatuses";
const skillColumns = document.querySelectorAll("#skill-progress .skill-column");

// Restore saved statuses, or keep the initial values from Lab 10.
function loadSkillStatuses() {
  try {
    const saved = JSON.parse(localStorage.getItem(skillStorageKey));
    if (!Array.isArray(saved) || saved.length !== skills.length) return;
    if (!saved.every(status => skillStatuses.includes(status))) return;
    skills.forEach((skill, index) => {
      skill.status = saved[index];
    });
  } catch (error) {
    // Keep the initial values if storage is unavailable or invalid.
  }
}

// Save only the skill statuses, not the contact form data.
function saveSkillStatuses() {
  try {
    localStorage.setItem(skillStorageKey, JSON.stringify(skills.map(skill => skill.status)));
  } catch (error) {
    // The board still works if browser storage is unavailable.
  }
}

// Create a card for every skill and place it in the correct column.
function renderSkillCards() {
  skillColumns.forEach(column => {
    column.querySelectorAll(".skill-card").forEach(card => card.remove());
  });

  skills.forEach((skill, index) => {
    const column = document.querySelector('#skill-progress .skill-column[data-status="' + skill.status + '"]');
    const card = document.createElement("div");
    card.className = "skill-card";

    const name = document.createElement("h5");
    name.textContent = skill.name;
    const xp = document.createElement("p");
    xp.className = "skill-xp";
    xp.textContent = skill.xp + " XP";

    const select = document.createElement("select");
    select.id = "skill-status-" + index;
    select.setAttribute("aria-label", "Status of " + skill.name);
    skillStatuses.forEach(status => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      select.appendChild(option);
    });
    select.value = skill.status;
    select.addEventListener("change", function () {
      changeSkillStatus(index, select.value);
    });

    card.append(name, xp, select);
    column.appendChild(card);
  });
}

// Calculate XP, level, rank, progress within the level and skill statistics.
function updateSkillProgress() {
  const completed = skills.filter(skill => skill.status === "Completed");
  const totalXP = completed.reduce((sum, skill) => sum + skill.xp, 0);
  let level = 1;
  let rank = "Beginner";
  let minXP = 0;
  let nextXP = 50;

  if (totalXP >= 300) {
    level = 4;
    rank = "Professional";
  } else if (totalXP >= 150) {
    level = 3;
    rank = "Specialist";
    minXP = 150;
    nextXP = 300;
  } else if (totalXP >= 50) {
    level = 2;
    rank = "Trainee";
    minXP = 50;
    nextXP = 150;
  }

  const percent = level === 4 ? 100 : (totalXP - minXP) / (nextXP - minXP) * 100;
  document.getElementById("total-xp").textContent = totalXP + " XP";
  document.getElementById("current-level").textContent = "Level " + level;
  document.getElementById("current-rank").textContent = rank;
  document.getElementById("xp-progress-title").textContent = level === 4 ? "Maximum Level" : "Progress to Level " + (level + 1);
  document.getElementById("xp-progress-text").textContent = level === 4 ? "Maximum level reached (100%)" :
    (totalXP - minXP) + " / " + (nextXP - minXP) + " XP (" + Math.round(percent) + "%)";

  const fill = document.getElementById("xp-fill");
  fill.style.width = percent + "%";
  fill.parentElement.setAttribute("aria-valuenow", percent.toFixed(2));
  fill.parentElement.setAttribute("aria-label", "Progress through Level " + level);

  document.getElementById("total-skills").textContent = skills.length;
  document.getElementById("completed-skills").textContent = completed.length;
  document.getElementById("completion-rate").textContent = Math.round(completed.length / skills.length * 100) + "%";
}

// Update the board and save whenever a user changes a status.
function changeSkillStatus(index, status) {
  skills[index].status = status;
  renderSkillCards();
  updateSkillProgress();
  saveSkillStatuses();
  document.getElementById("skill-status-" + index).focus({ preventScroll: true });
}

loadSkillStatuses();
renderSkillCards();
updateSkillProgress();
