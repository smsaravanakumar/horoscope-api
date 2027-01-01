const express = require("express");
const cors = require("cors");
require("dotenv").config();

const horoscopeRoutes = require("./routes/horoscope");
const karmaAnalysisRoutes = require("./routes/karmaAnalysis");
const marriageAnalysisRoutes = require("./routes/marriageAnalysis");
const marriageMatchingRoutes = require("./routes/marriageMatching");
const marriageImageNadiRulesRoutes = require("./routes/marriageImageNadiRules");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Horoscope API is running",
  });
});

app.use("/api/horoscope", horoscopeRoutes);
app.use("/api/horoscope/karma-analysis", karmaAnalysisRoutes);
app.use("/api/horoscope/marriage-analysis", marriageAnalysisRoutes);
app.use("/api/horoscope/marriage-matching", marriageMatchingRoutes);
app.use("/api/horoscope/marriage-nadi-image", marriageImageNadiRulesRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Horoscope API running on port ${PORT}`);
});