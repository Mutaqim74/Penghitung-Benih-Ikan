const BLYNK_AUTH_TOKEN = "hzWohha_PZ9makwCGnfS0fl8FIWUN1x-";
// Optimasi: Meminta V1 dan V2 sekaligus dalam satu request agar lebih cepat
const BLYNK_URL = `https://blynk.cloud/external/api/get?token=${BLYNK_AUTH_TOKEN}&V1&V2`;

const fishCountEl = document.getElementById('fish-count');
const statusTextEl = document.getElementById('status-text');
const statusIconEl = document.getElementById('status-icon');
const statusContainer = document.getElementById('status-container');
const updateTimeEl = document.getElementById('update-time');
const stockDateEl = document.getElementById('stock-date');
const btnReset = document.getElementById('btn-reset');

// Load saved date
const savedDate = localStorage.getItem('stockDate');
if (savedDate) {
    stockDateEl.value = savedDate;
}

// Save date when changed
stockDateEl.addEventListener('change', (e) => {
    localStorage.setItem('stockDate', e.target.value);
});

// Reset logic
btnReset.addEventListener('click', async () => {
    if (confirm("Apakah Anda yakin ingin mereset data?")) {
        // Reset tanggal lokal
        stockDateEl.value = '';
        localStorage.removeItem('stockDate');
        
        try {
            // Mengirim sinyal reset ke Blynk (V3 = 1)
            const resetUrl = `https://blynk.cloud/external/api/update?token=${BLYNK_AUTH_TOKEN}&V3=1`;
            await fetch(resetUrl);
            
            // Perbarui tampilan lokal segera
            fishCountEl.innerText = "0";
            
            alert("Sinyal Reset telah dikirim ke Alat & Tanggal berhasil direset!");
        } catch (error) {
            console.error("Gagal mereset data Blynk:", error);
            alert("Gagal mereset jumlah benih di server. Pastikan koneksi internet aktif.");
        }
    }
});

async function fetchData() {
    try {
        // Fetch langsung ke multi-pin API
        const response = await fetch(BLYNK_URL);

        if (!response.ok) {
            throw new Error("Koneksi Server Gagal");
        }

        const data = await response.json();

        // data akan berisi { "V1": nilai, "V2": nilai }
        updateDashboard(data.V1, data.V2);

    } catch (error) {
        console.error("Speed Error:", error);
        
        // Cek jika error karena CORS
        if (error.message.includes("Failed to fetch") || error.message.includes("NetworkError")) {
            statusTextEl.innerHTML = "<span style='color:red'>AKTIFKAN CORS!</span>";
        } else {
            statusTextEl.innerText = "OFFLINE";
        }
    }
}

function updateDashboard(count, status) {
    // Update angka benih (pastikan tidak undefined)
    fishCountEl.innerText = count !== undefined ? count : "0";
    
    // Update status sistem (1=Aktif, 0=Stop)
    if (String(status) === "1") {
        statusTextEl.innerText = "SISTEM AKTIF";
        statusIconEl.className = "fas fa-play-circle";
        statusContainer.className = "card status-card status-active";
    } else {
        statusTextEl.innerText = "SISTEM BERHENTI";
        statusIconEl.className = "fas fa-stop-circle";
        statusContainer.className = "card status-card status-stop";
    }

    // Update waktu (detik real-time)
    const now = new Date();
    updateTimeEl.innerText = now.toLocaleTimeString('id-ID');
}

// Jalankan pengambilan data secara instan saat web dibuka
fetchData();

/**
 * KECEPATAN DETEKSI: 1000ms (1 Detik)
 * Ini adalah batas maksimal Blynk Cloud. 
 * Jangan lebih cepat dari 1000ms agar tidak diblokir (Error 429).
 */
setInterval(fetchData, 1000);
