let trips = [
    {
      id: 1,
      name: "Florianópolis",
      type: "lazer",
      destination: "Florianópolis, SC",
      startDate: "2026-09-14",
      endDate: "2026-09-26",
      budget: 3400,
      spent: 2138,
      status: "active",
      description: "Férias de verão com praia e turismo"
    },
    {
      id: 2,
      name: "São Paulo - Conferência",
      type: "negocios",
      destination: "São Paulo, SP",
      startDate: "2026-10-05",
      endDate: "2026-10-07",
      budget: 2000,
      spent: 0,
      status: "active",
      description: "Conferência de tecnologia"
    }
  ];
  
  let currentFilter = "all";
  
  function renderTrips() {
    const container = document.getElementById("tripsContainer");
    container.innerHTML = "";
  
    const filtered = trips.filter((trip) => {
      if (currentFilter === "all") return true;
      return trip.status === currentFilter;
    });
  
    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--muted);">
          <p>Nenhuma viagem encontrada</p>
        </div>
      `;
      return;
    }
  
    filtered.forEach((trip) => {
      const days = Math.ceil(
        (new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24)
      );
      const percentage = Math.min((trip.spent / trip.budget) * 100, 100);
  
      const card = document.createElement("div");
      card.className = "trip-card";
      card.innerHTML = `
        <div class="trip-header">
          <h3 class="trip-title">${trip.name}</h3>
          <div>
            <span class="trip-type ${trip.type}">${trip.type === "lazer" ? "🏖️ Lazer" : "💼 Negócios"}</span>
            <span class="trip-status ${trip.status}">
              ${trip.status === "active" ? "Ativa" : trip.status === "completed" ? "✓ Concluída" : "✗ Cancelada"}
            </span>
          </div>
        </div>
  
        <div class="trip-info">
          <div class="trip-info-row">
            📍 <strong>${trip.destination}</strong>
          </div>
          <div class="trip-info-row">
            📅 ${new Date(trip.startDate).toLocaleDateString("pt-BR")} - ${new Date(trip.endDate).toLocaleDateString("pt-BR")} (${days} dias)
          </div>
        </div>
  
        <div class="budget-display">
          <span class="budget-label">Orçamento: R$ ${trip.budget.toFixed(2)}</span>
          <span class="budget-value">R$ ${trip.spent.toFixed(2)} / R$ ${trip.budget.toFixed(2)}</span>
          <div style="background: #edf1f7; height: 8px; border-radius: 999px; margin-top: 10px; overflow: hidden;">
            <div style="background: linear-gradient(90deg, var(--primary), var(--secondary)); height: 100%; width: ${percentage}%;"></div>
          </div>
          <small style="color: var(--muted); display: block; margin-top: 8px;">
            ${Math.round(percentage)}% do orçamento gasto
          </small>
        </div>
  
        <div class="trip-actions">
          <button class="action-btn" onclick="editTrip(${trip.id})">✏️ Editar</button>
          <button class="action-btn" onclick="detailsTrip(${trip.id})">👁️ Ver</button>
          <button class="action-btn danger" onclick="cancelTrip(${trip.id})">✗ Cancelar</button>
        </div>
      `;
  
      container.appendChild(card);
    });
  }
  
  function openNewTripModal() {
    document.getElementById("tripForm").reset();
    document.getElementById("modalTitle").textContent = "Nova Viagem";
    document.getElementById("tripModal").classList.add("active");
  }
  
  function closeModal() {
    document.getElementById("tripModal").classList.remove("active");
  }
  
  function closeEditModal() {
    document.getElementById("editModal").classList.remove("active");
  }
  
  document.getElementById("tripForm").addEventListener("submit", (e) => {
    e.preventDefault();
  
    const newTrip = {
      id: Math.max(...trips.map((t) => t.id), 0) + 1,
      name: document.getElementById("tripName").value,
      type: document.getElementById("tripType").value,
      destination: document.getElementById("destination").value,
      startDate: document.getElementById("startDate").value,
      endDate: document.getElementById("endDate").value,
      budget: parseFloat(document.getElementById("budget").value),
      spent: 0,
      status: "active",
      description: document.getElementById("description").value
    };
  
    trips.push(newTrip);
    renderTrips();
    closeModal();
  });
  
  document.getElementById("editForm").addEventListener("submit", (e) => {
    e.preventDefault();
  
    const tripId = parseInt(document.getElementById("editForm").dataset.tripId);
    const trip = trips.find((t) => t.id === tripId);
  
    if (trip) {
      trip.name = document.getElementById("editTripName").value;
      trip.type = document.getElementById("editTripType").value;
      trip.destination = document.getElementById("editDestination").value;
      trip.budget = parseFloat(document.getElementById("editBudget").value);
  
      renderTrips();
      closeEditModal();
    }
  });
  
  function editTrip(id) {
    const trip = trips.find((t) => t.id === id);
  
    if (trip && trip.status !== "cancelled") {
      document.getElementById("editTripName").value = trip.name;
      document.getElementById("editTripType").value = trip.type;
      document.getElementById("editDestination").value = trip.destination;
      document.getElementById("editBudget").value = trip.budget;
      document.getElementById("editForm").dataset.tripId = id;
      document.getElementById("editModal").classList.add("active");
    }
  }
  
  function detailsTrip(id) {
    const trip = trips.find((t) => t.id === id);
    if (trip) {
      alert(`${trip.name}\n${trip.destination}\n${trip.startDate} - ${trip.endDate}\nOrçamento: R$ ${trip.budget.toFixed(2)}`);
    }
  }
  
  function cancelTrip(id) {
    if (confirm("Tem certeza que deseja cancelar esta viagem?")) {
      const trip = trips.find((t) => t.id === id);
      if (trip) {
        trip.status = "cancelled";
        renderTrips();
      }
    }
  }
  
  function filterTrips(filter) {
    currentFilter = filter;
  
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.classList.remove("active");
    });
    event.target.classList.add("active");
  
    renderTrips();
  }
  
  renderTrips();