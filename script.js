
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

const registerMessage = document.getElementById("registerMessage");
const loginMessage = document.getElementById("loginMessage");

const authContainer = document.getElementById("authContainer");
const appContainer = document.getElementById("appContainer");

const registerName = document.getElementById("registerName");
const registerUsername = document.getElementById("registerUsername");
const registerPassword = document.getElementById("registerPassword");
const confirmPassword = document.getElementById("confirmPassword");

const loginUsername = document.getElementById("loginUsername");
const loginPassword = document.getElementById("loginPassword");

const transactionForm = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");
const editId = document.getElementById("editId");

const transactionList = document.getElementById("transactionList");
const search = document.getElementById("search");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const saveBtn = document.getElementById("saveBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formTitle = document.getElementById("formTitle");
const welcomeUser = document.getElementById("welcomeUser");

let currentUser = null;
let transactions = [];

// Set today's date
date.value = new Date().toISOString().split("T")[0];

// Get registered users
function getUsers() {
    return JSON.parse(localStorage.getItem("expenseUsers")) || {};
}

// Save registered users
function saveUsers(users) {
    localStorage.setItem("expenseUsers", JSON.stringify(users));
}

// Show Register Form
document.getElementById("showRegister").addEventListener("click", function (event) {
    event.preventDefault();

    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");

    loginMessage.textContent = "";
    registerMessage.textContent = "";
});

// Show Login Form
document.getElementById("showLogin").addEventListener("click", function (event) {
    event.preventDefault();

    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");

    loginMessage.textContent = "";
    registerMessage.textContent = "";
});

// Register New User
registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = registerName.value.trim();
    const username = registerUsername.value.trim().toLowerCase();
    const password = registerPassword.value;
    const confirm = confirmPassword.value;

    if (password.length < 4) {
        registerMessage.textContent = "Password must be at least 4 characters.";
        return;
    }

    if (password !== confirm) {
        registerMessage.textContent = "Passwords do not match.";
        return;
    }

    const users = getUsers();

    if (users[username]) {
        registerMessage.textContent = "Username already exists. Try another.";
        return;
    }

    users[username] = {
        name: name,
        username: username,
        password: password
    };

    saveUsers(users);

    registerMessage.style.color = "green";
    registerMessage.textContent = "Registration successful! Please login.";

    registerForm.reset();

    setTimeout(function () {
        registerForm.classList.add("hidden");
        loginForm.classList.remove("hidden");

        loginUsername.value = username;
        loginMessage.textContent = "";
        registerMessage.textContent = "";
        registerMessage.style.color = "red";
    }, 1000);
});

// Login User
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = loginUsername.value.trim().toLowerCase();
    const password = loginPassword.value;

    const users = getUsers();
    const user = users[username];

    if (!user || user.password !== password) {
        loginMessage.textContent = "Invalid username or password.";
        return;
    }

    currentUser = username;

    authContainer.classList.add("hidden");
    appContainer.classList.remove("hidden");

    welcomeUser.textContent = "Welcome, " + user.name;

    loginMessage.textContent = "";
    loginPassword.value = "";

    loadTransactions();
    renderTransactions();
});

// Each user gets their own transaction storage
function getTransactionKey() {
    return "expenseTransactions_" + currentUser;
}

// Load current user's transactions
function loadTransactions() {
    transactions = JSON.parse(localStorage.getItem(getTransactionKey())) || [];
}

// Save current user's transactions
function saveTransactions() {
    localStorage.setItem(
        getTransactionKey(),
        JSON.stringify(transactions)
    );
}

// Add or Edit Transaction
transactionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const transactionAmount = Number(amount.value);

    if (transactionAmount <= 0) {
        alert("Please enter an amount greater than zero.");
        return;
    }

    const transaction = {
        id: editId.value || String(Date.now()),
        description: description.value.trim(),
        amount: transactionAmount,
        type: type.value,
        category: category.value.trim(),
        date: date.value
    };

    if (editId.value) {
        transactions = transactions.map(function (item) {
            return item.id === editId.value ? transaction : item;
        });
    } else {
        transactions.push(transaction);
    }

    saveTransactions();
    renderTransactions();
    resetTransactionForm();
});

// Display Transactions
function renderTransactions() {
    transactionList.innerHTML = "";

    const searchText = search.value.toLowerCase();

    const filteredTransactions = transactions.filter(function (item) {
        return (
            item.description.toLowerCase().includes(searchText) ||
            item.category.toLowerCase().includes(searchText)
        );
    });

    filteredTransactions.forEach(function (item) {
        const li = document.createElement("li");
        li.className = "transaction-item";

        const details = document.createElement("div");
        details.className = "transaction-details";

        const title = document.createElement("strong");
        title.textContent = item.description;

        const info = document.createElement("p");
        info.textContent = item.category + " | " + item.date;

        const amountText = document.createElement("span");
        amountText.className =
            item.type === "income" ? "income-amount" : "expense-amount";

        amountText.textContent =
            (item.type === "income" ? "+ ₹" : "- ₹") + item.amount;

        details.appendChild(title);
        details.appendChild(info);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", function () {
            editTransaction(item.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", function () {
            deleteTransaction(item.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        li.appendChild(details);
        li.appendChild(amountText);
        li.appendChild(actions);

        transactionList.appendChild(li);
    });

    updateSummary();
}

// Update Balance, Income and Expense
function updateSummary() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function (item) {
        if (item.type === "income") {
            totalIncome += item.amount;
        } else {
            totalExpense += item.amount;
        }
    });

    const balance = totalIncome - totalExpense;

    balanceElement.textContent = "₹" + balance.toFixed(2);
    incomeElement.textContent = "₹" + totalIncome.toFixed(2);
    expenseElement.textContent = "₹" + totalExpense.toFixed(2);
}

// Edit Transaction
function editTransaction(id) {
    const item = transactions.find(function (transaction) {
        return transaction.id === id;
    });

    if (!item) return;

    editId.value = item.id;
    description.value = item.description;
    amount.value = item.amount;
    type.value = item.type;
    category.value = item.category;
    date.value = item.date;

    formTitle.textContent = "Edit Transaction";
    saveBtn.textContent = "Update Transaction";
    cancelEditBtn.classList.remove("hidden");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete Transaction
function deleteTransaction(id) {
    const confirmDelete = confirm("Are you sure you want to delete this transaction?");

    if (!confirmDelete) return;

    transactions = transactions.filter(function (item) {
        return item.id !== id;
    });

    saveTransactions();
    renderTransactions();
}

// Reset Form
function resetTransactionForm() {
    transactionForm.reset();

    editId.value = "";
    date.value = new Date().toISOString().split("T")[0];

    formTitle.textContent = "Add Transaction";
    saveBtn.textContent = "Add Transaction";
    cancelEditBtn.classList.add("hidden");
}

// Cancel Edit
cancelEditBtn.addEventListener("click", function () {
    resetTransactionForm();
});

// Search Transactions
search.addEventListener("input", function () {
    renderTransactions();
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", function () {
    currentUser = null;
    transactions = [];

    appContainer.classList.add("hidden");
    authContainer.classList.remove("hidden");

    loginForm.reset();
    registerForm.reset();

    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");

    loginMessage.textContent = "";
    registerMessage.textContent = "";
});
