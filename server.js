
const express = require("express");
const path = require("path");
require("dotenv").config();
const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || path.join(__dirname, "firebase-service-account.json");
const serviceAccount = require(serviceAccountPath);

initializeApp({
    credential: cert(serviceAccount)
});

const db = getFirestore();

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


app.get("/api/orders", async (req, res) => {
    try {
        const snapshot = await db.collection("orders")
            .orderBy("createdAt", "desc")
            .get();

        const orders = snapshot.docs.map(doc => {
            const data = doc.data();

            return {
                ...data,
                id: data.id || doc.id,
                items: Array.isArray(data.items)
                    ? data.items.map(item => ({
                        ...item,
                        quantity: item.quantity ?? data.quantity ?? 1,
                        price: item.price ?? data.price ?? 0
                    }))
                    : []
            };
        });

        res.json({
            success: true,
            orders: orders
        });

    } catch (error) {
        console.error("Firebase fetch error:", error);

        res.status(500).json({
            success: false,
            message: "Could not fetch orders from Firebase."
        });
    }
});

// Save New Order in Firebase
app.post("/api/orders", async (req, res) => {
    try {
        const newOrder = {
            id: Date.now(),
            tableNumber: req.body.tableNumber || "Not specified",
            items: req.body.items,
            total: req.body.total,
            status: "Pending",
            createdAt: new Date()
        };

        await db.collection("orders")
            .doc(String(newOrder.id))
            .set(newOrder);
            // Send WhatsApp notification
// Send WhatsApp notification
try {
    const whatsappResponse = await fetch(
        `https://graph.facebook.com/v25.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messaging_product: "whatsapp",
                to: process.env.WHATSAPP_RECIPIENT_NUMBER,
                type: "template",
                template: {
                    name: "hello_world",
                    language: {
                        code: "en_US"
                    }
                }
            })
        }
    );

    const whatsappResult = await whatsappResponse.json();

    console.log("WhatsApp API response:", whatsappResult);

} catch (error) {
    console.error("WhatsApp notification error:", error);
}

        res.json({
            success: true,
            message: "Order saved successfully!",
            order: newOrder
        });

    } catch (error) {
        console.error("Firebase order error:", error);
        res.status(500).json({
            success: false,
            message: "Could not save order."
        });
    }
});
// Update Order Status in Firebase
app.patch("/api/orders/:id/status", async (req, res) => {
    try {
        const orderId = req.params.id;
        const { status } = req.body;

        if (!["Accepted", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        const orderRef = db.collection("orders").doc(orderId);
        const orderDoc = await orderRef.get();

        if (!orderDoc.exists) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        await orderRef.update({ status });

        res.json({
            success: true,
            message: "Order status updated!"
        });

    } catch (error) {
        console.error("Status update error:", error);
        res.status(500).json({
            success: false,
            message: "Could not update order status."
        });
    }
});
// Start Server
const server = app.listen(PORT, "0.0.0.0", () => {
    console.log("Smart QR Hotel server is running!");
    console.log(`http://localhost:${PORT}`);
});

server.on("close", () => {
    console.log("SERVER CLOSED!");
});

server.on("error", (error) => {
    console.error("SERVER ERROR:", error);
});