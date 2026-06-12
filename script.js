/* ===========================================================
   現場対応マスター 27問版
   - 単体HTML/CSS/JSで完結。LocalStorageで履歴/ランキング保存
   - PDF出力: html2canvas + jsPDF (CDN)
   - 問題は QUESTIONS 配列に追加するだけで拡張可能
=========================================================== */

/* ====== 営業所マスタ ====== */
const OFFICES = [
  "本社","東京営業所","横浜営業所","名古屋営業所","大阪営業所",
  "京都営業所","神戸営業所","札幌営業所","仙台営業所","広島営業所","福岡営業所","その他"
];

/* ====== 評価項目 ====== */
const SCORE_KEYS = [
  {key:"customer", label:"顧客満足度"},
  {key:"staff",    label:"スタッフ満足度"},
  {key:"safety",   label:"安全管理"},
  {key:"company",  label:"会社評価"}
];
const INIT_SCORES = ()=>({customer:100,staff:100,safety:100,company:100});

/* ====== 問題データ(27問) ======
   delta: 各評価への加減算（合計が高い選択がベスト）
   isCorrect: trueが正解
*/
const QUESTIONS = [
  { id:1, tag:"無断欠勤", title:"連絡が取れないスタッフ",
    text:"開始時間になってもスタッフから連絡がなく、電話にも出ません。",
    choices:[
      {key:"A",text:"とりあえず様子を見る",delta:{customer:-20,staff:-10,safety:-20,company:-20},isCorrect:false,
        explain:"放置は最悪手。現場に穴が空き、安全・顧客対応にも支障が出ます。"},
      {key:"B",text:"本人にひたすら連絡し続ける",delta:{customer:-10,staff:0,safety:-10,company:-10},isCorrect:false,
        explain:"本人のみへの連絡では時間を浪費。並行して報告と代替確保が必要です。"},
      {key:"C",text:"本人・緊急連絡先へ連絡し、店舗へ即報告",delta:{customer:10,staff:0,safety:10,company:20},isCorrect:true,
        explain:"正解。安否確認と店舗共有を同時に行い、代替手配の判断を仰ぎます。"}
    ]},
  { id:2, tag:"遅刻", title:"電車遅延による遅刻連絡",
    text:"開始15分前、スタッフから「電車遅延で遅れる」と連絡が入りました。",
    choices:[
      {key:"A",text:"すぐ店舗・現場責任者へ共有する",delta:{customer:20,staff:0,safety:0,company:10},isCorrect:true,
        explain:"正解。早期共有でフォロー体制が組め、顧客影響を最小化できます。"},
      {key:"B",text:"到着してから対応を考える",delta:{customer:-10,staff:0,safety:-5,company:-10},isCorrect:false,
        explain:"事後対応では遅すぎます。先に情報共有が鉄則。"},
      {key:"C",text:"電話で説教する",delta:{customer:-10,staff:-20,safety:0,company:-10},isCorrect:false,
        explain:"今は対応最優先。指導は落ち着いたタイミングで別途行います。"}
    ]},
  { id:3, tag:"体調不良", title:"38度の発熱連絡",
    text:"出勤予定のスタッフから38度の発熱連絡。あなたの判断は？",
    choices:[
      {key:"A",text:"そのまま出勤を指示する",delta:{customer:-10,staff:-20,safety:-30,company:-20},isCorrect:false,
        explain:"安全管理上NG。本人・顧客・現場全体のリスク。"},
      {key:"B",text:"状況確認のうえ欠勤受理、代替を手配",delta:{customer:5,staff:20,safety:20,company:10},isCorrect:true,
        explain:"正解。体調最優先で代替手配まで一連で動くのが正解。"},
      {key:"C",text:"欠勤連絡だけ受け、代替は手配しない",delta:{customer:-15,staff:0,safety:-5,company:-15},isCorrect:false,
        explain:"代替手配がなければ現場が回りません。報告と手配はセット。"}
    ]},
  { id:4, tag:"起床確認漏れ", title:"早朝シフトの起床確認を忘れた",
    text:"早朝スタッフへの起床確認を忘れたことに気付きました。今は出勤30分前。",
    choices:[
      {key:"A",text:"もう手遅れなので何もしない",delta:{customer:-20,staff:-10,safety:-20,company:-20},isCorrect:false,
        explain:"気付いたら即動くこと。何もしないのが最悪です。"},
      {key:"B",text:"今すぐ本人に連絡し、店舗へも状況共有",delta:{customer:10,staff:10,safety:15,company:15},isCorrect:true,
        explain:"正解。気付いた瞬間に動くこと。同時に店舗へ共有して判断を仰ぐ。"},
      {key:"C",text:"上長に黙って自分で連絡だけ取る",delta:{customer:-5,staff:0,safety:-10,company:-20},isCorrect:false,
        explain:"隠蔽は信頼を失います。トラブル時こそ報告が最重要。"}
    ]},
  { id:5, tag:"集合場所不明", title:"スタッフが集合場所に着けない",
    text:"スタッフから「集合場所が分からない」と連絡。開始5分前です。",
    choices:[
      {key:"A",text:"地図を送って自分で探させる",delta:{customer:-10,staff:-10,safety:-5,company:-10},isCorrect:false,
        explain:"焦っている人に丸投げはNG。具体的な誘導が必要。"},
      {key:"B",text:"現在地を確認し、目印で誘導しながら店舗にも共有",delta:{customer:10,staff:15,safety:10,company:10},isCorrect:true,
        explain:"正解。具体的な目印を使う誘導と関係者への共有が正しい対応。"},
      {key:"C",text:"「遅刻するな」と叱る",delta:{customer:-10,staff:-20,safety:-5,company:-10},isCorrect:false,
        explain:"叱責では解決しません。まず合流させることが先決。"}
    ]},
  { id:6, tag:"終了報告漏れ", title:"終了時間を過ぎても報告が来ない",
    text:"配布終了予定時間を15分過ぎてもスタッフから終了報告がありません。",
    choices:[
      {key:"A",text:"報告が来るまで待つ",delta:{customer:-5,staff:0,safety:-10,company:-15},isCorrect:false,
        explain:"待つだけでは事故・トラブルを見逃します。"},
      {key:"B",text:"こちらから連絡し状況確認、店舗へ報告",delta:{customer:10,staff:5,safety:15,company:15},isCorrect:true,
        explain:"正解。確認→状況把握→報告の流れを徹底。"},
      {key:"C",text:"報告がない=サボったと判断する",delta:{customer:-5,staff:-20,safety:-5,company:-15},isCorrect:false,
        explain:"事実確認なしの決めつけは厳禁。"}
    ]},
  { id:7, tag:"目標数確認漏れ", title:"配布目標数を確認していなかった",
    text:"現場到着後、本日の配布目標数を確認していなかったことに気付きました。",
    choices:[
      {key:"A",text:"前回と同じだろうと判断して開始",delta:{customer:-5,staff:0,safety:-5,company:-20},isCorrect:false,
        explain:"思い込みは事故のもと。確認なしの開始はNG。"},
      {key:"B",text:"すぐ店舗・指示者に確認してから開始",delta:{customer:10,staff:5,safety:5,company:20},isCorrect:true,
        explain:"正解。確認できる事項は必ず開始前に潰す。"},
      {key:"C",text:"とりあえず多めに配って後で調整",delta:{customer:-5,staff:-5,safety:-5,company:-15},isCorrect:false,
        explain:"在庫・コスト・KPI全てに悪影響。"}
    ]},
  { id:8, tag:"配布物未着", title:"現場に配布物が届いていない",
    text:"現場到着後、配布物がまだ届いていません。",
    choices:[
      {key:"A",text:"届くまで何もせず待つ",delta:{customer:-10,staff:-5,safety:-5,company:-15},isCorrect:false,
        explain:"待つだけは時間ロス。状況把握と報告を並行で。"},
      {key:"B",text:"配送状況を確認し、店舗へ即共有して指示を仰ぐ",delta:{customer:10,staff:10,safety:5,company:20},isCorrect:true,
        explain:"正解。事実確認→共有→指示確認が定石。"},
      {key:"C",text:"代わりに別の物を勝手に配布",delta:{customer:-15,staff:-10,safety:-10,company:-30},isCorrect:false,
        explain:"独断は重大なコンプラ違反。絶対NG。"}
    ]},
  { id:9, tag:"配布物未準備", title:"配布物を準備し忘れた",
    text:"出発直前、配布物の一部を準備し忘れたことに気付きました。",
    choices:[
      {key:"A",text:"バレないように黙って出発する",delta:{customer:-15,staff:-5,safety:-10,company:-25},isCorrect:false,
        explain:"隠蔽は最も評価を下げる行為。発覚時の損害も甚大。"},
      {key:"B",text:"すぐ店舗へ報告し、対応を相談する",delta:{customer:10,staff:10,safety:5,company:20},isCorrect:true,
        explain:"正解。ミスは早期報告で被害最小化。"},
      {key:"C",text:"代用品で間に合わせる",delta:{customer:-10,staff:0,safety:-5,company:-20},isCorrect:false,
        explain:"判断は責任者に。独断の代用は契約違反のリスク。"}
    ]},
  { id:10, tag:"鍵が開けられない", title:"店舗の鍵が開けられない",
    text:"開店準備に来ましたが、店舗の鍵が開きません。",
    choices:[
      {key:"A",text:"無理やりこじ開けようとする",delta:{customer:-10,staff:-10,safety:-20,company:-30},isCorrect:false,
        explain:"破損・事故・損害賠償のもと。絶対NG。"},
      {key:"B",text:"すぐ責任者へ連絡し、指示を仰ぐ",delta:{customer:10,staff:10,safety:15,company:20},isCorrect:true,
        explain:"正解。設備系トラブルは独断厳禁、即報告→指示で動く。"},
      {key:"C",text:"開くまで待つ",delta:{customer:-15,staff:-5,safety:-10,company:-20},isCorrect:false,
        explain:"待っても解決しません。早期報告で別手段を検討。"}
    ]},
  { id:11, tag:"クレーム対応", title:"通行人から強いクレーム",
    text:"配布中、通行人から「邪魔だ」と強い口調でクレームを受けました。",
    choices:[
      {key:"A",text:"言い返して反論する",delta:{customer:-20,staff:-10,safety:-10,company:-25},isCorrect:false,
        explain:"トラブルが拡大します。反論は絶対NG。"},
      {key:"B",text:"丁寧に謝罪し配布を一時中断、責任者へ報告",delta:{customer:15,staff:10,safety:15,company:20},isCorrect:true,
        explain:"正解。即謝罪・中断・報告の3点セットが鉄則。"},
      {key:"C",text:"無視して配布を続ける",delta:{customer:-15,staff:-5,safety:-10,company:-20},isCorrect:false,
        explain:"無視は炎上の引き金。クレームは必ず受け止める。"}
    ]},
  { id:12, tag:"雨天時対応", title:"急な雨で配布物が濡れそう",
    text:"配布中に急な雨。配布物が濡れる可能性があります。",
    choices:[
      {key:"A",text:"濡れたまま配布を続行",delta:{customer:-15,staff:-10,safety:-5,company:-20},isCorrect:false,
        explain:"商品価値が下がり企業イメージも損ねます。"},
      {key:"B",text:"配布を一時中断し屋根下へ避難、責任者へ判断を仰ぐ",delta:{customer:10,staff:15,safety:15,company:15},isCorrect:true,
        explain:"正解。安全と品質確保のため即中断→指示確認。"},
      {key:"C",text:"自己判断で配布を切り上げて帰る",delta:{customer:-10,staff:0,safety:0,company:-20},isCorrect:false,
        explain:"独断帰投は契約違反になり得ます。必ず指示を仰ぐ。"}
    ]},
  { id:13, tag:"配布物紛失", title:"配布物の一部を紛失",
    text:"配布物の入った袋を現場で一部紛失してしまいました。",
    choices:[
      {key:"A",text:"気付かれないよう黙っておく",delta:{customer:-10,staff:-5,safety:-15,company:-30},isCorrect:false,
        explain:"個人情報や販促物の流出リスク。隠蔽は重大違反。"},
      {key:"B",text:"周囲を捜索しつつ即時責任者へ報告",delta:{customer:5,staff:10,safety:20,company:20},isCorrect:true,
        explain:"正解。捜索と報告を並行。証跡を残すことが重要。"},
      {key:"C",text:"自分で買って補充",delta:{customer:-5,staff:-10,safety:-5,company:-15},isCorrect:false,
        explain:"独断補充は事故隠しと同じ。必ず報告から。"}
    ]},
  { id:14, tag:"スタッフ間トラブル", title:"スタッフ同士が口論を始めた",
    text:"配布中、スタッフ2名が口論を始めてしまいました。",
    choices:[
      {key:"A",text:"放置して様子を見る",delta:{customer:-15,staff:-20,safety:-10,company:-15},isCorrect:false,
        explain:"客前での口論は致命的。すぐに止める。"},
      {key:"B",text:"配布を一時止め両者を分離、責任者へ報告",delta:{customer:10,staff:10,safety:15,company:20},isCorrect:true,
        explain:"正解。分離→事情聴取は別途。現場では深追いしない。"},
      {key:"C",text:"その場でどちらが悪いか判定する",delta:{customer:-10,staff:-25,safety:-5,company:-15},isCorrect:false,
        explain:"現場でのジャッジは禁物。火に油です。"}
    ]},
  { id:15, tag:"通行人とのトラブル", title:"通行人にぶつかってしまった",
    text:"配布中、通行人と軽く接触してしまいました。",
    choices:[
      {key:"A",text:"小声で謝って続行",delta:{customer:-10,staff:-5,safety:-15,company:-15},isCorrect:false,
        explain:"接触は事故扱い。怪我の有無確認が最優先。"},
      {key:"B",text:"配布を中断し丁寧に謝罪、状態確認後に責任者へ報告",delta:{customer:15,staff:5,safety:20,company:20},isCorrect:true,
        explain:"正解。安全確認→謝罪→報告。事案は全て記録します。"},
      {key:"C",text:"気付かなかったふりで離れる",delta:{customer:-20,staff:-10,safety:-25,company:-30},isCorrect:false,
        explain:"重大な信頼失墜。逃げは絶対NG。"}
    ]},
  { id:16, tag:"警備員注意", title:"警察・警備員から注意を受けた",
    text:"配布中に警備員から「ここでは配布できない」と注意を受けました。",
    choices:[
      {key:"A",text:"反論して継続する",delta:{customer:-15,staff:-10,safety:-25,company:-30},isCorrect:false,
        explain:"トラブル拡大・通報リスク。指示には従う。"},
      {key:"B",text:"即時中止し責任者へ報告、指示を仰ぐ",delta:{customer:5,staff:10,safety:20,company:20},isCorrect:true,
        explain:"正解。法令・現場ルールが最優先。"},
      {key:"C",text:"場所を少しずらして続行",delta:{customer:-10,staff:-5,safety:-15,company:-20},isCorrect:false,
        explain:"確認を取らない移動はNG。必ず報告から。"}
    ]},
  { id:17, tag:"配布禁止エリア", title:"配布禁止エリアと分かった",
    text:"開始後、現在地が配布禁止エリアと判明しました。",
    choices:[
      {key:"A",text:"残量があるので続行する",delta:{customer:-10,staff:-5,safety:-20,company:-30},isCorrect:false,
        explain:"ルール違反は重大なリスク。即中止が原則。"},
      {key:"B",text:"即配布中止、責任者へ報告し移動可否を確認",delta:{customer:5,staff:10,safety:20,company:20},isCorrect:true,
        explain:"正解。中止→報告→指示で動く。"},
      {key:"C",text:"自己判断で別場所へ移動",delta:{customer:-5,staff:0,safety:-10,company:-20},isCorrect:false,
        explain:"独断移動は契約違反になり得ます。必ず確認を。"}
    ]},
  { id:18, tag:"現場体調急変", title:"現場で体調を崩したスタッフ",
    text:"配布中、スタッフが急に気分が悪くなりました。",
    choices:[
      {key:"A",text:"「もう少し頑張れ」と続けさせる",delta:{customer:-10,staff:-25,safety:-30,company:-25},isCorrect:false,
        explain:"重大事故につながります。絶対NG。"},
      {key:"B",text:"配布を即中断し安全な場所で休ませ、責任者へ報告",delta:{customer:5,staff:20,safety:25,company:15},isCorrect:true,
        explain:"正解。安全確保→報告→必要なら救護要請。"},
      {key:"C",text:"自分で判断して帰宅させる",delta:{customer:0,staff:5,safety:-5,company:-15},isCorrect:false,
        explain:"独断は危険。容体次第で救護要請が必要。"}
    ]},
  { id:19, tag:"個人情報", title:"応募者の名簿が風で飛んだ",
    text:"応募者の個人情報リストが風で飛ばされてしまいました。",
    choices:[
      {key:"A",text:"拾えたものだけで報告は不要とする",delta:{customer:-25,staff:-10,safety:-25,company:-30},isCorrect:false,
        explain:"個人情報漏洩。報告必須の重大インシデント。"},
      {key:"B",text:"全力で回収しつつ即時責任者へ報告",delta:{customer:10,staff:10,safety:20,company:25},isCorrect:true,
        explain:"正解。漏洩懸念は即報告が原則。後手はさらに信頼喪失。"},
      {key:"C",text:"明日まとめて報告する",delta:{customer:-15,staff:-5,safety:-15,company:-25},isCorrect:false,
        explain:"報告遅延は致命的。情報漏洩は1分1秒を争います。"}
    ]},
  { id:20, tag:"SNS投稿", title:"現場の様子をSNSに投稿してしまった",
    text:"スタッフが配布現場の写真をSNSに投稿してしまったと申告がありました。",
    choices:[
      {key:"A",text:"気にせず黙っておく",delta:{customer:-15,staff:-10,safety:-15,company:-30},isCorrect:false,
        explain:"守秘義務違反。隠蔽は炎上時にさらに悪化。"},
      {key:"B",text:"削除依頼し、即時責任者へ報告",delta:{customer:5,staff:10,safety:15,company:20},isCorrect:true,
        explain:"正解。削除依頼と報告を同時並行で。"},
      {key:"C",text:"自分で本人を叱責し終わらせる",delta:{customer:-5,staff:-10,safety:-5,company:-15},isCorrect:false,
        explain:"組織として処理すべき事案。個人完結NG。"}
    ]},
  { id:21, tag:"金銭授受", title:"通行人から「お金で何かして」と頼まれた",
    text:"通行人から金銭と引き換えに頼みごとをされました。",
    choices:[
      {key:"A",text:"少額なら受けてしまう",delta:{customer:-15,staff:-5,safety:-15,company:-30},isCorrect:false,
        explain:"金銭授受は重大コンプラ違反。絶対NG。"},
      {key:"B",text:"丁寧に断り、責任者へ報告",delta:{customer:10,staff:10,safety:15,company:20},isCorrect:true,
        explain:"正解。断る+報告のセットでリスク管理。"},
      {key:"C",text:"無言で立ち去る",delta:{customer:-5,staff:0,safety:-5,company:-10},isCorrect:false,
        explain:"報告がないと再発防止できません。"}
    ]},
  { id:22, tag:"撮影トラブル", title:"無断で撮影されている",
    text:"通行人にスタッフが無断撮影されているようです。",
    choices:[
      {key:"A",text:"撮影者に怒鳴る",delta:{customer:-15,staff:-10,safety:-15,company:-25},isCorrect:false,
        explain:"トラブル拡大。直接対立は厳禁。"},
      {key:"B",text:"穏やかに事情説明し中止依頼、責任者へ報告",delta:{customer:10,staff:15,safety:15,company:20},isCorrect:true,
        explain:"正解。冷静対応+報告。状況によっては会社対応へ。"},
      {key:"C",text:"そのまま気にせず続行",delta:{customer:-5,staff:-15,safety:-10,company:-15},isCorrect:false,
        explain:"放置はスタッフの不安を増大させます。"}
    ]},
  { id:23, tag:"怪我発生", title:"スタッフが転倒し怪我をした",
    text:"配布中にスタッフが転倒し、出血しています。",
    choices:[
      {key:"A",text:"絆創膏だけ渡して継続させる",delta:{customer:-15,staff:-25,safety:-30,company:-30},isCorrect:false,
        explain:"労災に直結。絶対NG。"},
      {key:"B",text:"配布中止し応急処置、責任者へ即報告。必要なら受診",delta:{customer:5,staff:25,safety:25,company:20},isCorrect:true,
        explain:"正解。安全最優先→報告→必要処置。労災記録も忘れずに。"},
      {key:"C",text:"自宅へ帰らせて様子見",delta:{customer:0,staff:0,safety:-15,company:-20},isCorrect:false,
        explain:"独断は危険。労災・医療対応の判断は会社で。"}
    ]},
  { id:24, tag:"早退希望", title:"スタッフから早退を希望された",
    text:"配布途中でスタッフから体調以外の理由で早退希望が出ました。",
    choices:[
      {key:"A",text:"即許可する",delta:{customer:-15,staff:5,safety:-5,company:-20},isCorrect:false,
        explain:"独断許可は契約・体制に影響。確認が必要。"},
      {key:"B",text:"事情を聞き責任者へ相談・指示を仰ぐ",delta:{customer:10,staff:15,safety:10,company:20},isCorrect:true,
        explain:"正解。傾聴+報告で判断を上位に委ねる。"},
      {key:"C",text:"頭ごなしに却下する",delta:{customer:-5,staff:-25,safety:-5,company:-10},isCorrect:false,
        explain:"スタッフ満足度が大きく低下。離職リスク。"}
    ]},
  { id:25, tag:"配布物破損", title:"配布物が破損していた",
    text:"開封時、配布物の一部が破損していました。",
    choices:[
      {key:"A",text:"気付かれないよう紛れて配布",delta:{customer:-20,staff:-5,safety:-10,company:-30},isCorrect:false,
        explain:"品質クレームに直結。絶対NG。"},
      {key:"B",text:"配布から除外し責任者へ報告、対応指示を仰ぐ",delta:{customer:15,staff:10,safety:10,company:20},isCorrect:true,
        explain:"正解。品質保持+報告で安全な意思決定を。"},
      {key:"C",text:"自分のミスでないので無視",delta:{customer:-10,staff:-5,safety:-5,company:-20},isCorrect:false,
        explain:"気付いた人が責任を持って報告するのがルール。"}
    ]},
  { id:26, tag:"報告書未提出", title:"日報の提出を忘れた",
    text:"終業後、日報の提出を忘れていたことに気付きました。",
    choices:[
      {key:"A",text:"明日まとめて出せばいいと考える",delta:{customer:-5,staff:0,safety:-5,company:-20},isCorrect:false,
        explain:"日報遅延は管理・経理に影響。即時対応が原則。"},
      {key:"B",text:"気付いた時点で即作成・提出し、遅延を一報入れる",delta:{customer:5,staff:5,safety:5,company:20},isCorrect:true,
        explain:"正解。気付いた時に必ず動く+一報の徹底。"},
      {key:"C",text:"そのまま放置",delta:{customer:-10,staff:-5,safety:-10,company:-30},isCorrect:false,
        explain:"無断不提出は重大な勤怠違反。"}
    ]},
  { id:27, tag:"連絡網不明", title:"緊急時の連絡先が分からない",
    text:"トラブル発生時、誰に連絡すべきか分からない状況です。",
    choices:[
      {key:"A",text:"とりあえず近くの人に相談",delta:{customer:-10,staff:-5,safety:-15,company:-20},isCorrect:false,
        explain:"対外的なリスク管理ができません。"},
      {key:"B",text:"まず店舗代表番号へ連絡し、指示を仰ぐ",delta:{customer:10,staff:10,safety:20,company:20},isCorrect:true,
        explain:"正解。連絡網の根幹=店舗代表が原則。普段から把握を。"},
      {key:"C",text:"判断つくまで待つ",delta:{customer:-15,staff:-10,safety:-25,company:-25},isCorrect:false,
        explain:"待つほど被害は拡大します。"}
    ]}
];

const PERFECT_TOTAL = 400; // 100*4

/* ====== 状態 ====== */
let state = {
  name:"", office:"",
  index:0,
  scores: INIT_SCORES(),
  log: [], // {qid, choiceKey, isCorrect, delta}
};

/* ====== LocalStorage ====== */
const LS_HISTORY = "gtm_history_v2";
function loadHistory(){
  try{ return JSON.parse(localStorage.getItem(LS_HISTORY) || "[]"); }
  catch{ return []; }
}
function saveHistory(arr){ localStorage.setItem(LS_HISTORY, JSON.stringify(arr)); }
function addHistory(record){
  const arr = loadHistory();
  arr.unshift(record);
  // 上限100件
  saveHistory(arr.slice(0,100));
}

/* ====== 共通 ====== */
const $ = id=>document.getElementById(id);
function showScreen(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  $(id).classList.add("active");
  window.scrollTo({top:0,behavior:"instant"});
}
function clampScore(v){return Math.max(0,Math.min(200,v));}
function escapeHtml(s){
  return String(s||"").replace(/[&<>"']/g, c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}
function pad(n,w){ n=String(n); while(n.length<w) n="0"+n; return n; }
function fmtDate(ts){
  const d = new Date(ts);
  return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`;
}
function fmtDateTime(ts){
  const d = new Date(ts);
  return `${d.getFullYear()}/${pad(d.getMonth()+1,2)}/${pad(d.getDate(),2)} ${pad(d.getHours(),2)}:${pad(d.getMinutes(),2)}`;
}

/* ====== ランク ====== */
function rankFor(total){
  if(total>=380) return {rank:"S", comment:"完璧な現場対応！責任者としても期待大です。引き続き全員のお手本になりましょう。"};
  if(total>=340) return {rank:"A", comment:"非常に良い対応です。一部の判断を見直せば、さらに信頼される現場対応者になれます。"};
  if(total>=300) return {rank:"B", comment:"基本は押さえています。報告・共有のスピードをもう一段上げていきましょう。"};
  if(total>=250) return {rank:"C", comment:"判断にぶれが見られます。「独断しない・隠さない・即共有」を徹底してください。"};
  return            {rank:"D", comment:"基礎の徹底から。トラブル時は「報告→確認→指示」の流れを必ず守りましょう。"};
}

/* ====== 受験フロー ====== */
function startEntry(){
  state.name = ""; state.office = "";
  $("input-name").value = "";
  $("input-office").value = "";
  $("entry-error").classList.add("hidden");
  showScreen("screen-entry");
}
function startQuiz(){
  state.index = 0;
  state.scores = INIT_SCORES();
  state.log = [];
  $("taker-info").textContent = `${state.name} ／ ${state.office}`;
  renderQuestion();
}

function renderQuestion(){
  const q = QUESTIONS[state.index];
  $("q-num").textContent = state.index+1;
  $("q-tag").textContent = q.tag;
  $("q-title").textContent = q.title;
  $("q-text").textContent = q.text;
  $("progress-fill").style.width = `${((state.index)/QUESTIONS.length)*100}%`;
  $("scores-top").innerHTML = SCORE_KEYS.map(s=>
    `<div class="score-pill"><span>${s.label}</span><b>${state.scores[s.key]}</b></div>`
  ).join("");

  const cs = $("choices");
  cs.innerHTML = "";
  q.choices.forEach(c=>{
    const btn = document.createElement("button");
    btn.className="choice";
    btn.innerHTML = `<span class="c-key">${c.key}</span><span>${escapeHtml(c.text)}</span>`;
    btn.addEventListener("click", ()=>onAnswer(q,c));
    cs.appendChild(btn);
  });
  showScreen("screen-quiz");
}

function onAnswer(q, choice){
  for(const k of Object.keys(choice.delta)){
    state.scores[k] = clampScore(state.scores[k] + choice.delta[k]);
  }
  state.log.push({
    qid:q.id, choiceKey:choice.key, isCorrect:choice.isCorrect,
    delta:{...choice.delta}
  });

  // 結果表示
  const badge = $("answer-badge");
  if(choice.isCorrect){
    badge.textContent="○ 正解"; badge.className="result-badge";
  }else{
    const allBad = Object.values(choice.delta).every(v=>v<=0);
    badge.textContent = allBad ? "× 不正解" : "△ もう少し";
    badge.className = "result-badge " + (allBad?"ng":"mid");
  }
  $("answer-choice").textContent = `${choice.key}. ${choice.text}`;
  $("delta-list").innerHTML = SCORE_KEYS.map(s=>{
    const v = choice.delta[s.key]||0;
    const cls = v>0?"up":v<0?"down":"zero";
    const sign = v>0?"+":"";
    return `<li><span>${s.label}</span><span class="${cls}">${sign}${v}</span></li>`;
  }).join("");
  $("answer-explain").textContent = choice.explain;
  showScreen("screen-answer");
}

function nextQuestion(){
  state.index++;
  if(state.index >= QUESTIONS.length) finalize();
  else renderQuestion();
}

/* ====== 最終 ====== */
function finalize(){
  const total = SCORE_KEYS.reduce((s,k)=>s+state.scores[k.key],0);
  const r = rankFor(total);

  // 履歴保存
  const record = {
    ts: Date.now(),
    name: state.name,
    office: state.office,
    scores: {...state.scores},
    total, rank: r.rank,
    log: [...state.log],
    correctCount: state.log.filter(l=>l.isCorrect).length,
  };
  addHistory(record);
  state.lastRecord = record;

  // 表示
  const circle = $("rank-circle");
  circle.textContent = r.rank;
  circle.className = "rank-circle " + r.rank;
  $("total-score").textContent = total;
  $("final-scores").innerHTML = SCORE_KEYS.map(s=>
    `<li><span>${s.label}</span><b>${state.scores[s.key]}</b></li>`
  ).join("");
  $("rank-comment").textContent = r.comment;

  // 復習ボタン制御
  const wrongCount = state.log.filter(l=>!l.isCorrect).length;
  const reviewBtn = $("btn-review");
  reviewBtn.disabled = wrongCount===0;
  reviewBtn.textContent = wrongCount>0 ? `間違えた問題を復習（${wrongCount}問）` : "全問正解！復習なし";

  showScreen("screen-final");
}

/* ====== 復習 ====== */
function renderReview(){
  const wrong = state.log.filter(l=>!l.isCorrect);
  const list = $("review-list");
  if(wrong.length===0){
    list.innerHTML = `<p class="empty">間違えた問題はありません。</p>`;
  }else{
    list.innerHTML = wrong.map(l=>{
      const q = QUESTIONS.find(q=>q.id===l.qid);
      const yourC = q.choices.find(c=>c.key===l.choiceKey);
      const rightC = q.choices.find(c=>c.isCorrect);
      return `
        <div class="list-item">
          <div class="meta-line">
            <span>問題${q.id} / ${escapeHtml(q.tag)}</span>
            <span>×</span>
          </div>
          <h3>${escapeHtml(q.title)}</h3>
          <p style="font-size:13px;margin:4px 0 10px;">${escapeHtml(q.text)}</p>
          <p style="margin:4px 0;font-size:13px;">あなたの回答：<span class="your-ans">${yourC.key}. ${escapeHtml(yourC.text)}</span></p>
          <p style="margin:4px 0;font-size:13px;">正しい対応：<span class="correct">${rightC.key}. ${escapeHtml(rightC.text)}</span></p>
          <div class="ex">${escapeHtml(rightC.explain)}</div>
        </div>`;
    }).join("");
  }
  showScreen("screen-review");
}

/* ====== 認定証 ====== */
function renderCertificate(){
  const rec = state.lastRecord;
  if(!rec){ showScreen("screen-final"); return; }
  $("cert-no").textContent = "No. " + pad(rec.ts % 10000000, 7);
  $("cert-name").textContent = rec.name + " 様";
  $("cert-office").textContent = rec.office;
  $("cert-score").textContent = rec.total;
  const grade = $("cert-rank");
  grade.textContent = rec.rank;
  grade.className = "cert-grade " + rec.rank;
  $("cert-date").textContent = fmtDate(rec.ts);
  showScreen("screen-cert");
}

async function downloadPdf(){
  const target = $("certificate");
  const btn = $("btn-pdf");
  btn.disabled = true; btn.textContent = "PDF生成中...";
  try{
    const canvas = await html2canvas(target, {
      scale:2, backgroundColor:"#fffdf7", useCORS:true
    });
    const imgData = canvas.toDataURL("image/jpeg", 0.95);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({orientation:"portrait",unit:"mm",format:"a4"});
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const maxW = pageW - margin*2;
    const ratio = canvas.height / canvas.width;
    let imgW = maxW;
    let imgH = imgW * ratio;
    if(imgH > pageH - margin*2){
      imgH = pageH - margin*2;
      imgW = imgH / ratio;
    }
    const x = (pageW - imgW)/2;
    const y = (pageH - imgH)/2;
    pdf.addImage(imgData, "JPEG", x, y, imgW, imgH);
    const safeName = (state.lastRecord?.name || "certificate").replace(/[\\\/:*?"<>|]/g,"_");
    pdf.save(`現場対応マスター認定証_${safeName}.pdf`);
  }catch(e){
    alert("PDF生成に失敗しました。\n" + (e?.message || e));
  }finally{
    btn.disabled = false; btn.textContent = "PDFをダウンロード";
  }
}

/* ====== 履歴 ====== */
function renderHistory(){
  const arr = loadHistory();
  const el = $("history-list");
  if(arr.length===0){
    el.innerHTML = `<p class="empty">受験履歴はまだありません。</p>`;
  }else{
    el.innerHTML = arr.map(r=>`
      <div class="history-row">
        <div class="row-main">
          <div class="row-name">${escapeHtml(r.name)} <span style="color:var(--muted);font-weight:400;font-size:12px;">/ ${escapeHtml(r.office)}</span></div>
          <div class="row-meta">${fmtDateTime(r.ts)} ・ 正答 ${r.correctCount}/${QUESTIONS.length}</div>
        </div>
        <div class="row-score">${r.total}</div>
        <div class="row-rank" style="background:${rankColor(r.rank)}">${r.rank}</div>
      </div>
    `).join("");
  }
  showScreen("screen-history");
}
function rankColor(r){
  return r==="S"?"#c9a14a":r==="A"?"#1aa260":r==="B"?"#1851b5":r==="C"?"#e89a17":"#637085";
}

/* ====== ランキング ====== */
function renderRanking(){
  const arr = loadHistory().slice().sort((a,b)=>{
    if(b.total!==a.total) return b.total - a.total;
    return a.ts - b.ts; // 同点は先着
  }).slice(0,10);
  const el = $("ranking-list");
  if(arr.length===0){
    el.innerHTML = `<p class="empty">ランキングデータがありません。</p>`;
  }else{
    el.innerHTML = arr.map((r,i)=>{
      const cls = i===0?"gold":i===1?"silver":i===2?"bronze":"";
      return `<div class="rank-row">
        <div class="rank-num ${cls}">${i+1}</div>
        <div class="row-main">
          <div class="row-name">${escapeHtml(r.name)}</div>
          <div class="row-meta">${escapeHtml(r.office)} ・ ${fmtDateTime(r.ts)}</div>
        </div>
        <div class="row-score">${r.total}</div>
        <div class="row-rank" style="background:${rankColor(r.rank)}">${r.rank}</div>
      </div>`;
    }).join("");
  }
  showScreen("screen-ranking");
}

/* ====== 初期化 ====== */
function initOfficeOptions(){
  const sel = $("input-office");
  OFFICES.forEach(o=>{
    const opt = document.createElement("option");
    opt.value=o; opt.textContent=o;
    sel.appendChild(opt);
  });
}

function validateEntry(){
  const name = $("input-name").value.trim();
  const office = $("input-office").value;
  const err = $("entry-error");
  if(!name){
    err.textContent="氏名を入力してください。";
    err.classList.remove("hidden");
    return false;
  }
  if(name.length>30){
    err.textContent="氏名は30文字以内で入力してください。";
    err.classList.remove("hidden");
    return false;
  }
  if(!office){
    err.textContent="営業所を選択してください。";
    err.classList.remove("hidden");
    return false;
  }
  err.classList.add("hidden");
  state.name = name; state.office = office;
  return true;
}

document.addEventListener("DOMContentLoaded", ()=>{
  initOfficeOptions();

  // ナビ
  document.querySelectorAll("[data-nav]").forEach(b=>{
    b.addEventListener("click", ()=>{
      const target = b.getAttribute("data-nav");
      if(target==="screen-history") renderHistory();
      else if(target==="screen-ranking") renderRanking();
      else if(target==="screen-entry") startEntry();
      else showScreen(target);
    });
  });

  $("btn-how").addEventListener("click", ()=>$("modal-how").classList.remove("hidden"));
  $("btn-how-close").addEventListener("click", ()=>$("modal-how").classList.add("hidden"));

  $("btn-entry-start").addEventListener("click", ()=>{
    if(validateEntry()) startQuiz();
  });
  $("btn-next").addEventListener("click", nextQuestion);
  $("btn-cert").addEventListener("click", renderCertificate);
  $("btn-review").addEventListener("click", renderReview);
  $("btn-retry").addEventListener("click", ()=>{
    // 同じ氏名・営業所で再受験
    if(state.name && state.office) startQuiz();
    else startEntry();
  });
  $("btn-pdf").addEventListener("click", downloadPdf);
  $("btn-clear-history").addEventListener("click", ()=>{
    if(confirm("受験履歴をすべて削除しますか？")){
      saveHistory([]);
      renderHistory();
    }
  });
});
