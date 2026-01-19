const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

// State
let recentPasswords = [];
let darkMode = true;

// DOM Elements
const passwordOutput = document.getElementById('passwordOutput');
const copyBtn = document.getElementById('copyBtn');
const lengthSlider = document.getElementById('lengthSlider');
const lengthValue = document.getElementById('lengthValue');
const includeUppercase = document.getElementById('includeUppercase');
const includeLowercase = document.getElementById('includeLowercase');
const includeNumbers = document.getElementById('includeNumbers');
const includeSymbols = document.getElementById('includeSymbols');
const generateBtn = document.getElementById('generateBtn');
const strengthFill = document.getElementById('strengthFill');
const strengthText = document.getElementById('strengthText');
const recentList = document.getElementById('recentList');
const emptyState = document.getElementById('emptyState');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.querySelector('.theme-icon');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

// Initialize
function init() {
    loadTheme();
    loadRecentPasswords();
    renderRecentPasswords();
    generatePassword();
}

// Load theme
function loadTheme() {
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme !== null) {
        darkMode = savedTheme === 'true';
    }
    updateTheme();
}

// Save theme
function saveTheme() {
    localStorage.setItem('darkMode', darkMode);
}

// Update theme
function updateTheme() {
    document.body.className = darkMode ? 'dark-mode' : 'light-mode';
    themeIcon.textContent = darkMode ? '☀️' : '🌙';
}

// Load recent passwords
function loadRecentPasswords() {
    const saved = localStorage.getItem('recentPasswords');
    if (saved) {
        recentPasswords = JSON.parse(saved);
    }
}

// Save recent passwords
function saveRecentPasswords() {
    localStorage.setItem('recentPasswords', JSON.stringify(recentPasswords));
}

// Generate password
function generatePassword() {
    const length = parseInt(lengthSlider.value);
    let charset = '';
    
    if (includeUppercase.checked) charset += UPPERCASE;
    if (includeLowercase.checked) charset += LOWERCASE;
    if (includeNumbers.checked) charset += NUMBERS;
    if (includeSymbols.checked) charset += SYMBOLS;
    
    if (charset === '') {
        showToast('Please select at least one character type!', false);
        return;
    }
    
    let password = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * charset.length);
        password += charset[randomIndex];
    }
    
    passwordOutput.value = password;
    updateStrength(password);
    
    // Add to recent passwords
    addToRecent(password);
}

// Calculate password strength
function calculateStrength(password) {
    let score = 0;
    
    // Length
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;
    
    // Character variety
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^a-zA-Z0-9]/.test(password)) score += 1;
    
    return Math.min(score, 5);
}

// Update strength indicator
function updateStrength(password) {
    const strength = calculateStrength(password);
    const percentage = (strength / 5) * 100;
    
    strengthFill.style.width = percentage + '%';
    
    let text = '';
    let color = '';
    
    if (strength <= 2) {
        text = 'Weak';
        color = '#ef4444';
    } else if (strength <= 3) {
        text = 'Medium';
        color = '#f59e0b';
    } else if (strength <= 4) {
        text = 'Strong';
        color = '#10b981';
    } else {
        text = 'Very Strong';
        color = '#10b981';
    }
    
    strengthText.textContent = text;
    strengthText.style.color = color;
    strengthFill.style.background = color;
}

// Get strength badge
function getStrengthBadge(password) {
    const strength = calculateStrength(password);
    
    if (strength <= 2) {
        return { text: 'Weak', color: '#ef4444' };
    } else if (strength <= 3) {
        return { text: 'Medium', color: '#f59e0b' };
    } else if (strength <= 4) {
        return { text: 'Strong', color: '#10b981' };
    } else {
        return { text: 'Very Strong', color: '#10b981' };
    }
}

// Add to recent passwords
function addToRecent(password) {
    // Remove if already exists
    recentPasswords = recentPasswords.filter(p => p.password !== password);
    
    // Add to beginning
    recentPasswords.unshift({
        password: password,
        timestamp: Date.now()
    });
    
    // Keep only last 10
    if (recentPasswords.length > 10) {
        recentPasswords = recentPasswords.slice(0, 10);
    }
    
    saveRecentPasswords();
    renderRecentPasswords();
}

// Render recent passwords
function renderRecentPasswords() {
    if (recentPasswords.length === 0) {
        emptyState.classList.remove('hidden');
        const existingItems = recentList.querySelectorAll('.recent-item');
        existingItems.forEach(item => item.remove());
        return;
    }
    
    emptyState.classList.add('hidden');
    
    // Clear existing items
    const existingItems = recentList.querySelectorAll('.recent-item');
    existingItems.forEach(item => item.remove());
    
    // Render each password
    recentPasswords.forEach((item, index) => {
        const strength = getStrengthBadge(item.password);
        
        const recentItem = document.createElement('div');
        recentItem.className = 'recent-item';
        
        recentItem.innerHTML = `
            <span class="recent-password">${escapeHtml(item.password)}</span>
            <span class="recent-strength" style="background: ${strength.color}20; color: ${strength.color};">
                ${strength.text}
            </span>
            <div class="recent-actions">
                <button class="recent-btn copy-recent" data-index="${index}" title="Copy">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                    </svg>
                </button>
                <button class="recent-btn delete-recent" data-index="${index}" title="Delete">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
        `;
        
        recentList.appendChild(recentItem);
        
        // Add event listeners
        const copyRecentBtn = recentItem.querySelector('.copy-recent');
        const deleteRecentBtn = recentItem.querySelector('.delete-recent');
        
        copyRecentBtn.addEventListener('click', () => copyRecentPassword(index));
        deleteRecentBtn.addEventListener('click', () => deleteRecentPassword(index));
    });
}

// Copy to clipboard
function copyToClipboard(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Copied to clipboard!', true);
        }).catch(() => {
            fallbackCopy(text);
        });
    } else {
        fallbackCopy(text);
    }
}

// Fallback copy method
function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand('copy');
        showToast('Copied to clipboard!', true);
    } catch (err) {
        showToast('Failed to copy!', false);
    }
    document.body.removeChild(textarea);
}

// Copy recent password
function copyRecentPassword(index) {
    const password = recentPasswords[index].password;
    copyToClipboard(password);
}

// Delete recent password
function deleteRecentPassword(index) {
    recentPasswords.splice(index, 1);
    saveRecentPasswords();
    renderRecentPasswords();
    showToast('Password deleted', true);
}

// Clear all history
function clearHistory() {
    if (recentPasswords.length === 0) return;
    
    if (confirm('Are you sure you want to clear all recent passwords?')) {
        recentPasswords = [];
        saveRecentPasswords();
        renderRecentPasswords();
        showToast('History cleared', true);
    }
}

// Show toast notification
function showToast(message, success = true) {
    toastMessage.textContent = message;
    toast.style.background = success ? '#10b981' : '#ef4444';
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event Listeners
generateBtn.addEventListener('click', generatePassword);

copyBtn.addEventListener('click', () => {
    if (passwordOutput.value) {
        copyToClipboard(passwordOutput.value);
    }
});

lengthSlider.addEventListener('input', (e) => {
    lengthValue.textContent = e.target.value;
    if (passwordOutput.value) {
        generatePassword();
    }
});

[includeUppercase, includeLowercase, includeNumbers, includeSymbols].forEach(checkbox => {
    checkbox.addEventListener('change', () => {
        if (passwordOutput.value) {
            generatePassword();
        }
    });
});

clearHistoryBtn.addEventListener('click', clearHistory);

themeToggle.addEventListener('click', () => {
    darkMode = !darkMode;
    updateTheme();
    saveTheme();
});

// Initialize app
init();