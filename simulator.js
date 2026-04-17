// Sensor Simulation Models
class SensorSimulator {
    constructor() {
        this.dataHistory = [];
        this.maxDataPoints = 100;
    }

    // LDR Simulation Model
    simulateLDR(lightIntensity) {
        const k = 10000; // Sensitivity constant
        const n = 0.8; // Power factor
        
        const resistance = k / Math.pow(lightIntensity + 1, n);
        const Vin = 5; // Supply voltage
        const R1 = 10000; // Fixed resistor
        const Vout = (Vin * resistance) / (R1 + resistance);
        const normalizedVoltage = (Vout / Vin) * 100;
        
        // Add some realistic noise
        const noise = (Math.random() - 0.5) * 0.5;
        
        return {
            voltage: Math.max(0, normalizedVoltage + noise),
            resistance: resistance,
            current: Vin / (R1 + resistance),
            rawResistance: k / Math.pow(Math.max(lightIntensity, 0.1), n)
        };
    }

    // Photodiode Simulation Model
    simulatePhotodiode(lightIntensity) {
        const responsivity = 0.6; // A/W
        const photoCurrentMax = responsivity * lightIntensity * 0.01; // mA
        const Rfeedback = 100000; // 100k ohm
        const Vout = -photoCurrentMax * Rfeedback / 1000;
        const maxVoltage = (responsivity * 100 * Rfeedback * 0.01) / 1000;
        const normalizedVoltage = (Math.abs(Vout) / maxVoltage) * 100;
        
        // Add some realistic noise
        const noise = (Math.random() - 0.5) * 0.2;
        
        return {
            voltage: Math.max(0, normalizedVoltage + noise),
            photocurrent: photoCurrentMax,
            responsivity: responsivity,
            darkCurrent: 0.001 * (Math.random() - 0.5) // nanoamps
        };
    }

    // Record data point
    recordData(lightIntensity, ldrData, photodiodeData) {
        const dataPoint = {
            timestamp: new Date().toISOString(),
            lightIntensity: lightIntensity,
            ldrVoltage: parseFloat(ldrData.voltage.toFixed(2)),
            ldrResistance: parseFloat(ldrData.resistance.toFixed(2)),
            ldrCurrent: parseFloat(ldrData.current.toFixed(6)),
            photodiodeVoltage: parseFloat(photodiodeData.voltage.toFixed(2)),
            photocurrent: parseFloat(photodiodeData.photocurrent.toFixed(6))
        };

        this.dataHistory.push(dataPoint);
        if (this.dataHistory.length > this.maxDataPoints) {
            this.dataHistory.shift();
        }

        return dataPoint;
    }

    // Get data history
    getDataHistory() {
        return this.dataHistory;
    }

    // Clear data
    clearData() {
        this.dataHistory = [];
    }

    // Generate batch data for analysis
    generateBatchData() {
        const batchData = [];
        for (let i = 0; i <= 100; i += 2) {
            const ldrData = this.simulateLDR(i);
            const photodiodeData = this.simulatePhotodiode(i);
            
            batchData.push({
                lightIntensity: i,
                ldrVoltage: parseFloat(ldrData.voltage.toFixed(2)),
                photodiodeVoltage: parseFloat(photodiodeData.voltage.toFixed(2))
            });
        }
        return batchData;
    }

    // Calculate sensitivity (dV/dI)
    calculateSensitivity(intensity) {
        const delta = 1;
        const data1 = this.simulateLDR(intensity - delta);
        const data2 = this.simulateLDR(intensity + delta);
        const ldrSensitivity = (data2.voltage - data1.voltage) / (2 * delta);

        const pdData1 = this.simulatePhotodiode(intensity - delta);
        const pdData2 = this.simulatePhotodiode(intensity + delta);
        const pdSensitivity = (pdData2.voltage - pdData1.voltage) / (2 * delta);

        return {
            ldrSensitivity: ldrSensitivity,
            photodiodeSensitivity: pdSensitivity
        };
    }

    // Calculate linearity error
    calculateLinearity() {
        const points = [];
        for (let i = 0; i <= 100; i += 10) {
            const ldrData = this.simulateLDR(i);
            const photodiodeData = this.simulatePhotodiode(i);
            points.push({
                intensity: i,
                ldrVoltage: ldrData.voltage,
                photodiodeVoltage: photodiodeData.voltage
            });
        }

        // Simple linear fit
        const linearFit = this.linearRegression(points);

        // Calculate R-squared
        const ldrR2 = this.calculateR2(points.map(p => p.intensity), points.map(p => p.ldrVoltage), linearFit.ldrSlope, linearFit.ldrIntercept);
        const pdR2 = this.calculateR2(points.map(p => p.intensity), points.map(p => p.photodiodeVoltage), linearFit.pdSlope, linearFit.pdIntercept);

        return {
            ldrR2: ldrR2,
            photodiodeR2: pdR2,
            ldrLinearity: ((1 - (1 - ldrR2)) * 100).toFixed(2),
            photodiodeLinearity: ((1 - (1 - pdR2)) * 100).toFixed(2)
        };
    }

    // Linear regression helper
    linearRegression(points) {
        const n = points.length;
        const sumX = points.reduce((sum, p) => sum + p.intensity, 0);
        const sumY_LDR = points.reduce((sum, p) => sum + p.ldrVoltage, 0);
        const sumY_PD = points.reduce((sum, p) => sum + p.photodiodeVoltage, 0);
        const sumXY_LDR = points.reduce((sum, p) => sum + (p.intensity * p.ldrVoltage), 0);
        const sumXY_PD = points.reduce((sum, p) => sum + (p.intensity * p.photodiodeVoltage), 0);
        const sumX2 = points.reduce((sum, p) => sum + (p.intensity * p.intensity), 0);

        const ldrSlope = (n * sumXY_LDR - sumX * sumY_LDR) / (n * sumX2 - sumX * sumX);
        const ldrIntercept = (sumY_LDR - ldrSlope * sumX) / n;
        const pdSlope = (n * sumXY_PD - sumX * sumY_PD) / (n * sumX2 - sumX * sumX);
        const pdIntercept = (sumY_PD - pdSlope * sumX) / n;

        return {
            ldrSlope: ldrSlope,
            ldrIntercept: ldrIntercept,
            pdSlope: pdSlope,
            pdIntercept: pdIntercept
        };
    }

    // Calculate R-squared
    calculateR2(x, y, slope, intercept) {
        const yMean = y.reduce((a, b) => a + b, 0) / y.length;
        const ssRes = y.reduce((sum, val, i) => sum + Math.pow(val - (slope * x[i] + intercept), 2), 0);
        const ssTot = y.reduce((sum, val) => sum + Math.pow(val - yMean, 2), 0);
        return 1 - (ssRes / ssTot);
    }
}

// Create global simulator instance
const simulator = new SensorSimulator();