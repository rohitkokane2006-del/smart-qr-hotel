let cart = [];
const receptionNumber = "918830966779";

function addToCart(name, price) {
    
cart.push({
    name: name,
    price: price,
    quantity: 1
});


    showCart();
}

function updateQuantity(index, change) {
    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    showCart();
}

function showCart() {
    let total = 0;
    let message = "<h2>🛒 Your Shopping Cart</h2>";

    cart.forEach((item, index) => {
        message += `
            <p>
                ${index + 1}. ${item.name} - ₹${item.price}
                <button onclick="updateQuantity(${index}, -1)">-</button>
                ${item.quantity}
                <button onclick="updateQuantity(${index}, 1)">+</button>
            </p>
        `;

        total += item.price * item.quantity;
    });

    message += `<h3>Total Amount: ₹${total}</h3>`;

    document.getElementById("cart").innerHTML = message;
}
async function placeOrder() {

    if (cart.length === 0) {
        alert("Your cart is empty! Please add food first.");
        return;
    }

    let total = 0;

cart.forEach(item => {
    total += item.price * item.quantity;
});

// Get table number from URL
const tableNumber =
    new URLSearchParams(window.location.search).get("table") || "Not specified";

// Create order
const order = {
    tableNumber: tableNumber,
    items: cart,
    total: total
};

console.log("Current URL:", window.location.href);
console.log("Table Number:", tableNumber);
console.log("Order Details:", order);

    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(order)
        });

        const result = await response.json();

        
if (result.success) {

    let whatsappMessage = `🍽️ SMART QR HOTEL - NEW ORDER\n\n`;

    whatsappMessage += `Order ID: ${result.order.id}\n`;
    whatsappMessage += `Table Number: ${result.order.tableNumber}\n\n`;
    whatsappMessage += `Ordered Items:\n`;

    result.order.items.forEach(item => {
        whatsappMessage += `${item.name} x ${item.quantity} = ₹${item.price * item.quantity}\n`;
    });

    whatsappMessage += `\nTotal Amount: ₹${result.order.total}`;

    const whatsappURL =
        `https://wa.me/${receptionNumber}?text=${encodeURIComponent(whatsappMessage)}`;

    window.open(whatsappURL, "_blank");

    alert("Order Placed Successfully!\nOrder ID: " + result.order.id);
monitorOrderStatus(result.order.id);
    cart = [];
    showCart();

} else {
    alert("Order could not be placed.");
}


    } catch (error) {
        alert("Server connection failed. Please try again.");
        console.error(error);
    }
}

async function monitorOrderStatus(orderId) {
    const statusCheck = setInterval(async () => {
        try {
            const response = await fetch("/api/orders");
            const data = await response.json();

            const currentOrder = data.orders.find(
                order => String(order.id) === String(orderId)
            );

            if (!currentOrder) return;

            if (currentOrder.status === "Accepted") {
                clearInterval(statusCheck);
                alert("Your Order Has Been Accepted! 🎉");
            }

            if (currentOrder.status === "Rejected") {
                clearInterval(statusCheck);
                alert("Sorry! Your Order Has Been Rejected.");
            }

        } catch (error) {
            console.error("Status check failed:", error);
        }
    }, 5000);
}
