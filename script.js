/* ============================================================
   NUTRI FREE — script.js
   Features: Navbar, BMI Calc, Diet Planner, Tips Slider,
             Contact Validation, Scroll Reveal
   ============================================================ */

/* ============================================================
   1. STICKY NAVBAR — adds "scrolled" class on scroll
   ============================================================ */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

/* ============================================================
   2. HAMBURGER MENU — toggle nav links on mobile
   ============================================================ */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
});

// Close menu when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
  });
});

/* ============================================================
   3. SMOOTH SCROLL — native CSS handles it (scroll-behavior: smooth)
      but we add active nav-link highlighting
   ============================================================ */
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY + 100;
  sections.forEach(section => {
    const sectionTop    = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const sectionId     = section.getAttribute('id');
    const navLink       = document.querySelector(`.nav-links a[href="#${sectionId}"]`);
    if (navLink) {
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        navLink.style.color = 'var(--green-700)';
        navLink.style.background = 'var(--green-50)';
      } else {
        navLink.style.color = '';
        navLink.style.background = '';
      }
    }
  });
});

/* ============================================================
   4. SCROLL REVEAL — fade-in elements as they enter viewport
   ============================================================ */
// Add .reveal class to all major section children
const revealTargets = document.querySelectorAll(
  '.nutrient-card, .recipe-card, .about-card, .pillar, .tip-extra-card, .ci-item'
);
revealTargets.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger each card slightly for a cascade effect
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, (entry.target.dataset.delay || 0));
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealTargets.forEach((el, i) => {
  el.dataset.delay = (i % 6) * 80; // stagger delay per card in a row
  revealObserver.observe(el);
});

/* ============================================================
   5. BMI CALCULATOR
   Formula: BMI = weight(kg) / (height(m))²
   ============================================================ */

/**
 * Calculates BMI from height (cm) and weight (kg),
 * displays the result and animates the arc gauge.
 */
function calculateBMI() {
  const heightCm = parseFloat(document.getElementById('bmiHeight').value);
  const weightKg = parseFloat(document.getElementById('bmiWeight').value);

  const heightInput = document.getElementById('bmiHeight');
  const weightInput = document.getElementById('bmiWeight');

  // Basic validation
  if (!heightCm || !weightKg || heightCm < 50 || heightCm > 250 || weightKg < 10 || weightKg > 300) {
    heightInput.style.borderColor = 'var(--accent-red)';
    weightInput.style.borderColor = 'var(--accent-red)';
    document.getElementById('bmiCategory').textContent = 'Please enter valid height and weight.';
    document.getElementById('bmiCategory').style.background = '#fef2f2';
    document.getElementById('bmiCategory').style.color = 'var(--accent-red)';
    return;
  }

  heightInput.style.borderColor = '';
  weightInput.style.borderColor = '';

  const heightM  = heightCm / 100;
  const bmi      = weightKg / (heightM * heightM);
  const bmiFixed = bmi.toFixed(1);

  // Display the number
  document.getElementById('bmiValue').textContent = bmiFixed;

  // Determine category and style
  let category, color, bgColor;
  if (bmi < 18.5) {
    category = '🔵 Underweight — Consider consulting a nutritionist.';
    color    = '#3b82f6';
    bgColor  = '#eff6ff';
  } else if (bmi < 25) {
    category = '✅ Normal Weight — Great job! Maintain your lifestyle.';
    color    = 'var(--green-700)';
    bgColor  = 'var(--green-50)';
  } else if (bmi < 30) {
    category = '🟡 Overweight — A balanced diet & exercise can help.';
    color    = '#b45309';
    bgColor  = '#fffbeb';
  } else {
    category = '🔴 Obese — Please consult a healthcare professional.';
    color    = '#dc2626';
    bgColor  = '#fef2f2';
  }

  const categoryEl = document.getElementById('bmiCategory');
  categoryEl.textContent = category;
  categoryEl.style.color      = color;
  categoryEl.style.background = bgColor;
  categoryEl.style.borderColor = color;

  // Animate the arc gauge
  // Arc total length ≈ 283 (half circle circumference of r=90)
  // BMI range mapped: 10 → 40 (clamped). 10=0%, 40=100%
  const arcLength   = 283;
  const bmiClamped  = Math.max(10, Math.min(40, bmi));
  const fillPercent = (bmiClamped - 10) / 30;
  const dashArray   = `${(fillPercent * arcLength).toFixed(1)} ${arcLength}`;

  const arcFill = document.getElementById('bmiArcFill');
  arcFill.style.stroke = color;
  arcFill.style.transition = 'stroke-dasharray 1s cubic-bezier(0.4,0,0.2,1)';
  arcFill.style.strokeDasharray = dashArray;
}

/* ============================================================
   6. DIET PLANNER
   Returns a tailored meal plan based on age group + goal
   ============================================================ */

// Meal plan data: mealPlans[ageGroup][goal] → { title, subtitle, meals[] }
const mealPlans = {
  child: {
    weightloss: {
      title: 'Child — Active & Balanced',
      subtitle: 'Ages 5–12 · Light & Nutritious',
      meals: [
        { label: 'Breakfast 🌅', name: 'Oatmeal with Banana & Honey', desc: 'Whole oats, sliced banana, drizzle of honey, warm milk.' },
        { label: 'Lunch 🌞', name: 'Veggie Wrap with Hummus', desc: 'Whole wheat tortilla, hummus, cucumber, lettuce, shredded carrot.' },
        { label: 'Snack 🍎', name: 'Apple Slices & Peanut Butter', desc: 'Fresh apple wedges with 2 tbsp natural peanut butter.' },
        { label: 'Dinner 🌙', name: 'Grilled Chicken with Rice & Veggies', desc: 'Lean chicken, brown rice, steamed broccoli and peas.' }
      ]
    },
    muscle: {
      title: 'Child — Growing Strong',
      subtitle: 'Ages 5–12 · Protein-Rich',
      meals: [
        { label: 'Breakfast 🌅', name: 'Egg & Cheese Toast', desc: 'Scrambled eggs, whole-grain toast, low-fat cheese, orange juice.' },
        { label: 'Lunch 🌞', name: 'Tuna Sandwich & Milk', desc: 'Tuna salad, whole wheat bread, cherry tomatoes, low-fat milk.' },
        { label: 'Snack 🥛', name: 'Yogurt Parfait', desc: 'Greek yogurt, granola, fresh berries — great protein boost.' },
        { label: 'Dinner 🌙', name: 'Lentil Dal with Brown Rice', desc: 'Protein-packed red lentils, brown rice, side salad.' }
      ]
    },
    maintain: {
      title: 'Child — Healthy & Happy',
      subtitle: 'Ages 5–12 · Balanced Everyday',
      meals: [
        { label: 'Breakfast 🌅', name: 'Whole Grain Cereal & Fruit', desc: 'Fibre-rich cereal, semi-skimmed milk, fresh strawberries.' },
        { label: 'Lunch 🌞', name: 'Cheese Quesadilla & Salsa', desc: 'Whole-wheat tortilla, melted cheese, tomato salsa, sour cream.' },
        { label: 'Snack 🍊', name: 'Orange & Cheese Cubes', desc: 'Seasonal fruit with calcium-rich cheese.' },
        { label: 'Dinner 🌙', name: 'Pasta Primavera', desc: 'Whole wheat pasta, mixed vegetables, light tomato sauce, parmesan.' }
      ]
    },
    energy: {
      title: 'Child — Full of Energy',
      subtitle: 'Ages 5–12 · Energy Boosting',
      meals: [
        { label: 'Breakfast 🌅', name: 'Banana Smoothie & Toast', desc: 'Banana, milk, honey smoothie with peanut butter toast.' },
        { label: 'Lunch 🌞', name: 'Rice & Chicken Bowl', desc: 'Steamed white rice, grilled chicken strips, sweet corn, mild sauce.' },
        { label: 'Snack 🫐', name: 'Blueberry Muffin (Homemade)', desc: 'Oat-based muffin with blueberries — natural energy snack.' },
        { label: 'Dinner 🌙', name: 'Sweet Potato & Bean Stew', desc: 'Hearty sweet potato, black beans, mild spices, crusty bread.' }
      ]
    }
  },
  teen: {
    weightloss: {
      title: 'Teen — Lean & Clean',
      subtitle: 'Ages 13–19 · Low-Calorie, High-Nutrition',
      meals: [
        { label: 'Breakfast 🌅', name: 'Green Smoothie Bowl', desc: 'Spinach, banana, almond milk, topped with seeds and granola.' },
        { label: 'Lunch 🌞', name: 'Grilled Chicken Salad', desc: 'Grilled breast, romaine, cherry tomatoes, cucumber, lemon dressing.' },
        { label: 'Snack 🥕', name: 'Carrot Sticks & Hummus', desc: 'Raw carrots with protein-rich hummus dip.' },
        { label: 'Dinner 🌙', name: 'Baked Fish & Steamed Vegetables', desc: 'Baked salmon or tilapia, steamed broccoli and zucchini.' }
      ]
    },
    muscle: {
      title: 'Teen — Build & Bulk',
      subtitle: 'Ages 13–19 · High Protein',
      meals: [
        { label: 'Breakfast 🌅', name: 'Protein Oats with Eggs', desc: '80g oats with protein powder, 3 boiled eggs, banana.' },
        { label: 'Lunch 🌞', name: 'Double Protein Rice Bowl', desc: 'Brown rice, grilled chicken, chickpeas, avocado slice.' },
        { label: 'Snack 🥤', name: 'Milk & Banana', desc: 'Whole milk with banana — classic muscle fuel snack.' },
        { label: 'Dinner 🌙', name: 'Steak / Paneer with Quinoa', desc: 'Lean beef or paneer, quinoa, leafy greens, olive oil dressing.' }
      ]
    },
    maintain: {
      title: 'Teen — Stay Balanced',
      subtitle: 'Ages 13–19 · Everyday Wellness',
      meals: [
        { label: 'Breakfast 🌅', name: 'Avocado Toast & Eggs', desc: 'Sourdough, mashed avocado, poached eggs, chilli flakes.' },
        { label: 'Lunch 🌞', name: 'Wholemeal Pasta Salad', desc: 'Pasta, tuna, olives, peppers, light mayo — filling and tasty.' },
        { label: 'Snack 🍌', name: 'Trail Mix & Fruit', desc: 'Mixed nuts, dried cranberries, dark chocolate chips.' },
        { label: 'Dinner 🌙', name: 'Chicken Stir-Fry with Noodles', desc: 'Lean chicken, soba noodles, bok choy, soy-ginger sauce.' }
      ]
    },
    energy: {
      title: 'Teen — Energy Unleashed',
      subtitle: 'Ages 13–19 · Endurance & Focus',
      meals: [
        { label: 'Breakfast 🌅', name: 'Overnight Oats', desc: 'Rolled oats, chia seeds, almond milk, topped with mango.' },
        { label: 'Lunch 🌞', name: 'Chickpea & Veggie Burrito', desc: 'Whole wheat wrap, spiced chickpeas, peppers, salsa, sour cream.' },
        { label: 'Snack ⚡', name: 'Date & Nut Energy Balls', desc: 'Dates, almonds, oats — natural pre-workout snack.' },
        { label: 'Dinner 🌙', name: 'Salmon with Sweet Potato Mash', desc: 'Omega-3 rich salmon, mashed sweet potato, green beans.' }
      ]
    }
  },
  adult: {
    weightloss: {
      title: 'Adult — Slim & Healthy',
      subtitle: 'Ages 20–45 · Calorie-Controlled',
      meals: [
        { label: 'Breakfast 🌅', name: 'Black Coffee & Egg White Omelette', desc: 'Egg whites, spinach, mushrooms, low-fat cheese. ~280 kcal.' },
        { label: 'Lunch 🌞', name: 'Lentil Soup & Rye Crispbreads', desc: 'Red lentil soup, 2 rye crispbreads, side green salad. ~360 kcal.' },
        { label: 'Snack 🫐', name: 'Greek Yogurt & Berries', desc: 'Low-fat Greek yogurt with mixed berries. ~150 kcal.' },
        { label: 'Dinner 🌙', name: 'Grilled Chicken & Roasted Veg', desc: 'Skinless breast, roasted courgette, peppers, onion. ~400 kcal.' }
      ]
    },
    muscle: {
      title: 'Adult — Muscle & Strength',
      subtitle: 'Ages 20–45 · High Protein · ~2800 kcal',
      meals: [
        { label: 'Breakfast 🌅', name: 'Power Oatmeal + 4 Eggs', desc: '100g oats, 4 scrambled eggs, 1 banana, black coffee.' },
        { label: 'Lunch 🌞', name: 'Brown Rice + Chicken + Broccoli', desc: '200g brown rice, 200g grilled chicken, 150g broccoli, olive oil.' },
        { label: 'Snack 🥤', name: 'Protein Shake + Handful Nuts', desc: 'Whey protein shake with 30g mixed nuts.' },
        { label: 'Dinner 🌙', name: 'Beef or Tofu Stir-Fry + Quinoa', desc: 'Lean beef/firm tofu, mixed veg, quinoa, sesame oil, tamari.' }
      ]
    },
    maintain: {
      title: 'Adult — Stay Balanced',
      subtitle: 'Ages 20–45 · Everyday Balance · ~2000 kcal',
      meals: [
        { label: 'Breakfast 🌅', name: 'Granola, Yogurt & Fruit', desc: 'Low-sugar granola, full-fat yogurt, seasonal fruit, drizzle of honey.' },
        { label: 'Lunch 🌞', name: 'Jacket Potato & Beans', desc: 'Baked sweet potato with baked beans, side salad, dollop of yogurt.' },
        { label: 'Snack 🍎', name: 'Apple & Almond Butter', desc: 'Medium apple with 1 tbsp almond butter.' },
        { label: 'Dinner 🌙', name: 'Mediterranean Veggie Bowl', desc: 'Couscous, roasted veg, feta, olives, cucumber, tahini drizzle.' }
      ]
    },
    energy: {
      title: 'Adult — Daily Energy',
      subtitle: 'Ages 20–45 · Focus & Vitality',
      meals: [
        { label: 'Breakfast 🌅', name: 'Matcha Smoothie + Whole Toast', desc: 'Matcha, banana, spinach, almond milk smoothie. Whole grain toast.' },
        { label: 'Lunch 🌞', name: 'Tuna Niçoise Bowl', desc: 'Tuna, boiled egg, green beans, olives, tomato, lemon dressing.' },
        { label: 'Snack ☕', name: 'Dark Chocolate & Coffee', desc: 'Two squares dark chocolate (70%+) with a black coffee.' },
        { label: 'Dinner 🌙', name: 'Prawn & Vegetable Noodles', desc: 'Rice noodles, king prawns, bok choy, carrot, ginger, tamari.' }
      ]
    }
  },
  senior: {
    weightloss: {
      title: 'Senior — Light & Nourishing',
      subtitle: 'Ages 46+ · Gentle Weight Management',
      meals: [
        { label: 'Breakfast 🌅', name: 'Porridge with Flaxseeds', desc: 'Oats, warm skimmed milk, ground flaxseeds, apple chunks.' },
        { label: 'Lunch 🌞', name: 'Vegetable Minestrone Soup', desc: 'Broth-based soup, mixed veg, small pasta, crusty bread slice.' },
        { label: 'Snack 🍵', name: 'Herbal Tea & Walnuts', desc: 'Chamomile tea and a small handful of heart-healthy walnuts.' },
        { label: 'Dinner 🌙', name: 'Baked Cod & Steamed Greens', desc: 'Baked cod fillet, steamed kale, spinach, mashed sweet potato.' }
      ]
    },
    muscle: {
      title: 'Senior — Stay Strong',
      subtitle: 'Ages 46+ · Bone & Muscle Support',
      meals: [
        { label: 'Breakfast 🌅', name: 'Fortified Cereal, Milk & Egg', desc: 'High-calcium cereal, full-fat milk, one boiled egg, orange juice.' },
        { label: 'Lunch 🌞', name: 'Salmon Sandwich & Tomato Soup', desc: 'Wholemeal bread, canned salmon, light mayo, tomato soup.' },
        { label: 'Snack 🥛', name: 'Warm Milk & Banana', desc: 'Warm full-fat milk with a ripe banana — easy protein.' },
        { label: 'Dinner 🌙', name: 'Chicken Casserole with Lentils', desc: 'Slow-cooked chicken, lentils, root vegetables, rich broth.' }
      ]
    },
    maintain: {
      title: 'Senior — Steady & Well',
      subtitle: 'Ages 46+ · Heart-Healthy Balance',
      meals: [
        { label: 'Breakfast 🌅', name: 'Wholegrain Toast & Avocado', desc: 'Wholegrain toast, mashed avocado, sliced tomato, black pepper.' },
        { label: 'Lunch 🌞', name: 'Lentil & Spinach Salad', desc: 'Cooked green lentils, baby spinach, feta, walnuts, balsamic.' },
        { label: 'Snack 🍊', name: 'Fruit Salad', desc: 'Seasonal fresh fruit — orange, kiwi, pear, grapes.' },
        { label: 'Dinner 🌙', name: 'Grilled Mackerel & Brown Rice', desc: 'Omega-3-rich mackerel, brown rice, wilted spinach.' }
      ]
    },
    energy: {
      title: 'Senior — Vitality Boost',
      subtitle: 'Ages 46+ · Anti-Fatigue Nutrition',
      meals: [
        { label: 'Breakfast 🌅', name: 'Berry Smoothie + Oat Biscuit', desc: 'Blended berries, Greek yogurt, honey; oat biscuit on the side.' },
        { label: 'Lunch 🌞', name: 'Baked Sweet Potato & Hummus', desc: 'Baked sweet potato, generous hummus, green salad, olive oil.' },
        { label: 'Snack 🍵', name: 'Green Tea & Mixed Seeds', desc: 'Antioxidant-rich green tea with a mix of sunflower and pumpkin seeds.' },
        { label: 'Dinner 🌙', name: 'Chicken & Vegetable Stew', desc: 'Tender chicken, root veg, herbs, low-sodium broth, crusty bread.' }
      ]
    }
  }
};

/**
 * Reads the diet planner form, looks up the matching meal plan,
 * and renders it in the results panel.
 */
function generateDietPlan() {
  const ageGroup = document.getElementById('ageGroup').value;
  const goal     = document.getElementById('dietGoal').value;
  const resultEl = document.getElementById('plannerResult');

  // Validation
  if (!ageGroup || !goal) {
    resultEl.innerHTML = `
      <div class="plan-placeholder">
        <i class="ri-alert-line" style="color:#f59e0b"></i>
        <p style="color:rgba(255,255,255,0.6)">Please select both an age group and a goal!</p>
      </div>`;
    return;
  }

  const plan = mealPlans[ageGroup][goal];
  if (!plan) return;

  // Build HTML for meal cards
  const mealCardsHTML = plan.meals.map(meal => `
    <div class="meal-card">
      <div class="meal-card-label">${meal.label}</div>
      <div class="meal-card-name">${meal.name}</div>
      <div class="meal-card-desc">${meal.desc}</div>
    </div>
  `).join('');

  resultEl.innerHTML = `
    <div class="meal-plan-output">
      <h3>${plan.title}</h3>
      <p class="plan-subtitle">${plan.subtitle}</p>
      <div class="meal-cards">${mealCardsHTML}</div>
    </div>`;
}

/* ============================================================
   7. HEALTH TIPS SLIDER
   Data → render → controls
   ============================================================ */

const tipsData = [
  {
    tag: 'Nutrition Tip',
    emoji: '🥦',
    title: 'Eat the Rainbow',
    body: 'Different coloured fruits and vegetables contain different micronutrients. Aim for at least 5 colours on your plate each day to ensure a wide range of vitamins and antioxidants.'
  },
  {
    tag: 'Hydration',
    emoji: '💧',
    title: 'Start with Water',
    body: 'Drink a large glass of water first thing in the morning. Your body becomes mildly dehydrated during sleep; rehydrating early kick-starts your metabolism and cognitive function.'
  },
  {
    tag: 'Meal Timing',
    emoji: '⏰',
    title: 'Don\'t Skip Breakfast',
    body: 'Breakfast breaks your overnight fast and replenishes glucose levels. Research links regular breakfast habits with better concentration, improved mood, and healthier weight management.'
  },
  {
    tag: 'Gut Health',
    emoji: '🫙',
    title: 'Love Your Gut',
    body: 'Include probiotic foods like yogurt, kefir, and fermented vegetables in your diet. A healthy gut microbiome improves digestion, immunity, and even mental health.'
  },
  {
    tag: 'Portion Control',
    emoji: '🍽️',
    title: 'Use the Plate Method',
    body: 'Fill half your plate with vegetables, a quarter with lean protein, and the remaining quarter with whole grains. This simple visual guide prevents overeating without calorie counting.'
  },
  {
    tag: 'Mindful Eating',
    emoji: '🧘',
    title: 'Eat Slowly & Mindfully',
    body: 'It takes about 20 minutes for your stomach to signal fullness to your brain. Put down your fork between bites, chew thoroughly, and eliminate screen distractions during meals.'
  },
  {
    tag: 'Sleep & Nutrition',
    emoji: '🌙',
    title: 'Sleep Fuels Nutrition',
    body: 'Poor sleep increases hunger hormones (ghrelin) and decreases satiety hormones (leptin), leading to overeating. Aim for 7–9 hours of quality sleep every night.'
  }
];

let currentTip = 0;
let tipAutoplay = null;

/**
 * Renders all tip slides into the DOM and creates dot indicators.
 */
function renderTips() {
  const slider = document.getElementById('tipsSlider');
  const dotsEl = document.getElementById('sliderDots');

  slider.innerHTML = tipsData.map((tip, i) => `
    <div class="tip-slide ${i === 0 ? 'active' : ''}" data-emoji="${tip.emoji}">
      <span class="tip-slide-tag">${tip.tag}</span>
      <h3>${tip.title}</h3>
      <p>${tip.body}</p>
    </div>
  `).join('');

  dotsEl.innerHTML = tipsData.map((_, i) => `
    <button class="slider-dot ${i === 0 ? 'active' : ''}" 
            aria-label="Tip ${i + 1}" 
            onclick="goToTip(${i})"></button>
  `).join('');
}

/**
 * Navigates to a specific tip by index.
 * @param {number} index - tip index to show
 */
function goToTip(index) {
  const slides = document.querySelectorAll('.tip-slide');
  const dots   = document.querySelectorAll('.slider-dot');

  slides[currentTip].classList.remove('active');
  dots[currentTip].classList.remove('active');

  currentTip = (index + tipsData.length) % tipsData.length;

  slides[currentTip].classList.add('active');
  dots[currentTip].classList.add('active');
}

// Wire up previous/next buttons
document.getElementById('prevTip').addEventListener('click', () => {
  goToTip(currentTip - 1);
  resetAutoplay();
});
document.getElementById('nextTip').addEventListener('click', () => {
  goToTip(currentTip + 1);
  resetAutoplay();
});

/** Resets the autoplay timer after manual interaction */
function resetAutoplay() {
  clearInterval(tipAutoplay);
  tipAutoplay = setInterval(() => goToTip(currentTip + 1), 5500);
}

// Initialise tips
renderTips();
tipAutoplay = setInterval(() => goToTip(currentTip + 1), 5500);

/* ============================================================
   8. CONTACT FORM VALIDATION
   ============================================================ */

/**
 * Validates the contact form on submit.
 * Shows inline errors or a success message.
 * @param {Event} event - form submit event
 */
function validateContactForm(event) {
  event.preventDefault(); // Prevent page reload

  const name    = document.getElementById('contactName');
  const email   = document.getElementById('contactEmail');
  const message = document.getElementById('contactMsg');

  const nameErr  = document.getElementById('nameError');
  const emailErr = document.getElementById('emailError');
  const msgErr   = document.getElementById('msgError');
  const success  = document.getElementById('formSuccess');

  let valid = true;

  // Clear previous errors
  [name, email, message].forEach(el => el.classList.remove('error'));
  [nameErr, emailErr, msgErr].forEach(el => el.textContent = '');
  success.textContent = '';

  // — Name validation —
  if (name.value.trim().length < 2) {
    nameErr.textContent = 'Please enter your full name (at least 2 characters).';
    name.classList.add('error');
    valid = false;
  }

  // — Email validation (simple regex) —
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.value.trim())) {
    emailErr.textContent = 'Please enter a valid email address.';
    email.classList.add('error');
    valid = false;
  }

  // — Message validation —
  if (message.value.trim().length < 10) {
    msgErr.textContent = 'Your message must be at least 10 characters long.';
    message.classList.add('error');
    valid = false;
  }

  // — Success —
  if (valid) {
    success.textContent = '✅ Thank you! Your message has been sent. We\'ll be in touch soon!';
    // Reset the form after a brief delay
    setTimeout(() => {
      document.getElementById('contactForm').reset();
      success.textContent = '';
    }, 4000);
  }
}

/* ============================================================
   9. NUTRIENT CARD — colour accent via CSS variable
   ============================================================ */
document.querySelectorAll('.nutrient-card').forEach(card => {
  const color = card.dataset.color;
  if (color) {
    card.style.setProperty('--card-accent', color);
    // Also tint the nc-fill bar
    const fill = card.querySelector('.nc-fill');
    if (fill) {
      fill.style.background = `linear-gradient(90deg, ${color}99, ${color})`;
    }
  }
});

/* ============================================================
   10. YEAR IN FOOTER — auto-update copyright year
   ============================================================ */
const yearEl = document.querySelector('.footer-bottom p');
if (yearEl) {
  yearEl.innerHTML = yearEl.innerHTML.replace('2025', new Date().getFullYear());
}
