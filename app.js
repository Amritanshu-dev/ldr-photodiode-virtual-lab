// Global variables
let comparisonChart = null;
let analysisChart = null;
let currentAnalysisType = 'voltage';
let collectedData = [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    updateSensorReadings();
});

function initializeApp() {
    // Theme toggle
    const themeBtn = document.getElementById('themeBtn');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (prefersDark || localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        themeBtn.textContent = '☀️ Light';
    }

    themeBtn.addEventListener('click', toggleTheme);

    // Light intensity slider
    const slider = document.getElementById('lightIntensity');
    slider.addEventListener('input', (e) => {
        updateSensorReadings(e.target.value);
    });

    // Initialize charts
    initializeCharts();

    // Load initial batch data
    loadBatchData();
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const themeBtn = document.getElementById('themeBtn');
    
    if (document.body.classList.contains('dark-mode')) {
        themeBtn.textContent = '☀️ Light';
        localStorage.setItem('theme', 'dark');
    } else {
        themeBtn.textContent = '🌙 Dark';
        localStorage.setItem('theme', 'light');
    }
}

function updateSensorReadings(intensity = 50) {
    const slider = document.getElementById('lightIntensity');
    intensity = intensity || slider.value;
    slider.value = intensity;

    // Update display
    document.getElementById('intensityValue').textContent = intensity;

    // Get sensor data
    const ldrData = simulator.simulateLDR(intensity);
    const photodiodeData = simulator.simulatePhotodiode(intensity);

    // Update LDR display
    document.getElementById('ldrVoltage').textContent = ldrData.voltage.toFixed(2);
    document.getElementById('ldrResistance').textContent = ldrData.resistance.toFixed(2);
    document.getElementById('ldrCurrent').textContent = ldrData.current.toFixed(6);

    // Update Photodiode display
    document.getElementById('photodiodeVoltage').textContent = photodiodeData.voltage.toFixed(2);
    document.getElementById('photocurrent').textContent = photodiodeData.photocurrent.toFixed(6);
    document.getElementById('responsivity').textContent = photodiodeData.responsivity.toFixed(2);

    // Record data
    simulator.recordData(intensity, ldrData, photodiodeData);

    // Update charts
    updateComparisonChart();
}

function initializeCharts() {
    const ctx1 = document.getElementById('comparisonChart').getContext('2d');
    comparisonChart = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'LDR Voltage Output',
                    data: [],
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 3,
                    pointBackgroundColor: '#f59e0b',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 1
                },
                {
                    label: 'Photodiode Voltage Output',
                    data: [],
                    borderColor: '#06b6d4',
                    backgroundColor: 'rgba(6, 182, 212, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 3,
                    pointBackgroundColor: '#06b6d4',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 15
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Output Voltage (%)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Light Intensity (%)'
                    }
                }
            }
        }
    });

    const ctx2 = document.getElementById('analysisChart').getContext('2d');
    analysisChart = new Chart(ctx2, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'LDR',
                    data: [],
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Photodiode',
                    data: [],
                    borderColor: '#06b6d4',
                    backgroundColor: 'rgba(6, 182, 212, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 15
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function updateComparisonChart() {
    const data = simulator.getDataHistory();

    if (data.length === 0) return;

    // Update labels (light intensity)
    comparisonChart.data.labels = data.map(d => d.lightIntensity);

    // Update datasets
    comparisonChart.data.datasets[0].data = data.map(d => d.ldrVoltage);
    comparisonChart.data.datasets[1].data = data.map(d => d.photodiodeVoltage);

    comparisonChart.update();
}

function loadBatchData() {
    const batchData = simulator.generateBatchData();

    // Update analysis chart
    analysisChart.data.labels = batchData.map(d => d.lightIntensity);
    analysisChart.data.datasets[0].data = batchData.map(d => d.ldrVoltage);
    analysisChart.data.datasets[1].data = batchData.map(d => d.photodiodeVoltage);

    analysisChart.options.scales.y.title = {
        display: true,
        text: 'Output Voltage (%)'
    };

    analysisChart.update();
}

function switchChart(type) {
    currentAnalysisType = type;

    // Update button states
    document.querySelectorAll('.chart-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    const batchData = simulator.generateBatchData();
    const intensities = batchData.map(d => d.lightIntensity);

    analysisChart.data.labels = intensities;

    if (type === 'voltage') {
        analysisChart.data.datasets[0].data = batchData.map(d => d.ldrVoltage);
        analysisChart.data.datasets[1].data = batchData.map(d => d.photodiodeVoltage);
        analysisChart.options.scales.y.title.text = 'Output Voltage (%)';
    } else if (type === 'sensitivity') {
        // Calculate sensitivity
        const ldrSensitivity = intensities.map(i => {
            const data = simulator.simulateLDR(i);
            return Math.abs(calculateDerivative(i, 'ldr'));
        });
        const pdSensitivity = intensities.map(i => {
            const data = simulator.simulatePhotodiode(i);
            return Math.abs(calculateDerivative(i, 'photodiode'));
        });

        analysisChart.data.datasets[0].data = ldrSensitivity;
        analysisChart.data.datasets[1].data = pdSensitivity;
        analysisChart.options.scales.y.title.text = 'Sensitivity (dV/dI)';
    } else if (type === 'linearity') {
        // Fit lines and show residuals
        const fit = simulator.linearRegression(batchData);
        const ldrResiduals = batchData.map((d, i) => {
            const fitted = fit.ldrSlope * d.lightIntensity + fit.ldrIntercept;
            return Math.abs(d.ldrVoltage - fitted);
        });
        const pdResiduals = batchData.map((d, i) => {
            const fitted = fit.pdSlope * d.lightIntensity + fit.pdIntercept;
            return Math.abs(d.photodiodeVoltage - fitted);
        });

        analysisChart.data.datasets[0].data = ldrResiduals;
        analysisChart.data.datasets[1].data = pdResiduals;
        analysisChart.options.scales.y.title.text = 'Linearity Error (%)';
    }

    analysisChart.update();
}

function calculateDerivative(intensity, sensorType) {
    const delta = 1;
    const i1 = Math.max(0, intensity - delta);
    const i2 = Math.min(100, intensity + delta);

    if (sensorType === 'ldr') {
        const data1 = simulator.simulateLDR(i1);
        const data2 = simulator.simulateLDR(i2);
        return (data2.voltage - data1.voltage) / (i2 - i1);
    } else {
        const data1 = simulator.simulatePhotodiode(i1);
        const data2 = simulator.simulatePhotodiode(i2);
        return (data2.voltage - data1.voltage) / (i2 - i1);
    }
}

function toggleInfo(type) {
    const modalId = type === 'ldr' ? 'ldrModal' : 'photodiodeModal';
    const modal = document.getElementById(modalId);
    modal.classList.add('show');
}

function closeInfo(type) {
    const modalId = type === 'ldr' ? 'ldrModal' : 'photodiodeModal';
    const modal = document.getElementById(modalId);
    modal.classList.remove('show');
}

function collectData() {
    const statusDiv = document.getElementById('dataStatus');
    
    // Generate full sweep data
    const fullData = [];
    for (let i = 0; i <= 100; i += 5) {
        const ldrData = simulator.simulateLDR(i);
        const photodiodeData = simulator.simulatePhotodiode(i);
        fullData.push({
            lightIntensity: i,
            ldrVoltage: ldrData.voltage.toFixed(2),
            ldrResistance: ldrData.resistance.toFixed(2),
            ldrCurrent: ldrData.current.toFixed(6),
            photodiodeVoltage: photodiodeData.voltage.toFixed(2),
            photocurrent: photodiodeData.photocurrent.toFixed(6)
        });
    }

    collectedData = fullData;

    // Show status
    statusDiv.classList.add('show');
    statusDiv.innerHTML = `<strong>✓ Data Collected!</strong> Collected ${fullData.length} data points from 0-100% light intensity.`;

    // Display table
    displayDataTable(fullData);
}

function displayDataTable(data) {
    const tableWrapper = document.getElementById('dataTable');
    let tableHTML = '<table><thead><tr>';
    tableHTML += '<th>Light Intensity (%)</th>';
    tableHTML += '<th>LDR Voltage (%)</th>';
    tableHTML += '<th>LDR Resistance (Ω)</th>';
    tableHTML += '<th>LDR Current (A)</th>';
    tableHTML += '<th>Photodiode Voltage (%)</th>';
    tableHTML += '<th>Photocurrent (mA)</th>';
    tableHTML += '</tr></thead><tbody>';

    data.forEach(row => {
        tableHTML += '<tr>';
        tableHTML += `<td>${row.lightIntensity}</td>`;
        tableHTML += `<td>${row.ldrVoltage}</td>`;
        tableHTML += `<td>${row.ldrResistance}</td>`;
        tableHTML += `<td>${row.ldrCurrent}</td>`;
        tableHTML += `<td>${row.photodiodeVoltage}</td>`;
        tableHTML += `<td>${row.photocurrent}</td>`;
        tableHTML += '</tr>';
    });

    tableHTML += '</tbody></table>';
    tableWrapper.innerHTML = tableHTML;
}

function exportCSV() {
    if (collectedData.length === 0) {
        alert('Please collect data first!');
        return;
    }

    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Light Intensity (%),LDR Voltage (%),LDR Resistance (Ω),LDR Current (A),Photodiode Voltage (%),Photocurrent (mA)\n';

    collectedData.forEach(row => {
        csvContent += `${row.lightIntensity},${row.ldrVoltage},${row.ldrResistance},${row.ldrCurrent},${row.photodiodeVoltage},${row.photocurrent}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ldr-photodiode-data-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);

    link.click();
    document.body.removeChild(link);

    const statusDiv = document.getElementById('dataStatus');
    statusDiv.classList.add('show');
    statusDiv.innerHTML = '<strong>✓ CSV Exported!</strong> File downloaded successfully.';
}

function clearData() {
    simulator.clearData();
    collectedData = [];
    document.getElementById('dataStatus').classList.remove('show');
    document.getElementById('dataTable').innerHTML = '';
    updateComparisonChart();

    alert('All data cleared!');
}

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    const ldrModal = document.getElementById('ldrModal');
    const photodiodeModal = document.getElementById('photodiodeModal');

    if (e.target === ldrModal) {
        ldrModal.classList.remove('show');
    }
    if (e.target === photodiodeModal) {
        photodiodeModal.classList.remove('show');
    }
});