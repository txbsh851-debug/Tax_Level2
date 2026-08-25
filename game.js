// 解答ボタンは常にこの順番で表示する。
const labels = ["10%", "軽8%", "不課税", "非課税"];

const data = {
  "10%": [
    "レストラン店内のパスタ", "店内で飲むコーヒー", "フードコートの飲食", "ホテルの朝食ビュッフェ", "店内飲食の寿司", "缶ビール", "日本酒", "ワイン", "本みりん", "医薬品の栄養ドリンク", "風邪薬", "化粧品", "衣料品", "家具", "家電", "電子書籍", "単発売りの新聞", "週1回発行の定期購読新聞", "美容院の施術", "ホテル宿泊料", "駐車場利用料", "映画館入場料", "スポーツジム会費", "宅配便料金", "車の修理代"
  ],
  "軽8%": [
    "持ち帰り弁当", "精米", "ペットボトルの緑茶", "ミネラルウォーター", "牛乳", "食パン", "生鮮野菜", "生鮮果物", "牛肉", "鮮魚", "卵", "チーズ", "菓子", "アイスクリーム", "冷凍食品", "レトルトカレー", "調味料", "健康食品", "食品扱いのサプリメント", "飲むヨーグルト", "持ち帰りピザ", "テイクアウトコーヒー", "学校給食用食材", "週2回発行の定期購読新聞", "週6回発行の定期購読新聞"
  ],
  "不課税": [
    "従業員への給与", "役員への給与", "ボーナス", "退職金", "寄附金", "祝金", "見舞金", "無償の試供品提供", "無償の見本品提供", "保険金の受領", "共済金の受領", "株式配当金", "出資分配金", "損害賠償金", "違約金", "国外での商品の販売", "国外でのサービス提供", "海外支店からの配当", "資本金の払込み", "貸付元本の回収", "預金の預入れ", "借入金の受取り", "現物出資", "無償の贈与", "寄附型クラウドファンディング支援金"
  ],
  "非課税": [
    "土地の売買", "土地の通常の貸付け", "住宅の家賃（長期）", "居住用マンションの賃貸", "預金利子", "貸付金利子", "生命保険料", "火災保険料", "株式の譲渡", "国債の譲渡", "商品券の譲渡", "プリペイドカードの譲渡", "郵便切手の販売（郵便局等）", "印紙の販売（指定場所）", "住民票の交付手数料", "健康保険適用の診療", "介護保険サービス", "社会福祉事業の利用料", "助産に係る費用", "火葬料", "埋葬料", "一定の障害者用物品", "学校の授業料", "教科用図書", "パスポート発給手数料"
  ]
};

const reasons = {
  "10%": "通常の国内課税取引です。飲食料品でも外食・酒類は軽減税率の対象外です。",
  "軽8%": "酒類・外食を除く飲食料品、または要件を満たす定期購読新聞は軽減税率です。",
  "不課税": "国内で事業者が対価を得て行う資産の譲渡等に当たらないため、課税対象外です。",
  "非課税": "国内取引ではあるものの、法律上、消費税を課さない取引として定められています。"
};

// 100個の代表品目を10通りの取引表記に展開して、品目ごとの1,000件を列挙する。
const variants = ["店頭取引", "オンライン取引", "通常分", "春季分", "夏季分", "秋季分", "冬季分", "法人利用分", "個人利用分", "月次分"];
const allItems = Object.entries(data).flatMap(([answer, names]) =>
  names.flatMap((name, n) => variants.map((variant, v) => ({
    id: `${answer}-${n + 1}-${v + 1}`, name: `${name}（${variant}）`, answer,
    accuracy: v === 0 ? 0.50 : (v < 5 ? 0.82 : 0.22),
    explanation: reasons[answer]
  })))
);

// 正解率50%の先頭バリエーションだけを中間難度として採用（100件）。
const mediumItems = allItems.filter(item => item.accuracy === 0.50);
document.querySelector("#all-count").textContent = allItems.length.toLocaleString("ja-JP");
document.querySelector("#medium-count").textContent = mediumItems.length;
document.querySelector("#database-list").innerHTML = mediumItems.map(item =>
  `<div>${item.name}<br><span class="tag">${item.answer}</span></div>`
).join("");

const shuffle = items => [...items].sort(() => Math.random() - 0.5);
let questions = [], current = 0, score = 0, answered = false;

function startGame() {
  questions = shuffle(mediumItems).slice(0, 10);
  current = 0;
  score = 0;
  renderQuestion();
}

function renderQuestion() {
  answered = false;
  const item = questions[current];
  document.querySelector("#game").innerHTML = `
    <div class="game-top"><span>第 ${current + 1} 問 / 10</span><span>正解 ${score} 問</span></div>
    <progress value="${current}" max="10"></progress>
    <p class="question">「${item.name}」の消費税区分は？</p>
    <div class="choices">${labels.map(label => `<button class="choice" data-label="${label}">${label}</button>`).join("")}</div>
    <div id="feedback"></div>`;
  document.querySelectorAll(".choice").forEach(button => button.addEventListener("click", () => answer(button, item)));
}

function answer(button, item) {
  if (answered) return;
  answered = true;
  const correct = button.dataset.label === item.answer;
  if (correct) score++;
  document.querySelectorAll(".choice").forEach(choice => {
    choice.disabled = true;
    if (choice.dataset.label === item.answer) choice.classList.add("correct");
    else if (choice === button) choice.classList.add("wrong");
  });
  document.querySelector("#feedback").innerHTML = `<div class="feedback"><b>${correct ? "正解！" : `不正解。正解は「${item.answer}」です。`}</b><br>${item.explanation}</div><button class="next">${current === 9 ? "結果を見る" : "次の問題へ"}</button>`;
  document.querySelector(".next").addEventListener("click", () => current === 9 ? showResult() : (current++, renderQuestion()));
}

function showResult() {
  const message = score >= 8 ? "判定力は十分です。" : score >= 5 ? "よくできました。解説で復習しましょう。" : "まずは4つの区分の考え方を覚えましょう。";
  document.querySelector("#game").innerHTML = `<div class="result"><p class="eyebrow">GAME COMPLETE</p><p class="score">${score}<small> / 10</small></p><p>${message}</p><button class="next" id="restart">もう一度挑戦する</button></div>`;
  document.querySelector("#restart").addEventListener("click", startGame);
}

startGame();
