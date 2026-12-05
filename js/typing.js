// IME-safe Typing Engine supporting Traditional Chinese (Zhuyin/IME) and English

import { soundFX } from './audio.js';

const KB_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  [' '],
];

export class TypingSession {
  constructor(elements) {
    this.overlay = elements.overlay;
    this.input = elements.input;
    this.inputWrap = elements.inputWrap;
    this.targetDisplay = elements.targetDisplay;
    this.hintTop = elements.hintTop;
    this.statusMsg = elements.statusMsg;
    this.keyboardEl = elements.keyboardEl;
    this.badgeEl = elements.badgeEl;
    this.titleEl = elements.titleEl;
    this.rewardEl = elements.rewardEl;
    this.artEl = elements.artEl;

    this.active = false;
    this.isComposing = false;
    this.farmId = 'zh';
    this.showHints = true;
    this.currentWord = null;
    this.onComplete = null;
    this.onMistake = null;

    this.bindEvents();
  }

  bindEvents() {
    this.input.addEventListener('compositionstart', () => {
      this.isComposing = true;
    });

    this.input.addEventListener('compositionend', () => {
      this.isComposing = false;
      this.evaluateInput();
    });

    this.input.addEventListener('input', (e) => {
      if (e.isComposing || this.isComposing) return;
      this.evaluateInput();
    });
  }

  open({ farmId, showHints, badge, title, rewardText, artHtml, wordObj, onComplete, onMistake }) {
    this.farmId = farmId;
    this.showHints = showHints;
    this.currentWord = wordObj;
    this.onComplete = onComplete;
    this.onMistake = onMistake;
    this.active = true;
    this.isComposing = false;

    this.badgeEl.textContent = badge;
    this.titleEl.textContent = title;
    this.rewardEl.textContent = rewardText;
    this.artEl.innerHTML = artHtml;

    this.input.value = '';
    this.input.placeholder = farmId === 'zh'
      ? '使用注音或中文輸入法打出上面的字...'
      : 'Type the letters above...';

    this.statusMsg.textContent = farmId === 'zh'
      ? '慢慢打沒關係，打完就會自動完成摺紙喔！'
      : 'Take your time! Type each letter gently.';

    this.renderPrompt('');
    this.overlay.classList.remove('hidden');
    setTimeout(() => this.input.focus(), 30);
  }

  close() {
    this.active = false;
    this.isComposing = false;
    this.overlay.classList.add('hidden');
    this.input.value = '';
  }

  setWord(wordObj) {
    this.currentWord = wordObj;
    this.input.value = '';
    this.renderPrompt('');
    this.input.focus();
  }

  updateHintsVisibility(showHints) {
    this.showHints = showHints;
    if (this.active && this.currentWord) {
      this.renderPrompt(this.input.value);
    }
  }

  evaluateInput() {
    if (!this.active || !this.currentWord) return;
    const target = this.currentWord.text;
    const rawVal = this.input.value;
    const normalizedVal = this.farmId === 'en' ? rawVal.toLowerCase() : rawVal;
    const normalizedTarget = this.farmId === 'en' ? target.toLowerCase() : target;

    if (normalizedVal.length === 0) {
      this.renderPrompt('');
      return;
    }

    // Check if input matches prefix of target
    if (normalizedTarget.startsWith(normalizedVal)) {
      soundFX.playKeyTap();
      this.renderPrompt(normalizedVal);

      if (normalizedVal === normalizedTarget) {
        const completedCallback = this.onComplete;
        this.active = false;
        setTimeout(() => {
          if (completedCallback) completedCallback();
        }, 90);
      } else {
        this.statusMsg.textContent = '太棒了！繼續往下打～ ✨';
      }
      return;
    }

    // Mismatch: gentle wobble, trim back to longest valid prefix
    soundFX.playSoftError();
    this.triggerShake();
    if (this.onMistake) this.onMistake();

    let validPrefix = '';
    for (let i = 0; i < normalizedVal.length; i++) {
      const candidate = normalizedVal.slice(0, i + 1);
      if (normalizedTarget.startsWith(candidate)) {
        validPrefix = rawVal.slice(0, i + 1);
      } else {
        break;
      }
    }
    this.input.value = validPrefix;
    this.renderPrompt(this.farmId === 'en' ? validPrefix.toLowerCase() : validPrefix);
    this.statusMsg.textContent = this.farmId === 'zh'
      ? '字不太一樣喔，再試一次沒關係 😊'
      : 'Oops, check the highlighted key and try again! 😊';
  }

  triggerShake() {
    this.inputWrap.classList.remove('shake');
    void this.inputWrap.offsetWidth;
    this.inputWrap.classList.add('shake');
  }

  renderPrompt(matchedPrefix) {
    if (!this.currentWord) return;
    const target = this.currentWord.text;
    const matchedLen = matchedPrefix.length;

    // Hint area (Zhuyin for zh, or meaning/phonics tip for en)
    if (this.showHints) {
      this.hintTop.textContent = this.currentWord.hint || '';
    } else {
      this.hintTop.textContent = '';
    }

    // Character-by-character span rendering
    let html = '';
    for (let i = 0; i < target.length; i++) {
      const ch = target[i] === ' ' ? '␣' : target[i];
      if (i < matchedLen) {
        html += `<span class="char-done">${escapeHtml(ch)}</span>`;
      } else if (i === matchedLen) {
        html += `<span class="char-current">${escapeHtml(ch)}</span>`;
      } else {
        html += `<span class="char-pending">${escapeHtml(ch)}</span>`;
      }
    }
    this.targetDisplay.innerHTML = html;

    // Keyboard guide in English mode when hints are enabled
    if (this.farmId === 'en' && this.showHints) {
      const nextChar = target[matchedLen]?.toLowerCase() || '';
      this.renderKeyboard(nextChar);
      this.keyboardEl.classList.remove('hidden');
    } else {
      this.keyboardEl.classList.add('hidden');
    }
  }

  renderKeyboard(activeKey) {
    const rowsHtml = KB_ROWS.map((row) => {
      const keysHtml = row.map((key) => {
        const isMatch = key === activeKey;
        const label = key === ' ' ? 'SPACE' : key.toUpperCase();
        const extraClass = key === ' ' ? 'kb-space' : '';
        return `<span class="kb-key ${extraClass} ${isMatch ? 'kb-active' : ''}">${label}</span>`;
      }).join('');
      return `<div class="kb-row">${keysHtml}</div>`;
    }).join('');
    this.keyboardEl.innerHTML = rowsHtml;
  }
}

function escapeHtml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
