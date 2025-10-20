const areaInput = document.getElementById('area');
const bedroomsInput = document.getElementById('bedrooms');
const bathroomsInput = document.getElementById('bathrooms');
const locationSelect = document.getElementById('location');
const resultEl = document.getElementById('result');
const noteEl = document.getElementById('note');
const ctx = document.getElementById('priceChart').getContext('2d');
const downloadBtn = document.getElementById('downloadBtn');

const amenities = ['garden', 'gym', 'lawn', 'pool', 'parking'];

const sectors = [
    "Sector 17, Chandigarh",
    "Sector 22, Chandigarh",
    "Sector 35, Chandigarh",
    "Sector 44, Chandigarh"
];

// Example historical average prices
const historicalAvg = {
    "Sector 17, Chandigarh": 120000,
    "Sector 22, Chandigarh": 150000,
    "Sector 35, Chandigarh": 100000,
    "Sector 44, Chandigarh": 90000
};

let chart;

// Fetch predictions and update chart
async function updatePrediction() {
    const area = areaInput.value;
    const bedrooms = bedroomsInput.value;
    const bathrooms = bathroomsInput.value;
    const selectedSector = locationSelect.value;

    if (!area || !bedrooms || !bathrooms) return;

    // Read amenities
    const amenityData = {};
    amenities.forEach(name => {
        amenityData[name] = document.getElementById(name).checked ? 1 : 0;
    });

    try {
        const predictions = {};
        let note = "";

        for (let sector of sectors) {
            const data = {
                area, bedrooms, bathrooms,
                location: sector,
                ...amenityData
            };

            const response = await fetch('http://127.0.0.1:5000/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            predictions[sector] = parseInt(result.predicted_price.replace(/[₹,]/g, ''));
            if (result.note) note = result.note;
        }

        noteEl.textContent = note;
        resultEl.textContent = `Predicted Price in ${selectedSector}: ₹${predictions[selectedSector].toLocaleString()} (Amenities: ${amenities.filter(a => amenityData[a]).join(', ') || 'None'})`;

        const labels = Object.keys(predictions);
        const prices = Object.values(predictions);

        const colors = prices.map(price => price < Math.max(...Object.values(historicalAvg)) ? '#4caf50' : '#f44336');

        if (chart) chart.destroy();

        chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Predicted Price (₹)',
                        data: prices,
                        backgroundColor: colors
                    },
                    {
                        label: 'Historical Avg Price (₹)',
                        data: labels.map(l => historicalAvg[l]),
                        type: 'line',
                        borderColor: '#2196f3',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.2
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const price = context.raw;
                                const sector = context.label;
                                let diff = price - historicalAvg[sector];
                                let diffText = diff >= 0 ? `Above historical by ₹${diff.toLocaleString()}` : `Below historical by ₹${Math.abs(diff).toLocaleString()}`;
                                if (context.dataset.type === 'line') return `Historical Avg: ₹${price.toLocaleString()}`;
                                return `₹${price.toLocaleString()} (${diffText})`;
                            }
                        }
                    }
                },
                scales: { y: { beginAtZero: true } }
            }
        });

    } catch (err) {
        resultEl.textContent = "Error connecting to the server!";
        noteEl.textContent = "";
        console.error(err);
    }
}

// Trigger instant prediction
[areaInput, bedroomsInput, bathroomsInput].forEach(el => el.addEventListener('input', updatePrediction));
locationSelect.addEventListener('change', updatePrediction);
amenities.forEach(a => document.getElementById(a).addEventListener('change', updatePrediction));

// Download chart as PNG
downloadBtn.addEventListener('click', () => {
    html2canvas(document.getElementById('priceChart')).then(canvas => {
        const link = document.createElement('a');
        link.download = 'home_price_chart.png';
        link.href = canvas.toDataURL();
        link.click();
    });
});
