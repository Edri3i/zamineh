// ===== داده‌های بازی =====
const DAILY_WORDS = [
  'کتاب', 'دریا', 'خورشید', 'درخت', 'خانه', 'گل', 'پرنده', 'کوه', 'آسمان', 'باران',
  'موسیقی', 'عشق', 'سفر', 'خنده', 'آرزو', 'نور', 'سایه', 'پنجره', 'خاطره', 'امید'
];

const RELATED = {
  'کتاب': ['دفتر', 'قلم', 'کاغذ', 'مدرسه', 'دانشگاه', 'درس', 'مطالعه', 'نوشتن'],
  'دریا': ['آب', 'رود', 'ماهی', 'کشتی', 'ساحل', 'موج', 'اقیانوس', 'شنا'],
  'خورشید': ['ماه', 'ستاره', 'آسمان', 'نور', 'روز', 'گرما', 'تابش', 'طلوع'],
  'درخت': ['گل', 'برگ', 'باغ', 'جنگل', 'چوب', 'میوه', 'سایه', 'ریشه'],
  'خانه': ['اتاق', 'در', 'پنجره', 'سقف', 'دیوار', 'حیاط', 'خانواده', 'آجر'],
  'گل': ['درخت', 'باغ', 'رنگ', 'عطر', 'بهار', 'طبیعت', 'گلدان'],
  'پرنده': ['آسمان', 'پرواز', 'لانه', 'بال', 'آواز', 'آزادی', 'قفس'],
  'کوه': ['سنگ', 'صخره', 'ارتفاع', 'قله', 'طبیعت', 'کوهنوردی', 'برف'],
  'آسمان': ['ابر', 'ستاره', 'ماه', 'خورشید', 'پرنده', 'آبی', 'پرواز'],
  'باران': ['ابر', 'آب', 'طوفان', 'رعد', 'چتر', 'خیسی', 'قطره'],
  'موسیقی': ['آهنگ', 'ساز', 'گیتار', 'پیانو', 'آواز', 'ریتم', 'نت'],
  'عشق': ['محبت', 'قلب', 'احساس', 'دوست', 'خاطره', 'شادی', 'عاشق'],
  'سفر': ['مسافرت', 'تور', 'هتل', 'جاده', 'قطار', 'هواپیما', 'چمدان'],
  'خنده': ['شادی', 'لبخند', 'خوشحالی', 'سرگرمی', 'جوک', 'خندیدن'],
  'آرزو': ['رویا', 'امید', 'هدف', 'خواسته', 'آینده', 'آرزومند'],
  'نور': ['روشنایی', 'خورشید', 'چراغ', 'روز', 'درخشش', 'تاریکی'],
  'سایه': ['تاریکی', 'شب', 'درخت', 'پناه', 'خنکی', 'سیاهی'],
  'پنجره': ['در', 'شیشه', 'نور', 'هوا', 'نگاه', 'پرده'],
  'خاطره': ['یاد', 'گذشته', 'عکس', 'احساس', 'زمان', 'یادگاری'],
  'امید': ['آرزو', 'آینده', 'نور', 'صبر', 'ایمان', 'امیدوار']
};

// ===== وضعیت بازی =====
let secretWord = '';
let guesses = [];
let isWon = false;

// ===== المان‌ها =====
const input = document.getElementById('guess-input');
const submitBtn = document.getElementById('submit-btn');
const guessesList = document.getElementById('guesses-list');
const emptyState = document.getElementById('empty-state');
const guessCountEl = document.getElementById('guess-count');
const bestRankEl = document.getElementById('best-rank');
const statusEl = document.getElementById('status');
const themeBtn = document.getElementById('theme-btn');
const newGameBtn = document.getElementById('new-game-btn');
const winModal = document.getElementById('win-modal');
const secretDisplay = document.getElementById('secret-display');
const winGuesses = document.getElementById('win-guesses');
const closeWin = document.getElementById('close-win');
const playAgain = document.getElementById('play-again');
const waveContainer = document.getElementById('wave-container');

// ===== توابع کمکی =====
function levenshtein(a, b) {
  if (a === b) return 0;
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      matrix[i][j] = b[i-1] === a[j-1]
        ? matrix[i-1][j-1]
        : Math.min(matrix[i-1][j-1] + 1, matrix[i][j-1] + 1, matrix[i-1][j] + 1);
    }
  }
  return matrix[b.length][a.length];
}

function calculateRank(guess) {
  if (guess === secretWord) return 1;

  let rank = 6000 + levenshtein(guess, secretWord) * 900;

  // بررسی ارتباط معنایی
  for (const [key, values] of Object.entries(RELATED)) {
    if (key === secretWord && values.includes(guess)) {
      rank = 40 + Math.floor(Math.random() * 180);
      break;
    }
    if (values.includes(secretWord) && key === guess) {
      rank = 70 + Math.floor(Math.random() * 220);
      break;
    }
    if (values.includes(secretWord) && values.includes(guess)) {
      rank = 250 + Math.floor(Math.random() * 350);
      break;
    }
  }

  rank = Math.max(2, Math.min(14000, rank + Math.floor(Math.random() * 60) - 30));
  return rank;
}

function getRankColor(rank) {
  if (rank === 1) return 'var(--rank-gold)';
  if (rank <= 300) return 'var(--rank-green)';
  if (rank <= 1500) return 'var(--rank-orange)';
  return 'var(--rank-red)';
}

function getRankLabel(rank) {
  if (rank === 1) return 'پیدا شد!';
  if (rank <= 50) return 'خیلی نزدیک';
  if (rank <= 300) return 'نزدیک';
  if (rank <= 1500) return 'متوسط';
  return 'دور';
}

function playWave(color = 'var(--primary)') {
  const rect = document.body.getBoundingClientRect();
  const cx = rect.width / 2;
  const cy = rect.height / 2;

  for (let i = 0; i < 4; i++) {
    setTimeout(() => {
      const ripple = document.createElement('div');
      ripple.className = 'ripple';
      ripple.style.left = cx + 'px';
      ripple.style.top = cy + 'px';
      ripple.style.width = ripple.style.height = Math.max(rect.width, rect.height) * 1.8 + 'px';
      ripple.style.borderColor = color;
      ripple.style.animationDelay = (i * 0.12) + 's';
      waveContainer.appendChild(ripple);
      setTimeout(() => ripple.remove(), 1700);
    }, i * 80);
  }
}

// ===== منطق بازی =====
function startNewGame(daily = true) {
  if (daily) {
    const day = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    secretWord = DAILY_WORDS[day % DAILY_WORDS.length];
  } else {
    secretWord = DAILY_WORDS[Math.floor(Math.random() * DAILY_WORDS.length)];
  }
  guesses = [];
  isWon = false;
  render();
  input.focus();
}

function makeGuess() {
  const word = input.value.trim();
  if (!word) return;
  if (word.length < 2) {
    alert('کلمه خیلی کوتاه است');
    return;
  }
  if (guesses.some(g => g.word === word)) {
    alert('این کلمه را قبلاً حدس زدید');
    return;
  }

  const rank = calculateRank(word);
  guesses.push({ word, rank });
  guesses.sort((a, b) => a.rank - b.rank);
  input.value = '';

  if (rank === 1) {
    isWon = true;
    playWave('var(--rank-gold)');
    setTimeout(() => {
      secretDisplay.textContent = secretWord;
      winGuesses.textContent = `${guesses.length} حدس`;
      winModal.classList.remove('hidden');
    }, 900);
  }

  render();
  if (navigator.vibrate) navigator.vibrate(30);
}

function render() {
  guessCountEl.textContent = guesses.length;
  bestRankEl.textContent = guesses.length ? '#' + guesses[0].rank : '—';
  statusEl.textContent = isWon ? 'بردی!' : 'در حال بازی';
  statusEl.style.color = isWon ? 'var(--rank-green)' : '';

  if (guesses.length === 0) {
    emptyState.style.display = 'block';
    // پاک کردن کارت‌ها
    Array.from(guessesList.querySelectorAll('.guess-card')).forEach(el => el.remove());
    return;
  }

  emptyState.style.display = 'none';
  // پاک کردن قبلی
  Array.from(guessesList.querySelectorAll('.guess-card')).forEach(el => el.remove());

  guesses.forEach(g => {
    const card = document.createElement('div');
    card.className = 'guess-card' + (g.rank === 1 ? ' win' : '');
    const color = getRankColor(g.rank);
    card.innerHTML = `
      <div class="rank-badge" style="background:${color}22;color:${color}">
        ${g.rank === 1 ? '۱' : '#' + g.rank}
      </div>
      <div class="guess-info">
        <div class="guess-word">${g.word}</div>
        <div class="guess-label" style="color:${color}">${getRankLabel(g.rank)}</div>
      </div>
      ${g.rank === 1 ? '<span style="font-size:24px">🏆</span>' : ''}
    `;
    guessesList.appendChild(card);
  });
}

// ===== تم =====
function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    themeBtn.textContent = '🌙';
    localStorage.setItem('theme', 'light');
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeBtn.textContent = '☀️';
    localStorage.setItem('theme', 'dark');
  }
  playWave(isDark ? 'var(--primary)' : '#FFD54F');
}

// ===== رویدادها =====
submitBtn.addEventListener('click', makeGuess);
input.addEventListener('keydown', e => {
  if (e.key === 'Enter') makeGuess();
});
themeBtn.addEventListener('click', toggleTheme);
newGameBtn.addEventListener('click', () => startNewGame(false));
closeWin.addEventListener('click', () => {
  winModal.classList.add('hidden');
});
playAgain.addEventListener('click', () => {
  winModal.classList.add('hidden');
  startNewGame(false);
});

// ===== شروع =====
if (localStorage.getItem('theme') === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  themeBtn.textContent = '☀️';
}
startNewGame(true);
input.focus();

// Service Worker برای PWA (اختیاری)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
