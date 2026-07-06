const STORAGE_KEY = "nrolled-leave-state-v1";

const employees = [
  { id: "emp-101", name: "Aarav Sharma", role: "Product Designer" },
  { id: "emp-102", name: "Mia Chen", role: "Frontend Engineer" },
  { id: "emp-103", name: "Noah Patel", role: "Payroll Analyst" }
];

const leaveTypes = {
  annual: "Annual Leave",
  sick: "Sick Leave",
  casual: "Casual Leave"
};

const defaultState = {
  balances: {
    "emp-101": { annual: 12, sick: 8, casual: 4 },
    "emp-102": { annual: 10, sick: 7, casual: 5 },
    "emp-103": { annual: 14, sick: 6, casual: 3 }
  },
  requests: [
    {
      id: "REQ-1001",
      employeeId: "emp-102",
      type: "annual",
      startDate: "2026-07-14",
      endDate: "2026-07-16",
      days: 3,
      reason: "Family travel planned in advance.",
      status: "pending",
      createdAt: "2026-07-04T09:00:00.000Z"
    },
    {
      id: "REQ-1002",
      employeeId: "emp-103",
      type: "sick",
      startDate: "2026-07-02",
      endDate: "2026-07-02",
      days: 1,
      reason: "Medical appointment.",
      status: "approved",
      createdAt: "2026-07-01T16:30:00.000Z"
    }
  ],
  notifications: [
    "REQ-1002 was approved and the leave balance was updated.",
    "REQ-1001 is waiting for admin review."
  ]
};

let state = loadState();

const employeeSelect = document.querySelector("#employeeSelect");
const leaveTypeSelect = document.querySelector("#leaveTypeSelect");
const startDateInput = document.querySelector("#startDateInput");
const endDateInput = document.querySelector("#endDateInput");
const reasonInput = document.querySelector("#reasonInput");
const formFeedback = document.querySelector("#formFeedback");
const balanceGrid = document.querySelector("#balanceGrid");
const metricRow = document.querySelector("#metricRow");
const requestList = document.querySelector("#requestList");
const noticeList = document.querySelector("#noticeList");
const statusFilter = document.querySelector("#statusFilter");
const resetDemoButton = document.querySelector("#resetDemoButton");
const leaveForm = document.querySelector("#leaveForm");

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return structuredClone(defaultState);
  }

  try {
    return JSON.parse(saved);
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

function getEmployee(employeeId) {
  return employees.find((employee) => employee.id === employeeId);
}

function getSelectedEmployeeId() {
  return employeeSelect.value || employees[0].id;
}

function calculateDays(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const diff = end.getTime() - start.getTime();
  return Math.floor(diff / 86_400_000) + 1;
}

function makeRequestId() {
  const nextNumber = state.requests.length + 1001;
  return `REQ-${nextNumber}`;
}

function addNotification(message) {
  state.notifications = [message, ...state.notifications].slice(0, 5);
}

function renderEmployeeOptions() {
  employeeSelect.innerHTML = employees
    .map((employee) => `<option value="${employee.id}">${employee.name} - ${employee.role}</option>`)
    .join("");
}

function renderBalances() {
  const employeeId = getSelectedEmployeeId();
  const balances = state.balances[employeeId];

  balanceGrid.innerHTML = Object.entries(balances)
    .map(([type, value]) => `
      <article class="balance-card">
        <div class="balance-value">${value}</div>
        <p class="balance-label">${leaveTypes[type]}</p>
      </article>
    `)
    .join("");
}

function renderMetrics() {
  const counts = state.requests.reduce(
    (totals, request) => {
      totals[request.status] += 1;
      totals.all += 1;
      return totals;
    },
    { all: 0, pending: 0, approved: 0, rejected: 0 }
  );

  const metrics = [
    ["Total", counts.all],
    ["Pending", counts.pending],
    ["Approved", counts.approved],
    ["Rejected", counts.rejected]
  ];

  metricRow.innerHTML = metrics
    .map(([label, value]) => `
      <article class="metric-card">
        <div class="metric-value">${value}</div>
        <p class="metric-label">${label} Requests</p>
      </article>
    `)
    .join("");
}

function renderNotifications() {
  if (!state.notifications.length) {
    noticeList.innerHTML = "<li>No notifications yet.</li>";
    return;
  }

  noticeList.innerHTML = state.notifications.map((message) => `<li>${message}</li>`).join("");
}

function renderRequests() {
  const filter = statusFilter.value;
  const visibleRequests = state.requests
    .filter((request) => filter === "all" || request.status === filter)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (!visibleRequests.length) {
    requestList.innerHTML = '<p class="empty-state">No requests match this view.</p>';
    return;
  }

  requestList.innerHTML = visibleRequests.map(renderRequestCard).join("");
}

function renderRequestCard(request) {
  const employee = getEmployee(request.employeeId);
  const actions = request.status === "pending"
    ? `
      <div class="request-actions">
        <button class="action-button" type="button" data-action="approve" data-id="${request.id}">Approve</button>
        <button class="action-button reject" type="button" data-action="reject" data-id="${request.id}">Reject</button>
      </div>
    `
    : "";

  return `
    <article class="request-card">
      <div class="request-topline">
        <div>
          <h3>${employee.name}</h3>
          <div class="request-meta">
            <span>${leaveTypes[request.type]}</span>
            <span>${formatDate(request.startDate)} - ${formatDate(request.endDate)}</span>
            <span>${request.days} day${request.days === 1 ? "" : "s"}</span>
          </div>
        </div>
        <span class="status-pill status-${request.status}">${request.status}</span>
      </div>
      <p class="request-reason">${request.reason}</p>
      ${actions}
    </article>
  `;
}

function render() {
  renderBalances();
  renderMetrics();
  renderNotifications();
  renderRequests();
}

function validateRequest(employeeId, type, startDate, endDate) {
  const days = calculateDays(startDate, endDate);
  const balance = state.balances[employeeId][type];

  if (Number.isNaN(days) || days < 1) {
    return { ok: false, message: "End date must be the same as or after start date." };
  }

  if (days > balance) {
    return { ok: false, message: `Insufficient balance. Available ${leaveTypes[type]}: ${balance} day${balance === 1 ? "" : "s"}.` };
  }

  return { ok: true, days };
}

function handleSubmit(event) {
  event.preventDefault();

  const employeeId = employeeSelect.value;
  const type = leaveTypeSelect.value;
  const startDate = startDateInput.value;
  const endDate = endDateInput.value;
  const reason = reasonInput.value.trim();
  const validation = validateRequest(employeeId, type, startDate, endDate);

  if (!validation.ok) {
    formFeedback.textContent = validation.message;
    return;
  }

  const request = {
    id: makeRequestId(),
    employeeId,
    type,
    startDate,
    endDate,
    days: validation.days,
    reason,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  state.requests.push(request);
  addNotification(`${request.id} was submitted by ${getEmployee(employeeId).name}.`);
  saveState();
  leaveForm.reset();
  employeeSelect.value = employeeId;
  formFeedback.textContent = "Request submitted for admin review.";
  render();
}

function handleAdminAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const request = state.requests.find((item) => item.id === button.dataset.id);
  if (!request || request.status !== "pending") {
    return;
  }

  const employee = getEmployee(request.employeeId);
  if (button.dataset.action === "approve") {
    state.balances[request.employeeId][request.type] -= request.days;
    request.status = "approved";
    addNotification(`${request.id} was approved for ${employee.name}.`);
  } else {
    request.status = "rejected";
    addNotification(`${request.id} was rejected for ${employee.name}.`);
  }

  saveState();
  render();
}

function resetDemo() {
  state = structuredClone(defaultState);
  saveState();
  leaveForm.reset();
  formFeedback.textContent = "";
  render();
}

function setMinimumDates() {
  const today = new Date().toISOString().slice(0, 10);
  startDateInput.min = today;
  endDateInput.min = today;
}

renderEmployeeOptions();
setMinimumDates();
render();

employeeSelect.addEventListener("change", renderBalances);
statusFilter.addEventListener("change", renderRequests);
requestList.addEventListener("click", handleAdminAction);
leaveForm.addEventListener("submit", handleSubmit);
resetDemoButton.addEventListener("click", resetDemo);
startDateInput.addEventListener("change", () => {
  endDateInput.min = startDateInput.value || new Date().toISOString().slice(0, 10);
});
