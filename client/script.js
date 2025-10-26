// Login system - any user can log in
function login() {
  const user = document.getElementById("username").value;
  const pass = document.getElementById("password").value;

  if (user.trim() === "" || pass.trim() === "") {
    document.getElementById("error").innerText = "Please enter username and password!";
    return;
  }

  // Save user data locally
  localStorage.setItem("user", user);
  localStorage.setItem("balance", 500); // starting balance
  localStorage.setItem("transactions", JSON.stringify([]));

  // Go to wallet page
  window.location.href = "wallet.html";
}

// Logout
function logout() {
  localStorage.clear();
  window.location.href = "index.html";
}

// Wallet page logic
if (window.location.pathname.includes("wallet.html")) {
  const username = localStorage.getItem("user");
  const balanceEl = document.getElementById("balance");
  const userEl = document.getElementById("user");
  const transactionTable = document.getElementById("transactionTable");

  // If not logged in, go back to login page
  if (!username) window.location.href = "index.html";

  userEl.innerText = username;
  balanceEl.innerText = localStorage.getItem("balance");

  let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

  function updateTable() {
    transactionTable.innerHTML = "";
    transactions.forEach((t) => {
      const row = `<tr>
        <td>${t.date}</td>
        <td>${t.type}</td>
        <td>₹${t.amount}</td>
        <td>${t.to}</td>
        <td>₹${t.balance}</td>
      </tr>`;
      transactionTable.innerHTML += row;
    });
  }
  updateTable();

  function addTransaction(type, amount, to) {
    const balance = parseInt(localStorage.getItem("balance"));
    const date = new Date().toLocaleString();
    transactions.push({ date, type, amount, to, balance });
    localStorage.setItem("transactions", JSON.stringify(transactions));
    updateTable();
  }

  window.addMoney = function () {
    const amount = parseInt(prompt("Enter amount to add:"));
    if (amount > 0) {
      let balance = parseInt(localStorage.getItem("balance")) + amount;
      localStorage.setItem("balance", balance);
      balanceEl.innerText = balance;
      addTransaction("Credit", amount, "Self");
    }
  };

  window.sendMoney = function () {
    const receiver = prompt("Send to (name):");
    const amount = parseInt(prompt("Enter amount:"));
    let balance = parseInt(localStorage.getItem("balance"));
    if (amount > 0 && amount <= balance) {
      balance -= amount;
      localStorage.setItem("balance", balance);
      balanceEl.innerText = balance;
      addTransaction("Debit", amount, receiver);
    } else alert("Invalid amount!");
  };

  window.withdrawMoney = function () {
    const amount = parseInt(prompt("Enter amount to withdraw:"));
    let balance = parseInt(localStorage.getItem("balance"));
    if (amount > 0 && amount <= balance) {
      balance -= amount;
      localStorage.setItem("balance", balance);
      balanceEl.innerText = balance;
      addTransaction("Debit", amount, "Withdraw");
    } else alert("Invalid amount!");
  };
}
