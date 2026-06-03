// FitWeb - Premium Fitness Application Script

// App state management
const appState = {
    activeTab: 'calories',
    maintenanceCalories: 2000, // default placeholder until user calculates
    bmi: null,
    selectedFood: 'paneer',
    selectedServing: 100, // grams
    customWeight: 100 // grams
};

// Comprehensive Food Database (nutrients per 100g)
const foodDatabase = {
    paneer: {
        name: 'Paneer (Cottage Cheese)',
        calories: 290,
        protein: 18.5,
        fat: 22.0,
        carbs: 4.0
    },
    soya_chunks: {
        name: 'Soya Chunks (Dry)',
        calories: 345,
        protein: 52.0,
        fat: 0.5,
        carbs: 33.0
    },
    milk: {
        name: 'Whole Milk',
        calories: 60,
        protein: 3.2,
        fat: 3.2,
        carbs: 4.8
    },
    rice: {
        name: 'White Rice (Cooked)',
        calories: 130,
        protein: 2.7,
        fat: 0.3,
        carbs: 28.0
    },
    egg: {
        name: 'Whole Egg (Boiled)',
        calories: 143,
        protein: 12.6,
        fat: 9.5,
        carbs: 0.7
    },
    chicken: {
        name: 'Chicken Breast (Cooked)',
        calories: 165,
        protein: 31.0,
        fat: 3.6,
        carbs: 0.0
    },
    tofu: {
        name: 'Firm Tofu',
        calories: 96,
        protein: 11.5,
        fat: 5.5,
        carbs: 2.5
    },
    fish: {
        name: 'Fish (Lean / Raw Milkfish)',
        calories: 148,
        protein: 21.0,
        fat: 6.7,
        carbs: 0.0
    },
    chapati: {
        name: 'Chapati (Whole Wheat)',
        calories: 264,
        protein: 8.0,
        fat: 3.0,
        carbs: 50.0
    },
    potato: {
        name: 'Potato (Boiled)',
        calories: 87,
        protein: 1.9,
        fat: 0.1,
        carbs: 20.0
    },
    cheese: {
        name: 'Cheddar Cheese',
        calories: 404,
        protein: 23.0,
        fat: 33.0,
        carbs: 3.0
    },
    cream: {
        name: 'Heavy Cream',
        calories: 345,
        protein: 2.0,
        fat: 37.0,
        carbs: 3.0
    },
    peanut_butter: {
        name: 'Peanut Butter (Natural)',
        calories: 588,
        protein: 25.0,
        fat: 50.0,
        carbs: 20.0
    }
};

// Fitness Quotes Database
const fitnessQuotes = [
    { text: "The only bad workout is the one that didn't happen.", author: "Unknown" },
    { text: "Your body can stand almost anything. It's your mind that you have to convince.", author: "Unknown" },
    { text: "Fitness is not about being better than someone else. It's about being better than you used to be.", author: "Khloe Kardashian" },
    { text: "What hurts today makes you stronger tomorrow.", author: "Jay Cutler" },
    { text: "Gold medals aren't really made of gold. They're made of sweat, determination, and a hard-to-find alloy called guts.", author: "Dan Gable" },
    { text: "Success starts with self-discipline.", author: "Dwayne Johnson" },
    { text: "The difference between the impossible and the possible lies in a person's determination.", author: "Tommy Lasorda" },
    { text: "If it doesn't challenge you, it doesn't change you.", author: "Fred Devito" },
    { text: "Rome wasn't built in a day, but they worked on it every single day.", author: "Unknown" },
    { text: "You don't have to be extreme, just consistent.", author: "Unknown" },
    { text: "Exercise is labor without weariness.", author: "Samuel Johnson" },
    { text: "Take care of your body. It's the only place you have to live.", author: "Jim Rohn" }
];

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    setupTabNavigation();
    setupFoodCounter();
    setupCalculators();
    setupQuotes();
    syncMaintenanceTargets();
    setupMoreDetails();
    setupExercisesSection();
});

// Tab Navigation Logic
function setupTabNavigation() {
    const tabs = document.querySelectorAll('.nav-tab');
    const sections = document.querySelectorAll('.app-section');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-target');
            
            // Update active state in state object
            appState.activeTab = target;
            document.body.setAttribute('data-active-tab', target);
            
            // Toggle active classes
            tabs.forEach(t => t.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            tab.classList.add('active');
            const targetSection = document.getElementById(target);
            if (targetSection) {
                targetSection.classList.add('active');
            }
            
            // Trigger animation
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}

// Food Calorie Counter logic
function setupFoodCounter() {
    const foodSelect = document.getElementById('food-select');
    const customWeightInput = document.getElementById('custom-weight');
    const presetBtns = document.querySelectorAll('.btn-toggle[data-serving]');
    const customWeightContainer = document.getElementById('custom-weight-container');
    
    // Populate select element dynamically
    foodSelect.innerHTML = '';
    for (const key in foodDatabase) {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = foodDatabase[key].name;
        foodSelect.appendChild(option);
    }
    
    // Food change listener
    foodSelect.addEventListener('change', (e) => {
        appState.selectedFood = e.target.value;
        updateNutrientDisplay();
    });
    
    // Serving preset change listeners
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            presetBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const serving = btn.getAttribute('data-serving');
            if (serving === 'custom') {
                customWeightContainer.style.display = 'flex';
                appState.selectedServing = parseFloat(customWeightInput.value) || 0;
            } else {
                customWeightContainer.style.display = 'none';
                appState.selectedServing = parseFloat(serving);
            }
            updateNutrientDisplay();
        });
    });
    
    // Custom weight typing listener
    customWeightInput.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value) || 0;
        appState.customWeight = val;
        appState.selectedServing = val;
        updateNutrientDisplay();
    });
    
    // Initial display run
    updateNutrientDisplay();
}

function updateNutrientDisplay() {
    const food = foodDatabase[appState.selectedFood];
    const grams = appState.selectedServing;
    
    if (!food || grams <= 0) return;
    
    const factor = grams / 100;
    
    const caloriesVal = Math.round(food.calories * factor);
    const proteinVal = (food.protein * factor).toFixed(1);
    const fatVal = (food.fat * factor).toFixed(1);
    const carbsVal = (food.carbs * factor).toFixed(1);
    
    // Update labels and counter
    animateCounter('food-calories-display', caloriesVal, 'kcal');
    document.getElementById('food-protein-display').textContent = `${proteinVal}g`;
    document.getElementById('food-fat-display').textContent = `${fatVal}g`;
    document.getElementById('food-carbs-display').textContent = `${carbsVal}g`;
    
    // Set specific badge labels for visual feedback
    document.getElementById('serving-weight-label').textContent = `${grams}g`;
}

// Helper to animate calorie changes smoothly
function animateCounter(elementId, targetValue, suffix = '') {
    const el = document.getElementById(elementId);
    if (!el) return;
    
    const startValue = parseInt(el.textContent.replace(/[^\d]/g, '')) || 0;
    const duration = 300; // ms
    const startTime = performance.now();
    
    function update(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const currentVal = Math.round(startValue + progress * (targetValue - startValue));
        el.textContent = `${currentVal}${suffix}`;
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            el.textContent = `${targetValue}${suffix}`;
        }
    }
    requestAnimationFrame(update);
}

// Calculators logic
function setupCalculators() {
    const bmiForm = document.getElementById('bmi-form');
    const maintenanceForm = document.getElementById('maintenance-form');
    
    // BMI Form Submission
    bmiForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const weight = parseFloat(document.getElementById('bmi-weight').value);
        const height = parseFloat(document.getElementById('bmi-height').value) / 100; // cm to m
        
        if (weight > 0 && height > 0) {
            const bmi = weight / (height * height);
            appState.bmi = bmi;
            
            const resultBox = document.getElementById('bmi-result-box');
            const resultVal = document.getElementById('bmi-val');
            const resultBadge = document.getElementById('bmi-badge');
            
            resultBox.classList.add('active');
            resultVal.textContent = bmi.toFixed(1);
            
            // Determine BMI Category and Class styling
            resultBadge.className = 'bmi-badge';
            if (bmi < 18.5) {
                resultBadge.textContent = 'Underweight';
                resultBadge.classList.add('bmi-underweight');
            } else if (bmi >= 18.5 && bmi < 25) {
                resultBadge.textContent = 'Normal Weight';
                resultBadge.classList.add('bmi-normal');
            } else if (bmi >= 25 && bmi < 30) {
                resultBadge.textContent = 'Overweight';
                resultBadge.classList.add('bmi-overweight');
            } else {
                resultBadge.textContent = 'Obese';
                resultBadge.classList.add('bmi-obese');
            }
        }
    });
    
    // Maintenance Calories Form Submission
    maintenanceForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const gender = document.getElementById('maint-gender').value;
        const age = parseFloat(document.getElementById('maint-age').value);
        const weight = parseFloat(document.getElementById('maint-weight').value);
        const height = parseFloat(document.getElementById('maint-height').value);
        const activity = parseFloat(document.getElementById('maint-activity').value);
        
        if (age > 0 && weight > 0 && height > 0) {
            // Mifflin-St Jeor Equation
            let bmr = 0;
            if (gender === 'male') {
                bmr = 10 * weight + 6.25 * height - 5 * age + 5;
            } else {
                bmr = 10 * weight + 6.25 * height - 5 * age - 161;
            }
            
            const maintenance = Math.round(bmr * activity);
            appState.maintenanceCalories = maintenance;
            
            const resultBox = document.getElementById('maint-result-box');
            resultBox.classList.add('active');
            
            animateCounter('maint-val', maintenance, ' kcal');
            
            // Sync with weight loss & weight gain pages
            syncMaintenanceTargets();
        }
    });
    
    // Sync slider controls in section B & C
    setupSliders();
}

// Sliders and state synchronization for loss/gain targets
function setupSliders() {
    // Loss Slider
    const deficitSlider = document.getElementById('loss-deficit-slider');
    const deficitValueEl = document.getElementById('loss-deficit-value');
    
    deficitSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        deficitValueEl.textContent = `${val} kcal`;
        calculateLossTargets(val);
    });
    
    // Gain Slider
    const surplusSlider = document.getElementById('gain-surplus-slider');
    const surplusValueEl = document.getElementById('gain-surplus-value');
    
    surplusSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        surplusValueEl.textContent = `${val} kcal`;
        calculateGainTargets(val);
    });
}

function syncMaintenanceTargets() {
    // Update global visual banners showing computed BMR sync values
    const stateWidgets = document.querySelectorAll('.state-maint-val');
    stateWidgets.forEach(widget => {
        widget.textContent = `${appState.maintenanceCalories} kcal`;
    });
    
    // Re-trigger sliders to recalculate based on new maintenance calories
    const deficitVal = parseInt(document.getElementById('loss-deficit-slider').value);
    calculateLossTargets(deficitVal);
    
    const surplusVal = parseInt(document.getElementById('gain-surplus-slider').value);
    calculateGainTargets(surplusVal);
}

function calculateLossTargets(deficit) {
    const dailyTarget = appState.maintenanceCalories - deficit;
    document.getElementById('loss-target-calories').textContent = `${dailyTarget} kcal`;
    
    // Approx weight loss estimate (3500 kcal deficit ~ 0.45kg/1lb loss per week, so deficit * 7 / 7700 = kg loss)
    const weeklyKgLoss = (deficit * 7) / 7700;
    document.getElementById('loss-projected-rate').textContent = `~${weeklyKgLoss.toFixed(2)} kg`;
}

function calculateGainTargets(surplus) {
    const dailyTarget = appState.maintenanceCalories + surplus;
    document.getElementById('gain-target-calories').textContent = `${dailyTarget} kcal`;
    
    // Weight gain estimate (surplus * 7 / 7700 = kg muscle/fat gain per week)
    const weeklyKgGain = (surplus * 7) / 7700;
    document.getElementById('gain-projected-rate').textContent = `~${weeklyKgGain.toFixed(2)} kg`;
}

// Quote display generator
function setupQuotes() {
    const quoteText = document.getElementById('quote-text');
    const quoteAuthor = document.getElementById('quote-author');
    const quoteBtn = document.getElementById('new-quote-btn');
    
    function displayRandomQuote() {
        const randomIndex = Math.floor(Math.random() * fitnessQuotes.length);
        const quote = fitnessQuotes[randomIndex];
        
        quoteText.style.opacity = 0;
        quoteAuthor.style.opacity = 0;
        
        setTimeout(() => {
            quoteText.textContent = `"${quote.text}"`;
            quoteAuthor.textContent = `— ${quote.author}`;
            quoteText.style.opacity = 1;
            quoteAuthor.style.opacity = 1;
        }, 300);
    }
    
    if (quoteBtn) {
        quoteBtn.addEventListener('click', displayRandomQuote);
    }
    
    // CSS Transition for fade
    quoteText.style.transition = 'opacity 0.3s ease';
    quoteAuthor.style.transition = 'opacity 0.3s ease';
    
    // Show one immediately
    displayRandomQuote();
    
    // Auto rotate every 25 seconds
    setInterval(displayRandomQuote, 25000);
}

// More details collapsible section logic
function setupMoreDetails() {
    const toggleBtn = document.getElementById('toggle-more-details');
    const contentDiv = document.getElementById('more-details-content');
    const chevronSvg = document.getElementById('details-chevron');
    
    // Toggle main details panel
    if (toggleBtn && contentDiv) {
        toggleBtn.addEventListener('click', () => {
            const isExpanded = contentDiv.style.display !== 'none';
            if (isExpanded) {
                contentDiv.style.display = 'none';
                toggleBtn.classList.remove('expanded');
                if (chevronSvg) chevronSvg.style.transform = 'rotate(0deg)';
            } else {
                contentDiv.style.display = 'block';
                toggleBtn.classList.add('expanded');
                if (chevronSvg) chevronSvg.style.transform = 'rotate(180deg)';
            }
        });
    }

    // Tab buttons switching inside details
    const tabButtons = document.querySelectorAll('.details-tab-btn');
    const panels = document.querySelectorAll('.details-panel');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active classes
            tabButtons.forEach(b => b.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));

            // Add active class to clicked button
            btn.classList.add('active');

            // Find matching panel and activate it
            const panelId = btn.getAttribute('data-panel');
            const targetPanel = document.getElementById(panelId);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
        });
    });

    // Search filter inside Common Foods Table
    const searchInput = document.getElementById('food-table-search');
    const foodTableRows = document.querySelectorAll('#common-foods-table tbody tr');

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();

            foodTableRows.forEach(row => {
                const foodName = row.cells[0].textContent.toLowerCase();
                const category = row.getAttribute('data-category').toLowerCase();
                
                if (foodName.includes(query) || category.includes(query)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }
}

// Exercises For All categorization logic
function setupExercisesSection() {
    // Note: We use querySelectorAll on the details-tab-btn triggers in .exercise-tabs
    const exerciseTabBtns = document.querySelectorAll('.exercise-tabs .details-tab-btn');
    const exerciseCards = document.querySelectorAll('.exercise-card');
    const blueprintPanel = document.getElementById('exercise-blueprint-panel');
    const exercisesGrid = document.getElementById('exercises-grid');

    exerciseTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active style from all sibling triggers in .exercise-tabs
            exerciseTabBtns.forEach(b => b.classList.remove('active'));
            
            // Add active style to clicked button
            btn.classList.add('active');

            const category = btn.getAttribute('data-excat');

            if (category === 'blueprint') {
                // Hide exercise cards grid, show blueprint panel
                if (exercisesGrid) exercisesGrid.style.display = 'none';
                if (blueprintPanel) blueprintPanel.style.display = 'block';
            } else {
                // Show exercise cards grid, hide blueprint panel
                if (exercisesGrid) exercisesGrid.style.display = 'grid';
                if (blueprintPanel) blueprintPanel.style.display = 'none';

                // Filter cards
                exerciseCards.forEach(card => {
                    const cardCat = card.getAttribute('data-excategory');
                    if (category === 'all' || cardCat === category) {
                        card.style.display = 'flex'; // our styling for cards is flex/block
                    } else {
                        card.style.display = 'none';
                    }
                });
            }
        });
    });
}
