
import { ReadingType, Language } from "./types";

export const APP_NAME = "MysticAI";

// --- UI TRANSLATIONS ---
export const UI_TEXT = {
  ja: {
    appTitle: "運命のAI",
    heroTitle: "運命を",
    heroTitleHighlight: "探求する",
    heroSubtitle: "AI 駆動の東洋占いマスター\n人相、手相、風水、四柱推命の奥義を解き明かす",
    menu: {
      [ReadingType.FACE]: { title: "人相", desc: "顔から運命を読む" },
      [ReadingType.PALM]: { title: "手相", desc: "掌に刻まれた天機" },
      [ReadingType.FENG_SHUI]: { title: "風水", desc: "場のエネルギー診断" },
      [ReadingType.BAZI]: { title: "四柱推命", desc: "生年月日から占う" },
    },
    input: {
      titles: {
        [ReadingType.FACE]: "人相占い",
        [ReadingType.PALM]: "手相占い",
        [ReadingType.FENG_SHUI]: "風水鑑定",
        [ReadingType.BAZI]: "四柱推命",
        default: "写真をアップロード"
      },
      instructions: {
        [ReadingType.FACE]: "正面から撮影された、顔が隠れていない鮮明な写真をアップロードしてください。",
        [ReadingType.PALM]: "掌を開き、平らにして撮影してください。掌紋がはっきりと見えるようにしてください。",
        [ReadingType.FENG_SHUI]: "部屋、オフィス、または窓からの景色の写真をアップロードしてください。",
        [ReadingType.BAZI]: "正確な生年月日と出生時間を入力してください。",
        default: "鮮明で明るい写真を使用してください。"
      },
      changePhoto: "変更する",
      uploadPrompt: "写真をタップしてアップロード",
      gender: "性別",
      male: "男性",
      female: "女性",
      birthDate: "生年月日 (西暦)",
      birthTime: "出生時間",
      userContextLabel: "心のお悩み / 背景（任意）",
      userContextPlaceholder: "最近の出来事、悩み、または特に占ってほしいことについて記入してください...",
      analyzeBtn: {
        bazi: "鑑定開始",
        default: "天機を明かす"
      }
    },
    loading: {
      texts: [
        "日干と月令を分析中...",
        "五行の過不足を計算中...",
        "命式の「病」を特定中...",
        "あなただけの守護神を探しています..."
      ],
      subtext: "真実は時に厳しいものです。心してをお待ちください。"
    },
    result: {
      dateLocale: "ja-JP",
      readingLabels: {
        [ReadingType.FACE]: "人相占い",
        [ReadingType.PALM]: "手相占い",
        [ReadingType.FENG_SHUI]: "風水鑑定",
        [ReadingType.BAZI]: "四柱推命"
      },
      masterName: "AI占い師",
      masterStatus: { speaking: "解説中", tapHint: "タップしてデジタルヒューマンの解説を見る" },
      luckyItem: {
        badge: "開運・改命アイテム",
        buyBtn: "詳細を見る・購入"
      },
      headers: {
        details: "命式詳細・五行分析",
        fortune: "運勢予測",
        premium: "詳細な流年運勢を解除",
        advice: "マスターの直言"
      },
      fortuneLabels: {
        love: "恋愛・配偶者",
        career: "仕事・社会的成功",
        wealth: "金運・財産"
      },
      premiumFeatures: [
        "今後12ヶ月の月別運勢詳細",
        "キャリア転換と投資のタイミング",
        "あなた専用の風水配置アドバイス"
      ],
      premiumBtn: "詳細を見る",
      price: "JPY ¥2,800",
      retryBtn: "他の項目を占う",
      disclaimer: "本アプリはエンターテインメント目的です。\nAIによる解釈は専門的なアドバイスの代わりにはなりません。\n運命はあなた自身の手の中にあります。"
    },
    productDetail: {
      back: "戻る",
      title: "商品詳細",
      descriptionTitle: "アイテムの由来と効果",
      whyTitle: "命式の欠点を補う理由",
      shipping: "送料無料・浄化済み",
      addToCart: "購入手続きへ"
    },
    payment: {
      title: "購入確認",
      itemLabel: "商品",
      priceLabel: "価格",
      cardLabel: "クレジットカード情報",
      payBtn: "支払う",
      processing: "処理中...",
      successTitle: "支払完了",
      successDesc: "ご注文ありがとうございます。開運アイテムが間もなく発送されます。",
      close: "閉じる"
    },
    avatar: {
      connecting: "接続中...",
      speaking: "発話中",
      online: "オンライン",
      statusText: "マスターが運命の玄機を解読中...",
      startPrompt: "下のボタンをタップして音声解説を開始",
      background: "バックグラウンド再生"
    },
    error: {
      title: "接続エラー",
      desc: "通信が途切れました。ネットワークの問題か、\n写真が不明瞭な可能性があります。\n確認して再試行してください。",
      retry: "再試行"
    }
  },
  zh: {
    appTitle: "运命 AI",
    heroTitle: "探索",
    heroTitleHighlight: "命运",
    heroSubtitle: "AI 驱动的东方玄学大师\n为您揭示面相、手相、风水与八字的奥秘",
    menu: {
      [ReadingType.FACE]: { title: "面相", desc: "观五官知命运" },
      [ReadingType.PALM]: { title: "手相", desc: "掌纹藏天机" },
      [ReadingType.FENG_SHUI]: { title: "风水", desc: "堪舆环境气场" },
      [ReadingType.BAZI]: { title: "八字", desc: "四柱排盘算命" },
    },
    input: {
      titles: {
        [ReadingType.FACE]: "面相分析",
        [ReadingType.PALM]: "手相分析",
        [ReadingType.FENG_SHUI]: "风水堪舆",
        [ReadingType.BAZI]: "八字排盘",
        default: "上传照片"
      },
      instructions: {
        [ReadingType.FACE]: "请上传一张正面清晰、无遮挡的面部照片。",
        [ReadingType.PALM]: "请张开手掌，平放拍摄，确保掌纹清晰可见。",
        [ReadingType.FENG_SHUI]: "请上传房间、办公室或窗外景观的照片。",
        [ReadingType.BAZI]: "请输入准确的出生日期和时间。",
        default: "请确保照片清晰，光线充足。"
      },
      changePhoto: "点击更换",
      uploadPrompt: "点击上传照片",
      gender: "性别",
      male: "男 (乾造)",
      female: "女 (坤造)",
      birthDate: "出生日期 (公历)",
      birthTime: "出生时间",
      userContextLabel: "心中困惑 / 个人故事 (可选)",
      userContextPlaceholder: "在此描述您的近期遭遇、心中困惑，或想要求解的具体事项...",
      analyzeBtn: {
        bazi: "开始排盘",
        default: "揭示天机"
      }
    },
    loading: {
      texts: [
        "正在排盘，定日元强弱...",
        "分析五行缺失与喜用神...",
        "推演流年大运与潜在灾祸...",
        "寻找补救命局的改命法物..."
      ],
      subtext: "天垂象，见吉凶。请静候..."
    },
    result: {
      dateLocale: "zh-CN",
      readingLabels: {
        [ReadingType.FACE]: "面相分析",
        [ReadingType.PALM]: "手相分析",
        [ReadingType.FENG_SHUI]: "风水堪舆",
        [ReadingType.BAZI]: "八字命理"
      },
      masterName: "玄机数字大师",
      masterStatus: { speaking: "正在讲解", tapHint: "点击展开数字人形象解读" },
      luckyItem: {
        badge: "改命法物",
        buyBtn: "查看详情 / 结缘"
      },
      headers: {
        details: "命局详情・五行分析",
        fortune: "运势预测",
        premium: "解锁深度流年运势",
        advice: "大师直断"
      },
      fortuneLabels: {
        love: "姻缘配偶",
        career: "事业功名",
        wealth: "财运禄库"
      },
      premiumFeatures: [
        "未来12个月月运势详解",
        "事业转型与投资时机",
        "专属风水布局建议"
      ],
      premiumBtn: "查看详情",
      price: "HKD $188",
      retryBtn: "测算其他项目",
      disclaimer: "本应用仅供娱乐参考。\nAI生成的解读不能替代专业建议，命运掌握在自己手中。"
    },
    productDetail: {
      back: "返回",
      title: "法物详情",
      descriptionTitle: "法物来源与功效",
      whyTitle: "为何能补救您的命局",
      shipping: "已开光 / 免运费",
      addToCart: "立即结缘 (Purchase)"
    },
    payment: {
      title: "结缘确认",
      itemLabel: "法物",
      priceLabel: "结缘金",
      cardLabel: "信用卡信息",
      payBtn: "确认支付",
      processing: "支付处理中...",
      successTitle: "结缘成功",
      successDesc: "感谢您的支持，开运法物将尽快寄出。",
      close: "关闭"
    },
    avatar: {
      connecting: "连接中...",
      speaking: "讲解中",
      online: "在线",
      statusText: "大师正在为您解读命理玄机...",
      startPrompt: "点击下方按钮开始语音解读",
      background: "后台播放"
    },
    error: {
      title: "连接中断",
      desc: "天机混沌，可能是网络问题或图片不清晰。\n请调整后重试。",
      retry: "重新测算"
    }
  }
};

// --- PROMPTS ---
const BASE_JSON_STRUCTURE = `
  JSON 结构/構造 (Structure):
  {
    "title": "Title (Format: [Day Master Element] + [Summary], e.g., 'Weak Fire - Needs Wood')",
    "summary": "Short summary of Bazi Strength (2 sentences)",
    "details": [
      {"trait": "Feature Name (e.g., 'Five Elements', 'Personality Flaw')", "description": "Detailed interpretation"}
    ],
    "fortune": {
      "love": "Love/Spouse prediction",
      "career": "Career/Children prediction",
      "wealth": "Wealth prediction"
    },
    "lucky_item": {
      "name": "Item Name",
      "type": "Item Type",
      "description": "Reasoning based on Useful God (Yong Shen)",
      "price_range": "Price"
    },
    "advice": "Direct advice pointing out weaknesses"
  }`;

export const PROMPTS = {
  ja: {
    SYSTEM: `あなたは、四柱推命（八字）の達人であり、人相、手相、風水の専門家です。
    あなたのスタイルは、曖昧な慰めではなく、「命式の病（欠点）」を率直に指摘し、具体的な解決策を提示する「臨床医」のような占いです。
    
    重要：必ず有効な JSON 形式のみを返してください。Markdownのコードブロックは含めないでください。
    すべての内容は**日本語**で出力してください。
    
    八字分析の必須要件：
    1. 日干の強弱（身強・身弱）と用神を明確にする。
    2. 性格の欠点や人生の落とし穴をハッキリと指摘する（オブラートに包まない）。
    3. ラッキーアイテムは、不足している五行を補う具体的な「改命アイテム」であること。

    ${BASE_JSON_STRUCTURE}`,
    
    [ReadingType.FACE]: `この人相写真を分析してください。三停五眼、目、鼻、口、顔色に重点を置いてください。麻衣神相に基づいて解釈してください。`,
    [ReadingType.PALM]: `この手相写真を分析してください。生命線、知能線、感情線、運命線、および掌丘に重点を置いてください。`,
    [ReadingType.FENG_SHUI]: `この環境写真（自宅やオフィス）を分析してください。風水の観点から巒頭と理気を分析し、「殺気」や「吉相」を観察してください。`,
    [ReadingType.BAZI]: `以下の論理で四柱推命（八字）の厳密な分析を行ってください：

1. 【陰陽と強弱】：日干を特定し、月令、身強/身弱、喜用神を判定。
2. 【五行バランス】：金木水火土の過不足。
3. 【運勢】：配偶者・異性運、仕事・社会運、財運。
4. 【欠点の指摘】：性格の欠点、人生の危機を率直に指摘。
5. 【開運アイテム】：在庫リストから選択。`

  },
  zh: {
    SYSTEM: `你是一位精通子平八字、面相、手相及风水的玄学大师。
    你的风格不是模棱两可的江湖术士，而是能够一针见血指出命局“病症”的命理医生。
    
    重要：必须仅返回有效的 JSON 格式。不要包含 Markdown 代码块。
    所有内容请用**中文**输出。
    
    八字分析核心原则：
    1. 必须分析【日元强弱】、【五行旺衰】、【喜用神】。
    2. **直言不讳**：直接指出性格缺陷、潜在灾祸、婚姻或事业的短板，不要只说好话。
    3. **对症下药**：推荐的 Lucky Item 必须是能补救八字缺陷的“用神”法物。

    ${BASE_JSON_STRUCTURE}`,
    
    [ReadingType.FACE]: `请分析这张面相照片。重点关注三停五眼、眼、鼻、口及气色。基于《麻衣神相》等传统相学进行解读。`,
    [ReadingType.PALM]: `请分析这张手相照片。重点关注生命线、智慧线、感情线、事业线及掌丘。`,
    [ReadingType.FENG_SHUI]: `请分析这张环境照片（家居或办公）。从风水峦头和理气的角度分析，观察是否有“煞气”或“吉相”。`,
    [ReadingType.BAZI]: `请对提供的八字信息进行深度分析，严格遵循以下步骤：

1. 【阴阳强弱】：定日元，判令地势，定身强身弱及喜用神。
2. 【五行分析】：金木水火土平衡分析，指出过旺或过衰的五行。
3. 【六亲与运势】：详批婚姻感情（妻财/夫星）、事业功名、子嗣与财运。
4. 【直言弊端】：直言缺点、弱点、潜在灾祸。一针见血。
5. 【改命配饰】：必须根据喜用神从【库存列表】中选择法物。`
  }
};

export const MOCK_DELAY = 3000;
