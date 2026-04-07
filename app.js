/* ============================================================
   FitPulse — Fitness Tracker App v2.0
   SQL-powered (sql.js / SQLite in browser) + Chart.js
   Features: Auth, Diet, Workout, Calories, BMI, Supplements, Progress
   ============================================================ */

let db = null;
let charts = {};
let cart = [];
let currentUser = null;

// ==================== SUPPLEMENT CATALOG ====================

const SUPPLEMENTS = [
    {
        id: 1, name: 'MuscleBlaze Whey Protein', category: 'protein',
        emoji: '🥛', price: 2499, originalPrice: 3499, discount: 29,
        rating: 4.5, reviews: 12840,
        desc: 'Raw Whey Protein Concentrate 80% with Digestive Enzymes, 24g protein per serving.'
    },
    {
        id: 2, name: 'Optimum Nutrition Gold Standard', category: 'protein',
        emoji: '💪', price: 4899, originalPrice: 5999, discount: 18,
        rating: 4.7, reviews: 23451,
        desc: '100% Whey Protein with 24g protein, 5.5g BCAAs & 4g Glutamine per serving.'
    },
    {
        id: 3, name: 'MuscleBlaze Pre-Workout Ripped', category: 'preworkout',
        emoji: '⚡', price: 1299, originalPrice: 1799, discount: 28,
        rating: 4.3, reviews: 5670,
        desc: 'Pre-workout formula with Caffeine, L-Carnitine & Green Tea for energy and fat burn.'
    },
    {
        id: 4, name: 'C4 Original Pre-Workout', category: 'preworkout',
        emoji: '🔥', price: 2199, originalPrice: 2999, discount: 27,
        rating: 4.4, reviews: 8920,
        desc: 'Explosive energy, heightened focus, and an overwhelming urge to train harder.'
    },
    {
        id: 5, name: 'HealthKart Multivitamin', category: 'vitamins',
        emoji: '💊', price: 699, originalPrice: 999, discount: 30,
        rating: 4.2, reviews: 15230,
        desc: 'Complete multivitamin with 26 vitamins & minerals for immunity, energy and stamina.'
    },
    {
        id: 6, name: 'Himalayan Organics Omega 3', category: 'vitamins',
        emoji: '🐟', price: 499, originalPrice: 799, discount: 38,
        rating: 4.3, reviews: 9870,
        desc: 'Fish Oil 1000mg with EPA 180mg & DHA 120mg for heart, brain and joint health.'
    },
    {
        id: 7, name: 'MuscleBlaze BCAA Pro', category: 'aminoacids',
        emoji: '🧬', price: 1199, originalPrice: 1699, discount: 29,
        rating: 4.4, reviews: 6540,
        desc: 'BCAA with L-Glutamine, Citrulline. 7g BCAAs in 2:1:1 ratio per serving.'
    },
    {
        id: 8, name: 'ON Essential Amino Energy', category: 'aminoacids',
        emoji: '⚗️', price: 1899, originalPrice: 2499, discount: 24,
        rating: 4.5, reviews: 4320,
        desc: 'Amino acid blend with natural caffeine for energy, recovery & focus.'
    },
    {
        id: 9, name: 'MuscleBlaze Super Gainer XXL', category: 'gainers',
        emoji: '🏋️', price: 1999, originalPrice: 2799, discount: 29,
        rating: 4.1, reviews: 7890,
        desc: 'Mass gainer with 75.8g carbs, 30g protein per serving for muscle & weight gain.'
    },
    {
        id: 10, name: 'ON Serious Mass Gainer', category: 'gainers',
        emoji: '💪', price: 4499, originalPrice: 5499, discount: 18,
        rating: 4.6, reviews: 11230,
        desc: 'High calorie mass gainer with 50g protein, 252g carbs, 1250 calories per serving.'
    },
    {
        id: 11, name: 'Fast&Up Creatine Monohydrate', category: 'aminoacids',
        emoji: '💎', price: 899, originalPrice: 1299, discount: 31,
        rating: 4.5, reviews: 3450,
        desc: '3g Micronized Creatine Monohydrate per serving for lean muscle & strength.'
    },
    {
        id: 12, name: 'MuscleBlaze Biozyme Whey', category: 'protein',
        emoji: '🧪', price: 3299, originalPrice: 4499, discount: 27,
        rating: 4.6, reviews: 18760,
        desc: 'Enhanced absorption whey with 25g protein, clinically tested 50% higher protein absorption.'
    }
];

// ==================== INITIALIZATION ====================

async function initApp() {
    try {
        await initDatabase();
        checkAuthState();
    } catch (err) {
        console.error('Init error:', err);
        showToast('Error initializing app: ' + err.message, 'error');
    }
}

function checkAuthState() {
    const savedUser = localStorage.getItem('fitpulse_user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showApp();
    } else {
        showAuth();
    }
}

function showAuth() {
    document.getElementById('authOverlay').classList.remove('hidden');
    document.getElementById('appWrapper').classList.add('hidden');
    initAuthParticles();
    initAuthForms();
}

function showApp() {
    document.getElementById('authOverlay').classList.add('hidden');
    document.getElementById('appWrapper').classList.remove('hidden');

    // Update user info in sidebar
    updateSidebarUser();

    initNavigation();
    initForms();
    setDefaultDates();
    renderSupplements();
    initSupplementFilters();
    initPaymentModal();
    refreshAll();
    showToast(`Welcome back, ${currentUser.firstName}!`, 'success');
}

function updateSidebarUser() {
    if (!currentUser) return;
    document.getElementById('userAvatar').textContent = currentUser.firstName.charAt(0).toUpperCase();
    document.getElementById('sidebarUserName').textContent = currentUser.firstName + ' ' + currentUser.lastName;
    document.getElementById('sidebarUserGoal').textContent = currentUser.goal || 'Fitness';
}

// ==================== AUTH PARTICLES ====================

function initAuthParticles() {
    const container = document.getElementById('authParticles');
    container.innerHTML = '';
    const colors = ['#a855f7', '#6366f1', '#22d3ee', '#ec4899', '#14b8a6'];
    for (let i = 0; i < 20; i++) {
        const p = document.createElement('div');
        p.className = 'auth-particle';
        const size = Math.random() * 200 + 40;
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = Math.random() * 100 + '%';
        p.style.top = Math.random() * 100 + '%';
        p.style.background = colors[Math.floor(Math.random() * colors.length)];
        p.style.animationDelay = Math.random() * 8 + 's';
        p.style.animationDuration = (Math.random() * 10 + 10) + 's';
        container.appendChild(p);
    }
}

// ==================== AUTH FORMS ====================

function initAuthForms() {
    // Toggle between login and register
    document.getElementById('showRegister').onclick = (e) => {
        e.preventDefault();
        document.getElementById('loginCard').classList.add('hidden');
        document.getElementById('registerCard').classList.remove('hidden');
    };

    document.getElementById('showLogin').onclick = (e) => {
        e.preventDefault();
        document.getElementById('registerCard').classList.add('hidden');
        document.getElementById('loginCard').classList.remove('hidden');
    };

    // Login form
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        handleLogin();
    });

    // Register form
    document.getElementById('registerForm').addEventListener('submit', (e) => {
        e.preventDefault();
        handleRegister();
    });
}

function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        return showToast('Please fill all fields', 'error');
    }

    // Check user in DB
    const results = db.exec('SELECT * FROM users WHERE email = ?', [email]);
    if (!results.length || !results[0].values.length) {
        return showToast('No account found with this email', 'error');
    }

    const user = results[0].values[0];
    // user: [id, first_name, last_name, email, phone, password, age, gender, goal, created_at]
    if (user[5] !== password) {
        return showToast('Incorrect password', 'error');
    }

    currentUser = {
        id: user[0],
        firstName: user[1],
        lastName: user[2],
        email: user[3],
        phone: user[4],
        age: user[6],
        gender: user[7],
        goal: user[8]
    };

    localStorage.setItem('fitpulse_user', JSON.stringify(currentUser));
    showApp();
}

function handleRegister() {
    const firstName = document.getElementById('regFirstName').value.trim();
    const lastName = document.getElementById('regLastName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const phone = document.getElementById('regPhone').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const age = parseInt(document.getElementById('regAge').value) || 0;
    const gender = document.getElementById('regGender').value;
    const goal = document.getElementById('regGoal').value;

    if (!firstName || !lastName || !email || !phone || !password || !age || !gender || !goal) {
        return showToast('Please fill all fields', 'error');
    }

    if (password.length < 6) {
        return showToast('Password must be at least 6 characters', 'error');
    }

    if (password !== confirmPassword) {
        return showToast('Passwords do not match!', 'error');
    }

    // Check if email already exists
    const existing = db.exec('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length && existing[0].values.length) {
        return showToast('An account with this email already exists', 'error');
    }

    db.run(
        `INSERT INTO users (first_name, last_name, email, phone, password, age, gender, goal) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [firstName, lastName, email, phone, password, age, gender, goal]
    );
    saveDatabase();

    // Auto-login after registration
    const newUser = db.exec('SELECT * FROM users WHERE email = ?', [email]);
    if (newUser.length && newUser[0].values.length) {
        const u = newUser[0].values[0];
        currentUser = {
            id: u[0], firstName: u[1], lastName: u[2],
            email: u[3], phone: u[4], age: u[6], gender: u[7], goal: u[8]
        };
        localStorage.setItem('fitpulse_user', JSON.stringify(currentUser));
        showToast('Account created successfully! 🎉', 'success');
        showApp();
    }
}

// ==================== DATABASE ====================

async function initDatabase() {
    const SQL = await initSqlJs({
        locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
    });

    // Try to restore from localStorage
    const savedDb = localStorage.getItem('fitpulse_db');
    if (savedDb) {
        const buf = Uint8Array.from(atob(savedDb), c => c.charCodeAt(0));
        db = new SQL.Database(buf);
    } else {
        db = new SQL.Database();
    }

    // Create tables (IF NOT EXISTS)
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT,
            password TEXT NOT NULL,
            age INTEGER,
            gender TEXT,
            goal TEXT,
            created_at TEXT DEFAULT (datetime('now','localtime'))
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS diet_plans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            goal TEXT,
            target_calories INTEGER,
            protein REAL DEFAULT 0,
            carbs REAL DEFAULT 0,
            fats REAL DEFAULT 0,
            meals TEXT,
            created_at TEXT DEFAULT (datetime('now','localtime'))
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS workout_plans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            type TEXT,
            duration INTEGER,
            difficulty TEXT,
            exercises TEXT,
            created_at TEXT DEFAULT (datetime('now','localtime'))
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS calorie_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            log_date TEXT NOT NULL,
            meal_type TEXT,
            food_name TEXT NOT NULL,
            calories INTEGER NOT NULL,
            protein REAL DEFAULT 0,
            carbs REAL DEFAULT 0,
            fat REAL DEFAULT 0,
            created_at TEXT DEFAULT (datetime('now','localtime'))
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS bmi_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            record_date TEXT NOT NULL,
            weight REAL NOT NULL,
            height REAL NOT NULL,
            bmi REAL NOT NULL,
            category TEXT NOT NULL,
            created_at TEXT DEFAULT (datetime('now','localtime'))
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            items_json TEXT NOT NULL,
            total REAL NOT NULL,
            payment_method TEXT,
            status TEXT DEFAULT 'Paid',
            created_at TEXT DEFAULT (datetime('now','localtime'))
        )
    `);

    saveDatabase();
}

function saveDatabase() {
    const data = db.export();
    const buffer = new Uint8Array(data);
    let binary = '';
    for (let i = 0; i < buffer.byteLength; i++) {
        binary += String.fromCharCode(buffer[i]);
    }
    localStorage.setItem('fitpulse_db', btoa(binary));
}

// ==================== NAVIGATION ====================

function initNavigation() {
    const links = document.querySelectorAll('.nav-link');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            navigateTo(page);
        });
    });

    // Mobile menu
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    mobileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Close sidebar on page navigate (mobile)
    document.getElementById('mainContent').addEventListener('click', () => {
        sidebar.classList.remove('open');
    });

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        currentUser = null;
        localStorage.removeItem('fitpulse_user');
        showToast('Logged out successfully', 'info');
        setTimeout(() => location.reload(), 500);
    });
}

function navigateTo(page) {
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    const navEl = document.querySelector(`[data-page="${page}"]`);
    if (navEl) navEl.classList.add('active');

    // Update pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const pageEl = document.getElementById(`page-${page}`);
    pageEl.classList.remove('active');
    // Force reflow for animation
    void pageEl.offsetWidth;
    pageEl.classList.add('active');

    // Refresh data for the page
    switch (page) {
        case 'dashboard': refreshDashboard(); break;
        case 'diet': renderDietPlans(); break;
        case 'workout': renderWorkoutPlans(); break;
        case 'calories': refreshCalories(); break;
        case 'bmi': renderBmiHistory(); break;
        case 'supplements': renderSupplements(); renderOrderHistory(); break;
        case 'progress': refreshProgressCharts(); break;
    }
}

// ==================== DATE HELPERS ====================

function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0];
    const calDate = document.getElementById('calDate');
    const bmiDate = document.getElementById('bmiDate');
    if (calDate) calDate.value = today;
    if (bmiDate) bmiDate.value = today;
}

function getTodayStr() {
    return new Date().toISOString().split('T')[0];
}

// ==================== FORMS ====================

function initForms() {
    // Diet Plan form
    document.getElementById('dietForm').addEventListener('submit', (e) => {
        e.preventDefault();
        createDietPlan();
    });

    // Workout Plan form
    document.getElementById('workoutForm').addEventListener('submit', (e) => {
        e.preventDefault();
        createWorkoutPlan();
    });

    // Calorie Log form
    document.getElementById('calorieForm').addEventListener('submit', (e) => {
        e.preventDefault();
        logCalorie();
    });

    // BMI form
    document.getElementById('bmiForm').addEventListener('submit', (e) => {
        e.preventDefault();
        calculateBmi();
    });
}

// ==================== DIET PLANS ====================

function createDietPlan() {
    const name = document.getElementById('dietName').value.trim();
    const goal = document.getElementById('dietGoal').value;
    const calories = parseInt(document.getElementById('dietCalories').value) || 0;
    const protein = parseFloat(document.getElementById('dietProtein').value) || 0;
    const carbs = parseFloat(document.getElementById('dietCarbs').value) || 0;
    const fats = parseFloat(document.getElementById('dietFats').value) || 0;
    const meals = document.getElementById('dietMeals').value.trim();

    if (!name) return showToast('Please enter a plan name', 'error');

    db.run(
        `INSERT INTO diet_plans (name, goal, target_calories, protein, carbs, fats, meals) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [name, goal, calories, protein, carbs, fats, meals]
    );
    saveDatabase();

    document.getElementById('dietForm').reset();
    renderDietPlans();
    showToast(`Diet plan "${name}" created!`, 'success');
}

function deleteDietPlan(id) {
    if (!confirm('Delete this diet plan?')) return;
    db.run('DELETE FROM diet_plans WHERE id = ?', [id]);
    saveDatabase();
    renderDietPlans();
    showToast('Diet plan deleted', 'info');
}

function renderDietPlans() {
    const container = document.getElementById('dietPlansList');
    const results = db.exec('SELECT * FROM diet_plans ORDER BY created_at DESC');

    if (!results.length || !results[0].values.length) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🥗</span>
                <p>No diet plans yet. Create your first one above!</p>
            </div>`;
        return;
    }

    const rows = results[0].values;
    container.innerHTML = rows.map(r => {
        const [id, name, goal, calories, protein, carbs, fats, meals] = r;
        return `
            <div class="plan-card">
                <div class="plan-card-header">
                    <h3 class="plan-card-title">${escHtml(name)}</h3>
                    <span class="plan-card-badge">${escHtml(goal || 'General')}</span>
                </div>
                <div class="plan-card-meta">
                    <span class="plan-meta-item">🔥 <strong>${calories}</strong> cal/day</span>
                    <span class="plan-meta-item">🥩 <strong>${protein}g</strong> protein</span>
                    <span class="plan-meta-item">🍞 <strong>${carbs}g</strong> carbs</span>
                    <span class="plan-meta-item">🧈 <strong>${fats}g</strong> fat</span>
                </div>
                ${meals ? `<div class="plan-card-body">${escHtml(meals)}</div>` : ''}
                <div class="plan-card-footer">
                    <button class="btn btn-danger" onclick="deleteDietPlan(${id})">
                        🗑️ Delete
                    </button>
                </div>
            </div>`;
    }).join('');
}

// ==================== WORKOUT PLANS ====================

function createWorkoutPlan() {
    const name = document.getElementById('workoutName').value.trim();
    const type = document.getElementById('workoutType').value;
    const duration = parseInt(document.getElementById('workoutDuration').value) || 0;
    const difficulty = document.getElementById('workoutDifficulty').value;
    const exercises = document.getElementById('workoutExercises').value.trim();

    if (!name) return showToast('Please enter a plan name', 'error');

    db.run(
        `INSERT INTO workout_plans (name, type, duration, difficulty, exercises) VALUES (?, ?, ?, ?, ?)`,
        [name, type, duration, difficulty, exercises]
    );
    saveDatabase();

    document.getElementById('workoutForm').reset();
    renderWorkoutPlans();
    showToast(`Workout plan "${name}" created!`, 'success');
}

function deleteWorkoutPlan(id) {
    if (!confirm('Delete this workout plan?')) return;
    db.run('DELETE FROM workout_plans WHERE id = ?', [id]);
    saveDatabase();
    renderWorkoutPlans();
    showToast('Workout plan deleted', 'info');
}

function renderWorkoutPlans() {
    const container = document.getElementById('workoutPlansList');
    const results = db.exec('SELECT * FROM workout_plans ORDER BY created_at DESC');

    if (!results.length || !results[0].values.length) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🏋️</span>
                <p>No workout plans yet. Create your first one above!</p>
            </div>`;
        return;
    }

    const rows = results[0].values;
    container.innerHTML = rows.map(r => {
        const [id, name, type, duration, difficulty, exercises] = r;
        const badgeClass = `type-${(type || '').toLowerCase()}`;
        return `
            <div class="plan-card">
                <div class="plan-card-header">
                    <h3 class="plan-card-title">${escHtml(name)}</h3>
                    <span class="plan-card-badge ${badgeClass}">${escHtml(type || 'General')}</span>
                </div>
                <div class="plan-card-meta">
                    <span class="plan-meta-item">⏱️ <strong>${duration}</strong> min</span>
                    <span class="plan-meta-item">📊 <strong>${escHtml(difficulty || 'N/A')}</strong></span>
                </div>
                ${exercises ? `<div class="plan-card-body">${escHtml(exercises)}</div>` : ''}
                <div class="plan-card-footer">
                    <button class="btn btn-danger" onclick="deleteWorkoutPlan(${id})">
                        🗑️ Delete
                    </button>
                </div>
            </div>`;
    }).join('');
}

// ==================== CALORIE TRACKER ====================

function logCalorie() {
    const date = document.getElementById('calDate').value;
    const mealType = document.getElementById('calMealType').value;
    const foodName = document.getElementById('calFoodName').value.trim();
    const calories = parseInt(document.getElementById('calAmount').value) || 0;
    const protein = parseFloat(document.getElementById('calProtein').value) || 0;
    const carbs = parseFloat(document.getElementById('calCarbs').value) || 0;
    const fat = parseFloat(document.getElementById('calFat').value) || 0;

    if (!foodName) return showToast('Please enter a food name', 'error');
    if (!date) return showToast('Please select a date', 'error');

    db.run(
        `INSERT INTO calorie_log (log_date, meal_type, food_name, calories, protein, carbs, fat) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [date, mealType, foodName, calories, protein, carbs, fat]
    );
    saveDatabase();

    // Reset only food fields, keep date & meal
    document.getElementById('calFoodName').value = '';
    document.getElementById('calAmount').value = '';
    document.getElementById('calProtein').value = '';
    document.getElementById('calCarbs').value = '';
    document.getElementById('calFat').value = '';

    refreshCalories();
    showToast(`Logged ${calories} cal for ${foodName}`, 'success');
}

function deleteCalorieEntry(id) {
    db.run('DELETE FROM calorie_log WHERE id = ?', [id]);
    saveDatabase();
    refreshCalories();
    showToast('Entry deleted', 'info');
}

function refreshCalories() {
    renderCalorieTable();
    updateCalorieSummary();
}

function renderCalorieTable() {
    const tbody = document.getElementById('calorieTableBody');
    const results = db.exec('SELECT * FROM calorie_log ORDER BY log_date DESC, created_at DESC LIMIT 50');

    if (!results.length || !results[0].values.length) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:32px;">No entries yet</td></tr>';
        return;
    }

    tbody.innerHTML = results[0].values.map(r => {
        const [id, date, meal, food, cal, prot, carb, fat] = r;
        return `<tr>
            <td>${date}</td>
            <td>${escHtml(meal || '')}</td>
            <td>${escHtml(food)}</td>
            <td><strong>${cal}</strong></td>
            <td>${prot}g</td>
            <td>${carb}g</td>
            <td>${fat}g</td>
            <td><button class="btn btn-danger" style="padding:6px 12px;font-size:12px" onclick="deleteCalorieEntry(${id})">🗑️</button></td>
        </tr>`;
    }).join('');
}

function updateCalorieSummary() {
    const today = getTodayStr();
    const results = db.exec(
        `SELECT COALESCE(SUM(calories),0), COALESCE(SUM(protein),0), COALESCE(SUM(carbs),0), COALESCE(SUM(fat),0) FROM calorie_log WHERE log_date = ?`,
        [today]
    );

    if (results.length && results[0].values.length) {
        const [cal, prot, carb, fat] = results[0].values[0];
        document.getElementById('cal-today-total').textContent = cal;
        document.getElementById('cal-today-protein').textContent = prot + 'g';
        document.getElementById('cal-today-carbs').textContent = carb + 'g';
        document.getElementById('cal-today-fat').textContent = fat + 'g';
    }
}

// ==================== BMI CALCULATOR ====================

function calculateBmi() {
    const date = document.getElementById('bmiDate').value;
    const weight = parseFloat(document.getElementById('bmiWeight').value);
    const heightCm = parseFloat(document.getElementById('bmiHeight').value);

    if (!weight || !heightCm) return showToast('Please enter weight and height', 'error');

    const heightM = heightCm / 100;
    const bmi = weight / (heightM * heightM);
    const bmiRounded = Math.round(bmi * 10) / 10;

    let category = '';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi < 25) category = 'Normal';
    else if (bmi < 30) category = 'Overweight';
    else category = 'Obese';

    // Update display
    document.getElementById('bmiValueDisplay').textContent = bmiRounded;
    const catEl = document.getElementById('bmiCategory');
    catEl.textContent = category;
    catEl.className = 'bmi-category ' + category.toLowerCase();

    // Save to DB
    db.run(
        `INSERT INTO bmi_records (record_date, weight, height, bmi, category) VALUES (?, ?, ?, ?, ?)`,
        [date, weight, heightCm, bmiRounded, category]
    );
    saveDatabase();

    renderBmiHistory();
    showToast(`BMI: ${bmiRounded} (${category})`, 'success');
}

function deleteBmiRecord(id) {
    db.run('DELETE FROM bmi_records WHERE id = ?', [id]);
    saveDatabase();
    renderBmiHistory();
    showToast('BMI record deleted', 'info');
}

function renderBmiHistory() {
    const tbody = document.getElementById('bmiTableBody');
    const results = db.exec('SELECT * FROM bmi_records ORDER BY record_date DESC LIMIT 30');

    if (!results.length || !results[0].values.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:32px;">No BMI records yet</td></tr>';
        return;
    }

    tbody.innerHTML = results[0].values.map(r => {
        const [id, date, weight, height, bmi, category] = r;
        const catClass = category.toLowerCase();
        return `<tr>
            <td>${date}</td>
            <td>${weight}</td>
            <td>${height}</td>
            <td><strong>${bmi}</strong></td>
            <td><span class="plan-card-badge ${catClass === 'normal' ? '' : catClass === 'underweight' ? 'type-cardio' : catClass === 'overweight' ? 'type-hiit' : 'type-crossfit'}">${category}</span></td>
            <td><button class="btn btn-danger" style="padding:6px 12px;font-size:12px" onclick="deleteBmiRecord(${id})">🗑️</button></td>
        </tr>`;
    }).join('');
}

// ==================== SUPPLEMENT STORE ====================

function renderSupplements(categoryFilter = 'all') {
    const grid = document.getElementById('supplementsGrid');
    const filtered = categoryFilter === 'all'
        ? SUPPLEMENTS
        : SUPPLEMENTS.filter(s => s.category === categoryFilter);

    grid.innerHTML = filtered.map(s => {
        const inCart = cart.find(c => c.id === s.id);
        const qty = inCart ? inCart.qty : 0;
        const stars = '★'.repeat(Math.floor(s.rating)) + (s.rating % 1 >= 0.5 ? '½' : '');

        return `
            <div class="supplement-card" data-category="${s.category}">
                <div class="supplement-image supplement-img-${s.category}">
                    <span class="supplement-emoji">${s.emoji}</span>
                    ${s.discount >= 25 ? `<span class="supplement-badge">🔥 Bestseller</span>` : ''}
                </div>
                <div class="supplement-info">
                    <span class="supplement-category">${s.category.replace('aminoacids', 'Amino Acids').replace('preworkout', 'Pre-Workout')}</span>
                    <h3 class="supplement-name">${escHtml(s.name)}</h3>
                    <p class="supplement-desc">${escHtml(s.desc)}</p>
                    <div class="supplement-pricing">
                        <div>
                            <span class="supplement-price">₹${s.price.toLocaleString('en-IN')}</span>
                            <span class="supplement-price-original">₹${s.originalPrice.toLocaleString('en-IN')}</span>
                        </div>
                        <span class="supplement-discount">${s.discount}% OFF</span>
                    </div>
                    <div class="supplement-rating">
                        <span class="supplement-stars">${stars}</span>
                        <span>${s.rating} (${s.reviews.toLocaleString('en-IN')} reviews)</span>
                    </div>
                    <div class="supplement-actions">
                        ${qty === 0
                            ? `<button class="btn btn-success" onclick="addToCart(${s.id})">
                                <span>🛒</span> Add to Cart
                              </button>`
                            : `<div class="qty-controls">
                                <button class="qty-btn" onclick="changeQty(${s.id}, -1)">−</button>
                                <span class="qty-value">${qty}</span>
                                <button class="qty-btn" onclick="changeQty(${s.id}, 1)">+</button>
                              </div>
                              <button class="btn btn-danger" onclick="removeFromCart(${s.id})" style="padding:10px 16px;font-size:13px;">
                                🗑️ Remove
                              </button>`
                        }
                    </div>
                </div>
            </div>`;
    }).join('');
}

function initSupplementFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderSupplements(btn.dataset.category);
        });
    });
}

function addToCart(productId) {
    const product = SUPPLEMENTS.find(s => s.id === productId);
    if (!product) return;

    const existing = cart.find(c => c.id === productId);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ id: productId, name: product.name, price: product.price, qty: 1 });
    }

    updateCartUI();
    renderSupplements(getCurrentFilter());
    showToast(`${product.name} added to cart`, 'success');
}

function removeFromCart(productId) {
    cart = cart.filter(c => c.id !== productId);
    updateCartUI();
    renderSupplements(getCurrentFilter());
    showToast('Item removed from cart', 'info');
}

function changeQty(productId, delta) {
    const item = cart.find(c => c.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        cart = cart.filter(c => c.id !== productId);
    }

    updateCartUI();
    renderSupplements(getCurrentFilter());
}

function getCurrentFilter() {
    const active = document.querySelector('.filter-btn.active');
    return active ? active.dataset.category : 'all';
}

function updateCartUI() {
    const totalItems = cart.reduce((sum, c) => sum + c.qty, 0);
    const totalPrice = cart.reduce((sum, c) => sum + c.price * c.qty, 0);

    document.getElementById('cartCount').textContent = totalItems;
    document.getElementById('cartTotal').textContent = '₹' + totalPrice.toLocaleString('en-IN');

    const checkoutBtn = document.getElementById('cartCheckoutBtn');
    checkoutBtn.disabled = totalItems === 0;
}

// ==================== PAYMENT MODAL ====================

function initPaymentModal() {
    // Checkout button
    document.getElementById('cartCheckoutBtn').addEventListener('click', openPaymentModal);

    // Close button
    document.getElementById('paymentModalClose').addEventListener('click', closePaymentModal);

    // Payment method toggle
    document.querySelectorAll('.payment-method-option').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('.payment-method-option').forEach(o => o.classList.remove('active'));
            opt.classList.add('active');

            const method = opt.querySelector('input').value;
            if (method === 'qr') {
                document.getElementById('paymentQrSection').classList.remove('hidden');
                document.getElementById('paymentUpiSection').classList.add('hidden');
            } else {
                document.getElementById('paymentQrSection').classList.add('hidden');
                document.getElementById('paymentUpiSection').classList.remove('hidden');
            }
        });
    });

    // QR Upload
    document.getElementById('qrUpload').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const img = document.getElementById('qrImage');
            img.src = ev.target.result;
            img.classList.remove('hidden');
            document.getElementById('qrPlaceholder').classList.add('hidden');
            // Save to localStorage for persistence
            localStorage.setItem('fitpulse_qr', ev.target.result);
            showToast('QR code uploaded successfully!', 'success');
        };
        reader.readAsDataURL(file);
    });

    // Generate default QR
    document.getElementById('generateDefaultQr').addEventListener('click', () => {
        generateDefaultQR();
    });

    // Confirm payment
    document.getElementById('confirmPaymentBtn').addEventListener('click', () => {
        processPayment();
    });
}

function openPaymentModal() {
    if (cart.length === 0) return;

    const modal = document.getElementById('paymentModal');
    modal.classList.remove('hidden');

    // Populate order summary
    const summaryEl = document.getElementById('paymentOrderSummary');
    summaryEl.innerHTML = cart.map(item => `
        <div class="payment-item">
            <div>
                <span class="payment-item-name">${escHtml(item.name)}</span>
                <span class="payment-item-qty"> × ${item.qty}</span>
            </div>
            <span class="payment-item-price">₹${(item.price * item.qty).toLocaleString('en-IN')}</span>
        </div>
    `).join('');

    const total = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
    document.getElementById('paymentTotalAmount').textContent = '₹' + total.toLocaleString('en-IN');

    // Restore saved QR if available
    const savedQR = localStorage.getItem('fitpulse_qr');
    if (savedQR) {
        const img = document.getElementById('qrImage');
        img.src = savedQR;
        img.classList.remove('hidden');
        document.getElementById('qrPlaceholder').classList.add('hidden');
    }
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.add('hidden');
}

function generateDefaultQR() {
    // Generate a simple QR-like pattern using Canvas
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // White background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 256);

    // Draw QR-like pattern
    ctx.fillStyle = '#000000';
    const size = 8;
    const modules = 256 / size;

    // Corner finder patterns
    function drawFinderPattern(x, y) {
        // Outer border
        ctx.fillRect(x * size, y * size, 7 * size, 7 * size);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect((x + 1) * size, (y + 1) * size, 5 * size, 5 * size);
        ctx.fillStyle = '#000000';
        ctx.fillRect((x + 2) * size, (y + 2) * size, 3 * size, 3 * size);
    }

    drawFinderPattern(1, 1);
    drawFinderPattern(modules - 9, 1);
    drawFinderPattern(1, modules - 9);

    // Random data modules
    for (let i = 0; i < modules; i++) {
        for (let j = 0; j < modules; j++) {
            // Skip finder patterns area
            if ((i < 10 && j < 10) || (i > modules - 11 && j < 10) || (i < 10 && j > modules - 11)) continue;
            if (Math.random() > 0.55) {
                ctx.fillRect(i * size, j * size, size, size);
            }
        }
    }

    // Add "SCAN TO PAY" text
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCAN TO PAY', 128, 248);

    const dataUrl = canvas.toDataURL();
    const img = document.getElementById('qrImage');
    img.src = dataUrl;
    img.classList.remove('hidden');
    document.getElementById('qrPlaceholder').classList.add('hidden');
    localStorage.setItem('fitpulse_qr', dataUrl);
    showToast('Default QR code generated!', 'success');
}

function processPayment() {
    const method = document.querySelector('.payment-method-option.active input').value;

    if (method === 'upi') {
        const upiId = document.getElementById('upiIdInput').value.trim();
        if (!upiId) {
            return showToast('Please enter a UPI ID', 'error');
        }
    }

    // Check if QR was uploaded/generated for QR method
    if (method === 'qr') {
        const qrImg = document.getElementById('qrImage');
        if (qrImg.classList.contains('hidden')) {
            return showToast('Please upload or generate a QR code first', 'error');
        }
    }

    // Save order to DB
    const total = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
    const itemsJson = JSON.stringify(cart.map(c => ({ name: c.name, qty: c.qty, price: c.price })));

    db.run(
        `INSERT INTO orders (user_id, items_json, total, payment_method) VALUES (?, ?, ?, ?)`,
        [currentUser ? currentUser.id : null, itemsJson, total, method === 'qr' ? 'QR Code' : 'UPI']
    );
    saveDatabase();

    // Clear cart
    cart = [];
    updateCartUI();
    renderSupplements(getCurrentFilter());
    closePaymentModal();
    renderOrderHistory();

    showToast('🎉 Payment successful! Order placed.', 'success');
}

function renderOrderHistory() {
    const tbody = document.getElementById('orderTableBody');
    const userId = currentUser ? currentUser.id : null;
    const results = db.exec('SELECT * FROM orders ORDER BY created_at DESC LIMIT 20');

    if (!results.length || !results[0].values.length) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:32px;">No orders yet</td></tr>';
        return;
    }

    tbody.innerHTML = results[0].values.map(r => {
        const [id, userId, itemsJson, total, paymentMethod, status, createdAt] = r;
        let items = [];
        try { items = JSON.parse(itemsJson); } catch (e) {}
        const itemsStr = items.map(i => `${i.name} ×${i.qty}`).join(', ');

        return `<tr>
            <td><strong>#FP${String(id).padStart(4, '0')}</strong></td>
            <td>${createdAt || getTodayStr()}</td>
            <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(itemsStr)}">${escHtml(itemsStr)}</td>
            <td><strong>₹${Number(total).toLocaleString('en-IN')}</strong></td>
            <td><span class="status-badge ${status === 'Paid' ? 'paid' : 'pending'}">${status}</span></td>
        </tr>`;
    }).join('');
}

// ==================== DASHBOARD ====================

function refreshDashboard() {
    // Calories today
    const today = getTodayStr();
    const calRes = db.exec(`SELECT COALESCE(SUM(calories),0) FROM calorie_log WHERE log_date = ?`, [today]);
    document.getElementById('dash-calories-today').textContent = calRes.length ? calRes[0].values[0][0] : 0;

    // Diet plan count
    const dietRes = db.exec('SELECT COUNT(*) FROM diet_plans');
    document.getElementById('dash-diet-count').textContent = dietRes.length ? dietRes[0].values[0][0] : 0;

    // Workout plan count
    const workRes = db.exec('SELECT COUNT(*) FROM workout_plans');
    document.getElementById('dash-workout-count').textContent = workRes.length ? workRes[0].values[0][0] : 0;

    // Latest BMI
    const bmiRes = db.exec('SELECT bmi FROM bmi_records ORDER BY record_date DESC LIMIT 1');
    document.getElementById('dash-bmi-latest').textContent = bmiRes.length && bmiRes[0].values.length ? bmiRes[0].values[0][0] : '—';

    // Dashboard charts
    renderDashboardCharts();
}

function renderDashboardCharts() {
    // Calorie chart (last 7 days)
    const days = [];
    const calData = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        days.push(d.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' }));
        const res = db.exec(`SELECT COALESCE(SUM(calories),0) FROM calorie_log WHERE log_date = ?`, [dateStr]);
        calData.push(res.length ? res[0].values[0][0] : 0);
    }

    renderChart('dashCalorieChart', 'bar', {
        labels: days,
        datasets: [{
            label: 'Calories',
            data: calData,
            backgroundColor: createGradientArray('dashCalorieChart', '#a855f7', '#6366f1'),
            borderRadius: 6,
            borderSkipped: false
        }]
    });

    // Weight chart
    const weightRes = db.exec('SELECT record_date, weight FROM bmi_records ORDER BY record_date ASC LIMIT 20');
    if (weightRes.length && weightRes[0].values.length) {
        renderChart('dashWeightChart', 'line', {
            labels: weightRes[0].values.map(r => r[0]),
            datasets: [{
                label: 'Weight (kg)',
                data: weightRes[0].values.map(r => r[1]),
                borderColor: '#22d3ee',
                backgroundColor: 'rgba(34, 211, 238, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#22d3ee',
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        });
    } else {
        renderChart('dashWeightChart', 'line', {
            labels: ['No data'],
            datasets: [{
                label: 'Weight (kg)',
                data: [0],
                borderColor: '#22d3ee',
                backgroundColor: 'rgba(34, 211, 238, 0.1)',
            }]
        });
    }
}

// ==================== PROGRESS CHARTS ====================

function refreshProgressCharts() {
    // Weight progress
    const weightRes = db.exec('SELECT record_date, weight FROM bmi_records ORDER BY record_date ASC');
    if (weightRes.length && weightRes[0].values.length) {
        renderChart('progressWeightChart', 'line', {
            labels: weightRes[0].values.map(r => r[0]),
            datasets: [{
                label: 'Weight (kg)',
                data: weightRes[0].values.map(r => r[1]),
                borderColor: '#a855f7',
                backgroundColor: 'rgba(168, 85, 247, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#a855f7',
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        });
    } else {
        renderChart('progressWeightChart', 'line', {
            labels: ['No data yet'],
            datasets: [{ label: 'Weight (kg)', data: [0], borderColor: '#a855f7' }]
        });
    }

    // Daily calorie intake (last 14 days)
    const calDays = [];
    const calValues = [];
    for (let i = 13; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        calDays.push(d.toLocaleDateString('en', { month: 'short', day: 'numeric' }));
        const res = db.exec(`SELECT COALESCE(SUM(calories),0) FROM calorie_log WHERE log_date = ?`, [dateStr]);
        calValues.push(res.length ? res[0].values[0][0] : 0);
    }

    renderChart('progressCalorieChart', 'bar', {
        labels: calDays,
        datasets: [{
            label: 'Calories',
            data: calValues,
            backgroundColor: createGradientArray('progressCalorieChart', '#22d3ee', '#14b8a6'),
            borderRadius: 6,
            borderSkipped: false
        }]
    });

    // BMI history
    const bmiRes = db.exec('SELECT record_date, bmi FROM bmi_records ORDER BY record_date ASC');
    if (bmiRes.length && bmiRes[0].values.length) {
        renderChart('progressBmiChart', 'line', {
            labels: bmiRes[0].values.map(r => r[0]),
            datasets: [{
                label: 'BMI',
                data: bmiRes[0].values.map(r => r[1]),
                borderColor: '#f97316',
                backgroundColor: 'rgba(249, 115, 22, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#f97316',
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        });
    } else {
        renderChart('progressBmiChart', 'line', {
            labels: ['No data yet'],
            datasets: [{ label: 'BMI', data: [0], borderColor: '#f97316' }]
        });
    }

    // Macro breakdown (today)
    const today = getTodayStr();
    const macroRes = db.exec(
        `SELECT COALESCE(SUM(protein),0), COALESCE(SUM(carbs),0), COALESCE(SUM(fat),0) FROM calorie_log WHERE log_date = ?`,
        [today]
    );
    let protein = 0, carbs = 0, fat = 0;
    if (macroRes.length && macroRes[0].values.length) {
        [protein, carbs, fat] = macroRes[0].values[0];
    }

    renderChart('progressMacroChart', 'doughnut', {
        labels: ['Protein', 'Carbs', 'Fat'],
        datasets: [{
            data: [protein, carbs, fat],
            backgroundColor: ['#a855f7', '#22d3ee', '#f97316'],
            borderWidth: 0,
            hoverOffset: 8
        }]
    }, {
        cutout: '65%',
        plugins: {
            legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 16, font: { size: 13 } } }
        }
    });
}

// ==================== CHART HELPERS ====================

function renderChart(canvasId, type, data, extraOpts = {}) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    // Destroy existing chart
    if (charts[canvasId]) {
        charts[canvasId].destroy();
    }

    const defaultOpts = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                display: type !== 'bar',
                labels: { color: '#94a3b8', font: { size: 12, family: 'Inter' } }
            }
        },
        scales: type === 'doughnut' ? {} : {
            x: {
                grid: { color: 'rgba(255,255,255,0.04)' },
                ticks: { color: '#64748b', font: { size: 11 } }
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.04)' },
                ticks: { color: '#64748b', font: { size: 11 } },
                beginAtZero: true
            }
        }
    };

    // Merge options
    const options = deepMerge(defaultOpts, extraOpts);

    charts[canvasId] = new Chart(ctx, { type, data, options });
}

function createGradientArray(canvasId, color1, color2) {
    // Return solid colors as fallback (gradient on individual bars)
    return color1;
}

function deepMerge(target, source) {
    const output = { ...target };
    for (const key in source) {
        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
            output[key] = deepMerge(target[key] || {}, source[key]);
        } else {
            output[key] = source[key];
        }
    }
    return output;
}

// ==================== REFRESH ALL ====================

function refreshAll() {
    refreshDashboard();
    renderDietPlans();
    renderWorkoutPlans();
    refreshCalories();
    renderBmiHistory();
    renderOrderHistory();
}

// ==================== UTILITIES ====================

function escHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;

    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ==================== START APP ====================

document.addEventListener('DOMContentLoaded', initApp);
