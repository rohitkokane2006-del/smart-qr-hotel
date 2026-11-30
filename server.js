
const express = require("express");
const path = require("path");
require("dotenv").config();
const admin = require("firebase-admin");

const serviceAccount = require("./firebase-service-account.json");

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const app = express();
const PORT = 3000;

let orders = [];
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Test API
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Smart QR Hotel Server is running!"
    });
});

app.post("/api/orders", (req, res) => {

  const newOrder = {
    id: Date.now(),
    tableNumber: req.body.tableNumber || "Not specified",
    items: req.body.items,
    total: req.body.total,
    status: "Pending",
    createdAt: new Date()
};

    orders.push(newOrder);

    res.json({
        success: true,
        message: "Order received successfully!",
        order: newOrder
    });
});

app.get("/api/orders", (req, res) => {
    res.json({
        success: true,
        orders: orders
    });

});

// Update Order Status
app.patch("/api/orders/:id/status", (req, res) => {
    const orderId = req.params.id;
    const { status } = req.body;

    const order = orders.find(
        item => String(item.id) === orderId
    );

    if (!order) {
        return res.status(404).json({
            success: false,
            message: "Order not found"
        });
    }

    if (!["Accepted", "Rejected"].includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid order status"
        });
    }

    order.status = status;

    res.json({
        success: true,
        message: "Order status updated!",
        order: order
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
