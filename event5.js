const expenseForm = document.getElementById("expenseForm");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const notesInput = document.getElementById("notes");

const expenseList = document.getElementById("expenseList");
const totalExpensesDiv = document.getElementById("totalExpenses");

const filterCategory = document.getElementById("filterCategory");
const filterDate = document.getElementById("filterDate");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let currentFilter = JSON.parse(sessionStorage.getItem("filter")) || { category: "", date: "" };

// Apply saved filter
filterCategory.value = currentFilter.category || "";
filterDate.value = currentFilter.date || "";

//Helper Functions
function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function saveFilter() {
  sessionStorage.setItem("filter", JSON.stringify(currentFilter));
}

function calculateTotal(filteredExpenses) {
  return filteredExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
}

function renderExpenses() {
  const filtered = expenses.filter(e => {
    let pass = true;
    if (currentFilter.category && e.category !== currentFilter.category) pass = false;
    if (currentFilter.date && e.date !== currentFilter.date) pass = false;
    return pass;
  });

  expenseList.innerHTML = "";
  filtered.forEach((e, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><span class="amount">${e.amount}</span></td>
      <td><span class="category">${e.category}</span></td>
      <td><span class="date">${e.date}</span></td>
      <td><span class="notes">${e.notes}</span></td>
      <td>
        <button class="edit-btn" data-index="${index}">Edit</button>
        <button class="delete-btn" data-index="${index}">Delete</button>
      </td>
    `;
    expenseList.appendChild(tr);
  });

  totalExpensesDiv.textContent = "Total Expenses: ₹" + calculateTotal(filtered);
}

//Form Submit 
expenseForm.addEventListener("submit", e => {
  e.preventDefault();
  const amount = amountInput.value.trim();
  const category = categoryInput.value;
  const date = dateInput.value;
  const notes = notesInput.value.trim();

  if (!amount || !category) {
    alert("Amount and Category are required");
    return;
  }

  expenses.push({ amount, category, date, notes });
  saveExpenses();
  renderExpenses();
  expenseForm.reset();
});

// Enter key quick submit
[amountInput, categoryInput, dateInput, notesInput].forEach(el => {
  el.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      expenseForm.dispatchEvent(new Event("submit"));
    }
  });
});

// Event delegation for Edit/Delete
expenseList.addEventListener("click", e => {
  const idx = e.target.dataset.index;
  if (e.target.classList.contains("delete-btn")) {
    expenses.splice(idx, 1);
    saveExpenses();
    renderExpenses();
  }

  if (e.target.classList.contains("edit-btn")) {
    const tr = e.target.closest("tr");
    const expense = expenses[idx];
    tr.innerHTML = `
      <td><input class="edit-input amount" value="${expense.amount}"></td>
      <td>
        <select class="edit-input category">
          <option value="Food" ${expense.category==="Food"?"selected":""}>Food</option>
          <option value="Transport" ${expense.category==="Transport"?"selected":""}>Transport</option>
          <option value="Shopping" ${expense.category==="Shopping"?"selected":""}>Shopping</option>
          <option value="Bills" ${expense.category==="Bills"?"selected":""}>Bills</option>
          <option value="Other" ${expense.category==="Other"?"selected":""}>Other</option>
        </select>
      </td>
      <td><input class="edit-input date" type="date" value="${expense.date}"></td>
      <td><input class="edit-input notes" value="${expense.notes}"></td>
      <td>
        <button class="save-btn" data-index="${idx}">Save</button>
        <button class="cancel-btn">Cancel</button>
      </td>
    `;
  }

  if (e.target.classList.contains("save-btn")) {
    const tr = e.target.closest("tr");
    expenses[idx] = {
      amount: tr.querySelector(".amount").value,
      category: tr.querySelector(".category").value,
      date: tr.querySelector(".date").value,
      notes: tr.querySelector(".notes").value
    };
    saveExpenses();
    renderExpenses();
  }

  if (e.target.classList.contains("cancel-btn")) {
    renderExpenses();
  }
});

//  Filters 
filterCategory.addEventListener("change", () => {
  currentFilter.category = filterCategory.value;
  saveFilter();
  renderExpenses();
});
filterDate.addEventListener("change", () => {
  currentFilter.date = filterDate.value;
  saveFilter();
  renderExpenses();
});

// Initial render
renderExpenses();
