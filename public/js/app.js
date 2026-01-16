const API_BASE = '/api';
const STORAGE_KEY = 'passgen-options';

const passwordInput = document.getElementById('password');
const lengthSlider = document.getElementById('length-slider');
const lengthValue = document.getElementById('length-value');
const lengthDisplay = document.getElementById('length-display');
const generateBtn = document.getElementById('generate-btn');
const copyBtn = document.getElementById('copy-btn');
const strengthDisplay = document.getElementById('strength-display');
const strengthFill = document.getElementById('strength-fill');
const toast = document.getElementById('toast');

const checkboxes = {
  uppercase: document.getElementById('uppercase'),
  lowercase: document.getElementById('lowercase'),
  numbers: document.getElementById('numbers'),
  special: document.getElementById('special'),
  excludeAmbiguous: document.getElementById('exclude-ambiguous')
};

function getOptions() {
  return {
    length: parseInt(lengthSlider.value, 10),
    uppercase: checkboxes.uppercase.checked,
    lowercase: checkboxes.lowercase.checked,
    numbers: checkboxes.numbers.checked,
    special: checkboxes.special.checked,
    excludeAmbiguous: checkboxes.excludeAmbiguous.checked
  };
}

function saveOptions() {
  const options = getOptions();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(options));
  } catch (error) {
    console.error('Error saving options to localStorage:', error);
  }
}

function loadOptions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const options = JSON.parse(saved);

      if (options.length && options.length >= 8 && options.length <= 128) {
        lengthSlider.value = options.length;
        lengthValue.textContent = options.length;
      }

      if (typeof options.uppercase === 'boolean') {
        checkboxes.uppercase.checked = options.uppercase;
      }

      if (typeof options.lowercase === 'boolean') {
        checkboxes.lowercase.checked = options.lowercase;
      }

      if (typeof options.numbers === 'boolean') {
        checkboxes.numbers.checked = options.numbers;
      }

      if (typeof options.special === 'boolean') {
        checkboxes.special.checked = options.special;
      }

      if (typeof options.excludeAmbiguous === 'boolean') {
        checkboxes.excludeAmbiguous.checked = options.excludeAmbiguous;
      }
    }
  } catch (error) {
    console.error('Error loading options from localStorage:', error);
  }
}

async function generatePassword() {
  const options = getOptions();
  const params = new URLSearchParams();

  params.append('length', options.length);
  params.append('uppercase', options.uppercase);
  params.append('lowercase', options.lowercase);
  params.append('numbers', options.numbers);
  params.append('special', options.special);
  params.append('excludeAmbiguous', options.excludeAmbiguous);

  try {
    const response = await fetch(`${API_BASE}/generate?${params.toString()}`);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate password');
    }

    const data = await response.json();
    updateUI(data);
  } catch (error) {
    console.error('Error generating password:', error);
    passwordInput.value = 'Error generating password';
    showToast('Failed to generate password');
  }
}

function updateUI(data) {
  passwordInput.value = data.password;
  lengthDisplay.textContent = `${data.length} characters`;

  const strength = data.strength.toLowerCase();
  strengthDisplay.textContent = strength;
  strengthDisplay.className = `password-strength ${strength}`;

  strengthFill.className = `strength-fill ${strength}`;
  strengthFill.style.width = `${getStrengthPercentage(strength)}%`;
}

function getStrengthPercentage(strength) {
  switch (strength) {
    case 'weak':
      return 33;
    case 'medium':
      return 66;
    case 'strong':
      return 100;
    default:
      return 0;
  }
}

async function copyToClipboard() {
  const password = passwordInput.value;

  if (!password || password === 'Click Generate to create password' || password === 'Error generating password') {
    showToast('Generate a password first');
    return;
  }

  try {
    await navigator.clipboard.writeText(password);
    showToast('Password copied to clipboard!');
  } catch (error) {
    console.error('Error copying to clipboard:', error);
    fallbackCopyToClipboard(password);
  }
}

function fallbackCopyToClipboard(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-9999px';
  document.body.appendChild(textArea);
  textArea.select();

  try {
    document.execCommand('copy');
    showToast('Password copied to clipboard!');
  } catch (error) {
    console.error('Fallback copy failed:', error);
    showToast('Failed to copy password');
  }

  document.body.removeChild(textArea);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 2000);
}

function validateOptions() {
  const options = getOptions();
  const hasAnyType = options.uppercase || options.lowercase || options.numbers || options.special;

  if (!hasAnyType) {
    generateBtn.disabled = true;
    generateBtn.textContent = 'Select at least one type';
  } else {
    generateBtn.disabled = false;
    generateBtn.textContent = 'Generate Password';
  }

  return hasAnyType;
}

function setupEventListeners() {
  generateBtn.addEventListener('click', generatePassword);

  copyBtn.addEventListener('click', copyToClipboard);

  lengthSlider.addEventListener('input', (e) => {
    lengthValue.textContent = e.target.value;
    saveOptions();
  });

  Object.values(checkboxes).forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      validateOptions();
      saveOptions();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (document.activeElement !== passwordInput && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        generatePassword();
      }
    }
  });

  passwordInput.addEventListener('focus', () => {
    passwordInput.select();
  });
}

function init() {
  loadOptions();
  setupEventListeners();
  validateOptions();
  generatePassword();
}

document.addEventListener('DOMContentLoaded', init);
