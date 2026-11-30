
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

// Refresh orders every 5 seconds
setInterval(loadOrders, 5000);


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
