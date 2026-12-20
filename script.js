
let transactions = JSON.parse(
    localStorage.getItem("kharchaDekhoTransactions")
) || [];

const form = document.getElementById("transactionForm");
const list = document.getElementById("transactionList");

function formatCurrency(amount) {
    return "₹" + amount.toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

// Show current date
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "kharchaDekhoTransactions",
        JSON.stringify(transactions)
    );
}

// Add transaction
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;

    if (!title || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid transaction!");
        return;
    }

    transactions.push({
        id: Date.now(),
        title: title,
        amount: amount,
        type: type,
        date: new Date().toLocaleDateString("en-IN")
    });

    saveTransactions();
    form.reset();
    updateDashboard();
});

// Update dashboard
function updateDashboard() {
    let income = 0;
    let expense = 0;

    transactions.forEach(function(t) {
        if (t.type === "income") {
            income += t.amount;
        } else {
            expense += t.amount;
        }
    });

    document.getElementById("balance").textContent =
        formatCurrency(income - expense);

    document.getElementById("income").textContent =
        formatCurrency(income);

    document.getElementById("expense").textContent =
        formatCurrency(expense);

    displayTransactions();
}

// Display transaction history
function displayTransactions() {
    list.innerHTML = "";

    if (transactions.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const icon = document.createElement("span");
        icon.textContent = "📊";

        const message = document.createElement("p");
        message.textContent = "No transactions yet.";

        const small = document.createElement("small");
        small.textContent = "Add your first transaction!";

        empty.append(icon, message, small);
        list.appendChild(empty);
        return;
    }

    transactions.slice().reverse().forEach(function(t) {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const details = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = t.title;

        const date = document.createElement("small");
        date.textContent = t.date;

        details.append(name, date);

        const amount = document.createElement("strong");
        amount.className = t.type === "income"
            ? "income-amount"
            : "expense-amount";

        amount.textContent =
            (t.type === "income" ? "+" : "-") +
            formatCurrency(t.amount);

        item.append(details, amount);
        list.appendChild(item);
    });
}

// Clear all transactions
document.getElementById("clearBtn").addEventListener("click", function() {
    if (transactions.length === 0) {
        alert("There are no transactions to clear.");
        return;
    }

    const confirmClear = confirm(
        "Are you sure you want to delete all transactions?"
    );

    if (confirmClear) {
        transactions = [];
        saveTransactions();
        updateDashboard();
    }
});

// Initial dashboard
updateDashboard();
