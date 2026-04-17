const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// LDR Response Model (Nonlinear)
function simulateLDRResponse(lightIntensity) {
  // LDR follows approximately: R = k / I^n (inverse relationship)
  // Where R is resistance, I is light intensity, k is constant, n is power factor
  const k = 10000; // Sensitivity constant
  const n = 0.8; // Power factor for LDR
  
  const resistance = k / Math.pow(lightIntensity + 1, n);
  const maxResistance = k; // At 0 light
  const minResistance = k / Math.pow(100, n); // At 100 light
  
  // Voltage divider: Vout = Vin * R2 / (R1 + R2)
  const Vin = 5; // Supply voltage
  const R1 = 10000; // Fixed resistor (10k ohm)
  const Vout = (Vin * resistance) / (R1 + resistance);
  
  // Normalize to 0-100 for display
  const normalizedVoltage = (Vout / Vin) * 100;
  
  return {
    voltage: parseFloat(normalizedVoltage.toFixed(2)),
    resistance: parseFloat(resistance.toFixed(2)),
    current: parseFloat((Vin / (R1 + resistance)).toFixed(6))
  };
}

// Photodiode Response Model (Linear)
function simulatePhotodiodeResponse(lightIntensity) {
  // Photodiode: I_photo = responsivity * light_intensity * area
  // Responsivity ≈ 0.5-0.7 A/W for typical photodiode
  const responsivity = 0.6; // A/W at λ = 850nm
  const photoCurrentMax = responsivity * lightIntensity * 0.01; // mA
  
  // Transimpedance amplifier output: Vout = -I_photo * R_feedback
  const Rfeedback = 100000; // 100k ohm feedback resistor
  const Vout = -photoCurrentMax * Rfeedback / 1000; // Convert to voltage
  
  // Normalize to 0-100
  const maxVoltage = (responsivity * 100 * Rfeedback * 0.01) / 1000;
  const normalizedVoltage = (Math.abs(Vout) / maxVoltage) * 100;
  
  return {
    voltage: parseFloat(normalizedVoltage.toFixed(2)),
    photocurrent: parseFloat(photoCurrentMax.toFixed(6)),
    responsivity: responsivity
  };
}

// API Endpoint: Get sensor responses
app.post('/api/simulate', (req, res) => {
  const { lightIntensity } = req.body;
  
  if (lightIntensity === undefined || lightIntensity < 0 || lightIntensity > 100) {
    return res.status(400).json({ error: 'Light intensity must be between 0 and 100' });
  }
  
  const ldrResponse = simulateLDRResponse(lightIntensity);
  const photodiodeResponse = simulatePhotodiodeResponse(lightIntensity);
  
  res.json({
    timestamp: new Date().toISOString(),
    lightIntensity: parseFloat(lightIntensity.toFixed(2)),
    ldr: ldrResponse,
    photodiode: photodiodeResponse
  });
});

// API Endpoint: Batch data generation
app.get('/api/batch-data', (req, res) => {
  const data = [];
  
  for (let i = 0; i <= 100; i += 5) {
    const ldrResponse = simulateLDRResponse(i);
    const photodiodeResponse = simulatePhotodiodeResponse(i);
    
    data.push({
      lightIntensity: i,
      ldrVoltage: ldrResponse.voltage,
      photodiodeVoltage: photodiodeResponse.voltage
    });
  }
  
  res.json(data);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Virtual Lab Server running at http://localhost:${PORT}`);
  console.log('Press Ctrl+C to stop the server');
});