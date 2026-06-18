// ===== NatureDecode - Main Application =====
// ===== Application Configuration =====
// If you are NOT using Vite, replace 'YOUR_OPENROUTER_KEY' directly below.
const CONFIG = {
    OPENROUTER_API_KEY: '',
    SITE_URL: 'http://localhost:5173',
    SITE_NAME: 'NatureDecode'
};

// Vanilla .env Loader (Works in simple servers like VS Code Live Server)
async function loadEnv() {
    try {
        const response = await fetch('.env');
        if (!response.ok) return;
        
        const text = await response.text();
        const lines = text.split('\n');
        
        lines.forEach(line => {
            const [key, value] = line.split('=');
            if (key && value) {
                const cleanValue = value.trim().replace(/^["']|["']$/g, '');
                if (key.trim() === 'VITE_OPENROUTER_API_KEY') CONFIG.OPENROUTER_API_KEY = cleanValue;
                if (key.trim() === 'VITE_SITE_URL') CONFIG.SITE_URL = cleanValue;
                if (key.trim() === 'VITE_SITE_NAME') CONFIG.SITE_NAME = cleanValue;
            }
        });
        
        // Update state with newly loaded keys
        state.apiKeys.openRouter = CONFIG.OPENROUTER_API_KEY;
        console.log('Environment variables loaded from .env');
    } catch (e) {
        console.warn('Could not load .env file. Falling back to internal config.');
    }
}



// ===== Local Ingredient Database =====
const INGREDIENT_DATABASE = {
    // Common additives and their explanations
    'E621': { name: 'Monosodium Glutamate (MSG)', common: 'MSG', description: 'Flavor enhancer commonly used in processed foods.', safety: 'moderate', safetyText: 'Safe in moderation' },
    'INS 621': { name: 'Monosodium Glutamate (MSG)', common: 'MSG', description: 'Flavor enhancer commonly used in processed foods.', safety: 'moderate', safetyText: 'Safe in moderation' },
    'E627': { name: 'Disodium Guanylate', common: 'E627', description: 'Flavor enhancer, often used with MSG.', safety: 'moderate', safetyText: 'Safe in moderation' },
    'INS 627': { name: 'Disodium Guanylate', common: 'E627', description: 'Flavor enhancer, often used with MSG.', safety: 'moderate', safetyText: 'Safe in moderation' },
    'E631': { name: 'Disodium Inosinate', common: 'E631', description: 'Flavor enhancer that works synergistically with MSG.', safety: 'moderate', safetyText: 'Safe in moderation' },
    'INS 631': { name: 'Disodium Inosinate', common: 'E631', description: 'Flavor enhancer that works synergistically with MSG.', safety: 'moderate', safetyText: 'Safe in moderation' },
    'E250': { name: 'Sodium Nitrite', common: 'Preservative', description: 'Preservative used in cured meats to prevent bacterial growth.', safety: 'avoid', safetyText: 'Limit consumption' },
    'INS 250': { name: 'Sodium Nitrite', common: 'Preservative', description: 'Preservative used in cured meats to prevent bacterial growth.', safety: 'avoid', safetyText: 'Limit consumption' },
    'E251': { name: 'Sodium Nitrate', common: 'Preservative', description: 'Preservative that converts to nitrite in the body.', safety: 'avoid', safetyText: 'Limit consumption' },
    'INS 251': { name: 'Sodium Nitrate', common: 'Preservative', description: 'Preservative that converts to nitrite in the body.', safety: 'avoid', safetyText: 'Limit consumption' },
    'E202': { name: 'Potassium Sorbate', common: 'Preservative', description: 'Common preservative to prevent mold and yeast growth.', safety: 'safe', safetyText: 'Generally safe' },
    'INS 202': { name: 'Potassium Sorbate', common: 'Preservative', description: 'Common preservative to prevent mold and yeast growth.', safety: 'safe', safetyText: 'Generally safe' },
    'E211': { name: 'Sodium Benzoate', common: 'Preservative', description: 'Preservative used in acidic foods and beverages.', safety: 'moderate', safetyText: 'Safe in small amounts' },
    'INS 211': { name: 'Sodium Benzoate', common: 'Preservative', description: 'Preservative used in acidic foods and beverages.', safety: 'moderate', safetyText: 'Safe in small amounts' },
    'E102': { name: 'Tartrazine', common: 'Yellow Dye #5', description: 'Artificial yellow food coloring.', safety: 'avoid', safetyText: 'May cause hyperactivity in children' },
    'INS 102': { name: 'Tartrazine', common: 'Yellow Dye #5', description: 'Artificial yellow food coloring.', safety: 'avoid', safetyText: 'May cause hyperactivity in children' },
    'E110': { name: 'Sunset Yellow FCF', common: 'Yellow Dye #6', description: 'Artificial orange-yellow food coloring.', safety: 'avoid', safetyText: 'May cause allergic reactions' },
    'INS 110': { name: 'Sunset Yellow FCF', common: 'Yellow Dye #6', description: 'Artificial orange-yellow food coloring.', safety: 'avoid', safetyText: 'May cause allergic reactions' },
    'E129': { name: 'Allura Red AC', common: 'Red Dye #40', description: 'Most widely used red food coloring.', safety: 'avoid', safetyText: 'May cause hyperactivity' },
    'INS 129': { name: 'Allura Red AC', common: 'Red Dye #40', description: 'Most widely used red food coloring.', safety: 'avoid', safetyText: 'May cause hyperactivity' },
    'E133': { name: 'Brilliant Blue FCF', common: 'Blue Dye #1', description: 'Artificial blue food coloring.', safety: 'moderate', safetyText: 'Generally recognized as safe' },
    'INS 133': { name: 'Brilliant Blue FCF', common: 'Blue Dye #1', description: 'Artificial blue food coloring.', safety: 'moderate', safetyText: 'Generally recognized as safe' },
    'E322': { name: 'Lecithin', common: 'Soy Lecithin', description: 'Emulsifier derived from soy or sunflower.', safety: 'safe', safetyText: 'Generally safe' },
    'INS 322': { name: 'Lecithin', common: 'Soy Lecithin', description: 'Emulsifier derived from soy or sunflower.', safety: 'safe', safetyText: 'Generally safe' },
    'E415': { name: 'Xanthan Gum', common: 'Thickener', description: 'Thickening agent produced by bacterial fermentation.', safety: 'safe', safetyText: 'Generally safe' },
    'INS 415': { name: 'Xanthan Gum', common: 'Thickener', description: 'Thickening agent produced by bacterial fermentation.', safety: 'safe', safetyText: 'Generally safe' },
    'E466': { name: 'Carboxymethyl Cellulose', common: 'CMC', description: 'Thickener and stabilizer derived from cellulose.', safety: 'safe', safetyText: 'Generally safe' },
    'INS 466': { name: 'Carboxymethyl Cellulose', common: 'CMC', description: 'Thickener and stabilizer derived from cellulose.', safety: 'safe', safetyText: 'Generally safe' },
    'E330': { name: 'Citric Acid', common: 'Acidulant', description: 'Natural acid found in citrus fruits, used as preservative.', safety: 'safe', safetyText: 'Generally safe' },
    'INS 330': { name: 'Citric Acid', common: 'Acidulant', description: 'Natural acid found in citrus fruits, used as preservative.', safety: 'safe', safetyText: 'Generally safe' },
    'E500': { name: 'Sodium Carbonate', common: 'Baking Soda', description: 'Leavening agent and acidity regulator.', safety: 'safe', safetyText: 'Generally safe' },
    'INS 500': { name: 'Sodium Carbonate', common: 'Baking Soda', description: 'Leavening agent and acidity regulator.', safety: 'safe', safetyText: 'Generally safe' },
    'E171': { name: 'Titanium Dioxide', common: 'White Pigment', description: 'White coloring agent used in candies and coatings.', safety: 'avoid', safetyText: 'Banned in EU as food additive' },
    'INS 171': { name: 'Titanium Dioxide', common: 'White Pigment', description: 'White coloring agent used in candies and coatings.', safety: 'avoid', safetyText: 'Banned in EU as food additive' },
    'E951': { name: 'Aspartame', common: 'Artificial Sweetener', description: 'Low-calorie artificial sweetener.', safety: 'moderate', safetyText: 'Controversial, limit intake' },
    'INS 951': { name: 'Aspartame', common: 'Artificial Sweetener', description: 'Low-calorie artificial sweetener.', safety: 'moderate', safetyText: 'Controversial, limit intake' },
    'E955': { name: 'Sucralose', common: 'Splenda', description: 'Zero-calorie artificial sweetener.', safety: 'moderate', safetyText: 'Safe but may affect gut bacteria' },
    'INS 955': { name: 'Sucralose', common: 'Splenda', description: 'Zero-calorie artificial sweetener.', safety: 'moderate', safetyText: 'Safe but may affect gut bacteria' },
    'E950': { name: 'Acesulfame K', common: 'Artificial Sweetener', description: 'Zero-calorie sweetener, 200x sweeter than sugar.', safety: 'moderate', safetyText: 'Safe in approved amounts' },
    'INS 950': { name: 'Acesulfame K', common: 'Artificial Sweetener', description: 'Zero-calorie sweetener, 200x sweeter than sugar.', safety: 'moderate', safetyText: 'Safe in approved amounts' },
};

// Common allergens
const COMMON_ALLERGENS = [
    'milk', 'eggs', 'fish', 'crustaceans', 'molluscs', 'tree nuts', 
    'peanuts', 'wheat', 'soybeans', 'sesame', 'mustard', 'celery',
    'lupin', 'sulphites'
];

// Suspicious ingredients to flag
const SUSPICIOUS_INGREDIENTS = [
    'high fructose corn syrup', 'corn syrup', 'hydrogenated oil',
    'partially hydrogenated', 'trans fat', 'artificial flavor',
    'artificial color', 'bht', 'bha', 'tbhq', 'propyl gallate'
];

// ===== Application State =====
const state = {
    currentPage: 'home',
    currentProduct: null,
    compareProducts: [],
    scanHistory: [],
    savedProducts: [],
    bookmarkedRecipes: [],
    apiKeys: {
        openRouter: CONFIG.OPENROUTER_API_KEY
    }
};

// ===== DOM Elements =====
const elements = {};

// ===== Initialize Application =====
document.addEventListener('DOMContentLoaded', async () => {
    await loadEnv();
    cacheElements();
    loadFromLocalStorage();
    setupEventListeners();
    renderDashboard();
});

// ===== Cache DOM Elements =====
function cacheElements() {
    // Navigation
    elements.navBtns = document.querySelectorAll('.nav-btn[data-page]');
    elements.pages = document.querySelectorAll('.page');
    
    // Home Page
    elements.barcodeInput = document.getElementById('barcode-input');
    elements.scanBarcodeBtn = document.getElementById('scan-barcode-btn');
    elements.uploadArea = document.getElementById('upload-area');
    elements.labelUpload = document.getElementById('label-upload');
    elements.uploadPreview = document.getElementById('upload-preview');
    elements.analyzeImageBtn = document.getElementById('analyze-image-btn');
    elements.productSearchInput = document.getElementById('product-search-input');
    elements.searchProductBtn = document.getElementById('search-product-btn');
    elements.aiInsightsSection = document.getElementById('ai-insights-section');
    elements.aiInsightsContent = document.getElementById('ai-insights-content');
    elements.apiWarning = document.getElementById('api-warning');
    elements.warningSettingsBtn = document.getElementById('warning-settings-btn');
    
    // Results
    elements.productResults = document.getElementById('product-results');
    elements.productName = document.getElementById('product-name');
    elements.productBrand = document.getElementById('product-brand');
    elements.newScanBtn = document.getElementById('new-scan-btn');
    elements.healthScoreCircle = document.getElementById('health-score-circle');
    elements.healthScoreValue = document.getElementById('health-score-value');
    elements.scoreIndicators = document.getElementById('score-indicators');
    elements.nutritionFacts = document.getElementById('nutrition-facts');
    elements.ingredientsList = document.getElementById('ingredients-list');
    elements.allergensList = document.getElementById('allergens-list');
    
    // Action Buttons
    elements.explainIngredientsBtn = document.getElementById('explain-ingredients-btn');
    elements.findAlternativesBtn = document.getElementById('find-alternatives-btn');
    elements.generateRecipeBtn = document.getElementById('generate-recipe-btn');
    elements.saveProductBtn = document.getElementById('save-product-btn');
    
    // Explainer & Alternatives
    elements.ingredientExplainer = document.getElementById('ingredient-explainer');
    elements.explainerGrid = document.getElementById('explainer-grid');
    elements.alternativesSection = document.getElementById('alternatives-section');
    elements.alternativesGrid = document.getElementById('alternatives-grid');
    
    // Recipe
    elements.recipeSection = document.getElementById('recipe-section');
    elements.recipeBenefits = document.getElementById('recipe-benefits');
    elements.recipeIngredients = document.getElementById('recipe-ingredients');
    elements.recipeSteps = document.getElementById('recipe-steps');
    elements.bookmarkRecipeBtn = document.getElementById('bookmark-recipe-btn');
    
    // Dashboard
    elements.tabBtns = document.querySelectorAll('.tab-btn');
    elements.tabContents = document.querySelectorAll('.tab-content');
    elements.scanHistoryList = document.getElementById('scan-history-list');
    elements.savedProductsList = document.getElementById('saved-products-list');
    elements.bookmarkedRecipesList = document.getElementById('bookmarked-recipes-list');
    elements.historyEmpty = document.getElementById('history-empty');
    elements.savedEmpty = document.getElementById('saved-empty');
    elements.recipesEmpty = document.getElementById('recipes-empty');
    elements.totalScans = document.getElementById('total-scans');
    elements.avgScore = document.getElementById('avg-score');
    elements.savedCount = document.getElementById('saved-count');
    
    // Compare
    elements.compareBarcodeInputs = document.querySelectorAll('.compare-barcode-input');
    elements.compareSearchBtns = document.querySelectorAll('.compare-search-btn');
    elements.compareResults = document.getElementById('compare-results');
    elements.compareTableHead = document.getElementById('compare-table-head');
    elements.compareTableBody = document.getElementById('compare-table-body');
    elements.compareRecommendation = document.getElementById('compare-recommendation');
    elements.clearCompareBtn = document.getElementById('clear-compare-btn');
    elements.compareEmpty = document.getElementById('compare-empty');
    

    
    // Loading & Toast
    elements.loadingOverlay = document.getElementById('loading-overlay');
    elements.loadingText = document.getElementById('loading-text');
    elements.toastContainer = document.getElementById('toast-container');
}

// ===== Setup Event Listeners =====
function setupEventListeners() {
    // Navigation
    elements.navBtns.forEach(btn => {
        btn.addEventListener('click', () => switchPage(btn.dataset.page));
    });
    
    // Barcode Scanner
    elements.scanBarcodeBtn.addEventListener('click', scanBarcode);
    elements.barcodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') scanBarcode();
    });
    
    // OCR Upload
    elements.uploadArea.addEventListener('click', () => elements.labelUpload.click());
    elements.labelUpload.addEventListener('change', handleImageUpload);
    elements.uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.uploadArea.style.borderColor = 'var(--primary-color)';
        elements.uploadArea.style.background = 'var(--primary-light)';
    });
    elements.uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        elements.uploadArea.style.borderColor = '';
        elements.uploadArea.style.background = '';
    });
    elements.uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        elements.uploadArea.style.borderColor = '';
        elements.uploadArea.style.background = '';
        if (e.dataTransfer.files.length) {
            elements.labelUpload.files = e.dataTransfer.files;
            handleImageUpload();
        }
    });
    elements.analyzeImageBtn.addEventListener('click', analyzeImage);
    elements.searchProductBtn.addEventListener('click', searchProduct);
    elements.productSearchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchProduct();
    });
    
    // New Scan
    elements.newScanBtn.addEventListener('click', () => {
        elements.productResults.classList.add('hidden');
        resetResults();
    });
    
    // Action Buttons
    elements.explainIngredientsBtn.addEventListener('click', explainIngredients);
    elements.findAlternativesBtn.addEventListener('click', findAlternatives);
    elements.generateRecipeBtn.addEventListener('click', generateRecipe);
    elements.saveProductBtn.addEventListener('click', saveCurrentProduct);
    elements.bookmarkRecipeBtn.addEventListener('click', bookmarkCurrentRecipe);
    
    // Dashboard Tabs
    elements.tabBtns.forEach(btn => {
        btn.addEventListener('click', () => switchDashboardTab(btn.dataset.tab));
    });
    
    // Compare
    elements.compareSearchBtns.forEach(btn => {
        btn.addEventListener('click', () => addCompareProduct(parseInt(btn.dataset.index)));
    });
    elements.clearCompareBtn.addEventListener('click', clearCompare);
    

    
}

// ===== Page Navigation =====
function switchPage(page) {
    state.currentPage = page;
    
    elements.navBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === page);
    });
    
    elements.pages.forEach(p => {
        p.classList.toggle('active', p.id === `${page}-page`);
    });
    
    if (page === 'dashboard') {
        renderDashboard();
    }
}

// ===== Dashboard Tabs =====
function switchDashboardTab(tab) {
    elements.tabBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    
    elements.tabContents.forEach(content => {
        content.classList.toggle('active', content.id === `${tab}-tab`);
    });
}



// ===== Barcode Scanner (Open Food Facts API) =====
async function scanBarcode() {
    const barcode = elements.barcodeInput.value.trim();
    
    if (!barcode) {
        showToast('Please enter a barcode number', 'warning');
        return;
    }
    
    showLoading('Scanning product...');
    
    try {
        const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
        const data = await response.json();
        
        if (data.status === 0) {
            hideLoading();
            showToast('Product not found. Try another barcode.', 'error');
            return;
        }
        
        const product = data.product;
        processProductData(product, barcode);
        
    } catch (error) {
        console.error('Barcode scan error:', error);
        hideLoading();
        showToast('Error scanning product. Please try again.', 'error');
    }
}

// ===== OCR Image Analysis (Google Vision API) =====
function handleImageUpload() {
    const file = elements.labelUpload.files[0];
    
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        showToast('Please upload an image file', 'warning');
        return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
        showToast('Image size must be under 10MB', 'warning');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        elements.uploadPreview.src = e.target.result;
        elements.uploadArea.classList.add('has-image');
        elements.analyzeImageBtn.disabled = false;
    };
    reader.readAsDataURL(file);
}

async function analyzeImage() {
    if (!state.apiKeys.openRouter) {
        showToast('Please add OpenRouter API key to your .env file', 'warning');
        return;
    }

    const file = elements.labelUpload.files[0];
    if (!file) return;

    showLoading('Analyzing image with AI Vision...');
    
    try {
        const base64Image = await fileToBase64(file);
        
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${state.apiKeys.openRouter}`,
                'HTTP-Referer': CONFIG.SITE_URL || 'http://localhost:5173',
                'X-Title': CONFIG.SITE_NAME || 'NatureDecode',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'nvidia/nemotron-3-nano-omni-vlm:free',
                messages: [
                    {
                        role: 'user',
                        content: [
                            {
                                type: 'text',
                                text: 'Analyze this food product label. Extract the product name, brands, and the full list of ingredients. Also, look for nutrition facts (calories, fat, sugar, protein, sodium). Return the result as a valid JSON object with the following fields: product_name, brands, ingredients_text, ingredients (array of strings), and nutriments (object with keys like calories, fat, sugar, protein, sodium). Identify any obvious allergens as well.'
                            },
                            {
                                type: 'image_url',
                                image_url: {
                                    url: base64Image
                                }
                            }
                        ]
                    }
                ],
                response_format: { type: 'json_object' }
            })
        });
        
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error.message);
        }
        
        let resultText = data.choices[0].message.content;
        
        // Robust JSON parsing (extract from markdown if needed)
        const jsonMatch = resultText.match(/\{[\s\S]*\}/);
        const productData = JSON.parse(jsonMatch ? jsonMatch[0] : resultText);
        
        // Map common allergens from text
        const allergens = COMMON_ALLERGENS.filter(allergen => 
            resultText.toLowerCase().includes(allergen.toLowerCase())
        );
        
        productData.allergens = productData.allergens || allergens.join(', ');
        productData.allergens_tags = allergens.map(a => `en:${a}`);
        
        processProductData(productData, 'ocr-scan');
        
    } catch (error) {
        console.error('Vision analysis error:', error);
        hideLoading();
        showToast('Error analyzing image: ' + error.message, 'error');
    }
}

async function searchProduct() {
    const query = elements.productSearchInput.value.trim();
    if (!query) {
        showToast('Please enter a product name to search', 'warning');
        return;
    }

    if (!state.apiKeys.openRouter) {
        showToast('Please add OpenRouter API key to your .env file', 'warning');
        return;
    }

    showLoading(`Searching for "${query}" with AI...`);
    
    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${state.apiKeys.openRouter}`,
                'HTTP-Referer': CONFIG.SITE_URL || 'http://localhost:5173',
                'X-Title': CONFIG.SITE_NAME || 'NatureDecode',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'nvidia/nemotron-3-nano-omni-vlm:free',
                messages: [
                    {
                        role: 'user',
                        content: `Find ingredients and nutrition details for this product: "${query}". 
Return a valid JSON object with: product_name, brands, ingredients_text, ingredients (array), and nutriments (calories, fat, sugar, protein, sodium). 
If the product is very common, provide accurate data. Otherwise, provide typical values for such a product.`
                    }
                ],
                response_format: { type: 'json_object' }
            })
        });

        const data = await response.json();
        let resultText = data.choices[0].message.content;
        
        // Robust JSON parsing
        const jsonMatch = resultText.match(/\{[\s\S]*\}/);
        const productData = JSON.parse(jsonMatch ? jsonMatch[0] : resultText);
        
        processProductData(productData, 'search-' + Date.now());
        elements.productSearchInput.value = '';
    } catch (error) {
        console.error('Search error:', error);
        hideLoading();
        showToast('Error searching product: ' + error.message, 'error');
    }
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

function parseOCRText(text) {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);
    
    // Try to extract product name (usually first line or contains brand)
    const productName = lines[0] || 'Unknown Product';
    
    // Try to find ingredients
    const ingredientsText = text.match(/ingredients?\s*[:\-]?\s*([^]+)/i);
    const ingredients = ingredientsText ? ingredientsText[1].split(',').map(i => i.trim()).filter(i => i) : [];
    
    // Try to find nutrition info
    const nutrition = {};
    const caloriesMatch = text.match(/(?:calories?|energy|kcal|kj)\s*[:\-]?\s*(\d+(\.\d+)?)/i);
    if (caloriesMatch) nutrition['calories'] = parseFloat(caloriesMatch[1]);
    
    const fatMatch = text.match(/(?:fat|total\s+fat|lipides?)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:g|mg)/i);
    if (fatMatch) nutrition['fat'] = parseFloat(fatMatch[1]);
    
    const sugarMatch = text.match(/(?:sugars?|sugar|sucres?|total\s+sugars?)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:g|mg)/i);
    if (sugarMatch) nutrition['sugar'] = parseFloat(sugarMatch[1]);
    
    const sodiumMatch = text.match(/(?:sodium|salt|sel)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:g|mg)/i);
    if (sodiumMatch) nutrition['sodium'] = parseFloat(sodiumMatch[1]);
    
    const proteinMatch = text.match(/(?:protein|protéines?)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:g|mg)/i);
    if (proteinMatch) nutrition['protein'] = parseFloat(proteinMatch[1]);
    
    const carbsMatch = text.match(/(?:carbohydrates?|carbs?|glucides?)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:g|mg)/i);
    if (carbsMatch) nutrition['carbs'] = parseFloat(carbsMatch[1]);
    
    // Check for allergens
    const allergens = COMMON_ALLERGENS.filter(allergen => 
        text.toLowerCase().includes(allergen.toLowerCase())
    );
    
    return {
        product_name: productName,
        brands: 'OCR Detected',
        ingredients_text: ingredients.join(', ') || text.substring(0, 200),
        ingredients: ingredients,
        nutriments: nutrition,
        allergens: allergens.join(', '),
        allergens_tags: allergens.map(a => `en:${a}`)
    };
}

// ===== Process Product Data =====
function processProductData(product, barcode) {
    state.currentProduct = {
        barcode,
        name: product.product_name || 'Unknown Product',
        brand: product.brands || 'Unknown Brand',
        ingredients: product.ingredients_text || '',
        ingredientsList: product.ingredients || [],
        nutriments: product.nutriments || {},
        allergens: product.allergens || '',
        allergensTags: product.allergens_tags || [],
        additives: product.additives_tags || [],
        ecoscore: product.ecoscore_grade || null,
        nutriscore: product.nutriscore_grade || null
    };
    
    displayProductResults();
    addToHistory(state.currentProduct);
    hideLoading();
    
    // Scroll to results
    elements.productResults.scrollIntoView({ behavior: 'smooth' });
}

// ===== Display Product Results =====
function displayProductResults() {
    const product = state.currentProduct;
    
    // Basic info
    elements.productName.textContent = product.name;
    elements.productBrand.textContent = product.brand;
    
    // Calculate and display health score
    const healthScore = calculateHealthScore(product);
    displayHealthScore(healthScore);
    
    // Display nutrition facts
    displayNutritionFacts(product.nutriments);
    
    // Display ingredients
    displayIngredients(product.ingredients, product.ingredientsList);
    
    // Display allergens
    displayAllergens(product.allergens, product.allergensTags);
    
    // Show results
    elements.productResults.classList.remove('hidden');
    
    // Reset additional sections
    resetResults();
    
    // Update save button
    updateSaveButton();

    // Fetch and display AI Insights
    getAIHealthInsights(product);
}

async function getAIHealthInsights(product) {
    elements.aiInsightsSection.classList.add('hidden');
    
    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${state.apiKeys.openRouter}`,
                'HTTP-Referer': CONFIG.SITE_URL || 'http://localhost:5173',
                'X-Title': CONFIG.SITE_NAME || 'NatureDecode',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'nvidia/nemotron-3-nano-omni-vlm:free',
                messages: [
                    {
                        role: 'user',
                        content: `Analyze this food product: "${product.name}" from "${product.brand}".
Ingredients: ${product.ingredients}
Nutrition: ${JSON.stringify(product.nutriments)}

Provide 3 key health insights (pros or cons). 
Format: Return as JSON array of objects with fields: icon (emoji), title, text. Focus on additives, processing level, and specific nutritional impact.`
                    }
                ],
                response_format: { type: 'json_object' }
            })
        });
        
        const data = await response.json();
        const insightsText = data.choices[0].message.content;
        const insights = JSON.parse(insightsText);
        
        // The AI might return { insights: [...] } or just [...]
        const insightsArray = Array.isArray(insights) ? insights : (insights.insights || []);
        
        if (insightsArray.length > 0) {
            elements.aiInsightsContent.innerHTML = insightsArray.map(ins => `
                <div class="ai-insight-point">
                    <span class="ai-insight-icon">${ins.icon}</span>
                    <div class="ai-insight-body">
                        <strong class="ai-insight-title">${ins.title}</strong>
                        <span class="ai-insight-text">${ins.text}</span>
                    </div>
                </div>
            `).join('');
            elements.aiInsightsSection.classList.remove('hidden');
        }
        
    } catch (error) {
        console.error('AI Insights error:', error);
    }
}

// ===== Calculate Health Score =====
function calculateHealthScore(product) {
    let score = 100;
    const indicators = [];
    const nutriments = product.nutriments;
    
    // Sugar penalty (per 100g)
    const sugar = nutriments.sugars || nutriments.sugar || 0;
    if (sugar > 22.5) {
        score -= 20;
        indicators.push({ text: 'High sugar ⚠', type: 'danger' });
    } else if (sugar > 11.25) {
        score -= 10;
        indicators.push({ text: 'Moderate sugar ⚠', type: 'warning' });
    } else {
        indicators.push({ text: 'Low sugar ✓', type: 'good' });
    }
    
    // Sodium penalty (per 100g)
    const sodium = nutriments.sodium || 0;
    if (sodium > 600) {
        score -= 20;
        indicators.push({ text: 'High sodium ⚠', type: 'danger' });
    } else if (sodium > 300) {
        score -= 10;
        indicators.push({ text: 'Moderate sodium ⚠', type: 'warning' });
    } else {
        indicators.push({ text: 'Low sodium ✓', type: 'good' });
    }
    
    // Saturated fat penalty
    const saturatedFat = nutriments['saturated-fat'] || nutriments.saturated_fat || 0;
    if (saturatedFat > 10) {
        score -= 15;
        indicators.push({ text: 'High saturated fat ⚠', type: 'danger' });
    } else if (saturatedFat > 5) {
        score -= 8;
        indicators.push({ text: 'Moderate saturated fat ⚠', type: 'warning' });
    }
    
    // Additives penalty
    const additivesCount = product.additives ? product.additives.length : 0;
    if (additivesCount > 5) {
        score -= 15;
        indicators.push({ text: `Many additives (${additivesCount}) ⚠`, type: 'danger' });
    } else if (additivesCount > 2) {
        score -= 8;
        indicators.push({ text: `Some additives (${additivesCount}) ⚠`, type: 'warning' });
    }
    
    // Check for suspicious ingredients
    const ingredientsLower = product.ingredients.toLowerCase();
    const suspiciousFound = SUSPICIOUS_INGREDIENTS.filter(ing => ingredientsLower.includes(ing));
    if (suspiciousFound.length > 0) {
        score -= suspiciousFound.length * 5;
        indicators.push({ text: `Contains: ${suspiciousFound.slice(0, 2).join(', ')}...`, type: 'danger' });
    }
    
    // Allergen warning
    if (product.allergensTags && product.allergensTags.length > 0) {
        indicators.push({ text: `Contains ${product.allergensTags.length} allergen(s)`, type: 'warning' });
    }
    
    // Bonus for good things
    const protein = nutriments.protein || 0;
    const fiber = nutriments.fiber || 0;
    if (protein > 10) {
        score += 5;
        indicators.push({ text: 'High protein ✓', type: 'good' });
    }
    if (fiber > 6) {
        score += 5;
        indicators.push({ text: 'Good fiber content ✓', type: 'good' });
    }
    
    // Ensure score is within bounds
    score = Math.max(0, Math.min(100, score));
    
    return { score, indicators };
}

// ===== Display Health Score =====
function displayHealthScore(healthScore) {
    const { score, indicators } = healthScore;
    
    // Determine color based on score
    let color;
    if (score >= 70) color = '#4CAF50';
    else if (score >= 40) color = '#FF9800';
    else color = '#f44336';
    
    // Update circle
    elements.healthScoreCircle.style.setProperty('--score-color', color);
    elements.healthScoreCircle.style.setProperty('--score-percent', `${score}%`);
    elements.healthScoreValue.textContent = score;
    elements.healthScoreValue.style.color = color;
    
    // Update indicators
    elements.scoreIndicators.innerHTML = indicators.map(ind => 
        `<div class="score-indicator ${ind.type}">${ind.text}</div>`
    ).join('');
}

// ===== Display Nutrition Facts =====
function displayNutritionFacts(nutriments) {
    const nutritionItems = [
        { label: 'Calories', value: nutriments['energy-kcal'] || nutriments.calories || '-', unit: 'kcal' },
        { label: 'Fat', value: nutriments.fat || '-', unit: 'g' },
        { label: 'Saturated Fat', value: nutriments['saturated-fat'] || '-', unit: 'g' },
        { label: 'Carbohydrates', value: nutriments.carbs || nutriments.carbohydrates || '-', unit: 'g' },
        { label: 'Sugar', value: nutriments.sugars || nutriments.sugar || '-', unit: 'g' },
        { label: 'Fiber', value: nutriments.fiber || '-', unit: 'g' },
        { label: 'Protein', value: nutriments.protein || '-', unit: 'g' },
        { label: 'Sodium', value: nutriments.sodium || '-', unit: 'mg' },
        { label: 'Salt', value: nutriments.salt || '-', unit: 'g' }
    ];
    
    elements.nutritionFacts.innerHTML = nutritionItems.map(item => 
        `<div class="nutrition-item">
            <span class="nutrition-label">${item.label}</span>
            <span class="nutrition-value">${item.value} ${item.unit}</span>
        </div>`
    ).join('');
}

// ===== Display Ingredients =====
function displayIngredients(ingredientsText, ingredientsList) {
    const ingredients = ingredientsList.length > 0 ? ingredientsList : 
        ingredientsText.split(',').map(i => i.trim()).filter(i => i);
    
    elements.ingredientsList.innerHTML = ingredients.map(ing => {
        const ingLower = ing.toLowerCase();
        let className = '';
        
        // Check if ingredient is suspicious
        if (SUSPICIOUS_INGREDIENTS.some(s => ingLower.includes(s))) {
            className = 'suspicious';
        }
        // Check if it's an additive (E-number or INS number)
        else if (/^E\d{3,4}$|^INS\s*\d{3,4}$/i.test(ing)) {
            className = 'additive';
        }
        
        return `<span class="ingredient-tag ${className}" title="${ing}">${ing}</span>`;
    }).join('');
}

// ===== Display Allergens =====
function displayAllergens(allergensText, allergensTags) {
    const allergens = allergensTags.length > 0 ? 
        allergensTags.map(a => a.replace('en:', '')) :
        allergensText ? allergensText.split(',').map(a => a.trim()).filter(a => a) : [];
    
    if (allergens.length === 0) {
        elements.allergensList.innerHTML = '<span class="allergen-tag none">No allergens detected</span>';
    } else {
        elements.allergensList.innerHTML = allergens.map(a => 
            `<span class="allergen-tag">${a}</span>`
        ).join('');
    }
}

// ===== Reset Results =====
function resetResults() {
    elements.ingredientExplainer.classList.add('hidden');
    elements.alternativesSection.classList.add('hidden');
    elements.recipeSection.classList.add('hidden');
}

// ===== Ingredient Explainer (OpenAI API) =====
async function explainIngredients() {
    if (!state.currentProduct) return;
    
    if (!state.apiKeys.openRouter) {
        showToast('Please add OpenRouter API key to your .env file', 'warning');
        return;
    }
    
    showLoading('Analyzing ingredients...');
    
    const ingredients = state.currentProduct.ingredients;
    
    try {
        // First, check local database
        const localExplanations = getLocalIngredientExplanations(ingredients);
        
        // Then use OpenAI for additional explanations
        let openAIExplanations = [];
        
        if (ingredients.length > 0) {
            openAIExplanations = await getOpenAIIngredientExplanations(ingredients);
        }
        
        // Combine and display
        const allExplanations = [...localExplanations, ...openAIExplanations].slice(0, 12);
        
        if (allExplanations.length === 0) {
            showToast('No ingredients to analyze', 'info');
            hideLoading();
            return;
        }
        
        displayIngredientExplanations(allExplanations);
        
    } catch (error) {
        console.error('Ingredient explanation error:', error);
        showToast('Error analyzing ingredients', 'error');
    }
    
    hideLoading();
}

function getLocalIngredientExplanations(ingredientsText) {
    const explanations = [];
    const ingredientsLower = ingredientsText.toLowerCase();
    
    // Check each known ingredient
    Object.entries(INGREDIENT_DATABASE).forEach(([code, data]) => {
        if (ingredientsLower.includes(code.toLowerCase()) || 
            ingredientsLower.includes(data.name.toLowerCase()) ||
            ingredientsLower.includes(data.common.toLowerCase())) {
            explanations.push(data);
        }
    });
    
    return explanations;
}

async function getOpenAIIngredientExplanations(ingredientsText) {
    try {
        const prompt = `Analyze these food ingredients and provide brief explanations for any chemical names, E-numbers, or additives. For each ingredient, provide:
1. Common name
2. What it's used for
3. Safety assessment (safe/moderate/avoid)

Ingredients: ${ingredientsText.substring(0, 1000)}

Return your response as a JSON array of objects with fields: name, common, description, safety, safetyText. Only include ingredients that need explanation (chemicals, additives, preservatives). Limit to 8 items.`;

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${state.apiKeys.openRouter}`,
                'HTTP-Referer': CONFIG.SITE_URL || 'http://localhost:5173',
                'X-Title': CONFIG.SITE_NAME || 'NatureDecode',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'nvidia/nemotron-3-nano-omni-vlm:free',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a food science expert. Analyze food ingredients and provide clear, concise explanations. Always respond with valid JSON.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.3,
                max_tokens: 2048
            })
        });
        
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error.message);
        }
        
        const text = data.choices[0].message.content;
        
        // Try to parse JSON from response
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        
        return [];
        
    } catch (error) {
        console.error('OpenAI API error:', error);
        return [];
    }
}

function displayIngredientExplanations(explanations) {
    elements.ingredientExplainer.classList.remove('hidden');
    
    elements.explainerGrid.innerHTML = explanations.map(exp => `
        <div class="explainer-item">
            <div class="ingredient-name">${exp.name}</div>
            <div class="ingredient-common">${exp.common}</div>
            <div class="ingredient-desc">${exp.description}</div>
            <span class="ingredient-safety safety-${exp.safety}">${exp.safetyText}</span>
        </div>
    `).join('');
    
    elements.ingredientExplainer.scrollIntoView({ behavior: 'smooth' });
}

// ===== Natural Alternatives =====
async function findAlternatives() {
    if (!state.currentProduct) return;
    
    showLoading('Finding natural alternatives...');
    
    const productName = state.currentProduct.name.toLowerCase();
    let alternatives = [];
    
    // Check for common product categories and suggest alternatives
    if (productName.includes('noodle') || productName.includes('ramen') || productName.includes('pasta')) {
        alternatives = [
            { icon: '🌾', name: 'Whole Wheat Noodles', desc: 'Made with 100% whole grain flour' },
            { icon: '🥬', name: 'Vegetable Noodles', desc: 'Zucchini or carrot spiralized' },
            { icon: '🌿', name: 'Millet Noodles', desc: 'Gluten-free and nutrient-rich' },
            { icon: '🍜', name: 'Homemade Broth', desc: 'Fresh ingredients, no preservatives' }
        ];
    } else if (productName.includes('chocolate') || productName.includes('nutella') || productName.includes('spread')) {
        alternatives = [
            { icon: '🥜', name: 'Natural Nut Butter', desc: 'Just nuts, no added sugar' },
            { icon: '🍫', name: 'Dark Chocolate', desc: '70%+ cocoa, minimal processing' },
            { icon: '🍯', name: 'Honey & Cocoa', desc: 'Natural sweetener alternative' },
            { icon: '🥥', name: 'Coconut Butter', desc: 'Creamy and naturally sweet' }
        ];
    } else if (productName.includes('chips') || productName.includes('snack') || productName.includes('crisps')) {
        alternatives = [
            { icon: '🍠', name: 'Baked Veggie Chips', desc: 'Sweet potato, beet, kale' },
            { icon: '🌽', name: 'Air-popped Popcorn', desc: 'Whole grain, no oil needed' },
            { icon: '🥜', name: 'Roasted Nuts', desc: 'High protein, healthy fats' },
            { icon: '🍎', name: 'Dehydrated Fruit', desc: 'Natural sweetness, fiber-rich' }
        ];
    } else if (productName.includes('cereal') || productName.includes('breakfast')) {
        alternatives = [
            { icon: '🥣', name: 'Overnight Oats', desc: 'Whole oats with fresh fruit' },
            { icon: '🫐', name: 'Granola', desc: 'Homemade with nuts and honey' },
            { icon: '🍌', name: 'Fresh Fruit Bowl', desc: 'Nature\'s perfect breakfast' },
            { icon: '🥛', name: 'Smoothie Bowl', desc: 'Blended fruits with toppings' }
        ];
    } else if (productName.includes('bread')) {
        alternatives = [
            { icon: '🍞', name: 'Sourdough Bread', desc: 'Naturally fermented, easier to digest' },
            { icon: '🌾', name: 'Whole Grain Bread', desc: '100% whole wheat, high fiber' },
            { icon: '🥖', name: 'Homemade Bread', desc: 'Control all ingredients' },
            { icon: '🌱', name: 'Sprouted Grain', desc: 'More nutrients, less anti-nutrients' }
        ];
    } else {
        // Generic alternatives
        alternatives = [
            { icon: '🥗', name: 'Fresh Whole Foods', desc: 'Unprocessed, nutrient-dense' },
            { icon: '👨‍🍳', name: 'Homemade Version', desc: 'Control all ingredients' },
            { icon: '🌿', name: 'Organic Alternative', desc: 'No synthetic pesticides' },
            { icon: '🥬', name: 'Whole Food Swap', desc: 'Similar taste, better nutrition' }
        ];
    }
    
    // If OpenAI API is available, try to get more specific alternatives
    if (state.apiKeys.openai) {
        try {
            const openAIAlternatives = await getOpenAIAlternatives(productName);
            if (openAIAlternatives.length > 0) {
                alternatives = openAIAlternatives;
            }
        } catch (e) {
            // Use default alternatives if OpenAI fails
        }
    }
    
    displayAlternatives(alternatives);
    hideLoading();
}

async function getOpenAIAlternatives(productName) {
    try {
        const prompt = `Suggest 4 natural, healthier alternatives to this processed food product: "${productName}". 
For each alternative, provide:
- Name of the alternative
- Brief description (5-10 words)
- An emoji that represents it

Return as JSON array with fields: icon, name, desc. Focus on whole food, homemade, or minimally processed alternatives.`;

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${state.apiKeys.openRouter}`,
                'HTTP-Referer': CONFIG.SITE_URL || 'http://localhost:5173',
                'X-Title': CONFIG.SITE_NAME || 'NatureDecode',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'nvidia/nemotron-3-nano-omni-vlm:free',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a nutrition expert. Suggest healthy, natural food alternatives. Always respond with valid JSON.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.5,
                max_tokens: 1024
            })
        });
        
        const data = await response.json();
        const text = data.choices[0].message.content;
        
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        
        return [];
        
    } catch (error) {
        return [];
    }
}

function displayAlternatives(alternatives) {
    elements.alternativesSection.classList.remove('hidden');
    
    elements.alternativesGrid.innerHTML = alternatives.map(alt => `
        <div class="alternative-card">
            <div class="alternative-icon">${alt.icon}</div>
            <div class="alternative-name">${alt.name}</div>
            <div class="alternative-desc">${alt.desc}</div>
        </div>
    `).join('');
    
    elements.alternativesSection.scrollIntoView({ behavior: 'smooth' });
}

// ===== Recipe Generator (OpenAI API) =====
async function generateRecipe() {
    if (!state.currentProduct) return;
    
    if (!state.apiKeys.openRouter) {
        showToast('Please add OpenRouter API key to your .env file', 'warning');
        return;
    }
    
    showLoading('Generating homemade recipe...');
    
    const productName = state.currentProduct.name;
    
    try {
        const prompt = `Create a healthy homemade recipe alternative to this processed food: "${productName}".

Provide:
1. Benefits (3-4 short points about why homemade is better)
2. Ingredients needed (5-8 whole food ingredients)
3. Step-by-step preparation instructions (4-6 clear steps)

Return as JSON with fields: benefits (array of strings), ingredients (array of strings), steps (array of strings).`;

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${state.apiKeys.openRouter}`,
                'HTTP-Referer': CONFIG.SITE_URL || 'http://localhost:5173',
                'X-Title': CONFIG.SITE_NAME || 'NatureDecode',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'nvidia/nemotron-3-nano-omni-vlm:free',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a healthy cooking expert. Create simple, nutritious homemade recipes. Always respond with valid JSON.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.4,
                max_tokens: 2048
            })
        });
        
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error.message);
        }
        
        const text = data.choices[0].message.content;
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        
        if (jsonMatch) {
            const recipe = JSON.parse(jsonMatch[0]);
            displayRecipe(recipe);
        } else {
            // Fallback recipe
            displayRecipe({
                benefits: ['No preservatives', 'Lower sugar content', 'Control over ingredients', 'Fresh and natural'],
                ingredients: ['Whole food ingredients based on the product type', 'Natural sweeteners like honey or dates', 'Fresh herbs and spices', 'Quality oils and fats'],
                steps: ['Gather all fresh ingredients', 'Prepare and measure ingredients', 'Combine and mix thoroughly', 'Cook or process as needed', 'Store in airtight container', 'Enjoy fresh and homemade!']
            });
        }
        
    } catch (error) {
        console.error('Recipe generation error:', error);
        showToast('Error generating recipe', 'error');
    }
    
    hideLoading();
}

function displayRecipe(recipe) {
    elements.recipeSection.classList.remove('hidden');
    
    elements.recipeBenefits.innerHTML = recipe.benefits.map(b => 
        `<span class="benefit-tag">✓ ${b}</span>`
    ).join('');
    
    elements.recipeIngredients.innerHTML = recipe.ingredients.map(i => 
        `<li>${i}</li>`
    ).join('');
    
    elements.recipeSteps.innerHTML = recipe.steps.map((s, idx) => 
        `<li>${s}</li>`
    ).join('');
    
    // Store current recipe for bookmarking
    state.currentRecipe = {
        productName: state.currentProduct.name,
        ...recipe,
        date: new Date().toISOString()
    };
    
    elements.recipeSection.scrollIntoView({ behavior: 'smooth' });
}

function bookmarkCurrentRecipe() {
    if (!state.currentRecipe) return;
    
    state.bookmarkedRecipes.push(state.currentRecipe);
    saveToLocalStorage();
    showToast('Recipe bookmarked!', 'success');
    elements.bookmarkRecipeBtn.textContent = '✓ Bookmarked';
    elements.bookmarkRecipeBtn.disabled = true;
}

// ===== Save Product =====
function saveCurrentProduct() {
    if (!state.currentProduct) return;
    
    const exists = state.savedProducts.find(p => p.barcode === state.currentProduct.barcode);
    if (exists) {
        showToast('Product already saved', 'info');
        return;
    }
    
    state.savedProducts.push({
        ...state.currentProduct,
        savedDate: new Date().toISOString()
    });
    
    saveToLocalStorage();
    showToast('Product saved!', 'success');
    updateSaveButton();
}

function updateSaveButton() {
    if (!state.currentProduct) return;
    
    const isSaved = state.savedProducts.find(p => p.barcode === state.currentProduct.barcode);
    if (isSaved) {
        elements.saveProductBtn.textContent = '✓ Saved';
        elements.saveProductBtn.disabled = true;
    } else {
        elements.saveProductBtn.textContent = '💾 Save';
        elements.saveProductBtn.disabled = false;
    }
}

// ===== History Management =====
function addToHistory(product) {
    // Don't add duplicates
    const exists = state.scanHistory.find(p => p.barcode === product.barcode);
    if (exists) return;
    
    const healthScore = calculateHealthScore(product);
    
    state.scanHistory.unshift({
        barcode: product.barcode,
        name: product.name,
        brand: product.brand,
        score: healthScore.score,
        date: new Date().toISOString()
    });
    
    // Keep only last 50 scans
    if (state.scanHistory.length > 50) {
        state.scanHistory = state.scanHistory.slice(0, 50);
    }
    
    saveToLocalStorage();
}

// ===== Compare Products =====
async function addCompareProduct(index) {
    const input = elements.compareBarcodeInputs[index];
    const barcode = input.value.trim();
    
    if (!barcode) {
        showToast('Please enter a barcode', 'warning');
        return;
    }
    
    showLoading('Fetching product...');
    
    try {
        const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
        const data = await response.json();
        
        if (data.status === 0) {
            hideLoading();
            showToast('Product not found', 'error');
            return;
        }
        
        const product = data.product;
        const productData = {
            barcode,
            name: product.product_name || 'Unknown',
            brand: product.brands || 'Unknown',
            nutriments: product.nutriments || {},
            ingredients: product.ingredients_text || ''
        };
        
        state.compareProducts[index] = productData;
        input.disabled = true;
        
        updateCompareDisplay();
        
    } catch (error) {
        showToast('Error fetching product', 'error');
    }
    
    hideLoading();
}

function updateCompareDisplay() {
    const products = state.compareProducts.filter(p => p);
    
    if (products.length < 2) {
        elements.compareEmpty.classList.remove('hidden');
        elements.compareResults.classList.add('hidden');
        return;
    }
    
    elements.compareEmpty.classList.add('hidden');
    elements.compareResults.classList.remove('hidden');
    
    // Calculate scores
    const productsWithScores = products.map(p => ({
        ...p,
        score: calculateHealthScore(p).score
    }));
    
    // Build table header
    elements.compareTableHead.innerHTML = `
        <tr>
            <th>Feature</th>
            ${productsWithScores.map(p => `<th>${p.name.substring(0, 20)}${p.name.length > 20 ? '...' : ''}</th>`).join('')}
        </tr>
    `;
    
    // Build table body
    const nutriments = productsWithScores[0].nutriments;
    const rows = [
        { label: 'Health Score', values: productsWithScores.map(p => 
            `<span class="score-cell" style="color: ${getScoreColor(p.score)}">${p.score}/100</span>`
        )},
        { label: 'Brand', values: productsWithScores.map(p => p.brand) },
        { label: 'Calories', values: productsWithScores.map(p => `${p.nutriments['energy-kcal'] || p.nutriments.calories || '-'} kcal`) },
        { label: 'Sugar', values: productsWithScores.map(p => `${p.nutriments.sugars || p.nutriments.sugar || '-'}g`) },
        { label: 'Sodium', values: productsWithScores.map(p => `${p.nutriments.sodium || '-'}mg`) },
        { label: 'Protein', values: productsWithScores.map(p => `${p.nutriments.protein || '-'}g`) },
        { label: 'Fat', values: productsWithScores.map(p => `${p.nutriments.fat || '-'}g`) }
    ];
    
    elements.compareTableBody.innerHTML = rows.map(row => `
        <tr>
            <td><strong>${row.label}</strong></td>
            ${row.values.map(v => `<td>${v}</td>`).join('')}
        </tr>
    `).join('');
    
    // Recommendation
    const bestProduct = productsWithScores.reduce((best, current) => 
        current.score > best.score ? current : best
    );
    
    elements.compareRecommendation.innerHTML = `
        <h4>🏆 Recommended: ${bestProduct.name}</h4>
        <p>With a health score of ${bestProduct.score}/100, ${bestProduct.name} is the healthier choice among the compared products.</p>
    `;
}

function getScoreColor(score) {
    if (score >= 70) return '#4CAF50';
    if (score >= 40) return '#FF9800';
    return '#f44336';
}

function clearCompare() {
    state.compareProducts = [];
    elements.compareProducts = [];
    elements.compareBarcodeInputs.forEach(input => {
        input.value = '';
        input.disabled = false;
    });
    elements.compareResults.classList.add('hidden');
    elements.compareEmpty.classList.remove('hidden');
}

// ===== Dashboard Rendering =====
function renderDashboard() {
    // Update stats
    elements.totalScans.textContent = state.scanHistory.length;
    elements.savedCount.textContent = state.savedProducts.length;
    
    if (state.scanHistory.length > 0) {
        const avg = Math.round(state.scanHistory.reduce((sum, p) => sum + p.score, 0) / state.scanHistory.length);
        elements.avgScore.textContent = avg;
    } else {
        elements.avgScore.textContent = '-';
    }
    
    // Render history
    if (state.scanHistory.length === 0) {
        elements.historyEmpty.classList.remove('hidden');
        elements.scanHistoryList.classList.add('hidden');
    } else {
        elements.historyEmpty.classList.add('hidden');
        elements.scanHistoryList.classList.remove('hidden');
        
        elements.scanHistoryList.innerHTML = state.scanHistory.map((item, idx) => `
            <div class="history-item">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p>${item.brand} • ${formatDate(item.date)}</p>
                </div>
                <span class="item-score ${getScoreClass(item.score)}">${item.score}</span>
                <div class="item-actions">
                    <button onclick="viewProduct('${item.barcode}')" title="View">👁️</button>
                    <button onclick="removeHistoryItem(${idx})" title="Remove">🗑️</button>
                </div>
            </div>
        `).join('');
    }
    
    // Render saved products
    if (state.savedProducts.length === 0) {
        elements.savedEmpty.classList.remove('hidden');
        elements.savedProductsList.classList.add('hidden');
    } else {
        elements.savedEmpty.classList.add('hidden');
        elements.savedProductsList.classList.remove('hidden');
        
        elements.savedProductsList.innerHTML = state.savedProducts.map((item, idx) => `
            <div class="saved-item">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p>${item.brand}</p>
                </div>
                <div class="item-actions">
                    <button onclick="viewProduct('${item.barcode}')" title="View">👁️</button>
                    <button onclick="removeSavedProduct(${idx})" title="Remove">🗑️</button>
                </div>
            </div>
        `).join('');
    }
    
    // Render bookmarked recipes
    if (state.bookmarkedRecipes.length === 0) {
        elements.recipesEmpty.classList.remove('hidden');
        elements.bookmarkedRecipesList.classList.add('hidden');
    } else {
        elements.recipesEmpty.classList.add('hidden');
        elements.bookmarkedRecipesList.classList.remove('hidden');
        
        elements.bookmarkedRecipesList.innerHTML = state.bookmarkedRecipes.map((recipe, idx) => `
            <div class="recipe-item">
                <div class="item-info">
                    <h4>Recipe for ${recipe.productName}</h4>
                    <p>${recipe.ingredients.length} ingredients • ${formatDate(recipe.date)}</p>
                </div>
                <div class="item-actions">
                    <button onclick="viewRecipe(${idx})" title="View">📖</button>
                    <button onclick="removeRecipe(${idx})" title="Remove">🗑️</button>
                </div>
            </div>
        `).join('');
    }
}

function viewProduct(barcode) {
    // Re-fetch and display product
    elements.barcodeInput.value = barcode;
    switchPage('home');
    scanBarcode();
}

function removeHistoryItem(index) {
    state.scanHistory.splice(index, 1);
    saveToLocalStorage();
    renderDashboard();
    showToast('Removed from history', 'info');
}

function removeSavedProduct(index) {
    state.savedProducts.splice(index, 1);
    saveToLocalStorage();
    renderDashboard();
    showToast('Product removed', 'info');
}

function viewRecipe(index) {
    const recipe = state.bookmarkedRecipes[index];
    switchPage('home');
    displayRecipe(recipe);
}

function removeRecipe(index) {
    state.bookmarkedRecipes.splice(index, 1);
    saveToLocalStorage();
    renderDashboard();
    showToast('Recipe removed', 'info');
}

function getScoreClass(score) {
    if (score >= 70) return 'good';
    if (score >= 40) return 'moderate';
    return 'poor';
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
    });
}

// ===== Local Storage =====
function saveToLocalStorage() {
    localStorage.setItem('naturedecode_history', JSON.stringify(state.scanHistory));
    localStorage.setItem('naturedecode_saved', JSON.stringify(state.savedProducts));
    localStorage.setItem('naturedecode_recipes', JSON.stringify(state.bookmarkedRecipes));
}

function loadFromLocalStorage() {
    try {
        const history = localStorage.getItem('naturedecode_history');
        const saved = localStorage.getItem('naturedecode_saved');
        const recipes = localStorage.getItem('naturedecode_recipes');
        const apiKeys = localStorage.getItem('naturedecode_apikeys');
        
        if (history) state.scanHistory = JSON.parse(history);
        if (saved) state.savedProducts = JSON.parse(saved);
        if (recipes) state.bookmarkedRecipes = JSON.parse(recipes);
    } catch (e) {
        console.error('Error loading from localStorage:', e);
    }
}

// ===== Loading & Toast Notifications =====
function showLoading(text = 'Loading...') {
    elements.loadingText.textContent = text;
    elements.loadingOverlay.classList.remove('hidden');
}

function hideLoading() {
    elements.loadingOverlay.classList.add('hidden');
}

function showToast(message, type = 'info') {
    const icons = {
        success: '✓',
        error: '✗',
        warning: '⚠',
        info: 'ℹ'
    };
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close">&times;</button>
    `;
    
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.remove();
    });
    
    elements.toastContainer.appendChild(toast);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }
    }, 4000);
}

// ===== Make functions globally available =====
window.viewProduct = viewProduct;
window.removeHistoryItem = removeHistoryItem;
window.removeSavedProduct = removeSavedProduct;
window.viewRecipe = viewRecipe;
window.removeRecipe = removeRecipe;