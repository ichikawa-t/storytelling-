/**
 * 設定値の集約
 */
const CONFIG = {
  modes: ['mode-rain', 'mode-storm', 'mode-connect', 'mode-stars'],
  counts: [15, 20, 6, 25], 
  fadeTime: 600, // 演出切り替えの待機時間
};

let current = 0;

// DOM要素の取得
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.dot');
const fill = document.getElementById('fill');
const btnPrev = document.getElementById('prev');
const btnNext = document.getElementById('next');
const deco = document.getElementById('deco-area');
const silhouette = document.getElementById('silhouette-container'); // 追加

/**
 * シルエット画像を切り替える関数
 */
function updateSilhouette() {
  if (!silhouette) return;

  // 一旦隠す
  silhouette.classList.remove('active');

  // 演出の切り替えタイミング（CONFIG.fadeTime）に合わせて中身を差し替える
  setTimeout(() => {
    const imgNum = String(current + 1).padStart(2, '0'); 
    silhouette.style.backgroundImage = `url('img/img${imgNum}.png')`;
    
    // 背景演出と同時にふわっと出す
    silhouette.classList.add('active');
  }, CONFIG.fadeTime); 
}

/**
 * 演出要素（雨・嵐・星）を生成する関数
 */
function createElements(type, count) {
  deco.innerHTML = '';
  deco.className = `deco-area ${type}`;
  
  if (type === 'mode-connect') {
    renderStructure(count);
    return;
  }

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'element';
    el.style.opacity = '0';
    el.style.left = `${Math.random() * 100}%`;

    if (type === 'mode-rain') {
      const duration = 0.6 + Math.random() * 1.2;
      el.style.animationDuration = `${duration}s, 1s`;
      el.style.animationDelay = `${Math.random() * 3}s, 0s`;
    } else if (type === 'mode-storm') {
      el.style.animationDelay = `${Math.random() * 2}s`;
    } else if (type === 'mode-stars') {
      el.style.top = `${Math.random() * 100}%`;
      el.style.animationDelay = `${Math.random() * 4}s`;
    }
    deco.appendChild(el);
  }
}

/**
 * S2専用：点と線を結ぶ構造を描画
 */
function renderStructure(count) {
  const points = [];
  deco.innerHTML = ''; // クリアを確実にする

  // ① 点生成（画面全体に分散させる）
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'element node';

    // 範囲を 10% 〜 90% に広げ、固まらないようにする
    const x = 10 + Math.random() * 80;
    const y = 10 + Math.random() * 80;

    // サイズのばらつきを出し、リズムを作る
    const size = 3 + Math.random() * 7;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;

    el.style.left = `${x}%`;
    el.style.top = `${y}%`;
    el.style.opacity = '0';

    // 出現タイミングをバラバラにして「解きほぐし」感を出す
    setTimeout(() => {
      el.style.opacity = '1';
    }, i * 150);

    deco.appendChild(el);
    points.push({ x, y });
  }

  // ② SVG（背景に配置）
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.style.position = "absolute";
  svg.style.width = "100%";
  svg.style.height = "100%";
  deco.appendChild(svg);

  // ③ ランダムに線を「描くように」
  setTimeout(() => {
    const connectionCount = Math.floor(points.length * 0.7); // 線を少し増やして密度を上げる

    for (let i = 0; i < connectionCount; i++) {
      const a = points[Math.floor(Math.random() * points.length)];
      const b = points[Math.floor(Math.random() * points.length)];

      if (a === b) continue;

      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", a.x);
      line.setAttribute("y1", a.y);
      line.setAttribute("x2", b.x);
      line.setAttribute("y2", b.y);
      line.setAttribute("class", "structure-line-draw"); // 専用のクラスを付与

      // 線の長さを計算（ピタゴラスの定理）
      const length = Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
      
      // JSからインラインスタイルで「隠れた状態」を強制する
      // stroke-dasharray: 線の長さ, 線の長さ;
      // stroke-dashoffset: 線の長さ; (これで線が完全に枠外に押し出される)
      line.style.strokeDasharray = length;
      line.style.strokeDashoffset = length;
      
      // 出現タイミングをずらして、一本ずつ「引いていく」
      // 点がバラバラと出揃い始めた頃（0.5秒後）に開始
      line.style.animationDelay = `${i * 0.15 + 0.5}s`;

      svg.appendChild(line);
    }
  }, 600);
}

/**
 * メインのUI更新処理
 */
function updateUI() {
  // 1. スライドとナビの即時更新
  slides.forEach((s, i) => s.classList.toggle('active', i === current));
  dots.forEach((d, i) => d.classList.toggle('active', i === current));
  
  const page = document.querySelector('.page');
  if(page) page.classList.toggle('mode-stars-active', current === 3);

  if (fill) fill.style.width = `${(current / (slides.length - 1) * 100)}%`;
  if (btnPrev) btnPrev.disabled = (current === 0);
  if (btnNext) {
    btnNext.innerText = (current === slides.length - 1) ? "最初へ" : "つぎへ";
    btnNext.classList.toggle('loop-mode', current === slides.length - 1);
  }

  // 2. 演出エリアのフェードアウト
  deco.style.transition = 'opacity 0.6s ease';
  deco.style.opacity = '0';

  // 3. シルエットの更新を実行（ここが抜けていました！）
  updateSilhouette();

  // 4. 背景演出の切り替え
  setTimeout(() => {
    createElements(CONFIG.modes[current], CONFIG.counts[current]);
    deco.style.opacity = '1';
  }, CONFIG.fadeTime);
}

/**
 * 外部公開用の移動関数
 */
window.move = function(step) {
  current = (current + step + slides.length) % slides.length;
  updateUI();
};

// 初期化
updateUI();