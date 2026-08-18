const express = require("express");
const crypto = require("crypto");

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

// FlashTopup credentials MUST be stored as server secrets.
// Never put the API key in index.html or app.js.
const FLASH_BASE_URL =
  process.env.FLASH_BASE_URL ||
  "https://api.flashtopup.com/api/reseller/v2";


// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    service: "Kamkara Backend",
    status: "online"
  });
});


// Generate a unique order reference
function createReferenceId() {
  return "KAM-" +
    Date.now() +
    "-" +
    crypto.randomBytes(4).toString("hex").toUpperCase();
}


// Player verification
app.post("/api/check-id", async (req, res) => {
  try {
    const { user_id, server_id } = req.body;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: "Player ID is required"
      });
    }

    if (!process.env.FLASH_API_ID || !process.env.FLASH_API_KEY) {
      return res.status(503).json({
        success: false,
        message: "FlashTopup API is not configured yet"
      });
    }

    // FlashTopup HMAC request signing will be added here
    // after the exact signing example from their documentation
    // is configured.

    return res.json({
      success: false,
      message: "API connection is ready for configuration"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});


// Create recharge order
app.post("/api/order", async (req, res) => {
  try {
    const {
      service_code,
      user_id,
      server_id,
      quantity = 1
    } = req.body;

    if (!service_code || !user_id) {
      return res.status(400).json({
        success: false,
        message: "service_code and user_id are required"
      });
    }

    if (!process.env.FLASH_API_ID || !process.env.FLASH_API_KEY) {
      return res.status(503).json({
        success: false,
        message: "FlashTopup API is not configured yet"
      });
    }

    const reference_id = createReferenceId();

    // FlashTopup order request will be connected here.
    // Credentials remain server-side.

    res.json({
      success: true,
      reference_id,
      status: "pending"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to create order"
    });
  }
});


// Order status
app.get("/api/order/:reference_id", (req, res) => {
  res.json({
    success: true,
    reference_id: req.params.reference_id,
    status: "pending"
  });
});


// FlashTopup webhook
app.post("/api/webhook/flashtopup", (req, res) => {
  console.log("FlashTopup webhook received:", req.body);

  // We'll add webhook signature verification here
  // before accepting real order-status updates.

  res.json({
    success: true
  });
});


app.listen(PORT, "0.0.0.0", () => {
  console.log(`Kamkara backend running on port ${PORT}`);
});