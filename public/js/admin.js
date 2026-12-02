
async function loadOrders() {
    const container = document.getElementById("orders-container");

    try {
        const response = await fetch("/api/orders");
        const result = await response.json();

        if (result.success && result.orders.length > 0) {
            container.innerHTML = "";

            result.orders.forEach(order => {
                container.innerHTML += `
                    <div class="order-card">


                        <h3>Order ID: ${order.id}</h3>
                        <p>Table Number: ${order.tableNumber || "Not specified"}</p>

                       <p>Status: ${order.status}</p>

                        <h4>🍽️ Ordered Items:</h4>

                        ${
                            Array.isArray(order.items)
                            ? order.items.map(item => `
                                <p>
                                    ${item.name} × ${item.quantity}
                                    — ₹${item.price} each
                                </p>
                            `).join("")
                            : "<p>Item details unavailable</p>"
                        }

                        <h3>Total: ₹${order.total}</h3>
                        <button onclick="generateBill('${order.id}')">
    🧾 Generate Bill
</button>
                        
                        ${
                            order.status === "Pending"
                            ? `
                                <button onclick="updateOrderStatus('${order.id}', 'Accepted')">
                                    Accept Order
                                </button>

                                <button onclick="updateOrderStatus('${order.id}', 'Rejected')">
                                    Reject Order
                                </button>
                            `
                            : ""
                        }

                    </div>
                `;
            });
                        // Preserve search and status filters after refresh
            const searchValue = document
                .getElementById("orderSearch")
                .value.toLowerCase()
                .trim();

            const selectedStatus =
                document.getElementById("statusFilter").value;

            container.querySelectorAll(".order-card").forEach(card => {
                const orderText = card.innerText.toLowerCase();

                const matchesSearch =
                    orderText.includes(searchValue);

                const matchesStatus =
                    selectedStatus === "All" ||
                    orderText.includes("status: " + selectedStatus.toLowerCase());

                card.style.display =
                    matchesSearch && matchesStatus ? "" : "none";
            });

        } else {
            container.innerHTML = "<p>No orders found.</p>";
        }

    } catch (error) {
        container.innerHTML = "<p>Unable to load orders.</p>";
        console.error(error);
    }
}


// Load orders initially
loadOrders();

// Refresh orders every 10 seconds
setInterval(loadOrders, 10000);


// Accept or Reject Order
async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(`/api/orders/${orderId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: status })
        });

        const result = await response.json();

        if (result.success) {
            alert("Order " + status + " successfully!");
            loadOrders();
        } else {
            alert("Failed to update order status.");
        }

    } catch (error) {
        console.error(error);
        alert("Server connection failed.");
    }
}

async function generateBill(orderId) {
    try {
        const response = await fetch("/api/orders");
        const result = await response.json();

        const order = result.orders.find(
            item => String(item.id) === String(orderId)
        );

        if (!order) {
            alert("Order not found!");
            return;
        }

        const billWindow = window.open("", "_blank");

        if (!billWindow) {
            alert("Please allow pop-ups in your browser.");
            return;
        }

        const itemsHTML = order.items.map(item => `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>₹${item.price}</td>
                <td>₹${item.price * item.quantity}</td>
            </tr>
        `).join("");

        billWindow.document.write(`
            <html>
            <head>
                <title>Smart QR Hotel - Bill</title>
                <style>
                    body {
                        font-family: Arial;
                        padding: 30px;
                    }
                    h1, h2 { text-align: center; }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                    }
                    th, td {
                        border: 1px solid #ccc;
                        padding: 10px;
                        text-align: left;
                    }
                    .total { text-align: right; }
                    @media print {
                        button { display: none; }
                    }
                </style>
            </head>
            <body>
                <h1>SMART QR HOTEL</h1>
                <h2>Customer Bill</h2>
                <p>Order ID: ${order.id}</p>
                <p>Table Number: ${order.tableNumber}</p>
                <p>Status: ${order.status}</p>

                <table>
                    <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Amount</th>
                    </tr>
                    ${itemsHTML}
                </table>

                <h2 class="total">Total: ₹${order.total}</h2>
                <p style="text-align:center">
                    Thank you for visiting Smart QR Hotel!
                </p>
                <button onclick="window.print()">Print / Save as PDF</button>
            </body>
            </html>
        `);

        billWindow.document.close();

    } catch (error) {
        console.error(error);
        alert("Unable to generate bill.");
    }
}


function applyOrderFilters() {
    const searchValue = document
        .getElementById("orderSearch")
        .value.toLowerCase()
        .trim();

    const selectedStatus =
        document.getElementById("statusFilter").value;

    document.querySelectorAll(".order-card").forEach(card => {
        const orderText = card.innerText.toLowerCase();

        const matchesSearch = orderText.includes(searchValue);
        const matchesStatus =
            selectedStatus === "All" ||
            orderText.includes("status: " + selectedStatus.toLowerCase());

        card.style.display =
            matchesSearch && matchesStatus ? "" : "none";
    });
}

function searchOrders() {
    applyOrderFilters();
}

function filterOrders() {
    applyOrderFilters();
}
