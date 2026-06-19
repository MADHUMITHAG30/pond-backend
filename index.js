// 1. Import toolkits
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// 2. Initialize web server engine
const app = express();

// 3. Security & Message configuration
app.use(cors()); 
app.use(express.json()); // Lets server read JSON boxes from hardware
app.post("/api/upload", (req, res) => {
    console.log("Data received from frontend!");

    res.json({
        success: true,
        message: "Data received successfully"
    });
});

// 4. Connect to your Cloud Storage
// CRITICAL: Replace this line with YOUR actual MongoDB link from Phase 2!
const databaseConnectionLink = "mongodb+srv://Whitebeard:Whitebeard123@cluster0.u9vrhkf.mongodb.net/?appName=Cluster0";
mongoose.connect(databaseConnectionLink)
  .then(() => console.log("🔒 Success: Connected to MongoDB Cloud Database!"))
  .catch((err) => console.error("❌ Database connection failed:", err));

// 5. Data Rules Blueprint (Strictly for our 3 sensors)
const pondDataSchema = new mongoose.Schema({
  ph: Number,
  temperature: Number, 
  turbidity: Number,
  timestamp: { type: Date, default: Date.now } // Automatically saves date and time
});

const WaterLog = mongoose.model('WaterLog', pondDataSchema);

// 6. INGESTION GATEWAY: For the ESP32 to upload data
app.post('/api/upload', async (req, res) => {
  try {
    const { ph, temperature, turbidity } = req.body;
    const newLogEntry = new WaterLog({ ph, temperature, turbidity });
    await newLogEntry.save(); // Saves it to the cloud

    console.log(`📥 [DATA RECEIVED] Saved -> pH: ${ph} | Temp: ${temperature}°C | Turbidity: ${turbidity} NTU`);
    return res.status(200).json({ status: "Success", message: "Log saved securely." });
  } catch (error) {
    return res.status(500).json({ error: "Storage error." });
  }
});

// 7. EGRESS GATEWAY: For the React Dashboard to pull history logs
app.get('/api/history', async (req, res) => {
  try {
    const historyLogs = await WaterLog.find().sort({ timestamp: -1 }).limit(10);
    return res.status(200).json(historyLogs);
  } catch (error) {
    return res.status(500).json({ error: "Retrieval error." });
  }
});

// 8. Tell the server to listen on Port 5000
app.listen(5000, () => {
  console.log("🚀 Your Backend Engine is running live on Port 5000!");
});