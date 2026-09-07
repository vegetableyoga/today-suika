document.addEventListener('DOMContentLoaded', () => {
  // ビュー要素
  const viewHome = document.getElementById('view-home');
  const viewDrawing = document.getElementById('view-drawing');
  const viewEssay = document.getElementById('view-essay');
  const viewIndex = document.getElementById('view-index');

  // ボタン要素
  const btnDraw = document.getElementById('btn-draw');
  const btnOpenIndex = document.getElementById('btn-open-index');
  const btnCloseEssay = document.getElementById('btn-close-essay');
  const btnCloseIndex = document.getElementById('btn-close-index');
  const btnRedraw = document.getElementById('btn-redraw');
  const btnBackHome = document.getElementById('btn-back-home');

  // エッセイ表示用要素
  const essayNumber = document.getElementById('essay-number');
  const essayTitle = document.getElementById('essay-title');
  const essayBody = document.getElementById('essay-body');
  const drawingResultNumber = document.getElementById('drawing-result-number');
  const indexList = document.getElementById('index-list');

  // 画面切り替え
  function switchView(targetView) {
    [viewHome, viewDrawing, viewEssay, viewIndex].forEach(view => {
      view.classList.remove('active');
    });
    targetView.classList.add('active');
    window.scrollTo(0, 0);
  }

  // 漢数字変換（例: 42 -> 第四十二訓）
  function toKanjiNum(num) {
    const kanjiDigits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
    if (num === 100) return '第百訓';
    if (num > 100) {
      const rest = num - 100;
      return '第百' + (rest < 10 ? kanjiDigits[rest] : Math.floor(rest/10) === 1 ? '十' + kanjiDigits[rest%10] : kanjiDigits[Math.floor(rest/10)] + '十' + kanjiDigits[rest%10]) + '訓';
    }
    if (num < 10) return '第' + kanjiDigits[num] + '訓';
    if (num === 10) return '第十訓';
    if (num < 20) return '第十' + kanjiDigits[num % 10] + '訓';
    const tens = Math.floor(num / 10);
    const ones = num % 10;
    return '第' + kanjiDigits[tens] + '十' + kanjiDigits[ones] + '訓';
  }

  // エッセイ本文を表示
  function showEssay(essay) {
    essayNumber.textContent = toKanjiNum(essay.id);
    essayTitle.textContent = essay.title;
    
    // 改行コードで段落分割
    essayBody.innerHTML = essay.content
      .split('\n')
      .filter(line => line.trim().length > 0)
      .map(line => `<p>${line.trim()}</p>`)
      .join('');

    switchView(viewEssay);
  }

  // 3秒の呼吸演出とおみくじ抽選
  function startDraw() {
    switchView(viewDrawing);
    drawingResultNumber.classList.remove('show');
    drawingResultNumber.textContent = '';

    // ランダムに1つ選定（1〜108）
    const randomIndex = Math.floor(Math.random() * ESSAYS.length);
    const selectedEssay = ESSAYS[randomIndex];

    // 2.3秒後に番号をふわっと浮かび上がらせる
    setTimeout(() => {
      drawingResultNumber.textContent = toKanjiNum(selectedEssay.id);
      drawingResultNumber.classList.add('show');
    }, 2300);

    // 3.2秒後に本文へ遷移
    setTimeout(() => {
      showEssay(selectedEssay);
    }, 3200);
  }

  // 目録（一覧）を生成
  function renderIndex() {
    indexList.innerHTML = '';
    ESSAYS.forEach(essay => {
      const li = document.createElement('li');
      li.className = 'index-item';
      li.innerHTML = `
        <span class="index-item-num">${String(essay.id).padStart(3, '0')}</span>
        <span class="index-item-title">${essay.title}</span>
      `;
      li.addEventListener('click', () => {
        showEssay(essay);
      });
      indexList.appendChild(li);
    });
  }

  // イベントリスナー
  btnDraw.addEventListener('click', startDraw);
  btnRedraw.addEventListener('click', startDraw);
  btnOpenIndex.addEventListener('click', () => {
    renderIndex();
    switchView(viewIndex);
  });
  btnCloseEssay.addEventListener('click', () => switchView(viewHome));
  btnBackHome.addEventListener('click', () => switchView(viewHome));
  btnCloseIndex.addEventListener('click', () => switchView(viewHome));

  // PWA Service Worker 登録
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(err => {
      console.log('SW registration skipped:', err);
    });
  }
});