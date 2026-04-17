# LDR vs Photodiode - Virtual Lab

An interactive web application for comparing Light Dependent Resistors (LDR) and Photodiodes through realistic physics simulations and data visualization.

## 🌟 Features

- **Real-time Sensor Simulation**: Accurate mathematical models of LDR and photodiode responses
- **Interactive Light Control**: Adjust light intensity from 0-100% and observe real-time changes
- **Advanced Data Visualization**: Multiple charts showing voltage response, sensitivity, and linearity
- **Physics-based Modeling**: Incorporates actual semiconductor physics principles
- **Data Collection & Export**: Collect full dataset and export as CSV
- **Dark/Light Theme**: Toggle between themes for comfortable viewing
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Educational Content**: Detailed explanations of sensor operation and physics

## 📋 Technical Specifications Compared

| Parameter | LDR | Photodiode |
|-----------|-----|-----------|
| Response Time | 10-100 ms | < 1 μs |
| Linearity | Nonlinear | Linear |
| Sensitivity | Moderate | High |
| Cost | Very Low | Low-Moderate |
| Application | General light detection | High-speed applications |

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

1. Clone or download this repository
2. Navigate to the project directory
3. Install dependencies:
```bash
npm install
```

4. Start the server:
```bash
npm start
```

5. Open your browser and visit:
```
http://localhost:3000
```

## 📁 Project Structure

```
ldr-photodiode-virtual-lab/
├── index.html           # Main HTML file with UI structure
├── styles.css           # All styling and responsive design
├── app.js              # Main application logic and event handling
├── simulator.js        # Sensor simulation models and physics
├── server.js           # Express backend server
├── package.json        # Project dependencies
└── README.md          # This file
```

## 🔬 How It Works

### LDR Model
The LDR simulation uses a photoconductivity model:
- **Formula**: R = k / I^n (where I is light intensity)
- **Response Type**: Logarithmic/Nonlinear
- **Configuration**: Voltage divider circuit with fixed 10kΩ resistor

### Photodiode Model
The photodiode simulation uses a p-n junction model:
- **Formula**: I_photo = Responsivity × Light_Intensity
- **Response Type**: Linear
- **Configuration**: Reverse-biased junction with transimpedance amplifier

## 🎮 Using the Application

1. **Adjust Light Intensity**: Use the slider to vary light intensity (0-100%)
2. **Monitor Real-time Readings**: Watch sensor voltage, resistance, and current values update
3. **View Analysis Charts**:
   - Voltage Response: Output voltage vs light intensity
   - Sensitivity: Rate of change of output
   - Linearity: Deviation from ideal linear behavior

4. **Collect Data**: Click "Collect Full Data" for a complete 0-100% sweep
5. **Export Data**: Save collected data as CSV for external analysis
6. **Learn More**: Click "About LDR" or "About Photodiode" for detailed physics explanations

## 📊 Data Visualization

The application provides multiple visualization modes:

- **Real-time Response Chart**: Live updates as you adjust light intensity
- **Characteristics Analysis**: Switch between voltage response, sensitivity, and linearity views
- **Technical Specifications Table**: Comprehensive comparison of both sensors
- **Exportable Data**: Full dataset in CSV format for further analysis

## 🔧 API Endpoints (Backend)

### POST /api/simulate
Simulate sensor response at a specific light intensity.

**Request:**
```json
{
  "lightIntensity": 50
}
```

**Response:**
```json
{
  "timestamp": "2026-04-18T12:00:00.000Z",
  "lightIntensity": 50,
  "ldr": {
    "voltage": 45.32,
    "resistance": 1234.56,
    "current": 0.000405
  },
  "photodiode": {
    "voltage": 50.00,
    "photocurrent": 0.003000,
    "responsivity": 0.6
  }
}
```

### GET /api/batch-data
Get complete dataset for 0-100% light intensity range.

**Response:**
```json
[
  {
    "lightIntensity": 0,
    "ldrVoltage": 10.23,
    "photodiodeVoltage": 0.00
  },
  ...
]
```

## 🎨 Customization

### Change Sensor Parameters

Edit `simulator.js`:
- **LDR sensitivity constant `k`**: Line 9
- **LDR power factor `n`**: Line 10
- **Photodiode responsivity**: Line 29
- **Feedback resistor value**: Line 30

### Modify Theme Colors

Edit `styles.css` `:root` section for color variables:
```css
:root {
    --primary-color: #6366f1;
    --secondary-color: #ec4899;
    /* ... more colors ... */
}
```

## 📈 Data Analysis

### Exported CSV Format
```
Light Intensity (%),LDR Voltage (%),LDR Resistance (Ω),LDR Current (A),Photodiode Voltage (%),Photocurrent (mA)
0,10.23,10000.00,0.000500,0.00,0.000000
5,15.45,8234.56,0.000610,4.50,0.000030
...
```

You can import this data into Excel, Python, MATLAB, or any data analysis tool.

## 🧪 Physics Background

### LDR (Cadmium Sulfide - CdS Cell)
- **Bandgap Energy**: ~2.4 eV
- **Principle**: Photoconductivity effect
- **Mechanism**: Photons excite electrons across the bandgap, reducing resistance
- **Response**: Logarithmic relationship between resistance and light intensity

### Photodiode (PIN Junction)
- **Bandgap Energy**: Depends on material (Si: 1.1 eV, Ge: 0.66 eV)
- **Principle**: Photovoltaic and photoelectric effects
- **Mechanism**: Photons create electron-hole pairs in depletion region
- **Response**: Linear relationship between photocurrent and optical power

## 🐛 Troubleshooting

**"Cannot find module 'express'"**
- Solution: Run `npm install` in the project directory

**Port 3000 already in use**
- Solution: Edit the PORT variable in `server.js` to another port (e.g., 3001)

**Charts not displaying**
- Solution: Ensure Chart.js CDN is loaded (check internet connection)

**Data not exporting**
- Solution: Collect data first by clicking "Collect Full Data" button

## 📚 Learning Resources

Included in the application:
- Detailed explanations of LDR operation
- Pin junction semiconductor physics
- Real-world applications of each sensor
- Comparative analysis of response characteristics

## 🔐 Browser Compatibility

- Chrome/Chromium: ✅ Fully supported
- Firefox: ✅ Fully supported
- Safari: ✅ Fully supported
- Edge: ✅ Fully supported
- Mobile browsers: ✅ Responsive design supported

## 📄 License

MIT License - Feel free to use and modify for educational purposes.

## 👨‍💻 Author

Created as an educational tool for semiconductor physics and sensor characterization.

## 📞 Support

For issues or questions, please check:
1. The troubleshooting section above
2. Browser console for error messages (F12)
3. Ensure all dependencies are installed

---

**Happy Learning!** 🚀

Explore the fascinating world of semiconductor sensors and light detection!