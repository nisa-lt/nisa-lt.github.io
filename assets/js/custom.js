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
