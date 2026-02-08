// Helper function to format numbers
function fmt(n, decimal = 0) {
  if (!isFinite(n)) return '-';
  return Math.round(n * Math.pow(10, decimal)) / Math.pow(10, decimal);
}

// Calculate TDEE
function calculateTDEE() {
  const gender = document.getElementById('gender').value;
  const age = Number(document.getElementById('age').value);
  const weight = Number(document.getElementById('weight').value);
  const height = Number(document.getElementById('height').value);
  const activityFactor = Number(document.getElementById('activity').value);
  const bodyFat = document.getElementById('bodyFat').value ? Number(document.getElementById('bodyFat').value) : null;

  // Validation
  if (!age || !weight || !height || age < 10 || weight < 20 || height < 100) {
    showResults('<div class="result-card"><p style="color: #e74c3c; font-weight: 600;">⚠️ Mohon isi semua data dengan benar</p></div>');
    return;
  }

  // Calculate BMR using Mifflin-St Jeor formula
  let bmr;
  if (gender === 'male') {
    bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
  } else {
    bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
  }

  // Calculate TDEE
  const tdee = bmr * activityFactor;

  // Calculate LBM if body fat is provided
  let lbmText = '';
  if (bodyFat !== null && bodyFat > 0 && bodyFat < 100) {
    const lbm = weight * (1 - bodyFat / 100);
    const tdeeKatch = 370 + (21.6 * lbm);
    lbmText = `
      <div class="result-card">
        <div class="result-label">💪 Lean Body Mass (LBM)</div>
        <div class="result-value">${fmt(lbm, 1)} <span class="result-unit">kg</span></div>
      </div>
      <div class="result-card">
        <div class="result-label">🔥 TDEE (Formula Katch)</div>
        <div class="result-value">${fmt(tdeeKatch, 0)} <span class="result-unit">kkal/hari</span></div>
        <div style="font-size: 0.9rem; color: var(--text-light); margin-top: 8px;">Menggunakan body fat percentage</div>
      </div>
    `;
  }

  // Generate results HTML
  const resultsHTML = `
    <div class="result-card">
      <div class="result-label">📈 Basal Metabolic Rate (BMR)</div>
      <div class="result-value">${fmt(bmr, 0)} <span class="result-unit">kkal/hari</span></div>
      <div style="font-size: 0.9rem; color: var(--text-light); margin-top: 8px;">Kalori yang dibutuhkan saat istirahat</div>
    </div>

    <div class="result-card">
      <div class="result-label">🎯 Total Daily Energy Expenditure (TDEE)</div>
      <div class="result-value">${fmt(tdee, 0)} <span class="result-unit">kkal/hari</span></div>
      <div style="font-size: 0.9rem; color: var(--text-light); margin-top: 8px;">
        <strong>Level Aktivitas:</strong> ${getActivityDescription(activityFactor)}
      </div>
    </div>

    ${lbmText}

    <div class="result-card" style="background: linear-gradient(135deg, rgba(46, 204, 113, 0.1) 0%, rgba(52, 211, 153, 0.1) 100%); border-color: #2ecc71;">
      <div class="result-label">💡 Kalori Target</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 10px;">
        <div>
          <div style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 5px;">Defisit (turun BB)</div>
          <div style="font-size: 1.5rem; font-weight: 700; color: #e74c3c;">${fmt(tdee - 500, 0)} kkal</div>
        </div>
        <div>
          <div style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 5px;">Maintenance</div>
          <div style="font-size: 1.5rem; font-weight: 700; color: #f39c12;">${fmt(tdee, 0)} kkal</div>
        </div>
        <div>
          <div style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 5px;">Surplus (naik BB)</div>
          <div style="font-size: 1.5rem; font-weight: 700; color: #27ae60;">${fmt(tdee + 300, 0)} kkal</div>
        </div>
        <div>
          <div style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 5px;">Bulk (masa</div>
          <div style="font-size: 1.5rem; font-weight: 700; color: #16a085;">${fmt(tdee + 500, 0)} kkal</div>
        </div>
      </div>
    </div>

    ${getMacroNutrition(tdee, weight)}

    <div style="margin-top: 20px; padding: 15px; background: rgba(30, 64, 175, 0.08); border-radius: 10px; border-left: 4px solid var(--primary);">
      <p style="margin: 0; font-size: 0.95rem; color: var(--text-dark);">
        <strong>📌 Tips & Saran:</strong> Gunakan nilai TDEE di atas sebagai dasar untuk program diet Anda. 
        Sesuaikan asupan kalori berdasarkan tujuan Anda (turun, tetap, atau naik berat badan). Hindari makanan yang tinggi kalori, kurangi minuman manis dan makanan Ultra Proses Food (UPF) ya.
        SALAM FITNESS MANIA💪🏼
      </p>
    </div>
  `;

  showResults(resultsHTML);
}

function getActivityDescription(factor) {
  const descriptions = {
    1.2: 'Sangat Ringan',
    1.375: 'Ringan',
    1.55: 'Sedang',
    1.725: 'Aktif',
    1.9: 'Sangat Aktif'
  };
  return descriptions[factor] || 'Tidak diketahui';
}

function getMacroNutrition(tdee, weight) {
  // Standar makro: 40% karbohidrat, 30% protein, 30% lemak
  const proteinPercent = 30;
  const carbPercent = 40;
  const fatPercent = 30;

  // Hitung gram makro
  const proteinCalories = (tdee * proteinPercent) / 100;
  const carbCalories = (tdee * carbPercent) / 100;
  const fatCalories = (tdee * fatPercent) / 100;

  // Konversi ke gram (protein & carb = 4 kkal/g, fat = 9 kkal/g)
  const proteinGrams = proteinCalories / 4;
  const carbGrams = carbCalories / 4;
  const fatGrams = fatCalories / 9;

  // Alternatif protein (1.6g/kg untuk latihan beban)
  const proteinAlt = weight * 1.6;
  const proteinAltCalories = proteinAlt * 4;

  return `
    <div class="result-card" style="background: linear-gradient(135deg, rgba(155, 89, 182, 0.1) 0%, rgba(188, 110, 214, 0.1) 100%); border-color: #9b59b6;">
      <div class="result-label">🥗 Makronutrisi Harian (Rekomendasi 40-30-30)</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 15px;">
        <div style="background: white; padding: 12px; border-radius: 8px; border-left: 4px solid #f39c12;">
          <div style="font-size: 0.75rem; color: var(--text-light); font-weight: 600; text-transform: uppercase; margin-bottom: 5px;">Karbohidrat (40%)</div>
          <div style="font-size: 1.3rem; font-weight: 700; color: #f39c12;">${fmt(carbGrams, 0)}g</div>
          <div style="font-size: 0.8rem; color: #aaa; margin-top: 3px;">${fmt(carbCalories, 0)} kkal</div>
        </div>
        <div style="background: white; padding: 12px; border-radius: 8px; border-left: 4px solid #e74c3c;">
          <div style="font-size: 0.75rem; color: var(--text-light); font-weight: 600; text-transform: uppercase; margin-bottom: 5px;">Protein (30%)</div>
          <div style="font-size: 1.3rem; font-weight: 700; color: #e74c3c;">${fmt(proteinGrams, 0)}g</div>
          <div style="font-size: 0.8rem; color: #aaa; margin-top: 3px;">${fmt(proteinCalories, 0)} kkal</div>
        </div>
        <div style="background: white; padding: 12px; border-radius: 8px; border-left: 4px solid #27ae60;">
          <div style="font-size: 0.75rem; color: var(--text-light); font-weight: 600; text-transform: uppercase; margin-bottom: 5px;">Lemak (30%)</div>
          <div style="font-size: 1.3rem; font-weight: 700; color: #27ae60;">${fmt(fatGrams, 0)}g</div>
          <div style="font-size: 0.8rem; color: #aaa; margin-top: 3px;">${fmt(fatCalories, 0)} kkal</div>
        </div>
        <div style="background: white; padding: 12px; border-radius: 8px; border-left: 4px solid #3498db;">
          <div style="font-size: 0.75rem; color: var(--text-light); font-weight: 600; text-transform: uppercase; margin-bottom: 5px;">Total Kalori</div>
          <div style="font-size: 1.3rem; font-weight: 700; color: #3498db;">${fmt(tdee, 0)}</div>
          <div style="font-size: 0.8rem; color: #aaa; margin-top: 3px;">kkal per hari</div>
        </div>
      </div>
    </div>

    <div class="result-card" style="background: linear-gradient(135deg, rgba(52, 152, 219, 0.1) 0%, rgba(41, 128, 185, 0.1) 100%); border-color: #2980b9;">
      <div class="result-label">💪 Kebutuhan Protein (Untuk Latihan Beban)</div>
      <div style="margin-top: 12px;">
        <div style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #e74c3c;">
          <div style="font-size: 0.9rem; color: var(--text-light); margin-bottom: 8px;">
            <strong>Rekomendasi untuk Latihan Beban:</strong> 1.6 - 2.2 g/kg berat badan
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 10px;">
            <div>
              <div style="font-size: 0.8rem; color: #aaa; margin-bottom: 4px;">Minimal (1.6g/kg)</div>
              <div style="font-size: 1.4rem; font-weight: 700; color: #e74c3c;">${fmt(proteinAlt, 1)}g</div>
              <div style="font-size: 0.75rem; color: #aaa;">${fmt(proteinAlt * 4, 0)} kkal</div>
            </div>
            <div>
              <div style="font-size: 0.8rem; color: #aaa; margin-bottom: 4px;">Optimal (2.0g/kg)</div>
              <div style="font-size: 1.4rem; font-weight: 700; color: #27ae60;">${fmt(weight * 2.0, 1)}g</div>
              <div style="font-size: 0.75rem; color: #aaa;">${fmt(weight * 2.0 * 4, 0)} kkal</div>
            </div>
          </div>
          <div style="font-size: 0.8rem; color: var(--text-light); margin-top: 12px; line-height: 1.5;">
            <strong>✓ Tips:</strong> Distribusikan protein ke 4-5 waktu makan. Konsumsi 25-40g per makan untuk absorpsi optimal. Pilih sumber protein berkualitas: daging, ikan, telur, whey protein, atau kacang-kacangan.
          </div>
        </div>
      </div>
    </div>
  `;
}

function showResults(html) {
  const inputContainer = document.getElementById('inputContainer');
  const resultsContainer = document.getElementById('resultsContainer');
  const resultsContent = document.getElementById('resultsContent');
  
  resultsContent.innerHTML = html;
  inputContainer.style.display = 'none';
  resultsContainer.style.display = 'block';
  
  // Scroll ke atas untuk melihat hasil
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function backToForm() {
  const inputContainer = document.getElementById('inputContainer');
  const resultsContainer = document.getElementById('resultsContainer');
  
  inputContainer.style.display = 'block';
  resultsContainer.style.display = 'none';
  
  // Scroll ke atas
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Event Listeners
document.getElementById('calcBtn').addEventListener('click', calculateTDEE);
document.getElementById('backBtn').addEventListener('click', backToForm);

// Enter key to calculate
document.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    calculateTDEE();
  }
});

// Cover screen transition
document.addEventListener('DOMContentLoaded', () => {
  const startBtn = document.getElementById('startBtn');
  const coverScreen = document.getElementById('coverScreen');

  if (startBtn && coverScreen) {
    startBtn.addEventListener('click', () => {
      coverScreen.style.opacity = '0';
      coverScreen.style.pointerEvents = 'none';
      setTimeout(() => coverScreen.remove(), 300);
    });
  }
});