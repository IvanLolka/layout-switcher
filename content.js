const REPLACEMENTS = {
  'q':'й', 'w':'ц', 'e':'у', 'r':'к', 't':'е', 'y':'н', 'u':'г', 'i':'ш', 'o':'щ', 'p':'з', '[':'х', ']':'ъ', 'a':'ф', 's':'ы', 'd':'в', 'f':'а', 'g':'п', 'h':'р', 'j':'о', 'k':'л', 'l':'д', ';':'ж', '\'':'э', 'z':'я', 'x':'ч', 'c':'с', 'v':'м', 'b':'и', 'n':'т', 'm':'ь', ',':'б', '.':'ю', '/':'.', '`':'ё',
  'Q':'Й', 'W':'Ц', 'E':'У', 'R':'К', 'T':'Е', 'Y':'Н', 'U':'Г', 'I':'Ш', 'O':'Щ', 'P':'З', '{':'Х', '}':'Ъ', 'A':'Ф', 'S':'Ы', 'D':'В', 'F':'А', 'G':'П', 'H':'Р', 'J':'О', 'K':'Л', 'L':'Д', ':':'Ж', '"':'Э', 'Z':'Я', 'X':'Ч', 'C':'С', 'V':'М', 'B':'И', 'N':'Т', 'M':'Ь', '<':'Б', '>':'Ю', '?':',', '~':'Ё',
  '@':'"', '#':'№', '$':';', '^':':', '&':'?'
};

const REVERSE_REPLACEMENTS = {};
Object.entries(REPLACEMENTS).forEach(([en, ru]) => {
  REVERSE_REPLACEMENTS[ru] = en;
});

function switchText(text) {
  let result = '';
  let toRus = null; 

  for (const char of text) {
    if (toRus === null) {
        if (REPLACEMENTS[char]) toRus = true;
        else if (REVERSE_REPLACEMENTS[char]) toRus = false;
    }
    
    if (toRus === null) {
        result += char;
        continue;
    }

    if (toRus) {
        result += REPLACEMENTS[char] || char;
    } else {
        result += REVERSE_REPLACEMENTS[char] || char;
    }
  }
  return result;
}

async function performSwitch() {
  const activeElement = document.activeElement;
  const selection = window.getSelection();
  const selectedText = selection.toString();

  if (!selectedText) return;

  const newText = switchText(selectedText);

  try {
    await navigator.clipboard.writeText(newText);
    const pasteSuccess = document.execCommand('paste');
    
    if (pasteSuccess) {
      return;
    }
  } catch (err) {
    console.log('Clipboard paste failed, trying fallback methods', err);
  }

  try {
      if (document.execCommand('insertText', false, newText)) return;
  } catch (e) {}
  if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
      const start = activeElement.selectionStart;
      const end = activeElement.selectionEnd;
      const val = activeElement.value;
      
      activeElement.value = val.substring(0, start) + newText + val.substring(end);
      
      activeElement.selectionStart = start + newText.length;
      activeElement.selectionEnd = start + newText.length;
      
      activeElement.dispatchEvent(new Event('input', { bubbles: true }));
      activeElement.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'switchLayout') {
    performSwitch();
  }
});
