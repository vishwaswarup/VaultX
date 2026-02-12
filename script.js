// Password Manager JavaScript

// Variable to track which password is being edited (-1 means not editing)
let editIndex = -1;

// Load passwords from localStorage when page loads
document.addEventListener("DOMContentLoaded", function () {
  loadPasswords();
});

// Function to load passwords from localStorage
function loadPasswords() {
  const passwords = getPasswordsFromStorage();
  displayPasswords(passwords);
}

// Function to get passwords from localStorage
function getPasswordsFromStorage() {
  const stored = localStorage.getItem("passwords");
  return stored ? JSON.parse(stored) : [];
}

// Function to save passwords to localStorage
function savePasswordsToStorage(passwords) {
  localStorage.setItem("passwords", JSON.stringify(passwords));
}

// Function to display passwords in the table
function displayPasswords(passwords) {
  const tbody = document.getElementById("passwords-body");
  const emptyState = document.getElementById("empty-state");
  const table = document.querySelector("table");

  // Clear existing rows
  tbody.innerHTML = "";

  // Show/hide empty state
  if (passwords.length === 0) {
    emptyState.classList.add("show");
    table.style.display = "none";
  } else {
    emptyState.classList.remove("show");
    table.style.display = "table";
  }

  // Add each password as a new row
  passwords.forEach((password, index) => {
    const row = document.createElement("tr");

    // Website cell
    const websiteCell = document.createElement("td");
    const link = document.createElement("a");
    link.href = "https://" + password.website;
    link.textContent = password.website;
    link.target = "_blank";

    websiteCell.appendChild(link);
    row.appendChild(websiteCell);

    // Username cell
    const usernameCell = document.createElement("td");
    usernameCell.textContent = password.username;
    row.appendChild(usernameCell);

    // Password cell (hidden by default)
    const passwordCell = document.createElement("td");
    const passwordSpan = document.createElement("span");
    passwordSpan.textContent = "••••••••";
    passwordSpan.className = "password-hidden";
    passwordSpan.setAttribute("data-password", password.password);
    passwordSpan.setAttribute("data-visible", "false");
    passwordCell.appendChild(passwordSpan);
    row.appendChild(passwordCell);

    // Actions cell
    const actionsCell = document.createElement("td");

    // Show/Hide button
    const showBtn = document.createElement("button");
    showBtn.textContent = "Show";
    showBtn.className = "btn btn-show";
    showBtn.onclick = function () {
      togglePasswordVisibility(passwordSpan, showBtn);
    };
    actionsCell.appendChild(showBtn);

    // Edit button
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "btn btn-edit";
    editBtn.onclick = function () {
      editPassword(index);
    };
    actionsCell.appendChild(editBtn);

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "btn btn-delete";
    deleteBtn.onclick = function () {
      if (confirm("Are you sure you want to delete this password?")) {
        deletePassword(index);
      }
    };
    actionsCell.appendChild(deleteBtn);

    row.appendChild(actionsCell);
    tbody.appendChild(row);
  });
}

// Function to toggle password visibility
function togglePasswordVisibility(passwordSpan, button) {
  const isVisible = passwordSpan.getAttribute("data-visible") === "true";
  const actualPassword = passwordSpan.getAttribute("data-password");

  if (isVisible) {
    // Hide password
    passwordSpan.textContent = "••••••••";
    passwordSpan.setAttribute("data-visible", "false");
    button.textContent = "Show";
  } else {
    // Show password
    passwordSpan.textContent = actualPassword;
    passwordSpan.setAttribute("data-visible", "true");
    button.textContent = "Hide";
  }
}

// Function to edit a password
function editPassword(index) {
  const passwords = getPasswordsFromStorage();
  const password = passwords[index];

  // Fill the form with existing data
  document.getElementById("website").value = password.website;
  document.getElementById("username").value = password.username;
  document.getElementById("password").value = password.password;

  // Change button text to "Update Password"
  const submitBtn = document.querySelector(".btn-submit");
  submitBtn.textContent = "Update Password";

  // Store the index being edited
  editIndex = index;

  // Scroll to form
  document
    .querySelector(".form-section")
    .scrollIntoView({ behavior: "smooth" });

  // Focus on website field
  document.getElementById("website").focus();
}

// Function to update an existing password
function updatePassword(index, website, username, password) {
  const passwords = getPasswordsFromStorage();

  // Update the password at the given index
  passwords[index] = {
    website: website,
    username: username,
    password: password,
  };

  // Save to localStorage
  savePasswordsToStorage(passwords);

  // Refresh display
  displayPasswords(passwords);
}

// Function to cancel edit mode
function cancelEdit() {
  editIndex = -1;
  const submitBtn = document.querySelector(".btn-submit");
  submitBtn.textContent = "Add Password";
}

// Function to add a new password
function addPassword(website, username, password) {
  const passwords = getPasswordsFromStorage();

  // Add new password to array
  passwords.push({
    website: website,
    username: username,
    password: password,
  });

  // Save to localStorage
  savePasswordsToStorage(passwords);

  // Refresh display
  displayPasswords(passwords);
}

// Function to delete a password
function deletePassword(index) {
  const passwords = getPasswordsFromStorage();

  // Remove the password at the given index
  passwords.splice(index, 1);

  // Save to localStorage
  savePasswordsToStorage(passwords);

  // Refresh display
  displayPasswords(passwords);

  // If we were editing the deleted password, cancel edit mode
  if (editIndex === index) {
    cancelEdit();
    form.reset();
  } else if (editIndex > index) {
    // If we deleted a password before the one being edited, adjust the index
    editIndex--;
  }
}

// Handle form submission
const form = document.getElementById("password-form");
form.addEventListener("submit", function (e) {
  e.preventDefault(); // Prevent page reload

  // Get form values
  const website = document.getElementById("website").value.trim();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  // Validate inputs
  if (website && username && password) {
    // Check if we're in edit mode or add mode
    if (editIndex !== -1) {
      // UPDATE MODE: Update existing password
      updatePassword(editIndex, website, username, password);
      cancelEdit(); // Reset edit mode
    } else {
      // ADD MODE: Add new password
      addPassword(website, username, password);
    }

    // Clear the form
    form.reset();

    // Focus back on first input
    document.getElementById("website").focus();
  } else {
    alert("Please fill in all fields!");
  }
});
