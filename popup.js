const REPLACEMENTS = {
  'q':'й', 'w':'ц', 'e':'у', 'r':'к', 't':'е', 'y':'н', 'u':'г', 'i':'ш', 'o':'щ', 'p':'з', '[':'х', ']':'ъ', 'a':'ф', 's':'ы', 'd':'в', 'f':'а', 'g':'п', 'h':'р', 'j':'о', 'k':'л', 'l':'д', ';':'ж', '\'':'э', 'z':'я', 'x':'ч', 'c':'с', 'v':'м', 'b':'и', 'n':'т', 'm':'ь', ',':'б', '.':'ю', '/':'.', '`':'ё',
  'Q':'Й', 'W':'Ц', 'E':'У', 'R':'К', 'T':'Е', 'Y':'Н', 'U':'Г', 'I':'Ш', 'O':'Щ', 'P':'З', '{':'Х', '}':'Ъ', 'A':'Ф', 'S':'Ы', 'D':'В', 'F':'А', 'G':'П', 'H':'Р', 'J':'О', 'K':'Л', 'L':'Д', ':':'Ж', '"':'Э', 'Z':'Я', 'X':'Ч', 'C':'С', 'V':'М', 'B':'И', 'N':'Т', 'M':'Ь', '<':'Б', '>':'Ю', '?':',', '~':'Ё',
  '@':'"', '#':'№', '$':';', '^':':', '&':'?'
};

const REVERSE_REPLACEMENTS = {};
Object.entries(REPLACEMENTS).forEach(([en, ru]) => {
  REVERSE_REPLACEMENTS[ru] = en;
});

function detectLayout(text) {
  let ru = 0, en = 0;
  for (const char of text) {
    if (/[а-яёА-ЯЁ]/.test(char)) ru++;
    else if (/[a-zA-Z]/.test(char)) en++;
  }
  return ru > en ? 'ru' : 'en';
}

function switchLayout(text) {
  const source = detectLayout(text);
  return text.split('').map(char => {
    if (source === 'ru') {
      return REVERSE_REPLACEMENTS[char] || char;
    } else {
      return REPLACEMENTS[char] || char;
    }
  }).join('');
}

const inputText = document.getElementById('input-text');
const outputText = document.getElementById('output-text');
const copyBtn = document.getElementById('copy-btn');
const clearBtn = document.getElementById('clear-input');

async function init() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (tab && tab.id) {
      try {
        const response = await chrome.tabs.sendMessage(tab.id, { action: 'getSelection' });
        if (response?.text) {
          inputText.value = response.text;
          outputText.value = switchLayout(response.text);
          return;
        }
      } catch (e) {
      }
      
      const [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        function: () => window.getSelection().toString()
      });
      
      const selectedText = result?.result || '';
      
      if (selectedText && selectedText.trim()) {
        inputText.value = selectedText;
        outputText.value = switchLayout(selectedText);
      }
    }
  } catch (error) {
    console.log('Could not get selection:', error);
  }
}

copyBtn.addEventListener('click', async () => {
  const text = outputText.value;
  if (!text) return;
  
  try {
    await navigator.clipboard.writeText(text);
    
    const originalHTML = copyBtn.innerHTML;
    copyBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;
    copyBtn.classList.add('copied');
    
    setTimeout(() => {
      copyBtn.innerHTML = originalHTML;
      copyBtn.classList.remove('copied');
    }, 1500);
  } catch (error) {
    console.error('Copy failed:', error);
  }
});

inputText.addEventListener('input', () => {
  const text = inputText.value;
  if (text.trim()) {
    outputText.value = switchLayout(text);
  } else {
    outputText.value = '';
  }
});

clearBtn.addEventListener('click', () => {
  inputText.value = '';
  outputText.value = '';
  inputText.focus();
});

const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const themeText = document.getElementById('theme-text');

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  setTheme(savedTheme);
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  
  if (theme === 'dark') {
    themeIcon.innerHTML = `
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2" fill="none"/>
    `;
    themeText.textContent = 'Тёмная';
  } else {
    themeIcon.innerHTML = `
      <circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="2" fill="none"/>
      <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" stroke-width="2"/>
    `;
    themeText.textContent = 'Светлая';
  }
}

themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
});

initTheme();
init();