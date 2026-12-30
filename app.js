/* ============================================================
   建設・運送・製造・金融などの現場向け AIツール導入 補助金・助成金 診断＆ドラフト
   Vanilla JS / no external dependencies
   ============================================================ */
(function () {
  'use strict';

  /* ---------- error capture (for QA) ---------- */
  window.__appErrors = window.__appErrors || [];
  window.addEventListener('error', function (e) {
    window.__appErrors.push(String(e.message || e.error || 'error'));
  });
  window.addEventListener('unhandledrejection', function (e) {
    window.__appErrors.push('unhandledrejection: ' + String(e.reason && e.reason.message || e.reason));
  });

  /* ---------- utilities ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const val = (id) => { const el = document.getElementById(id); return el ? el.value : ''; };
  const num = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const yen = (man) => '¥' + Math.round(man * 10000).toLocaleString('ja-JP');
  const manRange = (min, max) => {
    const a = Math.round(min), b = Math.round(max);
    return a >= b ? b.toLocaleString('ja-JP') + '万円' : a.toLocaleString('ja-JP') + '〜' + b.toLocaleString('ja-JP') + '万円';
  };
  const todayJa = () => {
    try {
      return new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) { return '2026年12月30日'; }
  };

  /* ---------- icons ---------- */
  const ICONS = {
    digital: '<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" stroke-width="1.7"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.7"/><path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    labor: '<svg viewBox="0 0 24 24" fill="none"><path d="M3 20h18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M5 20V10l6-4 6 4v10" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M11 6V2.5l4.5 2L11 6z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.5 20v-4h5v4" stroke="currentColor" stroke-width="1.7"/></svg>',
    training: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 5.5C10 3.8 7 3.5 4 4v14c3-.5 6-.2 8 1.5 2-1.7 5-2 8-1.5V4c-3-.5-6-.2-8 1.5z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 5.5V19.5" stroke="currentColor" stroke-width="1.7"/></svg>',
    career: '<svg viewBox="0 0 24 24" fill="none"><circle cx="9" cy="8" r="3.2" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 20c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M16 11l2 2 3.5-3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ccus: '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.7"/><circle cx="9" cy="11" r="2" stroke="currentColor" stroke-width="1.7"/><path d="M6 16c.5-1.7 1.6-2.5 3-2.5s2.5.8 3 2.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M15 9.5h3.5M15 12.5h3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    wage: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 19h16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M5 15l4.5-4.5 3 3L20 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 6h-4M20 6v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  };

  /* ---------- master data ---------- */
  const SIZES = {
    '5': { label: '5人以下', cap: 750, up: 1000, small: true },
    '6-20': { label: '6〜20人', cap: 1500, up: 2000, small: true },
    '21-50': { label: '21〜50人', cap: 3000, up: 4000, small: false },
    '51-100': { label: '51〜100人', cap: 5000, up: 6500, small: false },
    '101': { label: '101人以上', cap: 8000, up: 10000, small: false }
  };

  const INDUSTRIES = {
    general: '総合建設・建築一式',
    komuten: '工務店・リフォーム',
    equipment: '電気・管・設備工事',
    finishing: '塗装・内装・外装',
    civil: '土木・解体',
    steel: '鉄骨積算・BIM',
    rebar: '鉄筋・専門工事',
    truck: '一般貨物・トラック運送',
    delivery: '配送・ラストワンマイル',
    food: '食品・加工',
    parts: '部品・機械加工',
    insurance: '保険',
    securities: '証券・仲介',
    other: 'その他'
  };

  const INDUSTRY_GROUP_OF = {
    general: 'construction', komuten: 'construction', equipment: 'construction', finishing: 'construction',
    civil: 'construction', steel: 'construction', rebar: 'construction',
    truck: 'transport', delivery: 'transport',
    food: 'manufacturing', parts: 'manufacturing',
    insurance: 'finance', securities: 'finance',
    other: 'other'
  };

  const INDUSTRY_GROUPS = {
    construction: {
      label: '建設業', exampleLabel: '建設業での活用例',
      capitalHint: '建設・製造・運送業は、資本金3億円以下または従業員300人以下で中小企業に該当します（中小企業基本法）。',
      workers: '現場監督・事務・職人',
      work: '見積・積算、施工管理、書類作成',
      issueLead: '建設業では2024年4月から時間外労働の上限規制が適用され、原則として月45時間・年360時間を超える時間外労働ができなくなりました。加えて、職人の高齢化と担い手不足、資材価格・労務単価の上昇、週休二日制への対応により、従来の人手と長時間労働に依存した施工体制の維持は難しくなっています。',
      overtimeNote: '2024年問題の上限規制に対応',
      closing: '2024年問題への対応と、地域の建設業を支える持続可能な経営基盤の構築を目的とします。',
      promptContext: '2024年問題、人手不足、原価高騰、週休二日、賃上げ'
    },
    transport: {
      label: '運送・物流業', exampleLabel: '運送・物流業での活用例',
      capitalHint: '建設・製造・運送業は、資本金3億円以下または従業員300人以下で中小企業に該当します（中小企業基本法）。',
      workers: 'ドライバー・運行管理・事務',
      work: '配車・運行管理、伝票処理、請求事務',
      issueLead: '運送業では2024年4月から時間外労働の上限規制が適用され（年960時間が上限）、ドライバー不足と「2024年問題」への対応、燃料費・人件費の上昇への対応が課題となっています。配車計画や伝票処理が経験と電話・Excelに依存し、現場と事務の負担が増えています。',
      overtimeNote: '2024年問題（年960時間上限）に対応',
      closing: '2024年問題への対応と、安定した輸送力・働きやすい職場環境の確保を目的とします。',
      promptContext: '2024年問題（時間外労働の上限規制）、ドライバー不足、働き方改革、賃上げ'
    },
    manufacturing: {
      label: '製造業・工場', exampleLabel: '製造業・工場での活用例',
      capitalHint: '建設・製造・運送業は、資本金3億円以下または従業員300人以下で中小企業に該当します（中小企業基本法）。',
      workers: '工場作業員・品質管理・事務',
      work: '発注・在庫管理、品質検査、請求・経理',
      issueLead: '製造業では、人手不足と熟練技術者の高齢化、原材料費・エネルギー費の高騰、品質管理や受発注事務の負担増への対応が課題となっています。受発注・請求・検査記録の多くが紙とExcelで管理され、転記ミスと締め作業の工数が生じています。',
      overtimeNote: '時間外労働の上限規制への対応と業務平準化',
      closing: '人手不足への対応と、持続可能な生産体制・働きやすい職場環境の構築を目的とします。',
      promptContext: '人手不足、熟練技能者の高齢化、原材料費高騰、省力化、賃上げ'
    },
    finance: {
      label: '金融業', exampleLabel: '金融業での活用例',
      capitalHint: '金融業は資本金3億円以下・従業員300人以下が中小企業の基準ですが、補助制度によっては対象外となる場合があります。要件は各公募要領で確認してください。',
      workers: '営業・事務・窓口',
      work: '顧客管理、契約・書類作成、問い合わせ対応',
      issueLead: '金融業では、事務の効率化と顧客対応の高度化、規制・コンプライアンス対応の負担増、働き方改革への対応が課題となっています。顧客情報や対応履歴が個人・部署ごとに分散し、同じ説明や確認作業が繰り返され、事務工数が膨らんでいます。',
      overtimeNote: '働き方改革・業務の平準化',
      closing: '事務の効率化と、顧客対応の質の向上および働き方改革を目的とします。',
      promptContext: '事務効率化、顧客対応の高度化、コンプライアンス、働き方改革、賃上げ'
    },
    other: {
      label: 'その他', exampleLabel: '活用例',
      capitalHint: '業種により基準が異なります（卸売業：資本金1億円・100人、サービス業：5,000万円・100人、小売業：5,000万円・50人）。診断は入力内容に基づく概算です。',
      workers: '従業員・事務',
      work: '定型事務、顧客管理、書類作成',
      issueLead: '人手不足と業務の属人化により、定型事務や顧客対応に多くの時間が取られ、本来の業務に使える時間が限られています。紙とExcelによる二重管理と転記作業が、長時間労働と事務ミスの原因になっています。',
      overtimeNote: '働き方改革・時間外労働の削減',
      closing: '業務の効率化と、従業員が働きやすい職場環境の構築を目的とします。',
      promptContext: '人手不足、業務効率化、働き方改革、賃上げ'
    }
  };

  function industryGroup(id) {
    return INDUSTRY_GROUP_OF[id] || 'other';
  }
  function isConstruction(s) {
    return industryGroup(s.industry) === 'construction';
  }
  function groupOf(s) {
    return INDUSTRY_GROUPS[industryGroup(s.industry)] || INDUSTRY_GROUPS.other;
  }

  const TOOL_TYPES = {
    package: { label: 'パッケージ／定型業務系', badge: 'パッケージ型', css: 'is-package', scheme: 'digital', schemeName: 'AX実装・デジタル化投資補助金', memo: 'ツール登録してパッケージ化しやすい／クラウド利用料（最大2年分）も対象' },
    custom: { label: 'オーダーメイド／専門実装系', badge: 'オーダーメイド型', css: 'is-custom', scheme: 'labor', schemeName: '省力化投資補助金（一般型）', memo: '現場特化のカスタム自動化と相性が良い／単価50万円以上の設備投資が対象' },
    training: { label: '研修', badge: '研修', css: 'is-training', scheme: 'training', schemeName: '人材開発支援助成金', memo: '研修を切り出して人材開発支援助成金と組み合わせ' }
  };

  const AI_TOOLS = [
    {
      id: 'estimate', type: 'custom', short: '見積・積算', label: 'AI見積・積算自動化',
      bullet: 'AI見積・積算システム：図面情報と過去の単価実績から数量・単価を自動算出し、見積作成の時間と属人化を解消する。',
      issue: '見積作成がベテラン1人に集中し、繁忙期には月40時間を超える残業が発生している。過去の単価実績が個人の経験に依存し、若手が独力で見積を組めない。'
    },
    {
      id: 'site', type: 'custom', short: '施工管理', label: 'AI施工管理・工程最適化',
      bullet: 'AI施工管理・工程最適化システム：工程表の自動調整、現場写真・日報のAI整理、進捗の見える化を行い、現場監督の事務負担を軽減する。',
      issue: '工程調整が電話とExcelに依存し、現場監督が資料作成に追われている。日報・写真の整理に1日1時間以上を要し、本来の施工管理に使える時間が確保できていない。'
    },
    {
      id: 'ocr', type: 'package', short: '書類作成', label: '図面・書類OCR／AI作成',
      bullet: '図面・書類OCR／AI作成：図面PDFの読み取り、契約書・安全書類・報告書の下書き自動生成により、作成と確認の手戻りを減らす。',
      issue: '契約書・安全書類・報告書の作成が事務職員に集中し、書式の違いによる手戻りが多い。'
    },
    {
      id: 'office', type: 'package', short: '問い合わせ対応', label: '現場問い合わせ・バックオフィスAI',
      bullet: '現場問い合わせ・バックオフィスAI：AIチャットボットによる一次対応、勤怠・経費処理の自動化により、間接業務を削減する。',
      issue: '現場からの問い合わせが特定の担当者に集中し、勤怠・経費処理も紙とExcelの二重管理になっている。'
    },
    {
      id: 'training', type: 'training', short: '', label: 'AI活用研修セット',
      bullet: 'AI活用研修セット：全対象者にツール操作研修と業務定着支援を実施し、導入後も使われ続ける状態をつくる。',
      issue: 'AIツールを導入しても操作できる人材が限られ、定着しないまま利用されなくなる懸念がある。'
    },
    {
      id: 'inspect', type: 'custom', short: '検査・品質管理', label: '検査・品質チェック自動化',
      bullet: '検査・品質チェック自動化：現場検査の記録、写真整理、品質帳票の作成を自動化し、検査工数と転記ミスを削減する。',
      issue: '現場検査の記録と品質帳票の作成が特定の担当者に依存し、転記ミスと確認の手戻りが発生している。'
    },
    {
      id: 'bim', type: 'custom', short: '鉄骨積算・BIM', label: '鉄骨積算・BIM自動生成／連携',
      bullet: '鉄骨積算・BIM自動生成／連携：鉄骨などの数量積算を自動化し、BIMモデルの生成・連携で設計・見積・施工の情報を一貫させる。',
      issue: '鉄骨を中心に積算と図面作成が専門担当者に集中し、設計変更のたびに手作業の修正が発生している。'
    },
    {
      id: 'rebar', type: 'custom', short: '鉄筋加工・施工', label: '鉄筋加工・施工自動システム',
      bullet: '鉄筋加工・施工自動システム：鉄筋の加工計画、施工段取り、出来形管理を自動化し、加工・組立の手配と検査工数を削減する。',
      issue: '鉄筋の加工計画と施工段取りが経験則に依存し、現場ごとの手配と検査に多くの工数を要している。'
    },
    {
      id: 'delivery', type: 'package', short: '配送管理', label: '配送管理システム（配車・ルート・動態管理）',
      bullet: '配送管理システム：配車計画、ルート最適化、車両・荷物の動態管理をクラウドで一元化し、運行管理とドライバー対応の負担を軽減する。',
      issue: '配車計画がベテランの経験と電話・Excelに依存し、ルートの偏りや無駄な待機時間が発生している。'
    },
    {
      id: 'voucher', type: 'package', short: '伝票処理', label: '伝票処理・受発注システム（OCR・自動化）',
      bullet: '伝票処理・受発注システム：紙・FAXの伝票をOCRで読み取り、受発注データの登録と突合を自動化して、入力・確認の工数を削減する。',
      issue: '紙やFAXで届く伝票の入力・突合が事務職員に集中し、繁忙期の処理遅延と入力ミスが発生している。'
    },
    {
      id: 'billing', type: 'package', short: '発注・請求', label: '発注・請求・経理システム自動化',
      bullet: '発注・請求・経理システム自動化：発注書作成、請求書の発行・取り込み、会計ソフトへの仕訳連携を自動化し、経理・事務の締め作業を効率化する。',
      issue: '発注・請求・入金確認をExcelと紙で二重管理しており、月末の締め作業に多くの時間を要している。'
    },
    {
      id: 'crm', type: 'package', short: '顧客管理', label: '顧客管理（CRM）・営業支援システム',
      bullet: '顧客管理（CRM）・営業支援システム：顧客情報、商談履歴、対応状況をクラウドで一元管理し、営業担当の属人化を解消して成約率と対応品質を高める。',
      issue: '顧客情報と商談履歴が個人の手帳やExcelに分散し、担当者不在時に同じ説明を繰り返すことがある。'
    }
  ];

  function toolById(id) {
    for (let i = 0; i < AI_TOOLS.length; i++) if (AI_TOOLS[i].id === id) return AI_TOOLS[i];
    return null;
  }
  function toolTypeSummary(s) {
    const out = { package: [], custom: [], training: [] };
    (s.aiTools || []).forEach(id => {
      const t = toolById(id);
      if (t && out[t.type]) out[t.type].push(t);
    });
    return out;
  }

  const THEME_LABELS = {
    ai: 'AIツール導入',
    labor: '省力化機械・ICT',
    regular: '正社員化・処遇改善',
    training: '資格・技能研修',
    wage: '賃上げ・働き方改革',
    ccus: 'CCUS導入'
  };

  /* ---------- eligibility helpers ---------- */
  function isChuusho(s) {
    if (s.capital === 'yes') return true;
    return s.size !== '101';
  }
  function isSmallBiz(s) {
    return !!(SIZES[s.size] && SIZES[s.size].small);
  }
  function hoursPerMonth(s) {
    let h = 4;
    if (s.aiTools.includes('estimate')) h = Math.max(h, 8);
    if (s.aiTools.includes('site')) h = Math.max(h, 10);
    if (s.aiTools.includes('ocr')) h = Math.max(h, 6);
    if (s.aiTools.includes('office')) h = Math.max(h, 5);
    if (s.aiTools.includes('inspect')) h = Math.max(h, 8);
    if (s.aiTools.includes('bim')) h = Math.max(h, 8);
    if (s.aiTools.includes('rebar')) h = Math.max(h, 8);
    if (s.aiTools.includes('delivery')) h = Math.max(h, 6);
    if (s.aiTools.includes('voucher')) h = Math.max(h, 6);
    if (s.aiTools.includes('billing')) h = Math.max(h, 5);
    if (s.aiTools.includes('crm')) h = Math.max(h, 5);
    if (s.themes.includes('labor')) h = Math.max(h, 10);
    if (s.themes.includes('training')) h = Math.max(h, 3);
    if (s.themes.includes('wage')) h = Math.max(h, 5);
    return h;
  }

  /* ============================================================
     SCHEMES
     Each evaluate() returns {applicable, score, reasons, warnings,
     min, max} with amounts in 万円, or null when the theme is absent.
     ============================================================ */
  const SCHEMES = [
    {
      id: 'digital', tier: 'core', order: 1, icon: 'digital',
      name: 'AX実装・デジタル化投資補助金（令和9年度予算案・旧：デジタル化・AI導入補助金）',
      shortName: 'AX実装・デジタル化投資補助金',
      authority: '中小企業庁／中小企業デジタル化・AI導入支援事業事務局',
      tagline: 'AIツール導入の中心制度（令和9年度予算案）',
      rateLabel: '1/2〜4/5（小規模事業者は最大4/5）',
      deadline: '令和9年度予算成立後、準備が整い次第速やかに公募開始（日程未定）／現行2026年度は2027年1月7日（木）17:00（8次締切）',
      status: '予算案（成立前）', statusTone: 'plan',
      desc: 'AIを含むITツール（ソフトウェア・サービス）の導入費用を支援（旧：デジタル化・AI導入補助金）。令和9年度予算案の枠は、①AX実装・デジタル化投資枠（生産性の向上に資するITツールの導入費用。クラウド利用料は最大2年分、保守運用等の導入関連費用も対象）②複数者連携枠（10者以上の中小企業・小規模事業者等が連携したインボイス対応・キャッシュレス決済導入等の取組。事務費・専門家経費も対象）③セキュリティ対策推進枠（IPA公表「サイバーセキュリティお助け隊サービスリスト」の利用料）④インボイス・消費税対策推進枠（インボイス対応類型・電子取引類型・スマートレジ類型・POSレジ類型）の4枠です。',
      example: '発注・請求・伝票処理・顧客管理・配送管理などのパッケージ系ツールや、検査・品質チェック・積算・BIM連携などのツール部分を導入。クラウド利用料（最大2年分）と保守運用等の導入関連費用も対象。スマートレジ類型・POSレジ類型は令和9年度も継続します。',
      fine: 'IT導入支援事業者との共同申請。GビズIDプライムとSECURITY ACTIONの宣言が必要（現行制度の要件）。',
      notes: [
        '令和9年度予算案（2026年12月25日閣議決定）に799億円で計上。国会成立前のため、金額・要件は変更される場合があります',
        '補助額は最大450万円、小規模事業者は最大4/5（令和9年度チラシ）',
        '枠ごとの上限額・賃上げ要件・対象ITツール等はチラシに記載がなく、公募要領の公表待ちです',
        'セキュリティ対策推進枠は、2027年3月開始予定のSCS評価制度に対応する「サイバーセキュリティお助け隊サービス」の新たな類型等を追加予定',
        '現行「デジタル化・AI導入補助金2026」：通常枠・インボイス枠・複数者連携枠は2027年1月7日（木）17:00（8次締切）、セキュリティ対策推進枠は2027年3月4日まで、スマートレジ類型・POSレジ類型は2027年1月15日〜3月31日',
        '交付決定前の発注・契約は対象外（現行制度）',
        'パッケージ・定型業務系（発注・請求・伝票・顧客管理・配送管理など）は、IT導入支援事業者の登録ツールと組み合わせやすく高相性',
        'FDE（Forward Deployed Engineer）の人月・準委任コンサルティング単体は補助対象外になりやすい。AIツール・クラウド利用料・初期設定等の対象経費として計上する',
        '研修を切り出して人材開発支援助成金とセットで申請しやすい'
      ],
      evaluate: function (s) {
        const ai = s.themes.includes('ai');
        const lab = s.themes.includes('labor');
        if (!ai && !lab) return null;
        let score = 0;
        const reasons = [], warnings = [];
        if (ai) { score += 44; reasons.push('AIツール導入と直結'); } else { score += 26; reasons.push('省力化テーマと関連'); }
        if (isChuusho(s)) { score += 18; reasons.push('中小企業の規模要件を満たす'); }
        else { score += 6; warnings.push('資本金3億円超・従業員300人超の場合は対象外です'); }
        if (s.investment >= 150) { score += 16; reasons.push('投資額が上限450万円の範囲'); }
        else if (s.investment >= 50) { score += 10; reasons.push('投資額が補助下限をクリア'); }
        else { score += 2; warnings.push('補助下限は5万円（現行制度）。投資額を再確認してください'); }
        if (isSmallBiz(s)) { score += 8; reasons.push('小規模事業者は補助率最大4/5'); }
        if (s.gbiz === 'yes') { score += 14; reasons.push('GビズIDプライム取得済み'); }
        else if (s.gbiz === 'unknown') { score += 7; reasons.push('GビズIDは取得状況を確認'); }
        else { score += 2; warnings.push('GビズIDプライムの取得が必要（通常2〜3週間）'); }
        if (s.aiTools.length >= 2) { score += 8; reasons.push('複数プロセスのAI導入で申請額を最大化'); }
        const ttDigital = toolTypeSummary(s);
        if (ttDigital.package.length) { score += 10; reasons.unshift('パッケージ・定型業務系ツールと高相性（登録ツール化しやすい）'); }
        if (ttDigital.custom.length) {
          score += 4; reasons.push('オーダーメイド系はツール部分・クラウド利用料を分けて計上');
          if (!ttDigital.package.length) score -= 10;
          warnings.push('専門実装・オーダーメイド開発費やFDEの準委任コンサル単体は対象外になりやすい。AIツール・クラウド利用料・初期設定等の対象経費と分けて計上してください');
        }
        const cap = 450;
        const rateMax = isSmallBiz(s) ? 0.8 : 0.5;
        const max = Math.min(s.investment * rateMax, cap);
        const min = Math.min(Math.min(s.investment * 0.5, cap) * 0.8, max);
        warnings.push('令和9年度は予算案（国会成立前）。枠ごとの上限額・賃上げ要件は公募要領待ちで、金額は最大450万円と現行制度の枠組みによる概算です');
        return { applicable: true, score: clamp(Math.round(score), 35, 98), reasons, warnings, min, max };
      }
    },
    {
      id: 'labor', tier: 'core', order: 2, icon: 'labor',
      name: '中小企業省力化投資補助金（一般型）',
      shortName: '省力化投資補助金（一般型）',
      authority: '中小企業庁／中小企業基盤整備機構',
      tagline: 'AI・省力化設備の大型投資に',
      rateLabel: '1/2（小規模・再生2/3）',
      deadline: '令和9年度予算成立後、公募回制（次回日程の記載なし）／第9回は2026年12月24日（木）17:00 締切済み',
      status: '次回公募待ち（予算案）', statusTone: 'plan',
      desc: '人手不足に悩む中小企業が、AI・IoT・ロボット等を活用した専用設備（オーダーメイド設備）やシステム構築を導入する費用を補助。単価50万円（税抜）以上の機械装置・システム構築費が必須です。',
      example: '現場特化のオーダーメイド設備・カスタム自動化（工程自動最適化、検査・品質チェック、鉄骨積算・BIM連携、鉄筋加工・施工自動システム、配送ルート最適化等）や省力化設備・ロボットを導入。測量・出来形管理・運搬・検査・配車の工数を削減。',
      fine: '従業員21人以上は一般事業主行動計画の公表が必要。',
      notes: [
        '令和9年度予算案（2026年12月25日閣議決定）に1,900億円で計上。国会成立前のため、公募時期・要件は変更される場合があります',
        '令和9年度チラシ：補助上限は従業員数に応じて750万〜8,000万円（大幅な賃上げで最大1億円）、補助率は1/2、小規模・再生事業者は2/3（現行制度と同じ）',
        '労働生産性の年平均+4.0%以上、1人当たり給与+3.5%以上の計画が要件（令和8年度公募要領）',
        '事業場内最低賃金を都道府県最低賃金+30円以上に（令和8年度公募要領）',
        '大幅賃上げ特例で上限が上がる（5人以下1,000万円〜101人以上1億円）',
        '現場特化のカスタム自動化（検査・品質チェック、鉄骨積算・BIM連携、鉄筋加工・施工自動化、配送ルート最適化など）と相性が良い'
      ],
      evaluate: function (s) {
        const lab = s.themes.includes('labor');
        const ai = s.themes.includes('ai');
        if (!lab && !ai) return null;
        let score = 0;
        const reasons = [], warnings = [];
        if (lab) { score += 40; reasons.push('省力化・ICT投資のテーマに合致'); }
        else if (toolTypeSummary(s).custom.length) { score += 26; reasons.push('現場特化のAI・システム投資と関連'); }
        else { score += 12; reasons.push('AIツール導入と関連（汎用パッケージ系は相性が限定的）'); }
        if (isSmallBiz(s)) { score += 20; reasons.push('小規模事業者として補助率2/3'); } else { score += 10; reasons.push('補助率1/2で試算'); }
        if (s.investment >= 500) { score += 16; reasons.push('大型設備投資として上限を活用できる'); }
        else if (s.investment >= 50) { score += 10; reasons.push('単価50万円以上の要件をクリア'); }
        else { score += 2; warnings.push('単価50万円（税抜）以上の設備投資が必須です'); }
        if (s.gbiz === 'yes') { score += 12; reasons.push('GビズIDプライム取得済み'); }
        else if (s.gbiz === 'unknown') { score += 6; reasons.push('GビズIDは取得状況を確認'); }
        else { score += 2; warnings.push('GビズIDプライムの取得が必要（通常2〜3週間）'); }
        if (s.aiTools.includes('site')) { score += 8; reasons.push('AI工程最適化は省力化設備として提案しやすい'); }
        const ttLabor = toolTypeSummary(s);
        if (ttLabor.custom.length) { score += 22; reasons.unshift('オーダーメイド・専門実装系のカスタム自動化と高相性（単価50万円以上の設備投資）'); }
        else if (ttLabor.package.length) { score += 4; warnings.push('定型業務のパッケージ系はAX実装・デジタル化投資補助金の方が相性の良い場合があります'); }
        const rate = isSmallBiz(s) ? 2 / 3 : 0.5;
        const cap = SIZES[s.size].cap;
        const max = Math.min(s.investment * rate, cap);
        const min = max * 0.7;
        warnings.push('令和9年度は予算案（国会成立前）。一般型は公募回制で、次回の公募日程は未公表です');
        return { applicable: true, score: clamp(Math.round(score), 35, 98), reasons, warnings, min, max };
      }
    },
    {
      id: 'training', tier: 'core', order: 3, icon: 'training', constructionOnly: true,
      name: '人材開発支援助成金（建設労働者技能実習コース）',
      shortName: '人材開発支援助成金',
      authority: '厚生労働省／都道府県労働局',
      tagline: 'AI研修・技能実習に',
      rateLabel: '経費75〜45%＋賃金8,550〜9,500円/日',
      deadline: '随時（計画届は実施日の1週間前まで）',
      status: '随時受付', statusTone: 'anytime',
      desc: '従業員の技能実習・資格取得・AI/DXリスキリングの訓練経費と、訓練期間中の賃金の一部を助成。建設労働者技能実習コースは、20人以下の中小建設事業主で経費75%＋賃金9,500円/日、21人以上は経費70%（35歳未満）/45%（35歳以上）＋賃金8,550円/日です。',
      example: 'AIツール操作研修、職長・安全衛生責任者教育、技能検定の事前講習、登録基幹技能者講習を有給で受講。1人あたり経費10万円・賃金20日分が上限。',
      fine: '受講後2か月以内に支給申請。CCUS技能者登録者は賃金単価が上乗せ（10,450円/日）。',
      notes: [
        '雇用保険適用事業所であることが前提',
        '計画届は実施日の3か月前〜原則1週間前まで（登録教習機関は不要）',
        '訓練は業務命令として有給で受講させる',
        '令和9年度予算案でも建設労働者技能実習コースは継続（建設事業主等に対する助成金 75億円）',
        'CCUS技能者情報登録者の賃金助成1.1倍（10,450円/日）は令和9年度まで'
      ],
      evaluate: function (s) {
        if (!isConstruction(s)) return null;
        const tr = s.themes.includes('training') || s.aiTools.includes('training');
        if (!tr) return null;
        if (s.insurance !== 'yes') return null;
        let score = 40;
        const reasons = ['AI研修・技能研修のテーマに合致'], warnings = [];
        if (s.aiTools.includes('training')) { score += 10; reasons.push('AI活用研修セットを提案'); }
        const under20 = isSmallBiz(s);
        if (under20) { score += 18; reasons.push('20人以下の経費助成75%'); } else { score += 10; reasons.push('21人以上は経費70%/45%'); }
        if (s.investment >= 50) { score += 12; reasons.push('研修費の規模が助成対象に適合'); } else { score += 4; warnings.push('研修費が小さい場合は対象経費を確認'); }
        score += 12;
        if (s.gbiz === 'yes') { score += 8; reasons.push('GビズIDプライム取得済み'); }
        const n = clamp(s.people, 1, 300);
        const spend = s.aiTools.includes('training') ? Math.min(s.investment * 0.25, 150) : Math.min(s.investment, 150);
        const per = n > 0 ? spend / n : 0;
        const rate = under20 ? 0.75 : 0.45;
        const keihi = Math.min(per * rate, 10) * n;
        const wage = (under20 ? 0.95 : 0.855) * 3 * n;
        const max = keihi + wage;
        const min = max * 0.75;
        warnings.push('研修費は導入費用の25%として試算しています');
        if (!under20) warnings.push('21人以上のため経費45%（35歳以上）で保守的に試算');
        return { applicable: true, score: clamp(Math.round(score), 35, 98), reasons, warnings, min, max };
      }
    },
    {
      id: 'wage', tier: 'core', order: 4, icon: 'wage',
      name: '業務改善助成金／働き方改革推進支援助成金（建設業）',
      shortName: '業務改善・働き方改革',
      authority: '厚生労働省／都道府県労働局',
      tagline: '賃上げとセットで最大660万円（令和9年度案）',
      rateLabel: '3/4〜4/5（令和9年度案：1,100円未満4/5・1,100円以上3/4）',
      deadline: '令和8年度：2026年11月30日（月）17:00 受付終了／令和9年度予算案：2027年9月1日〜（発効日の2か月後または12月末までのいずれか早い日）',
      status: '受付終了（令和8年度）', statusTone: 'closed',
      desc: '事業場内最低賃金の引上げと設備投資をセットで行う業務改善助成金（令和8年度：最大600万円・助成率3/4〜4/5）と、36協定の時間外削減・週休二日を進める働き方改革推進支援助成金（建設業コース）を組み合わせた支援です。令和9年度予算案では、業務改善助成金の助成率区分を「1,100円未満4/5・1,100円以上3/4」に見直し、90円コースの上限を最大660万円に引き上げ、申請期間を拡大する案が示されています。',
      example: '事業場内最低賃金を90円引き上げ、AI施工管理と勤怠管理機器を導入。36協定の上限を月60時間以下にし、4週8休を定着。',
      fine: '令和8年度は2026年11月30日で受付終了。令和9年度は予算案どおりなら2027年9月1日受付開始（交付要綱で確定）。',
      notes: [
        '令和9年度予算案 301億円（前年度当初21億円）。国会成立前の予算案で、詳細は交付要綱の公表待ちです',
        '令和9年度案：90円コースの上限を最大660万円（10人以上・一定の要件）に引上げ、助成率区分を1,100円未満4/5・1,100円以上3/4に見直し、申請期間を発効日の2か月後または12月末まで拡大',
        '働き方改革推進支援助成金は令和9年度予算案101億円。交付申請前の事業年度内の賃上げも支給要件として認める見直し案',
        '賃上げが要件。設備投資だけでは対象外',
        '交付決定前の発注・契約は対象外、事業完了は1月31日（令和8年度）',
        '働き方改革は週休二日・36協定の見直しが成果目標'
      ],
      evaluate: function (s) {
        const wage = s.themes.includes('wage');
        const ai = s.themes.includes('ai');
        const lab = s.themes.includes('labor');
        if (!wage && !ai && !lab) return null;
        let score = 0;
        const reasons = [], warnings = [];
        if (wage) { score += 40; reasons.push('賃上げ・働き方改革のテーマに合致'); }
        else { score += 18; warnings.push('賃上げ（事業場内最低賃金50円以上）が要件です。テーマに追加すると適合度が上がります'); }
        if (ai) { score += 12; reasons.push('AIツール導入と同時に賃上げを提案できる'); }
        if (s.investment >= 100) { score += 14; reasons.push('設備投資額が助成対象の規模に適合'); }
        if (s.people >= 1) { score += 10; }
        if (s.insurance === 'yes') { score += 10; } else { score += 2; warnings.push('雇用保険被保険者が助成対象です'); }
        if (s.gbiz === 'yes') { score += 4; }
        const n = clamp(s.people, 1, 300);
        const capG = n <= 1 ? 110 : n <= 3 ? 260 : n <= 5 ? 300 : n <= 7 ? 400 : n <= 9 ? 500 : 660;
        const gyomu = Math.min(s.investment * 0.8, capG);
        const bonus = n <= 3 ? 60 : n <= 6 ? 120 : n <= 10 ? 200 : 360;
        const hataraki = Math.min(s.investment * 0.8, 250 + bonus);
        const max = Math.max(gyomu, hataraki);
        const min = max * 0.65;
        warnings.push('業務改善助成金は令和9年度予算案（国会成立前）の上限額（90円コース最大660万円ほか）で試算しています');
        const ev = { applicable: true, score: clamp(Math.round(score), 35, 98), reasons, warnings, min, max };
        if (!isConstruction(s)) {
          ev.nameOverride = '業務改善助成金／働き方改革推進支援助成金';
          ev.taglineOverride = '賃上げとセットで最大660万円（令和9年度案）';
          ev.descOverride = '事業場内最低賃金の引上げと設備投資をセットで行う業務改善助成金（令和8年度：最大600万円・助成率3/4〜4/5）と、時間外労働の削減・週休二日を進める働き方改革推進支援助成金を組み合わせた支援です。令和9年度予算案では、業務改善助成金の助成率区分を「1,100円未満4/5・1,100円以上3/4」に見直し、90円コースの上限を最大660万円に引き上げ、申請期間を拡大する案が示されています。';
          ev.exampleOverride = '事業場内最低賃金を90円引き上げ、AIツールと勤怠管理機器を導入。36協定の上限を見直し、4週8休を定着させ、時間外労働を削減する。';
        }
        return ev;
      }
    },
    {
      id: 'career', tier: 'support', order: 5, icon: 'career',
      name: 'キャリアアップ助成金（正社員化コース）',
      shortName: 'キャリアアップ助成金',
      authority: '厚生労働省／都道府県労働局',
      tagline: '人材系の併用候補',
      rateLabel: '40万円/人（重点支援80万円）',
      deadline: '随時（計画書は取組実施日の前日まで）',
      status: '随時受付', statusTone: 'anytime',
      desc: '有期雇用・パート・派遣の従業員を正規雇用へ転換した場合、または賃金規定を3%以上増額改定した場合に助成。正社員化と処遇改善に直結します。',
      example: '有期雇用の従業員3名を正社員化すると40万円×3名（重点支援対象者は80万円×3名）。情報公表加算20万円も。',
      fine: 'キャリアアップ計画書を取組実施日の前日までに提出。',
      notes: ['6か月分の賃金支払い後2か月以内に支給申請', '雇用保険適用事業所であることが前提', '情報公表加算20万円（1事業所1回）', '令和9年度予算案 583億円（正社員化コース・賃金規定等改定コース）'],
      evaluate: function (s) {
        if (!s.themes.includes('regular')) return null;
        if (s.insurance !== 'yes') return null;
        const n = clamp(s.people, 1, 20);
        let max = n * 80 + 20;
        let min = n * 40;
        if (s.themes.includes('wage')) { max += n * 7 + 40; min += n * 4; }
        const score = clamp(50 + 15 + 15 + (s.capital === 'yes' ? 10 : 5) + (s.themes.includes('wage') ? 10 : 0), 35, 98);
        return {
          applicable: true, score,
          reasons: ['正社員化のテーマに合致', '雇用保険加入済み', '対象人数から試算'],
          warnings: ['正社員転換後6か月の賃金支払いと雇用継続が要件'],
          min, max
        };
      }
    },
    {
      id: 'ccus', tier: 'support', order: 6, icon: 'ccus', constructionOnly: true,
      name: '人材確保等支援助成金（CCUS等活用促進コース）',
      shortName: 'CCUS等活用促進コース',
      authority: '厚生労働省／都道府県労働局',
      tagline: '技能者の処遇改善に',
      rateLabel: '16万円/人（年度上限160万円）',
      deadline: '随時（計画届は賃金改定月の6か月前〜2か月前）',
      status: '随時受付', statusTone: 'anytime',
      desc: '建設キャリアアップシステム（CCUS）を活用し、技能者のレベル判定・昇格に応じた賃上げを行った中小建設事業主に、技能者1人あたり16万円を助成します。',
      example: '全技能者の詳細型登録を完了し、レベルアップした技能者の賃金を5%以上増額。10名で年度上限160万円。',
      fine: '全技能者の詳細型登録と雇用管理責任者の選任が必要。',
      notes: ['計画届は賃金改定月の6か月前〜2か月前まで', '一事業年度あたり10名・160万円が上限', '昇格評定を受けた技能者1人につき1回', '令和9年度予算案でも継続（中小建設事業主16万円/人年）'],
      evaluate: function (s) {
        if (!isConstruction(s)) return null;
        if (!s.themes.includes('ccus')) return null;
        if (s.insurance !== 'yes') return null;
        const n = clamp(s.people, 1, 10);
        const max = n * 16;
        const min = Math.max(16, Math.floor(n / 2) * 16);
        const score = clamp(55 + 15 + 15 + (s.capital === 'yes' ? 10 : 5) + 5, 35, 98);
        return {
          applicable: true, score,
          reasons: ['CCUS導入のテーマに合致', '雇用保険加入済み', '対象人数から試算'],
          warnings: ['全技能者の詳細型登録が必要'],
          min, max
        };
      }
    }
  ];

  const SUPPORT_META = {
    training: { name: '人材開発支援助成金（建設労働者技能実習コース）', desc: '建設業の技能実習・AI研修の経費と賃金の一部を助成（建設業専用）。', meta: ['経費75〜45%', '賃金8,550〜9,500円/日', '上限10万円/人'], add: { type: 'tool', value: 'training' }, action: 'AI研修セットを追加して診断' },
    career: { name: 'キャリアアップ助成金', desc: '有期雇用の従業員の正社員化で40万円/人。', meta: ['40万円/人', '重点支援80万円', '随時'], add: { type: 'theme', value: 'regular' }, action: 'テーマに追加して診断' },
    ccus: { name: 'CCUS等活用促進コース', desc: 'CCUSのレベル判定と賃上げで16万円/人（建設業専用）。', meta: ['16万円/人', '年度上限160万円', '随時'], add: { type: 'theme', value: 'ccus' }, action: 'テーマに追加して診断' }
  };

  /* ---------- state ---------- */
  const state = {
    lastInput: null,
    selectedSchemes: [],
    draft: { mode: 'template', templateHtml: '', templatePlain: '', aiHtml: '', aiPlain: '', title: '' }
  };

  /* ---------- read / derive input ---------- */
  function readState() {
    const checked = (name) => {
      const el = document.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : '';
    };
    return {
      company: val('company').trim(),
      industry: val('industry') || 'general',
      size: checked('size') || '21-50',
      capital: checked('capital') || 'yes',
      aiTools: $$('input[name="aitool"]:checked').map(i => i.value),
      themes: $$('input[name="theme"]:checked').map(i => i.value),
      investment: num(val('investment')),
      people: Math.round(num(val('people'))),
      gbiz: checked('gbiz') || 'unknown',
      insurance: checked('insurance') || 'yes'
    };
  }

  function derive(s) {
    const themes = new Set(s.themes);
    if (s.aiTools.length) themes.add('ai');
    if (s.aiTools.includes('site')) themes.add('labor');
    if (s.aiTools.includes('training')) themes.add('training');
    return Object.assign({}, s, { themes: Array.from(themes), rawThemes: s.themes.slice() });
  }

  /* ---------- evaluation ---------- */
  function evaluateAll(s) {
    return SCHEMES.map(sc => {
      let ev = null;
      try { ev = sc.evaluate(s); } catch (e) { window.__appErrors.push('evaluate ' + sc.id + ': ' + e.message); }
      return { sc, ev };
    });
  }

  /* ---------- toast ---------- */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('is-visible'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
      setTimeout(() => { el.hidden = true; }, 220);
    }, 2600);
  }

  /* ---------- results rendering ---------- */
  function renderChips(s) {
    const chips = [];
    if (s.company) chips.push(['会社', s.company]);
    chips.push(['業種', INDUSTRIES[s.industry]]);
    chips.push(['規模', SIZES[s.size].label]);
    chips.push(['AIツール', s.aiTools.length ? s.aiTools.map(id => (AI_TOOLS.find(t => t.id === id) || {}).label).join('・') : '未選択']);
    chips.push(['導入費', s.investment + '万円']);
    chips.push(['対象', s.people + '人']);
    (s.rawThemes || s.themes).filter(id => THEME_LABELS[id] && id !== 'ai').forEach(id => chips.push(['テーマ', THEME_LABELS[id]]));
    const wrap = $('#condition-chips');
    if (!wrap) return;
    wrap.innerHTML = chips.map(([k, v]) => '<span class="condition-chip"><strong>' + esc(k) + '：</strong>' + esc(v) + '</span>').join('');
  }

  function schemeCard(item, s) {
    const sc = item.sc, ev = item.ev;
    const grp = groupOf(s || { industry: 'general' });
    const name = ev.nameOverride || sc.name;
    const tagline = ev.taglineOverride || sc.tagline;
    const desc = ev.descOverride || sc.desc;
    const example = ev.exampleOverride || sc.example;
    const fine = ev.fineOverride || sc.fine;
    const warn = ev.warnings.length
      ? '<ul class="scheme-warnings">' + ev.warnings.map(w => '<li>' + esc(w) + '</li>').join('') + '</ul>'
      : '';
    const notesList = (sc.notes && sc.notes.length)
      ? '<ul class="scheme-notes">' + sc.notes.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul>'
      : '';
    const reasons = ev.reasons.slice(0, 4).map(r => '<span class="reason-chip">' + esc(r) + '</span>').join('');
    return '' +
      '<article class="scheme-card">' +
        '<div class="scheme-top">' +
          '<div class="scheme-title">' +
            '<span class="scheme-icon">' + (ICONS[sc.icon] || '') + '</span>' +
            '<div>' +
              '<h4>' + esc(name) + '</h4>' +
              '<p class="scheme-authority">' + esc(sc.authority) + '</p>' +
              '<span class="scheme-tagline">' + esc(tagline) + '</span>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="fit-ring" style="--fit:' + ev.score + '"><div><strong>' + ev.score + '</strong><small>%</small></div></div>' +
            '<p class="fit-label">適合度</p>' +
          '</div>' +
        '</div>' +
        '<div class="scheme-amounts">' +
          '<div><span>想定受給額</span><strong>' + manRange(ev.min, ev.max) + '</strong></div>' +
          '<div><span>補助率</span><strong>' + esc(sc.rateLabel) + '</strong></div>' +
          '<div><span>公募状況</span><strong class="status-pill status-' + sc.statusTone + '">' + esc(sc.status) + '</strong></div>' +
        '</div>' +
        '<p class="scheme-deadline">' + ICONS.clock + '<span>締切：' + esc(sc.deadline) + '</span></p>' +
        '<div class="scheme-body">' +
          '<p class="scheme-desc">' + esc(desc) + '</p>' +
          '<div class="scheme-example"><strong>' + esc(grp.exampleLabel) + '</strong><p>' + esc(example) + '</p></div>' +
          warn +
          notesList +
          '<div class="scheme-reasons">' + reasons + '</div>' +
        '</div>' +
        '<div class="scheme-foot">' +
          '<p class="fine">' + esc(fine) + '</p>' +
          '<button type="button" class="btn btn-primary btn-sm" data-draft="' + sc.id + '">この制度でドラフトを作成 →</button>' +
        '</div>' +
      '</article>';
  }

  function supportCard(sc, ev, s) {
    const meta = SUPPORT_META[sc.id];
    if (!meta) return '';
    const applicable = !!(ev && ev.applicable);
    let btn, note = '';
    if (applicable) {
      btn = '<button type="button" class="btn btn-outline btn-sm" data-add-scheme="' + sc.id + '">ドラフトに追加</button>';
    } else if (s.insurance !== 'yes' && (sc.id === 'career' || sc.id === 'ccus' || sc.id === 'training')) {
      btn = '<button type="button" class="btn btn-outline btn-sm" disabled>雇用保険の加入が前提</button>';
      note = '雇用保険に未加入のため、現状では対象外です。';
    } else {
      const attr = meta.add.type === 'tool' ? 'data-add-tool="' + meta.add.value + '"' : 'data-add-theme="' + meta.add.value + '"';
      btn = '<button type="button" class="btn btn-outline btn-sm" ' + attr + '>' + esc(meta.action) + '</button>';
    }
    const amount = applicable ? manRange(ev.min, ev.max) : '—';
    return '' +
      '<div class="support-card' + (applicable ? ' is-applicable' : '') + '">' +
        '<div class="support-head-row">' +
          '<span class="support-icon">' + (ICONS[sc.icon] || '') + '</span>' +
          '<div><h4>' + esc(meta.name) + '</h4><p>' + (applicable ? '併用候補' : '関連制度') + '</p></div>' +
        '</div>' +
        '<p class="support-desc">' + esc(meta.desc) + '</p>' +
        '<div class="support-meta">' + meta.meta.map(m => '<span>' + esc(m) + '</span>').join('') + '<span>' + esc(amount) + '</span></div>' +
        btn +
        (note ? '<p class="support-note">' + esc(note) + '</p>' : '') +
      '</div>';
  }

  function renderToolFit(s) {
    const wrap = $('#tool-fit');
    if (!wrap) return;
    const tt = toolTypeSummary(s);
    const rows = [];
    const makeRow = (typeKey, tools) => {
      const meta = TOOL_TYPES[typeKey];
      const names = tools.map(t => t.label).join('・');
      return '<div class="tool-fit-row">' +
        '<span class="tool-fit-tag tag-' + typeKey + '">' + esc(meta.badge) + '</span>' +
        '<span class="tool-fit-tools">' + esc(names) + '</span>' +
        '<span class="tool-fit-arrow">→</span>' +
        '<span class="tool-fit-scheme">' + esc(meta.schemeName) + ' と好相性</span>' +
        '<span class="tool-fit-memo">' + esc(meta.memo) + '</span>' +
        '</div>';
    };
    if (tt.package.length) rows.push(makeRow('package', tt.package));
    if (tt.custom.length) rows.push(makeRow('custom', tt.custom));
    if (tt.training.length) rows.push(makeRow('training', tt.training));
    if (!rows.length) { wrap.hidden = true; wrap.innerHTML = ''; return; }
    wrap.innerHTML =
      '<div class="tool-fit-head">選択ツールのタイプと相性の良い補助金</div>' +
      rows.join('') +
      '<p class="tool-fit-note">※ パッケージ・定型業務系は「AX実装・デジタル化投資補助金」、オーダーメイド・専門実装系は「中小企業省力化投資補助金（一般型）」と相性が良い整理です。FDEの人月・準委任コンサル単体は補助対象外になりやすいため、ツール・クラウド利用料等の経費と分けて計上し、研修を切り出せば人材開発支援助成金を活用しやすいです。</p>';
    wrap.hidden = false;
  }

  function renderResults(s) {
    const evaluated = evaluateAll(s);
    const core = evaluated.filter(x => x.sc.tier === 'core' && x.ev && x.ev.applicable)
      .sort((a, b) => b.ev.score - a.ev.score);
    const con = isConstruction(s);
    const support = ['training', 'career', 'ccus'].map(id => {
      const item = evaluated.find(x => x.sc.id === id);
      return item;
    }).filter(item => item && !(item.sc.tier === 'core' && item.ev && item.ev.applicable) && (con || (item.sc.id !== 'training' && item.sc.id !== 'ccus')));

    // summary
    const byId = {};
    evaluated.forEach(x => { if (x.ev && x.ev.applicable) byId[x.sc.id] = x.ev; });
    const equipMax = Math.max(
      byId.digital ? byId.digital.max : 0,
      byId.labor ? byId.labor.max : 0,
      byId.wage ? byId.wage.max : 0
    );
    const fallback = evaluated.filter(x => x.ev && x.ev.applicable).reduce((m, x) => Math.max(m, x.ev.max), 0);
    const headline = equipMax > 0 ? Math.min(s.investment, equipMax) : fallback;
    const naive = evaluated.filter(x => x.ev && x.ev.applicable).reduce((sum, x) => sum + x.ev.max, 0);
    const coverage = s.investment > 0 ? Math.round((headline / s.investment) * 100) : 0;
    const self = Math.max(0, s.investment - headline);
    const h = hoursPerMonth(s);
    const annual = s.people * h * 12 * 2800;
    const payback = annual > 0 ? (s.investment * 10000) / annual : null;
    const avgFit = core.length ? Math.round(core.reduce((sum, x) => sum + x.ev.score, 0) / core.length) : 0;

    $('#summary-company').textContent = s.company || '御社';
    $('#summary-total').textContent = yen(headline);
    $('#summary-range').textContent = yen(headline * 0.7) + ' 〜 ' + yen(headline);
    $('#coverage').textContent = Math.min(100, coverage) + '%';
    $('#match-count').textContent = String(core.length);
    $('#score-ring').style.setProperty('--score', avgFit);
    $('#summary-naive').textContent = yen(naive);
    $('#summary-invest').textContent = yen(s.investment);
    $('#summary-self').textContent = yen(self);
    $('#summary-payback').textContent = payback ? '約' + payback.toFixed(1) + '年' : '—';
    $('#result-count').textContent = String(core.length);
    renderToolFit(s);
    const indNote = $('#industry-note');
    if (indNote) {
      if (!con) {
        indNote.textContent = '※ 建設業専用の助成金（人材開発支援助成金 建設労働者技能実習コース・CCUS等活用促進コース）は、建設業を選択した場合に表示されます。人材開発支援助成金には全業種向けの訓練コースもあります（要件は公募要領でご確認ください）。';
        indNote.hidden = false;
      } else {
        indNote.hidden = true;
        indNote.textContent = '';
      }
    }

    const list = $('#result-list');
    list.innerHTML = core.map(item => schemeCard(item, s)).join('') ||
      '<div class="support-card" style="grid-column:1/-1"><h4 style="font-size:13px;color:#0f2342">条件に合う制度が見つかりませんでした</h4><p class="support-desc">AIツールを1つ以上選ぶか、テーマを追加して再度診断してください。</p></div>';

    const supportList = $('#support-list');
    supportList.innerHTML = support.map(item => supportCard(item.sc, item.ev, s)).join('');
    $('#support-block').hidden = support.length === 0;

    state.lastInput = s;
    state.lastEvaluated = evaluated;

    // default selection for draft
    const coreIds = core.map(x => x.sc.id);
    state.selectedSchemes = state.selectedSchemes.filter(id => {
      if (!SCHEMES.some(sc => sc.id === id)) return false;
      if (!con && (id === 'training' || id === 'ccus')) return false;
      return true;
    });
    if (!state.selectedSchemes.length) {
      state.selectedSchemes = coreIds.filter(id => ['digital', 'labor', 'training', 'wage'].includes(id));
    }
    renderSchemeSelect();
  }

  /* ---------- diagnosis flow ---------- */
  function runDiagnosis(scroll) {
    const s = derive(readState());
    if (!s.aiTools.length && !s.themes.length) {
      $('#theme-error').hidden = false;
      return;
    }
    $('#theme-error').hidden = true;
    renderResults(s);
    $('#diagnosis-form').hidden = true;
    $('#condition-bar').hidden = false;
    renderChips(s);
    $('#results').hidden = false;
    if (scroll !== false) {
      setTimeout(() => {
        const el = $('#results');
        const top = el.getBoundingClientRect().top + window.pageYOffset - 16;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }, 60);
    }
  }

  /* ---------- scheme select ---------- */
  function renderSchemeSelect() {
    const wrap = $('#scheme-select');
    if (!wrap) return;
    const s = state.lastInput || derive(readState());
    const evaluated = evaluateAll(s);
    const avail = {};
    evaluated.forEach(x => { if (x.ev && x.ev.applicable) avail[x.sc.id] = x.ev; });
    if (!state.selectedSchemes.length) {
      state.selectedSchemes = Object.keys(avail).filter(id => ['digital', 'labor', 'training', 'wage'].includes(id));
    }
    wrap.innerHTML = SCHEMES.filter(sc => isConstruction(s) || !sc.constructionOnly).map(sc => {
      const ev = avail[sc.id];
      const checked = state.selectedSchemes.includes(sc.id) ? ' checked' : '';
      const amount = ev ? manRange(ev.min, ev.max) : '—';
      return '<label class="scheme-option">' +
        '<input type="checkbox" name="draftscheme" value="' + sc.id + '"' + checked + '>' +
        '<span class="box" aria-hidden="true"></span>' +
        '<span class="txt"><strong>' + esc(sc.shortName) + '</strong><small>' + esc(sc.tagline) + '</small></span>' +
        '<span class="amt">' + esc(amount) + '</span>' +
        '</label>';
    }).join('');
  }

  /* ============================================================
     DRAFT BUILDER
     ============================================================ */
  function selectedToolLabels(s) {
    return s.aiTools.map(id => (AI_TOOLS.find(t => t.id === id) || {}).label).filter(Boolean);
  }

  function planTitle(s) {
    const parts = [];
    s.aiTools.forEach(id => { const t = toolById(id); if (t && t.short) parts.push(t.short); });
    const t = parts.length ? parts.slice(0, 2).join('・') : '業務';
    return 'AIツール導入による' + t + '業務の生産性向上・働き方改革計画';
  }

  function buildDoc(s, ids, extra) {
    const schemes = ids.map(id => SCHEMES.find(sc => sc.id === id)).filter(Boolean);
    const evalMap = {};
    schemes.forEach(sc => { const ev = sc.evaluate(s); if (ev) evalMap[sc.id] = ev; });
    const sumMin = Math.round(schemes.reduce((sum, sc) => sum + (evalMap[sc.id] ? evalMap[sc.id].min : 0), 0));
    const sumMax = Math.round(schemes.reduce((sum, sc) => sum + (evalMap[sc.id] ? evalMap[sc.id].max : 0), 0));
    const equipMax = Math.max(
      evalMap.digital ? evalMap.digital.max : 0,
      evalMap.labor ? evalMap.labor.max : 0,
      evalMap.wage ? evalMap.wage.max : 0
    );
    const fallbackMax = schemes.reduce((m, sc) => Math.max(m, evalMap[sc.id] ? evalMap[sc.id].max : 0), 0);
    const realMax = Math.max(0, Math.round(equipMax > 0 ? Math.min(s.investment, equipMax) : fallbackMax));
    const realMin = Math.round(realMax * 0.7);
    const n = s.people;
    const h = hoursPerMonth(s);
    const annualHours = n * h * 12;
    const annualEffect = annualHours * 2800;
    const payback = annualEffect > 0 ? (s.investment * 10000) / annualEffect : 0;
    const toolLabels = selectedToolLabels(s);
    const toolPhrase = toolLabels.length ? toolLabels.join('、') : 'AIツール';
    const company = s.company || '当社';
    const grp = groupOf(s);

    const title = planTitle(s);
    const meta = [
      ['申請者', s.company || '（会社名を記入）'],
      ['主たる事業', INDUSTRIES[s.industry]],
      ['従業員数', SIZES[s.size].label],
      ['資本金', s.capital === 'yes' ? '3億円以下（中小企業）' : '3億円超'],
      ['対象制度', schemes.map(sc => sc.shortName).join('／')],
      ['申請予定額（同時活用）', realMax > 0 ? manRange(realMin, realMax) : '—'],
      ['事業実施期間', '交付決定日〜2027年8月31日（8次締切の場合・制度ごとに異なる）'],
      ['作成日', todayJa()]
    ];

    const blocks = [];

    /* 1 */
    blocks.push({ type: 'section', text: '1. 事業計画名・申請概要' });
    blocks.push({
      type: 'p',
      text: '本計画は、' + company + 'が、' + toolPhrase + 'を導入し、' + grp.work + 'といった業務の生産性を高めることで、時間外労働の削減と賃上げ原資の創出を図るものです。対象となる制度は' + schemes.map(sc => '「' + sc.shortName + '」').join('、') + 'で、申請予定額は' + (realMax > 0 ? manRange(realMin, realMax) : '—') + '（同一経費の重複を除く同時活用の目安）を見込みます。'
    });
    blocks.push({ type: 'note', text: '※ 本ドラフトは公的な制度情報と入力条件に基づく下書きです。申請時は各制度の公募要領・様式に合わせて加筆・修正してください。' });
    blocks.push({ type: 'h4', text: '（1）対象制度と想定受給額' });
    blocks.push({
      type: 'table',
      head: ['対象制度', '想定受給額', '公募状況・締切'],
      rows: schemes.map(sc => [
        sc.shortName,
        evalMap[sc.id] ? manRange(evalMap[sc.id].min, evalMap[sc.id].max) : '—',
        sc.deadline
      ])
    });
    blocks.push({
      type: 'note',
      text: '制度別の単純合計は' + manRange(sumMin, sumMax) + '。同一経費の重複を除いた同時活用の目安は' + manRange(realMin, realMax) + 'です。'
    });

    /* 2 */
    blocks.push({ type: 'section', text: '2. 現状の課題と導入・実施の目的' });
    blocks.push({
      type: 'p',
      text: grp.issueLead
    });
    let issueText = '';
    if (extra.issues) {
      issueText = extra.issues.replace(/\s+$/, '');
      if (!/[。．.]$/.test(issueText)) issueText += '。';
      blocks.push({ type: 'p', text: '当社では、' + issueText + 'こうした業務の属人化と人手不足が、受注機会の損失と従業員の長時間労働を招いています。' });
    } else {
      const issues = s.aiTools.map(id => (AI_TOOLS.find(t => t.id === id) || {}).issue).filter(Boolean);
      const issueBody = issues.length ? issues.join('また、') : grp.work + 'が特定の担当者に依存し、繁忙期の長時間労働と受注機会の損失が課題となっています。';
      blocks.push({ type: 'p', text: '当社では、' + issueBody + '業務の属人化と人手不足が、受注機会の損失と従業員の長時間労働を招いています。' });
    }
    blocks.push({
      type: 'p',
      text: '本計画は、' + toolPhrase + 'を導入し、' + grp.work + 'といった業務の生産性を高めることで、時間外労働の削減と賃上げ原資の創出を図るものです。' +
        (extra.effects
          ? '導入により、' + extra.effects.replace(/[。．.]$/, '') + 'ことを目指します。'
          : '導入により、定型的な事務作業を削減し、従業員が本来の業務に集中できる環境をつくります。') +
        'あわせて、' + grp.closing
    });

    /* 3 */
    blocks.push({ type: 'section', text: '3. 導入するAIツール・設備・取り組みの具体的内容' });
    blocks.push({ type: 'p', text: '本計画では、以下のAIツールを導入し、あわせて対象制度ごとの取組を実施します。' });
    blocks.push({ type: 'h4', text: '（1）導入するAIツール' });
    const toolBullets = s.aiTools.map(id => (AI_TOOLS.find(t => t.id === id) || {}).bullet).filter(Boolean);
    if (extra.content) toolBullets.push('導入予定：' + extra.content.replace(/\s+$/, '') + '。');
    if (!toolBullets.length) toolBullets.push(grp.work + 'を支援するAIツールを導入する。');
    blocks.push({ type: 'ul', items: toolBullets });

    schemes.forEach((sc, i) => {
      blocks.push({ type: 'h4', text: '（' + (i + 2) + '）' + sc.shortName + 'に基づく取組' });
      blocks.push({ type: 'ul', items: schemeBullets(sc.id, s) });
    });

    /* 4 */
    blocks.push({ type: 'section', text: '4. 生産性向上・省力化・賃上げの定量目標' });
    blocks.push({
      type: 'p',
      text: '導入するAIツールと対象人数に基づき、以下の定量目標を設定します。削減時間は業務実態のヒアリング結果に応じて精緻化します。'
    });
    const hasLabor = ids.includes('labor');
    const rows = [
      ['AIツール導入額', yen(s.investment), '入力条件'],
      ['対象従業員数', n + '名', grp.workers],
      ['年間削減時間（試算）', annualHours.toLocaleString('ja-JP') + '時間', '1人あたり月' + h + '時間 × 12か月'],
      ['削減効果（人件費換算）', yen(annualHours * 2800 / 10000), '時間単価2,800円で試算'],
      ['投資回収期間（試算）', payback ? '約' + payback.toFixed(1) + '年' : '—', '削減効果のみで単純計算'],
      ['労働生産性', '年平均+4.0%以上', hasLabor ? '省力化投資補助金の要件' : '目標値'],
      ['1人当たり給与', '年平均+3.5%以上', hasLabor ? '省力化投資補助金の要件' : '目標値'],
      ['時間外労働', '月45時間以下', grp.overtimeNote],
      ['休日', '4週8休', '週休二日制の定着'],
      ['申請予定額', realMax > 0 ? manRange(realMin, realMax) : '—', '同時活用の目安（重複除く）']
    ];
    blocks.push({ type: 'table', head: ['項目', '目標値', '考え方'], rows: rows });
    blocks.push({ type: 'note', text: '※ 削減時間・投資回収は入力条件に基づく試算であり、効果を保証するものではありません。' });

    /* 5 */
    blocks.push({ type: 'section', text: '5. 必要書類チェックリスト＆実行スケジュール' });
    blocks.push({ type: 'h4', text: '（1）必要書類チェックリスト' });
    const check = [
      { text: 'GビズIDプライムの取得', when: s.gbiz === 'yes' ? '取得済み' : '未取得の場合は2〜3週間' },
      { text: '会社概要・定款・直近2期の決算書', when: '申請時' },
      { text: '法人番号・納税証明書', when: '申請時' },
      { text: '導入ツール・設備の見積書（相見積）', when: '交付決定前に取得' },
      { text: '事業計画書・賃金引上げ計画の表明書', when: '制度ごとの指定様式' },
      { text: '労働者名簿・賃金台帳（直近6か月）', when: '人材系・賃上げ系' },
      { text: '36協定・就業規則', when: '働き方改革・賃上げ系' },
      { text: '実績報告書・支払証憑', when: '事業完了後' }
    ];
    if (ids.includes('digital')) {
      check.push({ text: 'IT導入支援事業者の登録確認・SECURITY ACTION宣言', when: '申請前' });
      check.push({ text: '賃上げ計画の策定と従業員への表明', when: '4プロセス以上の申請' });
    }
    if (ids.includes('labor')) {
      check.push({ text: '一般事業主行動計画の公表', when: '従業員21人以上' });
      check.push({ text: '省力化指数・投資回収期間の根拠資料', when: '事業計画書に添付' });
    }
    if (ids.includes('training')) check.push({ text: '訓練計画届・受講修了証', when: '研修開始前・終了後' });
    if (ids.includes('career')) check.push({ text: 'キャリアアップ計画書・賃金規定の改定履歴', when: '取組実施日の前日まで' });
    if (ids.includes('ccus')) check.push({ text: 'CCUS技能者登録（詳細型）画面・レベル判定の昇格評定通知', when: '計画届提出時' });
    if (ids.includes('wage')) check.push({ text: '賃金引上げ計画・就業規則の改定・36協定の届出控え', when: '申請時' });
    blocks.push({ type: 'check', items: check });

    blocks.push({ type: 'h4', text: '（2）実行スケジュール' });
    const sched = [];
    const addSched = (key, date, task) => sched.push({ key, date, task });
    addSched(202612010000, '2026年12月〜2027年1月', '社内決裁・制度選定、GビズIDの取得状況確認、見積書の取得');
    if (ids.includes('labor')) {
      addSched(202612241700, '2026年12月24日（木）17:00', '省力化投資補助金（一般型）第9回 申請締切（受付終了）');
      addSched(202703250000, '2027年3月下旬', '省力化投資補助金（一般型）第9回 採択発表（予定）');
      addSched(202704010000, '令和9年度予算成立後', '省力化投資補助金（一般型）次回公募（公募回制・日程未定）');
    }
    if (ids.includes('digital')) {
      addSched(202701071700, '2027年1月7日（木）17:00', '現行「デジタル化・AI導入補助金2026」8次締切（交付申請）');
      addSched(202702170000, '2027年2月17日（水）', 'デジタル化・AI導入補助金2026 交付決定（予定）');
      addSched(202703310000, '令和9年度予算成立後', 'AX実装・デジタル化投資補助金 公募開始（準備が整い次第）');
    }
    addSched(202702180000, '2027年2月下旬〜3月', '交付決定後に契約・発注（交付決定前の発注は対象外）');
    addSched(202703010000, '2027年3月〜8月', 'AIツール導入・初期設定・研修・運用開始');
    if (ids.includes('digital')) addSched(202708311700, '2027年8月31日（火）17:00', 'デジタル化・AI導入補助金2026（8次）事業実績報告期限（予定）');
    if (ids.includes('training')) addSched(900000000001, '研修開始の1週間前まで', '訓練計画届の提出（登録教習機関は不要）');
    if (ids.includes('career')) addSched(900000000002, '正社員化・賃金改定の前日まで', 'キャリアアップ計画書の提出');
    if (ids.includes('ccus')) addSched(900000000003, '賃金改定月の6か月前〜2か月前', 'CCUS等活用促進コースの計画届提出');
    if (ids.includes('wage')) addSched(900000000004, '2027年9月1日〜（予定）', '業務改善助成金（令和9年度）受付開始予定。労働局の交付要綱を確認');
    sched.sort((a, b) => a.key - b.key);
    blocks.push({ type: 'table', head: ['時期', 'やること'], rows: sched.map(x => [x.date, x.task]) });

    /* 6 */
    blocks.push({ type: 'section', text: '6. 制度別の注意点・併給の考え方' });
    const notes = [
      '同一の経費に対して複数の制度から重複して受給することはできません。設備系は1制度を選び、人材系と組み合わせてください。',
      '交付決定前の発注・契約・支払いは助成対象外です。見積書の取得は構いませんが、契約は交付決定後に行ってください。',
      '申請にはGビズIDプライムが必要です。未取得の場合は2〜3週間かかるため、早めに手続きしてください。',
      '採択・支給を保証するものではありません。金額・要件は公募要領、審査、予算の状況により変動します。'
    ];
    if (ids.includes('digital')) notes.push('AX実装・デジタル化投資補助金（令和9年度予算案・旧：デジタル化・AI導入補助金）は国会成立前の予算案です。金額・要件は公募要領の公表後に確定します。現行「デジタル化・AI導入補助金2026」の8次締切は2027年1月7日（木）17:00です。');
    if (ids.includes('labor')) notes.push('省力化投資補助金は、労働生産性+4.0%/年、1人当たり給与+3.5%/年、事業場内最低賃金+30円以上の計画が要件です（令和8年度公募要領）。未達の場合は返還を求められることがあります。令和9年度予算案では1,900億円で、公募は回制・次回日程は未公表です。');
    if (ids.includes('wage')) notes.push('業務改善助成金・働き方改革推進支援助成金の令和8年度申請は2026年11月30日で終了しました。令和9年度は予算案ベースで、業務改善助成金は2027年9月1日受付開始・90円コース上限最大660万円・助成率区分1,100円未満4/5／1,100円以上3/4に見直し予定です（国会成立前・交付要綱待ち）。');
    if (ids.includes('digital') || ids.includes('labor')) {
      notes.push('FDE（Forward Deployed Engineer）による支援は、AIツール・クラウド利用料・初期設定等の対象経費と分けて整理してください。人月・準委任コンサルティング単体は補助対象外になりやすい点に注意が必要です。');
      notes.push('研修を切り出して人材開発支援助成金とセットで申請する場合は、訓練計画届の提出時期（実施日の1週間前まで）と有給での受講を確認してください。');
    }
    if (!isConstruction(s)) notes.push('本計画は' + grp.label + '向けの記載で作成しています。建設業専用の助成金（人材開発支援助成金 建設労働者技能実習コース・CCUS等活用促進コース）は対象外のため、対象制度に含めていません。');
    blocks.push({ type: 'ul', items: notes });

    /* plain text */
    let plain = title + '\n' + '（助成金・補助金 申請用 事業計画書ドラフト）\n\n';
    meta.forEach(([k, v]) => { plain += k + '：' + v + '\n'; });
    plain += '\n';
    blocks.forEach(b => {
      if (b.type === 'section') plain += '\n■ ' + b.text + '\n\n';
      else if (b.type === 'h4') plain += '\n【' + b.text.replace(/^（\d+）/, '') + '】\n';
      else if (b.type === 'p') plain += b.text + '\n';
      else if (b.type === 'note') plain += '※ ' + b.text.replace(/^※\s*/, '') + '\n';
      else if (b.type === 'ul') plain += b.items.map(x => '・' + x).join('\n') + '\n';
      else if (b.type === 'check') plain += b.items.map(x => '□ ' + x.text + '（' + x.when + '）').join('\n') + '\n';
      else if (b.type === 'table') {
        plain += b.head.join(' | ') + '\n';
        b.rows.forEach(r => { plain += r.join(' | ') + '\n'; });
      }
    });
    plain += '\n（本ドラフトは入力条件に基づく下書きです。申請前に公募要領で最新の要件をご確認ください。）\n';

    return { title, subtitle: '助成金・補助金 申請用 事業計画書（ドラフト）', meta, blocks, plain };
  }

  function schemeBullets(id, s) {
    const grp = groupOf(s);
    const w = grp.work;
    if (id === 'digital') return [
      'AIツールを導入し、' + w + 'などの業務を一体的にデジタル化する。',
      'クラウド利用料（最大2年分）を含め、従業員が同一データをリアルタイムに共有できる環境を整備する。',
      'IT導入支援事業者と共同で申請し、導入コンサルティングおよび操作研修を実施して、全対象者が日常業務で使いこなせる状態にする。',
      'SECURITY ACTION（★一つ星以上）を宣言し、アクセス権限管理とバックアップを整備する。',
      'FDE（Forward Deployed Engineer）による支援は、AIツール・クラウド利用料・初期設定等の対象経費と分けて整理し、人月・準委任コンサル単体は補助対象外になりやすい点に留意する。'
    ];
    if (id === 'labor') return [
      '現場特化のオーダーメイド設備・システム（検査・品質チェック自動化、鉄骨積算・BIM連携、鉄筋加工・施工自動化、配送ルート最適化など）のうち、自社の業務に必要なものを導入する。',
      '単価50万円（税抜）以上の設備・システム投資とし、導入前後の作業時間を比較して省力化指数を算出する。',
      '投資回収期間を3年以内とする事業計画を策定し、労働生産性の年平均4.0%以上向上を目指す。'
    ];
    if (id === 'training') return [
      'AIツールの操作研修、職長・安全衛生責任者教育、技能検定の事前講習などを、業務命令により有給で受講させる。',
      '訓練計画届を実施日の1週間前まで（登録教習機関の場合は不要）に提出し、受講後2か月以内に支給申請する。',
      '研修修了後は、資格手当・技能手当の支給により、学びが処遇に反映される仕組みを整える。'
    ];
    if (id === 'career') return [
      '有期雇用の従業員を正規雇用へ転換し、雇用の安定と責任ある体制を構築する。',
      '賃金規定を3%以上増額改定し、成果と技能に応じた処遇を明確化する。',
      '正社員転換制度の概要・実績を自社サイト等で公表し、採用競争力を高める。'
    ];
    if (id === 'ccus') return [
      '雇用する全ての建設技能者のCCUS技能者登録（詳細型）を完了する。',
      'レベル判定の昇格評定を受けた技能者の賃金を5%以上増額し、給与規程・賃金テーブルに明記する。',
      '計画届を賃金改定月の6か月前から2か月前までに提出する。'
    ];
    if (id === 'wage') return [
      '事業場内最低賃金を50円以上引き上げ（50円・70円・90円コース）、AIツール導入と一体で生産性向上を図る。',
      '36協定の時間外・休日労働時間の上限を引き下げ、4週8休（週休二日）の定着を進める。',
      '勤怠管理・労務管理ソフトを導入し、労働時間の見える化と業務の平準化を図る。'
    ];
    return [];
  }

  /* ---------- draft HTML ---------- */
  function blocksToHtml(doc) {
    let html = '';
    let open = false;
    doc.blocks.forEach(b => {
      if (b.type === 'section') {
        if (open) html += '</section>';
        html += '<section class="doc-section"><h3>' + esc(b.text) + '</h3>';
        open = true;
        return;
      }
      if (!open) { html += '<section class="doc-section">'; open = true; }
      if (b.type === 'p') html += '<p>' + esc(b.text) + '</p>';
      else if (b.type === 'h4') html += '<h4>' + esc(b.text) + '</h4>';
      else if (b.type === 'note') html += '<p class="doc-note">' + esc(b.text) + '</p>';
      else if (b.type === 'ul') html += '<ul class="doc-list">' + b.items.map(i => '<li>' + esc(i) + '</li>').join('') + '</ul>';
      else if (b.type === 'check') html += '<ul class="doc-check">' + b.items.map(i => '<li><span class="box"></span><span><strong>' + esc(i.text) + '</strong><span class="when">' + esc(i.when) + '</span></span></li>').join('') + '</ul>';
      else if (b.type === 'table') {
        html += '<table class="doc-table"><thead><tr>' + b.head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
          b.rows.map(r => '<tr>' + r.map((c, idx) => '<td' + (idx === 1 ? ' class="num"' : '') + '>' + esc(c) + '</td>').join('') + '</tr>').join('') +
          '</tbody></table>';
      }
    });
    if (open) html += '</section>';
    return html;
  }

  function titleToHtml(title) {
    return esc(title).replace('業務の生産性向上', '業務の<br class="doc-title-break">生産性向上');
  }

  function docToHtml(doc) {
    return '<div class="doc-head">' +
      '<p class="doc-label">助成金・補助金 申請用ドラフト</p>' +
      '<h1 class="doc-title">' + titleToHtml(doc.title) + '</h1>' +
      '<p class="doc-subtitle">' + esc(doc.subtitle) + '</p>' +
      '</div>' +
      '<dl class="doc-meta">' + doc.meta.map(([k, v]) => '<dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd>').join('') + '</dl>' +
      blocksToHtml(doc) +
      '<div class="doc-footer">本ドラフトは、入力条件と2026年12月30日時点の公表制度情報（令和8年度制度・令和9年度予算案を含む）に基づき作成した下書きです。令和9年度の内容は国会成立前の予算案であり、金額・要件は変更される場合があります。申請時は各制度の公募要領・指定様式に沿って内容を確認・加筆してください。制度の採択・支給を保証するものではありません。</div>';
  }

  function aiTextToHtml(text) {
    const lines = String(text).split(/\r?\n/);
    let html = '', buf = [];
    const flush = () => {
      if (buf.length) { html += '<p>' + buf.map(esc).join('<br>') + '</p>'; buf = []; }
    };
    lines.forEach(line => {
      const t = line.trim();
      if (!t) { flush(); return; }
      if (/^[■#]/.test(t)) { flush(); html += '<h4>' + esc(t.replace(/^[■#]+\s*/, '')) + '</h4>'; }
      else buf.push(t);
    });
    flush();
    return html;
  }

  function renderTemplate(doc) {
    const paper = $('#draft-paper');
    paper.innerHTML = docToHtml(doc);
    paper.hidden = false;
    $('#draft-empty').hidden = true;
    $('#draft-toolbar').hidden = false;
    $('#draft-badge').textContent = '内蔵テンプレート';
    $('#draft-meta').textContent = doc.meta.find(m => m[0] === '対象制度')[1] + ' ・ ' + doc.title;
    state.draft.mode = 'template';
    state.draft.templateHtml = paper.innerHTML;
    state.draft.templatePlain = doc.plain;
    state.draft.title = doc.title;
    $('#draft-toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderAi(text, model, doc) {
    const paper = $('#draft-paper');
    paper.innerHTML =
      '<div class="doc-head">' +
        '<div class="doc-ai-badge">AI拡張版（' + esc(model) + '）</div>' +
        '<p class="doc-label">助成金・補助金 申請用ドラフト</p>' +
        '<h1 class="doc-title">' + titleToHtml(doc.title) + '</h1>' +
        '<p class="doc-subtitle">' + esc(doc.subtitle) + '</p>' +
      '</div>' +
      '<dl class="doc-meta">' + doc.meta.map(([k, v]) => '<dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd>').join('') + '</dl>' +
      '<div class="doc-ai-text">' + aiTextToHtml(text) + '</div>' +
      '<div style="margin-top:20px;text-align:right"><button type="button" class="btn btn-ghost btn-sm no-print" data-back-template>内蔵テンプレート版に戻す</button></div>' +
      '<div class="doc-footer">AIによる加筆版です。数値・制度名・締切は入力条件と公表資料に基づきますが、申請前に必ず原文で確認してください。</div>';
    paper.hidden = false;
    $('#draft-empty').hidden = true;
    $('#draft-toolbar').hidden = false;
    $('#draft-badge').textContent = 'AI拡張版';
    $('#draft-meta').textContent = model + ' ・ ' + doc.title;
    state.draft.mode = 'ai';
    state.draft.aiHtml = paper.innerHTML;
    state.draft.aiPlain = text;
    state.draft.title = doc.title;
  }

  /* ---------- AI ---------- */
  async function enhanceWithAI(doc, s, ids, extra) {
    const key = val('api-key').trim();
    const base = (val('api-base').trim() || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const model = val('api-model').trim() || 'gpt-4o-mini';
    const schemeNames = ids.map(id => { const sc = SCHEMES.find(x => x.id === id); return sc ? sc.shortName : id; }).join('、');
    const grp = groupOf(s);
    const userPrompt =
      '以下は' + grp.label + 'の助成金申請用に作成した事業計画書の下書きです。これを、' + grp.label + 'の経営者・審査担当者に伝わる説得力のある日本語の事業計画書に書き直してください。\n\n' +
      '【厳守事項】\n' +
      '・会社名、制度名、金額、締切、補助率、人数などの事実と数値は変更しない。新しい数値や制度を作らない。\n' +
      '・見出し構成（1〜6）は維持し、各見出しは「■」で始める。\n' +
      '・本文は1800〜2600字程度。誇張表現や断定的な採択保証は避ける。\n' +
      '・' + grp.promptContext + 'の文脈を自然に織り込む。\n' +
      '・箇条書きは「・」を使う。\n\n' +
      '【会社情報】\n' +
      '会社名：' + (s.company || '（未記入）') + '\n業種：' + INDUSTRIES[s.industry] + '（' + grp.label + '）\n従業員数：' + SIZES[s.size].label + '\n資本金：' + (s.capital === 'yes' ? '3億円以下' : '3億円超') + '\n導入AIツール：' + selectedToolLabels(s).join('、') + '\n導入費用：' + s.investment + '万円\n対象人数：' + s.people + '人\n対象制度：' + schemeNames + '\n\n' +
      '【現場の課題】\n' + (extra.issues || '（下書き参照）') + '\n\n' +
      '【期待する効果】\n' + (extra.effects || '（下書き参照）') + '\n\n' +
      '【下書き】\n' + doc.plain;

    const res = await fetch(base + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
      body: JSON.stringify({
        model: model,
        temperature: 0.55,
        max_tokens: 3200,
        messages: [
          { role: 'system', content: 'あなたは' + grp.label + 'の助成金申請に詳しい中小企業診断士です。事実に基づき、申請書として読みやすい日本語で文章を整えます。' },
          { role: 'user', content: userPrompt }
        ]
      })
    });
    if (!res.ok) {
      let detail = '';
      try { const j = await res.json(); detail = j.error && j.error.message ? j.error.message : ''; } catch (e) { /* ignore */ }
      throw new Error('APIエラー（HTTP ' + res.status + '）' + (detail ? '：' + detail : ''));
    }
    const json = await res.json();
    const text = json && json.choices && json.choices[0] && json.choices[0].message ? json.choices[0].message.content : '';
    if (!text) throw new Error('AIから文章が返りませんでした');
    return text.trim();
  }

  /* ---------- draft generation ---------- */
  async function generateDraft() {
    const ids = $$('#scheme-select input:checked').map(i => i.value);
    if (!ids.length) { toast('対象制度を1つ以上選んでください'); return; }
    const s = state.lastInput || derive(readState());
    const extra = {
      content: val('plan-content').trim(),
      issues: val('plan-issues').trim(),
      effects: val('plan-effects').trim()
    };
    const doc = buildDoc(s, ids, extra);
    state.draft.doc = doc;
    state.draft.ids = ids;
    state.draft.extra = extra;
    renderTemplate(doc);

    const key = val('api-key').trim();
    if (!key) { toast('ドラフトを生成しました（内蔵テンプレート）'); return; }

    const btn = $('#generate-draft');
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>AIで加筆中…';
    try {
      const text = await enhanceWithAI(doc, s, ids, extra);
      renderAi(text, val('api-model').trim() || 'gpt-4o-mini', doc);
      toast('AI拡張版のドラフトを生成しました');
    } catch (e) {
      window.__appErrors.push('AI: ' + e.message);
      toast('AI生成に失敗しました。内蔵テンプレート版を表示しています');
      console.warn('AI generation failed:', e);
    } finally {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  }

  /* ---------- copy / download / print ---------- */
  function currentPlain() {
    return state.draft.mode === 'ai' && state.draft.aiPlain ? state.draft.aiPlain : state.draft.templatePlain;
  }

  async function copyDraft() {
    const text = currentPlain();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast('ドラフトをコピーしました');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast('ドラフトをコピーしました'); }
      catch (err) { toast('コピーできませんでした。テキストを選択してコピーしてください'); }
      document.body.removeChild(ta);
    }
  }

  function downloadDraft() {
    const text = currentPlain();
    if (!text) return;
    const src = state.lastInput || readState();
    const company = (src.company || '').trim() || '会社';
    const d = new Date();
    const stamp = '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    const blob = new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '助成金申請ドラフト_' + company.replace(/[\\/:*?"<>|]/g, '_') + '_' + stamp + '.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('テキストファイルを保存しました');
  }

  function printDraft() {
    if (!state.draft.templatePlain) return;
    window.print();
  }

  /* ---------- tabs ---------- */
  function switchTab(tab) {
    $$('.step-tab').forEach(t => {
      const active = t.dataset.tab === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    $$('.panel').forEach(p => {
      const active = p.id === 'panel-' + tab;
      p.classList.toggle('is-active', active);
      p.hidden = !active;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- events ---------- */
  function bindEvents() {
    $('#diagnosis-form').addEventListener('submit', function (e) {
      e.preventDefault();
      runDiagnosis(true);
    });

    $('#edit-conditions').addEventListener('click', function () {
      $('#diagnosis-form').hidden = false;
      $('#condition-bar').hidden = true;
      $('#diagnosis-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    $$('.step-tab').forEach(t => {
      t.addEventListener('click', () => switchTab(t.dataset.tab));
    });

    $('#cost-presets').addEventListener('click', function (e) {
      const b = e.target.closest('button[data-cost]');
      if (!b) return;
      $('#investment').value = b.dataset.cost;
      $$('#cost-presets button').forEach(x => x.classList.toggle('is-active', x === b));
    });

    $('#investment').addEventListener('input', function () {
      const v = this.value;
      $$('#cost-presets button').forEach(x => x.classList.toggle('is-active', x.dataset.cost === v));
    });

    document.addEventListener('click', function (e) {
      const draftBtn = e.target.closest('[data-draft]');
      if (draftBtn) {
        const id = draftBtn.dataset.draft;
        state.selectedSchemes = Array.from(new Set(state.selectedSchemes.concat([id])));
        renderSchemeSelect();
        switchTab('draft');
        setTimeout(() => {
          const y = $('#panel-draft').getBoundingClientRect().top + window.pageYOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }, 40);
        const sc = SCHEMES.find(x => x.id === id);
        toast((sc ? sc.shortName : '制度') + 'を対象制度に追加しました');
        return;
      }
      const addScheme = e.target.closest('[data-add-scheme]');
      if (addScheme) {
        const id = addScheme.dataset.addScheme;
        state.selectedSchemes = Array.from(new Set(state.selectedSchemes.concat([id])));
        renderSchemeSelect();
        switchTab('draft');
        toast('対象制度に追加しました');
        return;
      }
      const addTheme = e.target.closest('[data-add-theme]');
      if (addTheme) {
        const v = addTheme.dataset.addTheme;
        const cb = document.querySelector('input[name="theme"][value="' + v + '"]');
        if (cb) cb.checked = true;
        runDiagnosis(false);
        toast('テーマを追加して再診断しました');
        return;
      }
      const addTool = e.target.closest('[data-add-tool]');
      if (addTool) {
        const v = addTool.dataset.addTool;
        const cb = document.querySelector('input[name="aitool"][value="' + v + '"]');
        if (cb) cb.checked = true;
        runDiagnosis(false);
        toast('AIツールを追加して再診断しました');
        return;
      }
      const back = e.target.closest('[data-back-template]');
      if (back) {
        const paper = $('#draft-paper');
        paper.innerHTML = state.draft.templateHtml;
        $('#draft-badge').textContent = '内蔵テンプレート';
        state.draft.mode = 'template';
        toast('内蔵テンプレート版に戻しました');
        return;
      }
    });

    $('#scheme-select').addEventListener('change', function () {
      state.selectedSchemes = $$('#scheme-select input:checked').map(i => i.value);
    });

    $('#generate-draft').addEventListener('click', generateDraft);
    const topGen = $('#generate-draft-top');
    if (topGen) topGen.addEventListener('click', generateDraft);
    $('#copy-draft').addEventListener('click', copyDraft);
    $('#download-draft').addEventListener('click', downloadDraft);
    $('#print-draft').addEventListener('click', printDraft);

    $('#reset-form').addEventListener('click', function () {
      setTimeout(function () {
        $('#cost-presets button[data-cost="500"]').classList.add('is-active');
        updateIndustryUI();
      }, 0);
    });

    const industrySel = $('#industry');
    if (industrySel) industrySel.addEventListener('change', updateIndustryUI);
  }

  /* ---------- industry-dependent UI ---------- */
  function updateIndustryUI() {
    const ind = val('industry') || 'general';
    const grp = INDUSTRY_GROUPS[industryGroup(ind)] || INDUSTRY_GROUPS.other;
    const hint = $('#capital-hint');
    if (hint) hint.textContent = grp.capitalHint;
    const con = industryGroup(ind) === 'construction';
    $$('[data-construction-only]').forEach(el => { el.hidden = !con; });
    if (!con) {
      $$('input[name="theme"][value="ccus"]').forEach(cb => { cb.checked = false; });
    }
  }

  /* ---------- init ---------- */
  function init() {
    bindEvents();
    updateIndustryUI();
    renderSchemeSelect();
    // ensure preset active matches initial value
    const v = val('investment');
    $$('#cost-presets button').forEach(x => x.classList.toggle('is-active', x.dataset.cost === v));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
