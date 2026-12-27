(() => {
  const ASSET_BASE = document.documentElement.dataset.assetBase || "";
  const PAGE_LANG = document.documentElement.dataset.pageLang || "";

  const I18N = {
    en: {
      "nav.works": "Works",
      "nav.bio": "Biography",
      "nav.exhibitions": "Exhibitions",
      "nav.contact": "Contact",
      "theme.nocturne": "Nocturne",
      "theme.daylight": "Daylight",
      "hero.line1": "Impressions",
      "hero.line2": "of Memory & Myth",
      "hero.whisper": "Printmaking · Woodcut · Collagraph · Mokuhanga · Etching Viscosity",
      "hero.lensHint": "Move across print to ripple · Click to inspect",
      "works.heading": "Works",
      "filter.all": "All",
      "filter.collagraph": "Collagraph",
      "filter.woodcut": "Woodcut",
      "filter.mokuhanga": "Mokuhanga",
      "filter.etching": "Etching Viscosity",
      "view.grid": "Grid",
      "view.walk": "Walk",
      "view.index": "Index",
      "view.atelier": "Atelier",
      "walk.hint": "Scroll or drag sideways along the exhibition wall",
      "atelier.hint": "Drag prints across the worktable · click a print to inspect",
      "atelier.reset": "Rearrange Table",
      "bio.heading": "Biography",
      "bio.intro": "Hrishita Paul (b. 2000) is a contemporary artist exploring printmaking. She earned her BFA in Printmaking from Kala Bhavana, Visva Bharati University, Santiniketan (2024) and earned her MFA in Printmaking from Government College of Art and Craft, Calcutta (2026). Based in Kolkata, she explores the intersection between personal experience and imagined realities, blending emotions and imagined elements in her visuals.",
      "bio.eduTitle": "Education",
      "bio.mfa": "Master of Fine Arts (MFA), Government College of Art and Craft, Kolkata",
      "bio.bfa": "Bachelor of Fine Arts (BFA), Kalabhavana, Visvabharati University, Santiniketan",
      "bio.mediumsTitle": "Mediums",
      "bio.mediumsText": "Relief (Woodcut, Mokuhanga, Woodblock, Wood Engraving, Linocut) · Intaglio (Collagraphy, Etching Viscosity, Etching, Aquatint, Engraving, Sugar-lift, Gum/Spit Bite, Mezzotint, Drypoint) · Planographic (Lithography) · Stencil (Screen Printing / Serigraphy) · Painting · Digital Illustration · Ceramics · 2D Animation",
      "bio.statementTitle": "Artist Statement",
      "statement.pull": "“Each piece becomes a fragment of a larger mythology—where vulnerability meets resilience, and fantasy becomes a way of understanding truth.”",
      "statement.p1": "Through the medium of printmaking, I explore the intersection between personal experience and imagined realities. My work often features illustrations of myself alongside the recurring motif of the horse, an emblem of freedom, power, and an emotional mirror to my inner world. These figures inhabit fantastical realms that emerge from a blend of memory, introspection, and dreams.",
      "statement.p2": "By placing myself within these imagined narratives, I become both storyteller and subject, reconstructing lived experiences into symbolic visuals that blur the boundaries between the real and surreal. The horse, in particular, serves as both companion and alter ego, carrying the weight of emotional states I find difficult to express in literal terms.",
      "statement.p3": "Printmaking allows me to layer, repeat, and transform these motifs, mirroring how memory and identity are constantly revised. Each piece becomes a fragment of a larger mythology, a personal universe where vulnerability meets resilience, and fantasy becomes a way of understanding truth.",
      "exh.heading": "Exhibitions",
      "exh.e1Title": "3rd Print Biennale 2026",
      "exh.e1Loc": "Lalit Kala Akademi Regional Centre, Kolkata",
      "exh.e2Title": "161st Student's Annual Exhibition 2026",
      "exh.e2Loc": "Government College of Art and Craft, Calcutta",
      "exh.e3Title": "160th Students' Annual Exhibition 2025",
      "exh.e3Loc": "Government College of Art and Craft, Calcutta",
      "exh.e4Title": "133rd All India Annual Art Exhibition 2025",
      "exh.e4Loc": "The Bombay Art Society",
      "exh.e5Title": "IPC Mini Print Taiwan 2022",
      "exh.e5Loc": "Taiwan",
      "contact.heading": "Contact",
      "contact.note": "For exhibition inquiries, studio roles, editions, and collaborations.",
      "contact.langs": "Bengali · English · Hindi · Japanese (studying)",
      "legal.privacy": "Privacy Policy",
      "legal.terms": "Terms of Use",
      "footer.copyrightNotice": "All rights reserved. The copyright for any material published on this website is reserved. Any duplication or use of objects such as images and texts is not permitted without Hrishita Paul’s written agreement.",
      "lb.modeSheet": "Isolated Sheet",
      "lb.modeRoom": "View in Room",
      "lb.zoomHint": "Click image to zoom",
      "lb.zoomOut": "Click to reset zoom",
      "lb.prev": "Prev",
      "lb.next": "Next"
    },
    fr: {
      "nav.works": "Œuvres",
      "nav.bio": "Biographie",
      "nav.exhibitions": "Expositions",
      "nav.contact": "Contact",
      "theme.nocturne": "Nocturne",
      "theme.daylight": "Lumière du jour",
      "hero.line1": "Empreintes",
      "hero.line2": "de mémoire & de mythe",
      "hero.whisper": "Gravure · Xylogravure · Collographie · Mokuhanga · Eau-forte par viscosité",
      "hero.lensHint": "Survolez pour onduler · Cliquez pour inspecter",
      "works.heading": "Œuvres",
      "filter.all": "Toutes",
      "filter.collagraph": "Collographie",
      "filter.woodcut": "Xylogravure",
      "filter.mokuhanga": "Mokuhanga",
      "filter.etching": "Eau-forte",
      "view.grid": "Grille",
      "view.walk": "Parcours",
      "view.index": "Index",
      "view.atelier": "Atelier",
      "walk.hint": "Faites défiler ou glissez latéralement le long du mur d'exposition",
      "atelier.hint": "Déplacez les estampes sur la table · cliquez pour inspecter",
      "atelier.reset": "Réorganiser la table",
      "bio.heading": "Biographie",
      "bio.intro": "Hrishita Paul (née en 2000) est une artiste contemporaine explorant la gravure. Elle a obtenu sa licence (BFA) en gravure à Kala Bhavana, Université Visva-Bharati, Santiniketan (2024), ainsi que son master (MFA) en gravure au Government College of Art and Craft, Calcutta (2026). Basée à Kolkata, elle explore le point de rencontre entre l'expérience intime et les réalités imaginées, mêlant émotions et éléments oniriques dans ses images.",
      "bio.eduTitle": "Formation",
      "bio.mfa": "Master en Beaux-Arts (MFA), Government College of Art and Craft, Calcutta",
      "bio.bfa": "Licence en Beaux-Arts (BFA), Kalabhavana, Université Visva-Bharati, Santiniketan",
      "bio.mediumsTitle": "Techniques",
      "bio.mediumsText": "Taille d'épargne (Xylogravure, Mokuhanga, Gravure sur bois de fil et de bout, Linogravure) · Taille-douce (Collographie, Eau-forte par viscosité, Eau-forte, Aquatinte, Burin, Aquatinte au sucre, Morsure au pinceau, Manière noire, Pointe sèche) · À plat (Lithographie) · Pochoir (Sérigraphie) · Peinture · Illustration numérique · Céramique · Animation 2D",
      "bio.statementTitle": "Démarche artistique",
      "statement.pull": "« Chaque pièce devient le fragment d'une mythologie plus vaste — où la vulnérabilité rencontre la résilience, et où la fantaisie devient une manière de comprendre la vérité. »",
      "statement.p1": "À travers le médium de l'estampe, j'explore le point de rencontre entre l'expérience intime et les réalités imaginées. Mon travail met souvent en scène ma propre figure aux côtés du motif récurrent du cheval, emblème de liberté, de puissance et miroir émotionnel de mon monde intérieur. Ces figures habitent des contrées oniriques nées d'un entrelacs de mémoire, d'introspection et de rêves.",
      "statement.p2": "En m'inscrivant au cœur de ces récits imaginés, je deviens à la fois conteuse et sujet, reconstruisant le vécu en images symboliques qui estompent la frontière entre le réel et le surréel. Le cheval, en particulier, agit comme compagnon et alter ego, portant le poids d'états émotionnels difficiles à formuler littéralement.",
      "statement.p3": "La gravure me permet de superposer, répéter et transformer ces motifs, reflétant la révision constante de la mémoire et de l'identité. Chaque œuvre devient ainsi le fragment d'une mythologie personnelle, un univers où la vulnérabilité rejoint la force intérieure, et où l'imaginaire éclaire la vérité.",
      "exh.heading": "Expositions",
      "exh.e1Title": "3e Print Biennale 2026",
      "exh.e1Loc": "Lalit Kala Akademi Regional Centre, Calcutta",
      "exh.e2Title": "161e Exposition annuelle des étudiants 2026",
      "exh.e2Loc": "Government College of Art and Craft, Calcutta",
      "exh.e3Title": "160e Exposition annuelle des étudiants 2025",
      "exh.e3Loc": "Government College of Art and Craft, Calcutta",
      "exh.e4Title": "133e Exposition nationale annuelle d'art 2025",
      "exh.e4Loc": "The Bombay Art Society",
      "exh.e5Title": "IPC Mini Print Taïwan 2022",
      "exh.e5Loc": "Taïwan",
      "contact.heading": "Contact",
      "contact.note": "Pour les demandes d'exposition, postes en atelier, tirages et collaborations.",
      "contact.langs": "Bengali · Anglais · Hindi · Japonais (en cours d'étude)",
      "legal.privacy": "Politique de confidentialité",
      "legal.terms": "Conditions d'utilisation",
      "footer.copyrightNotice": "Tous droits réservés. Les droits d'auteur relatifs à tout contenu publié sur ce site sont réservés. Toute reproduction ou utilisation d'éléments tels que des images et des textes est interdite sans l'accord écrit de Hrishita Paul.",
      "lb.modeSheet": "Planche isolée",
      "lb.modeRoom": "Vue en galerie",
      "lb.zoomHint": "Cliquer pour zoomer",
      "lb.zoomOut": "Cliquer pour réinitialiser",
      "lb.prev": "Préc.",
      "lb.next": "Suiv."
    },
    it: {
      "nav.works": "Opere",
      "nav.bio": "Biografia",
      "nav.exhibitions": "Mostre",
      "nav.contact": "Contatti",
      "theme.nocturne": "Notturno",
      "theme.daylight": "Luce diurna",
      "hero.line1": "Impressioni",
      "hero.line2": "di memoria e mito",
      "hero.whisper": "Incisione · Xilografia · Collografia · Mokuhanga · Acquaforte a viscosità",
      "hero.lensHint": "Muoviti sulla stampa per increspare · Clicca per ingrandire",
      "works.heading": "Opere",
      "filter.all": "Tutte",
      "filter.collagraph": "Collografia",
      "filter.woodcut": "Xilografia",
      "filter.mokuhanga": "Mokuhanga",
      "filter.etching": "Acquaforte",
      "view.grid": "Griglia",
      "view.walk": "Percorso",
      "view.index": "Indice",
      "view.atelier": "Atelier",
      "walk.hint": "Scorri o trascina lateralmente lungo la parete espositiva",
      "atelier.hint": "Trascina le stampe sul tavolo da lavoro · clicca per ispezionare",
      "atelier.reset": "Riordina il tavolo",
      "bio.heading": "Biografia",
      "bio.intro": "Hrishita Paul (nata nel 2000) è un'artista contemporanea attiva nell'ambito dell'incisione. Ha conseguito il BFA in Incisione presso Kala Bhavana, Università Visva-Bharati, Santiniketan (2024) e il MFA in Incisione presso il Government College of Art and Craft, Calcutta (2026). Di base a Kolkata, indaga l'incontro tra esperienza personale e realtà immaginate, fondendo emozioni ed elementi immaginari nelle proprie opere visive.",
      "bio.eduTitle": "Formazione",
      "bio.mfa": "Laurea Magistrale in Belle Arti (MFA), Government College of Art and Craft, Calcutta",
      "bio.bfa": "Laurea in Belle Arti (BFA), Kalabhavana, Università Visva-Bharati, Santiniketan",
      "bio.mediumsTitle": "Tecniche",
      "bio.mediumsText": "Rilievo (Xilografia, Mokuhanga, Legno di filo e di testa, Linoleografia) · Calcografia (Collografia, Acquaforte a viscosità, Acquaforte, Acquatinta, Bulino, Ceramolle allo zucchero, Acido diretto, Maniera nera, Puntasecca) · Planografica (Litografia) · Stampa a matrice (Serigrafia) · Pittura · Illustrazione digitale · Ceramica · Animazione 2D",
      "bio.statementTitle": "Dichiarazione d'artista",
      "statement.pull": "«Ogni opera diventa il frammento di una mitologia più ampia — dove la vulnerabilità incontra la resilienza e la fantasia diventa un modo per comprendere la verità.»",
      "statement.p1": "Attraverso il linguaggio dell'incisione esploro l'incontro tra l'esperienza personale e le realtà immaginate. Le mie opere ritraggono spesso me stessa accanto al motivo ricorrente del cavallo, emblema di libertà, forza e specchio emotivo del mio mondo interiore. Queste figure abitano regni fantastici nati dall'intreccio di memoria, introspezione e sogno.",
      "statement.p2": "Collocandomi all'interno di queste narrazioni immaginate, divento insieme narratrice e soggetto, ricostruendo esperienze vissute in visioni simboliche che sfumano il confine tra reale e surreale. Il cavallo, in particolare, è compagno e alter ego, capace di sostenere il peso di stati d'animo difficili da esprimere a parole.",
      "statement.p3": "L'incisione mi permette di stratificare, ripetere e trasformare questi motivi, rispecchiando il continuo mutare della memoria e dell'identità. Ogni stampa diventa il frammento di una mitologia personale: un universo in cui la vulnerabilità incontra la resilienza e l'immaginazione rivela la verità.",
      "exh.heading": "Mostre",
      "exh.e1Title": "3ª Print Biennale 2026",
      "exh.e1Loc": "Lalit Kala Akademi Regional Centre, Calcutta",
      "exh.e2Title": "161ª Mostra Annuale degli Studenti 2026",
      "exh.e2Loc": "Government College of Art and Craft, Calcutta",
      "exh.e3Title": "160ª Mostra Annuale degli Studenti 2025",
      "exh.e3Loc": "Government College of Art and Craft, Calcutta",
      "exh.e4Title": "133ª Mostra Nazionale d'Arte 2025",
      "exh.e4Loc": "The Bombay Art Society",
      "exh.e5Title": "IPC Mini Print Taiwan 2022",
      "exh.e5Loc": "Taiwan",
      "contact.heading": "Contatti",
      "contact.note": "Per richieste espositive, collaborazioni in studio, edizioni e progetti.",
      "contact.langs": "Bengalese · Inglese · Hindi · Giapponese (in studio)",
      "legal.privacy": "Informativa sulla privacy",
      "legal.terms": "Termini d'uso",
      "footer.copyrightNotice": "Tutti i diritti riservati. Il copyright su qualsiasi materiale pubblicato su questo sito è riservato. Qualsiasi duplicazione o utilizzo di elementi come immagini e testi non è consentita senza l'autorizzazione scritta di Hrishita Paul.",
      "lb.modeSheet": "Foglio singolo",
      "lb.modeRoom": "Vista in galleria",
      "lb.zoomHint": "Clicca per ingrandire",
      "lb.zoomOut": "Clicca per ripristinare",
      "lb.prev": "Prec.",
      "lb.next": "Succ."
    },
    jp: {
      "nav.works": "作品",
      "nav.bio": "経歴",
      "nav.exhibitions": "展示歴",
      "nav.contact": "連絡先",
      "theme.nocturne": "暗室展示",
      "theme.daylight": "白壁展示",
      "hero.line1": "記憶と神話の",
      "hero.line2": "版画表現",
      "hero.whisper": "版画 · 木版画 · コラグラフ · 水性木版（Mokuhanga） · ビスコシティー",
      "hero.lensHint": "カーソルで水面リップル · クリックで拡大",
      "works.heading": "作品 / Works",
      "filter.all": "すべて",
      "filter.collagraph": "コラグラフ",
      "filter.woodcut": "木版画",
      "filter.mokuhanga": "水性木版",
      "filter.etching": "エッチング",
      "view.grid": "一覧",
      "view.walk": "横移動",
      "view.index": "目録",
      "view.atelier": "作業台",
      "walk.hint": "横スクロールまたはドラッグで展示壁面を移動できます",
      "atelier.hint": "作品を自由にドラッグ配置・クリックで拡大表示",
      "atelier.reset": "配置をリセット",
      "bio.heading": "経歴 / Biography",
      "bio.intro": "リシタ・ポール（2000年生）は、版画表現を探求する現代アーティストです。サンティニケタンのヴィシュヴァ・バーラティ大学カラ・バヴァナにて版画専攻美術学学士（BFA、2024年）を取得し、国立美術工芸大学（カルカッタ）にて版画専攻美術学修士（MFA、2026年）を修了しました。コルカタを拠点に、個人的な体験と想像上の現実が交差する領域を見つめ、感情と空想的要素を織り交ぜたビジュアル作品を制作しています。",
      "bio.eduTitle": "学歴",
      "bio.mfa": "国立美術工芸大学（コルカタ）大学院 美術学修士（MFA）",
      "bio.bfa": "ヴィシュヴァ・バーラティ大学 カラ・バヴァナ 美術学学士（BFA）",
      "bio.mediumsTitle": "専門技法",
      "bio.mediumsText": "凸版（木版画・水性木版／Mokuhanga・板目木版・木口木版・リノカット） · 凹版（コラグラフ・ビスコシティー・エッチング・アクアチント・銅版彫版・シュガーリフト・スピットバイト・メゾチント・ドライポイント） · 平版（リトグラフ） · 孔版（シルクスクリーン） · 絵画 · デジタルイラストレーション · 陶芸 · 2Dアニメーション",
      "bio.statementTitle": "ステートメント",
      "statement.pull": "「一つひとつの作品は、傷つきやすさと強靭さが出会い、空想が真実を理解する手段となる私的な神話の一片なのです。」",
      "statement.p1": "私は版画という表現媒体を通じて、個人的な経験と想像上の現実が交差する領域を探求しています。作品には私自身の姿とともに、自由と力、そして内面世界を映す感情の鏡として「馬」のモチーフが繰り返し登場します。これらの形象は、記憶・内省・夢が織りなす幻想的な世界の中に息づいています。",
      "statement.p2": "想像の物語の中に自分自身を置くことで、私は語り手であると同時に主題そのものとなり、実体験を現実と超現実の境界を曖昧にする象徴的なビジュアルへと再構成します。とりわけ馬は伴走者であり分身でもあり、言葉では言い表しがたい感情の重みを受け止める存在です。",
      "statement.p3": "版画の技法は、記憶やアイデンティティが絶えず書き換えられていく様子を映し出すかのように、モチーフを重ね合わせ、反復し、変容させることを可能にします。一つひとつの作品は、傷つきやすさと強靭さが出会い、空想が真実を理解する手段となる私的な神話の一片なのです。",
      "exh.heading": "展示歴 / Exhibitions",
      "exh.e1Title": "第3回 プリント・ビエンナーレ 2026",
      "exh.e1Loc": "ラリット・カラ・アカデミー コルカタ地域センター",
      "exh.e2Title": "第161回 学生年次展 2026",
      "exh.e2Loc": "国立美術工芸大学（コルカタ）",
      "exh.e3Title": "第160回 学生年次展 2025",
      "exh.e3Loc": "国立美術工芸大学（コルカタ）",
      "exh.e4Title": "第133回 全インド年次美術展 2025",
      "exh.e4Loc": "ボンベイ・アート・ソサエティ",
      "exh.e5Title": "IPCミニプリント国際展 2022",
      "exh.e5Loc": "台湾",
      "contact.heading": "連絡先 / Contact",
      "contact.note": "展示、スタジオ制作職、作品エディションに関するお問い合わせはこちらまで。",
      "contact.langs": "ベンガル語 · 英語 · ヒンディー語 · 日本語（学習中）",
      "legal.privacy": "プライバシーポリシー",
      "legal.terms": "利用規約",
      "footer.copyrightNotice": "無断転載を禁じます。本ウェブサイトに掲載されたすべてのコンテンツの著作権は留保されています。画像や文章などの複製・使用は、リシタ・ポールの書面による事前の許諾なしには許可されません。",
      "lb.modeSheet": "作品単体",
      "lb.modeRoom": "展示室イメージ",
      "lb.zoomHint": "クリックで拡大",
      "lb.zoomOut": "クリックで縮小",
      "lb.prev": "前へ",
      "lb.next": "次へ"
    }
  };

  const WORKS = [
    {
      id: "work-01",
      category: "collagraph",
      image: "assets/works/work-01.jpg",
      year: "2026",
      size: "22 × 30 in",
      wIn: 30,
      hIn: 22,
      edition: "4/4",
      en: { title: "Untitled", medium: "Collagraph", note: "Textured collagraph exploring an intimate dialogue between figure and horse against patterned geometry." },
      fr: { title: "Sans titre", medium: "Collographie", note: "Collographie texturée explorant un dialogue intime entre figure et cheval sur une géométrie rythmée." },
      it: { title: "Senza titolo", medium: "Collografia", note: "Collografia materica che esplora un dialogo intimo tra figura e cavallo su trame geometriche." },
      jp: { title: "無題 (Untitled)", medium: "コラグラフ", note: "幾何学文様を背景に、人物と馬の静かな対話と温かな質感を刻んだコラグラフ作品。" }
    },
    {
      id: "work-02",
      category: "collagraph",
      image: "assets/works/work-02.jpg",
      year: "2026",
      size: "9 × 13 in",
      wIn: 9,
      hIn: 13,
      edition: "2/4",
      en: { title: "Amorous Embrace", medium: "Collagraph", note: "Deep indigo currents and warm ochre textures weave memory and tenderness across the tactile plate." },
      fr: { title: "Amorous Embrace", medium: "Collographie", note: "Des courants indigo profond et des textures ocre chaud entrelacent mémoire et tendresse sur la matrice tactile." },
      it: { title: "Amorous Embrace", medium: "Collografia", note: "Correnti indaco profondo e calde trame ocra intrecciano memoria e tenerezza sulla matrice tattile." },
      jp: { title: "Amorous Embrace", medium: "コラグラフ", note: "深い藍色の流れと温かな黄土色のマチエールが記憶と親密さを織りなす作品。" }
    },
    {
      id: "work-03",
      category: "collagraph",
      image: "assets/works/work-03.jpg",
      year: "2026",
      size: "20 × 13 in",
      wIn: 13,
      hIn: 20,
      edition: "2/4",
      en: { title: "Agony", medium: "Collagraph", note: "Crimson-inked horse and blindfolded figure fused within an architectural patchwork of checkered plate marks." },
      fr: { title: "Agony", medium: "Collographie", note: "Cheval encré de cramoisi et figure aux yeux bandés fondus dans un damier d'empreintes architecturales." },
      it: { title: "Agony", medium: "Collografia", note: "Cavallo inchiostrato di cremisi e figura bendata fusi in un mosaico architettonico di segni incisi." },
      jp: { title: "Agony", medium: "コラグラフ", note: "鮮やかな紅の馬と目隠しをした人物像が、格子状の版目とともに融合する一作。" }
    },
    {
      id: "work-04",
      category: "collagraph",
      image: "assets/works/work-04.jpg",
      year: "2026",
      size: "22 × 30 in",
      wIn: 30,
      hIn: 22,
      edition: "A/P",
      en: { title: "Untitled", medium: "Collagraph", note: "Horizontal composition uniting fragmented textile-like patterns with rearing equine motion." },
      fr: { title: "Sans titre", medium: "Collographie", note: "Composition horizontale unissant motifs textiles fragmentés et élan fougueux du cheval cabré." },
      it: { title: "Senza titolo", medium: "Collografia", note: "Composizione orizzontale che unisce trame tessili frammentate allo slancio del cavallo rampante." },
      jp: { title: "無題 (Untitled)", medium: "コラグラフ", note: "断片的な線描と躍動する馬の姿が画面を横断する横長構図のコラグラフ（A/P）。" }
    },
    {
      id: "work-05",
      category: "collagraph",
      image: "assets/works/work-05.jpg",
      year: "2026",
      size: "9 × 13 in",
      wIn: 9,
      hIn: 13,
      edition: "4/4",
      en: { title: "Untitled", medium: "Collagraph", note: "Compact collagraph balancing luminous yellow orbs, cobalt wave patterns, and quiet introspection." },
      fr: { title: "Sans titre", medium: "Collographie", note: "Collographie intime équilibrant orbes jaunes lumineux, vagues cobalt et douce introspection." },
      it: { title: "Senza titolo", medium: "Collografia", note: "Collografia raccolta che bilancia sfere gialle luminose, onde cobalto e quieta introspezione." },
      jp: { title: "無題 (Untitled)", medium: "コラグラフ", note: "光る球体と藍の波紋、内省的な人物像が凝縮された小品コラグラフ。" }
    },
    {
      id: "work-06",
      category: "collagraph",
      image: "assets/works/work-06.jpg",
      year: "2026",
      size: "20 × 13 in",
      wIn: 13,
      hIn: 20,
      edition: "2/4",
      en: { title: "Untitled", medium: "Collagraph", note: "Vertical silhouette merging nocturnal blue horse imagery and grounded terracotta figure." },
      fr: { title: "Sans titre", medium: "Collographie", note: "Silhouette verticale mêlant l'image d'un cheval bleu nocturne à une figure couleur terre cuite." },
      it: { title: "Senza titolo", medium: "Collografia", note: "Silhouette verticale che fonde un cavallo blu notturno con una figura radicata nei toni terracotta." },
      jp: { title: "無題 (Untitled)", medium: "コラグラフ", note: "夜色の馬と大地を思わせる人物が縦長のシルエットとして呼応する作品。" }
    },
    {
      id: "work-07",
      category: "collagraph",
      image: "assets/works/work-07.jpg",
      year: "2025",
      size: "20 × 13 in",
      wIn: 13,
      hIn: 20,
      edition: "1/3",
      en: { title: "Khoj", medium: "Collagraph", note: "Layered profile, flowing ribbon, and carved relief textures symbolizing search and self-discovery." },
      fr: { title: "Khoj", medium: "Collographie", note: "Profil superposé, ruban flottant et reliefs gravés symbolisant la quête et la découverte de soi." },
      it: { title: "Khoj", medium: "Collografia", note: "Profilo stratificato, nastro fluente e rilievi incisi a simbolo della ricerca e scoperta interiore." },
      jp: { title: "Khoj", medium: "コラグラフ", note: "横顔と風に舞う帯、版目の重なりによって「探求」を象徴的に描いた2025年作。" }
    },
    {
      id: "work-08",
      category: "mokuhanga",
      image: "assets/works/work-08.jpg",
      year: "2026",
      size: "15 × 11 in",
      wIn: 11,
      hIn: 15,
      edition: "2/6",
      en: { title: "Untitled (Placid)", medium: "Mokuhanga", note: "Japanese water-based woodblock (Mokuhanga) print pairing soft mineral pigments with a quiet seated figure and resting horse." },
      fr: { title: "Sans titre (Placid)", medium: "Mokuhanga", note: "Estampe japonaise sur bois à l'eau (Mokuhanga) associant pigments minéraux doux, figure assise et cheval au repos." },
      it: { title: "Senza titolo (Placid)", medium: "Mokuhanga", note: "Xilografia giapponese ad acqua (Mokuhanga) che unisce tenui pigmenti minerali a una figura seduta e un cavallo a riposo." },
      jp: { title: "無題 (Placid)", medium: "水性木版（Mokuhanga）", note: "日本の伝統的な水性木版技法により、柔らかな色彩で穏やかな情景を摺り上げた作品。" }
    },
    {
      id: "work-09",
      category: "woodcut",
      image: "assets/works/work-09.jpg",
      year: "2025",
      size: "44 × 33 in",
      wIn: 33,
      hIn: 44,
      edition: "2/2",
      en: { title: "Unbridled", medium: "Woodcut", note: "Large-scale multi-block woodcut swirling with golden carved rays around a turquoise horse and upward-gazing figure." },
      fr: { title: "Unbridled", medium: "Xylogravure", note: "Grande xylogravure polychrome aux rayons dorés tourbillonnants autour d'un cheval turquoise et d'un regard levé." },
      it: { title: "Unbridled", medium: "Xilografia", note: "Grande xilografia a più matrici percorsa da raggi dorati intorno a un cavallo turchese e a una figura rivolta al cielo." },
      jp: { title: "Unbridled", medium: "木版画", note: "黄金色の彫り跡が渦を巻く大判木版画。青緑の馬と上を見上げる人物が力強く対峙する。" }
    },
    {
      id: "work-10",
      category: "woodcut",
      image: "assets/works/work-10.jpg",
      year: "2025",
      size: "48 × 72 in",
      wIn: 48,
      hIn: 72,
      edition: "1/2",
      en: { title: "Sway", medium: "Woodcut", note: "Monumental 48 × 72 in woodcut capturing weightless motion on a swing suspended inside a luminous nocturnal arc." },
      fr: { title: "Sway", medium: "Xylogravure", note: "Xylogravure monumentale (48 × 72 po) capturant l'apesanteur d'une balançoire suspendue sous un arc nocturne lumineux." },
      it: { title: "Sway", medium: "Xilografia", note: "Xilografia monumentale (48 × 72 poll.) che cattura la sospensione su un'altalena sotto un arco notturno luminoso." },
      jp: { title: "Sway", medium: "木版画", note: "48×72インチの大判木版画。夜空の弧の中でブランコに揺れる無重力感と馬の静謐さを描く。" }
    },
    {
      id: "work-11",
      category: "woodcut",
      image: "assets/works/work-11.jpg",
      year: "2024",
      size: "24.5 × 30 in",
      wIn: 30,
      hIn: 24.5,
      edition: "2/4",
      en: { title: "Untitled", medium: "Woodcut", note: "Radiant amber and burnt-sienna woodcut depicting rider and horse soaring past an arched doorway into starlight." },
      fr: { title: "Sans titre", medium: "Xylogravure", note: "Xylogravure ambre et terre de Sienne brûlée figurant cavalier et cheval s'élançant vers les étoiles au-delà d'une arche." },
      it: { title: "Senza titolo", medium: "Xilografia", note: "Xilografia nei toni ambra e terra di Siena bruciata con figura e cavallo lanciati oltre un arco verso le stelle." },
      jp: { title: "無題 (Untitled)", medium: "木版画", note: "琥珀色と茜色の光の渦の中、扉を越えて駆ける馬と人物を刻んだ2024年作。" }
    },
    {
      id: "work-12",
      category: "woodcut",
      image: "assets/works/work-12.jpg",
      year: "2024",
      size: "24.5 × 30 in",
      wIn: 30,
      hIn: 24.5,
      edition: "3/4",
      en: { title: "Untitled", medium: "Woodcut", note: "Emerald-green and warm flesh-toned woodcut of a resting figure in quiet nocturnal communion with a horse." },
      fr: { title: "Sans titre", medium: "Xylogravure", note: "Xylogravure vert émeraude et tons chair d'une figure au repos en paisible communion nocturne avec un cheval." },
      it: { title: "Senza titolo", medium: "Xilografia", note: "Xilografia verde smeraldo e caldi incarnati di una figura a riposo in quieta comunione notturna con un cavallo." },
      jp: { title: "無題 (Untitled)", medium: "木版画", note: "深い緑の夜気の中で、馬と静かに寄り添う人物を繊細な刀跡で表現した木版画。" }
    },
    {
      id: "work-13",
      category: "woodcut",
      image: "assets/works/work-13.jpg",
      year: "2025",
      size: "16 × 22 in",
      wIn: 16,
      hIn: 22,
      edition: "3/4",
      en: { title: "Dreaming", medium: "Woodcut", note: "Monochrome vermilion woodcut with rhythmic directional gouge marks enveloping sleeping profile and galloping horse." },
      fr: { title: "Dreaming", medium: "Xylogravure", note: "Xylogravure monochrome vermillon aux traits de gouge rythmiques enveloppant un profil endormi et un cheval au galop." },
      it: { title: "Dreaming", medium: "Xilografia", note: "Xilografia monocroma vermiglio con segni ritmici di sgorbia attorno a un profilo dormiente e a un cavallo al galoppo." },
      jp: { title: "Dreaming", medium: "木版画", note: "朱色の単色刷りにリズミカルな彫り線が走る、夢幻的で詩情あふれる木版画。" }
    },
    {
      id: "work-14",
      category: "woodcut",
      image: "assets/works/work-14.jpg",
      year: "2026",
      size: "44 × 33 in",
      wIn: 33,
      hIn: 44,
      edition: "1/2",
      en: { title: "Untitled", medium: "Woodcut", note: "Large-format vertical woodcut weaving warm ochre, forest green, and deep indigo around a contemplative figure and resting horse." },
      fr: { title: "Sans titre", medium: "Xylogravure", note: "Grande xylogravure verticale tissant ocre chaud, vert forêt et indigo profond autour d'une figure pensive et d'un cheval couché." },
      it: { title: "Senza titolo", medium: "Xilografia", note: "Grande xilografia verticale che intreccia ocra calda, verde bosco e indaco attorno a una figura assorta e un cavallo sdraiato." },
      jp: { title: "無題 (Untitled)", medium: "木版画", note: "黄土色・深緑・藍色が重なり合う縦長大判の木版画。静思する人物と横たわる馬を描く。" }
    },
    {
      id: "work-15",
      category: "etching",
      image: "assets/works/work-15.jpg",
      year: "2025",
      size: "15 × 22 in",
      wIn: 22,
      hIn: 15,
      edition: "3/4",
      en: { title: "Untitled", medium: "Etching Viscosity", note: "Multi-viscosity intaglio color print contrasting cool celadon ink with rich terracotta and glowing highlights." },
      fr: { title: "Sans titre", medium: "Eau-forte par viscosité", note: "Taille-douce en couleurs par viscosité opposant un céladon frais à une terre cuite profonde et des éclats lumineux." },
      it: { title: "Senza titolo", medium: "Acquaforte a viscosità", note: "Stampa calcografica a viscosità multipla che contrasta il verde celadon freddo con caldi toni terracotta e luci vibranti." },
      jp: { title: "無題 (Untitled)", medium: "エッチング・ビスコシティー", note: "粘度の異なるインクを一版で刷り分けるビスコシティー技法による銅版画。" }
    }
  ].map((work) => ({ ...work, image: `${ASSET_BASE}${work.image}` }));

  const FEATURED_IDS = ["work-10", "work-01", "work-09", "work-08", "work-13"];
  const ROMAN = ["I", "II", "III", "IV", "V"];

  let currentLang = "en";
  let currentFilter = "all";
  let currentView = "grid";
  let currentTheme = "daylight";
  let slideIdx = 0;
  let slideTimer = null;
  let lbIndex = 0;
  let lbMode = "sheet";
  let topZ = 10;

  const stageFrame = document.getElementById("stageFrame");
  const stageImg = document.getElementById("stageImg");
  const stageCaption = document.getElementById("stageCaption");
  const stageDots = document.getElementById("stageDots");
  const heroPlateIndex = document.getElementById("heroPlateIndex");

  const worksGrid = document.getElementById("worksGrid");
  const walkView = document.getElementById("walkView");
  const walkTrack = document.getElementById("walkTrack");
  const indexView = document.getElementById("indexView");
  const indexList = document.getElementById("indexList");
  const indexPreviewImg = document.getElementById("indexPreviewImg");
  const indexPreviewCap = document.getElementById("indexPreviewCap");
  const atelierView = document.getElementById("atelierView");
  const atelierBoard = document.getElementById("atelierBoard");

  const lightbox = document.getElementById("lightbox");
  const lbMedia = document.getElementById("lbMedia");
  const lbRoom = document.getElementById("lbRoom");
  const lbImg = document.getElementById("lbImg");
  const roomWall = document.getElementById("roomWall");
  const roomBench = document.getElementById("roomBench");
  const roomFrame = document.getElementById("roomFrame");
  const roomImg = document.getElementById("roomImg");
  const roomScaleNote = document.getElementById("roomScaleNote");
  const lbTitle = document.getElementById("lbTitle");
  const lbMeta = document.getElementById("lbMeta");
  const lbDesc = document.getElementById("lbDesc");
  const lbCount = document.getElementById("lbCount");
  const lbZoomTip = document.getElementById("lbZoomTip");
  const themeLabel = document.getElementById("themeLabel");
  const scrollFill = document.getElementById("scrollFill");

  /* -------------------------------------------------------------
   * 1. Live Generative Sumi-Ink & Pigment Ambient Canvas
   * ----------------------------------------------------------- */
  const canvas = document.getElementById("inkCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const pointer = { x: -999, y: -999, tx: -999, ty: -999 };
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canvas && ctx && !prefersReducedMotion) {
    let cw = 0;
    let ch = 0;
    let dpr = 1;
    let t = 0;

    const motes = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + (i % 4) * 0.65,
      speedY: 0.00018 + Math.random() * 0.00025,
      drift: Math.random() * Math.PI * 2,
      kind: i % 7 === 0 ? "cinnabar" : i % 3 === 0 ? "ochre" : "ink"
    }));

    function resizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = window.innerWidth;
      ch = window.innerHeight;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function drawAmbient() {
      t += 0.0065;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      ctx.clearRect(0, 0, cw, ch);
      const dark = currentTheme === "nocturne";

      // 3 organic flowing print-wash curves
      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        const baseY = ch * (0.22 + w * 0.28);
        const amp = 34 + w * 14;
        for (let x = 0; x <= cw + 40; x += 36) {
          let y = baseY + Math.sin(x * 0.0032 + t * (0.8 + w * 0.2) + w * 2.1) * amp
                        + Math.cos(x * 0.0017 - t * 0.5) * (amp * 0.45);
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 180) {
            const push = (1 - dist / 180) * 28;
            y += dy >= 0 ? push : -push;
          }
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        if (w === 1) {
          ctx.strokeStyle = dark ? "rgba(200, 86, 69, 0.065)" : "rgba(164, 56, 42, 0.055)";
        } else {
          ctx.strokeStyle = dark ? "rgba(242, 238, 230, 0.045)" : "rgba(22, 21, 19, 0.04)";
        }
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      // Drifting pigment motes
      for (const m of motes) {
        m.y -= m.speedY;
        m.drift += 0.012;
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = Math.random();
        }
        let px = m.x * cw + Math.sin(m.drift) * 18;
        let py = m.y * ch;

        const dx = px - pointer.x;
        const dy = py - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 150 && dist > 0.1) {
          const force = (1 - dist / 150) * 26;
          px += (dx / dist) * force;
          py += (dy / dist) * force;
        }

        if (m.kind === "cinnabar") {
          ctx.fillStyle = dark ? "rgba(200, 86, 69, 0.28)" : "rgba(164, 56, 42, 0.22)";
        } else if (m.kind === "ochre") {
          ctx.fillStyle = dark ? "rgba(218, 179, 114, 0.18)" : "rgba(155, 118, 60, 0.16)";
        } else {
          ctx.fillStyle = dark ? "rgba(242, 238, 230, 0.16)" : "rgba(22, 21, 19, 0.12)";
        }
        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(drawAmbient);
    }

    requestAnimationFrame(drawAmbient);
  }

  /* -------------------------------------------------------------
   * 2. Custom Spring Gallery Cursor
   * ----------------------------------------------------------- */
  const galleryCursor = document.getElementById("galleryCursor");
  const cursorLabel = document.getElementById("cursorLabel");
  const cursorPos = { x: -100, y: -100 };

  if (galleryCursor && !prefersReducedMotion) {
    window.addEventListener("mousemove", (e) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      if (!galleryCursor.classList.contains("visible")) {
        cursorPos.x = e.clientX;
        cursorPos.y = e.clientY;
        galleryCursor.classList.add("visible");
      }

      const target = e.target.closest("[data-cursor], .work-item, .walk-piece, .atelier-sheet, a, button");
      if (target && (target.hasAttribute("data-cursor") || target.classList.contains("work-item") || target.classList.contains("walk-piece"))) {
        const label = target.getAttribute("data-cursor") || "VIEW";
        cursorLabel.textContent = label;
        galleryCursor.classList.add("has-label");
        galleryCursor.classList.remove("is-link");
      } else if (target && target.classList.contains("atelier-sheet")) {
        cursorLabel.textContent = "DRAG";
        galleryCursor.classList.add("has-label");
        galleryCursor.classList.remove("is-link");
      } else if (target && (target.tagName === "A" || target.tagName === "BUTTON")) {
        galleryCursor.classList.remove("has-label");
        galleryCursor.classList.add("is-link");
      } else {
        galleryCursor.classList.remove("has-label", "is-link");
      }
    });

    document.addEventListener("mouseleave", () => {
      galleryCursor.classList.remove("visible");
      pointer.tx = -999;
      pointer.ty = -999;
    });

    function animateCursor() {
      cursorPos.x += (pointer.tx - cursorPos.x) * 0.2;
      cursorPos.y += (pointer.ty - cursorPos.y) * 0.2;
      galleryCursor.style.left = `${cursorPos.x}px`;
      galleryCursor.style.top = `${cursorPos.y}px`;
      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);
  }

  /* -------------------------------------------------------------
   * 3. Scroll Progress Ink Line & Reveal Choreography
   * ----------------------------------------------------------- */
  function updateScrollLine() {
    if (!scrollFill) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    scrollFill.style.height = `${pct}%`;
  }

  window.addEventListener("scroll", updateScrollLine, { passive: true });
  updateScrollLine();

  let revealObserver = null;
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
  }

  function observeReveals() {
    const els = document.querySelectorAll(".reveal, .work-item");
    if (!revealObserver) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    els.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        revealObserver.observe(el);
      }
    });
  }

  /* -------------------------------------------------------------
   * 4. Featured Hero Stage + WebGL Liquid Ripple Surface (myVWBGa style)
   * ----------------------------------------------------------- */
  const lensCanvas = document.getElementById("heroLensCanvas");
  let updateLensTexture = () => {};

  (function initLiquidSurface() {
    if (!lensCanvas || prefersReducedMotion) return;
    const gl = lensCanvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true });
    if (!gl) return;

    const vsSrc = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision highp float;
      varying vec2 v_uv;
      uniform sampler2D u_tex;
      uniform sampler2D u_waveTex;
      uniform vec2 u_canvasSize;
      uniform vec2 u_imgSize;

      void main() {
        if (u_imgSize.x < 1.0 || u_imgSize.y < 1.0) discard;
        float canvasAspect = u_canvasSize.x / max(1.0, u_canvasSize.y);
        float imgAspect = u_imgSize.x / max(1.0, u_imgSize.y);
        vec2 scale = (canvasAspect > imgAspect)
          ? vec2(imgAspect / canvasAspect, 1.0)
          : vec2(1.0, canvasAspect / imgAspect);
        vec2 outerUv = (v_uv - 0.5) / scale + 0.5;
        if (outerUv.x < 0.0 || outerUv.x > 1.0 || outerUv.y < 0.0 || outerUv.y > 1.0) {
          discard;
        }
        float padX = 0.026;
        float padY = 0.026 * imgAspect;
        vec2 imgUv = (outerUv - vec2(padX, padY)) / vec2(1.0 - 2.0 * padX, 1.0 - 2.0 * padY);
        if (imgUv.x < 0.0 || imgUv.x > 1.0 || imgUv.y < 0.0 || imgUv.y > 1.0) {
          gl_FragColor = vec4(0.945, 0.929, 0.894, 1.0);
          return;
        }

        // Sample 2D wave heightfield gradients (nx, ny, height)
        vec3 w = texture2D(u_waveTex, imgUv).rgb;
        vec2 slope = (w.rg - 0.5) * 2.0;
        vec3 N = normalize(vec3(-slope.x * 3.2, -slope.y * 3.2, 1.0));

        // Liquid surface displacement & subtle micro-dispersion on wave crests
        vec2 dispUv = clamp(imgUv + N.xy * 0.048, 0.002, 0.998);
        vec2 chroma = N.xy * 0.0035;
        float r = texture2D(u_tex, clamp(dispUv + chroma, 0.002, 0.998)).r;
        float g = texture2D(u_tex, dispUv).g;
        float b = texture2D(u_tex, clamp(dispUv - chroma, 0.002, 0.998)).b;
        vec3 base = vec3(r, g, b);

        // Glossy physical liquid sheen (metallic/low-roughness specular highlights)
        vec3 V = vec3(0.0, 0.0, 1.0);
        vec3 L1 = normalize(vec3(0.38, 0.62, 0.72));
        vec3 L2 = normalize(vec3(-0.48, 0.32, 0.82));
        vec3 H1 = normalize(L1 + V);
        vec3 H2 = normalize(L2 + V);

        float spec1 = pow(max(dot(N, H1), 0.0), 46.0);
        float spec2 = pow(max(dot(N, H2), 0.0), 34.0);
        float waveEnergy = clamp(length(slope) * 2.4, 0.0, 1.0);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.2);

        vec3 tint = mix(vec3(1.0), base, 0.52);
        vec3 sheen = tint * (spec1 * 0.78 + spec2 * 0.42) * (0.25 + 0.75 * waveEnergy)
                   + tint * fresnel * waveEnergy * 0.24;

        vec3 col = clamp(base + sheen, 0.0, 1.0);
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // Texture 0: Artwork
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    // Texture 1: 96x96 2D Shallow-Water Wave Grid
    const GW = 96;
    const GH = 96;
    let curr = new Float32Array(GW * GH);
    let prev = new Float32Array(GW * GH);
    const waveBytes = new Uint8Array(GW * GH * 4);
    for (let i = 0; i < GW * GH; i++) {
      waveBytes[i * 4] = 128;
      waveBytes[i * 4 + 1] = 128;
      waveBytes[i * 4 + 2] = 128;
      waveBytes[i * 4 + 3] = 255;
    }

    const waveTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, waveTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uTex = gl.getUniformLocation(prog, "u_tex");
    const uWaveTex = gl.getUniformLocation(prog, "u_waveTex");
    const uCanvasSize = gl.getUniformLocation(prog, "u_canvasSize");
    const uImgSize = gl.getUniformLocation(prog, "u_imgSize");
    gl.uniform1i(uTex, 0);
    gl.uniform1i(uWaveTex, 1);

    let imgW = 0;
    let imgH = 0;
    let lensReady = false;
    let lastIu = null;
    let lastIv = null;

    function injectDrop(iu, iv, radius, strength) {
      if (iu < 0 || iu > 1 || iv < 0 || iv > 1) return;
      const cx = iu * (GW - 1);
      const cy = iv * (GH - 1);
      const r2 = radius * radius;
      const minX = Math.max(1, Math.floor(cx - radius * 2));
      const maxX = Math.min(GW - 2, Math.ceil(cx + radius * 2));
      const minY = Math.max(1, Math.floor(cy - radius * 2));
      const maxY = Math.min(GH - 2, Math.ceil(cy + radius * 2));

      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          const dy = y - cy;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2 * 3.5) {
            curr[y * GW + x] += strength * Math.exp(-d2 / r2);
          }
        }
      }
    }

    function stepWave() {
      for (let y = 1; y < GH - 1; y++) {
        const row = y * GW;
        for (let x = 1; x < GW - 1; x++) {
          const i = row + x;
          let v = (curr[i - 1] + curr[i + 1] + curr[i - GW] + curr[i + GW]) * 0.5 - prev[i];
          v *= 0.972;
          if (v > 1.5) v = 1.5;
          if (v < -1.5) v = -1.5;
          prev[i] = v;
        }
      }
      const tmp = curr;
      curr = prev;
      prev = tmp;

      for (let y = 1; y < GH - 1; y++) {
        const row = y * GW;
        for (let x = 1; x < GW - 1; x++) {
          const i = row + x;
          const dx = (curr[i + 1] - curr[i - 1]) * 0.5;
          const dy = (curr[i + GW] - curr[i - GW]) * 0.5;
          const p4 = i * 4;
          waveBytes[p4] = Math.max(0, Math.min(255, Math.round(128 + dx * 220)));
          waveBytes[p4 + 1] = Math.max(0, Math.min(255, Math.round(128 + dy * 220)));
          waveBytes[p4 + 2] = Math.max(0, Math.min(255, Math.round(128 + curr[i] * 160)));
        }
      }
    }

    function resizeLens() {
      const rect = stageFrame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (lensCanvas.width !== w || lensCanvas.height !== h) {
        lensCanvas.width = w;
        lensCanvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    }

    resizeLens();
    window.addEventListener("resize", resizeLens);

    function uploadTexture(imgEl) {
      if (!imgEl.complete || !imgEl.naturalWidth) return;
      try {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgEl);
        imgW = imgEl.naturalWidth;
        imgH = imgEl.naturalHeight;
        lensReady = true;
        stageFrame.classList.add("lens-active");
        injectDrop(0.5, 0.52, 4.2, -0.45);
      } catch {
        lensReady = false;
        stageFrame.classList.remove("lens-active");
      }
    }

    updateLensTexture = (src) => {
      const loader = new Image();
      loader.onload = () => uploadTexture(loader);
      loader.src = src;
    };

    if (stageImg.complete && stageImg.naturalWidth) {
      uploadTexture(stageImg);
    } else {
      stageImg.addEventListener("load", () => uploadTexture(stageImg), { once: true });
    }

    function clientToImgUv(cx, cy) {
      const rect = stageFrame.getBoundingClientRect();
      if (!rect.width || !rect.height || !imgW || !imgH) return null;
      const sx = (cx - rect.left) / rect.width;
      const sy = 1 - (cy - rect.top) / rect.height;
      const canvasAspect = rect.width / rect.height;
      const imgAspect = imgW / imgH;
      const scaleX = canvasAspect > imgAspect ? imgAspect / canvasAspect : 1.0;
      const scaleY = canvasAspect > imgAspect ? 1.0 : canvasAspect / imgAspect;
      return {
        iu: (sx - 0.5) / scaleX + 0.5,
        iv: (sy - 0.5) / scaleY + 0.5
      };
    }

    function handleWake(cx, cy) {
      const uv = clientToImgUv(cx, cy);
      if (!uv || uv.iu < 0 || uv.iu > 1 || uv.iv < 0 || uv.iv > 1) {
        lastIu = null;
        lastIv = null;
        return;
      }
      if (lastIu === null) {
        injectDrop(uv.iu, uv.iv, 3.0, -0.35);
      } else {
        const dist = Math.hypot(uv.iu - lastIu, uv.iv - lastIv);
        const steps = Math.min(6, Math.max(1, Math.ceil(dist * 32)));
        for (let s = 1; s <= steps; s++) {
          const f = s / steps;
          injectDrop(
            lastIu + (uv.iu - lastIu) * f,
            lastIv + (uv.iv - lastIv) * f,
            2.6,
            -0.22 / Math.sqrt(steps)
          );
        }
      }
      lastIu = uv.iu;
      lastIv = uv.iv;
    }

    stageFrame.addEventListener("mousemove", (e) => handleWake(e.clientX, e.clientY));
    stageFrame.addEventListener("touchmove", (e) => {
      if (e.touches && e.touches[0]) {
        handleWake(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    stageFrame.addEventListener("mouseleave", () => {
      lastIu = null;
      lastIv = null;
    });

    function renderLiquidFrame() {
      if (lensReady) {
        resizeLens();
        stepWave();

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, waveTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GW, GH, 0, gl.RGBA, gl.UNSIGNED_BYTE, waveBytes);

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(uCanvasSize, lensCanvas.width, lensCanvas.height);
        gl.uniform2f(uImgSize, imgW, imgH);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      requestAnimationFrame(renderLiquidFrame);
    }

    requestAnimationFrame(renderLiquidFrame);
  })();

  function getFeaturedWork() {
    const id = FEATURED_IDS[slideIdx];
    return WORKS.find((w) => w.id === id) || WORKS[0];
  }

  function renderStage() {
    const work = getFeaturedWork();
    const copy = work[currentLang];
    if (heroPlateIndex) {
      heroPlateIndex.textContent = `PLATE ${ROMAN[slideIdx]} / V`;
    }

    updateLensTexture(work.image);
    stageImg.style.opacity = "0";
    setTimeout(() => {
      stageImg.removeAttribute("width");
      stageImg.removeAttribute("height");
      stageImg.src = work.image;
      stageImg.alt = `${copy.title} — ${copy.medium}, ${work.year}`;
      stageImg.style.opacity = "1";
    }, 140);

    stageCaption.innerHTML = `
      <span class="sc-title">${copy.title}</span>
      <span class="sc-meta">${copy.medium} · ${work.size} · ${work.year}</span>
    `;

    stageDots.innerHTML = FEATURED_IDS.map((id, i) => `
      <button type="button" class="stage-dot ${i === slideIdx ? "active" : ""}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>
    `).join("");
  }

  function startAutoSlide() {
    stopAutoSlide();
    slideTimer = setInterval(() => {
      slideIdx = (slideIdx + 1) % FEATURED_IDS.length;
      renderStage();
    }, 5500);
  }

  function stopAutoSlide() {
    if (slideTimer) {
      clearInterval(slideTimer);
      slideTimer = null;
    }
  }

  /* -------------------------------------------------------------
   * 5. Four Works Views (Grid, Walk, Index, Atelier)
   * ----------------------------------------------------------- */
  function getFilteredWorks() {
    return currentFilter === "all"
      ? WORKS
      : WORKS.filter((w) => w.category === currentFilter);
  }

  function renderAllViews() {
    const list = getFilteredWorks();

    // 1. Grid View with staggered entrance delay
    worksGrid.innerHTML = list.map((work, i) => {
      const copy = work[currentLang];
      const delay = (i % 3) * 85;
      return `
        <figure class="work-item" data-id="${work.id}" data-cursor="VIEW" style="transition-delay:${delay}ms" tabindex="0" role="button" aria-label="${copy.title} (${copy.medium}, ${work.year})">
          <div class="work-thumb">
            <img src="${work.image}" alt="${copy.title} — ${copy.medium}, ${work.year}" loading="lazy" decoding="async" />
          </div>
          <figcaption class="work-cap">
            <span class="work-title">${copy.title}, ${work.year}</span>
            <span class="work-sub">${copy.medium} · ${work.size} · Ed. ${work.edition}</span>
          </figcaption>
        </figure>
      `;
    }).join("");

    // 2. Horizontal Emakimono Walk View
    walkTrack.innerHTML = list.map((work) => {
      const copy = work[currentLang];
      return `
        <figure class="walk-piece" data-id="${work.id}" data-cursor="VIEW" tabindex="0" role="button">
          <img src="${work.image}" alt="${copy.title} — ${copy.medium}, ${work.year}" loading="lazy" />
          <figcaption>
            <span class="work-title">${copy.title}, ${work.year}</span>
            <span class="work-sub">${copy.medium} · ${work.size} · Ed. ${work.edition}</span>
          </figcaption>
        </figure>
      `;
    }).join("");

    // 3. Curatorial Index View
    indexList.innerHTML = list.map((work) => {
      const copy = work[currentLang];
      return `
        <div class="index-row" data-id="${work.id}" tabindex="0" role="button">
          <span class="ir-year">${work.year}</span>
          <span class="ir-title">${copy.title}</span>
          <span class="ir-med">${copy.medium}</span>
          <span class="ir-size">${work.size}</span>
          <span class="ir-ed">${work.edition}</span>
        </div>
      `;
    }).join("");

    if (list.length > 0) {
      updateIndexPreview(list[0]);
    }

    // 4. Interactive Atelier Studio Floor
    renderAtelier(list);
    observeReveals();
  }

  function updateIndexPreview(work) {
    const copy = work[currentLang];
    indexPreviewImg.removeAttribute("width");
    indexPreviewImg.removeAttribute("height");
    indexPreviewImg.src = work.image;
    indexPreviewImg.alt = copy.title;
    indexPreviewCap.textContent = `${copy.title} (${work.year}) — ${copy.medium}, ${work.size}`;
  }

  function renderAtelier(list) {
    const bw = atelierBoard.clientWidth || 1000;
    const bh = atelierBoard.clientHeight || 660;
    const cols = bw < 640 ? 3 : 5;
    topZ = 10;

    atelierBoard.innerHTML = list.map((work, i) => {
      const copy = work[currentLang];
      const baseW = bw < 640 ? 112 : 165;
      const scaleFactor = work.wIn >= 30 ? 1.18 : work.wIn <= 11 ? 0.85 : 1.0;
      const width = Math.round(baseW * scaleFactor);

      const col = i % cols;
      const row = Math.floor(i / cols);
      const cellW = (bw - width - 32) / Math.max(1, cols - 1);
      const rowsTotal = Math.ceil(list.length / cols);
      const cellH = (bh - 220) / Math.max(1, rowsTotal - 1);

      const jitterX = ((i * 37) % 36) - 18;
      const jitterY = ((i * 53) % 34) - 17;
      const x = Math.max(14, Math.min(bw - width - 14, Math.round(16 + col * cellW + jitterX)));
      const y = Math.max(14, Math.min(bh - 190, Math.round(18 + row * cellH + jitterY)));
      const tilt = (((i * 7) % 7) - 3) * 0.7;

      return `
        <figure class="atelier-sheet" data-id="${work.id}" data-tilt="${tilt}" style="left:${x}px; top:${y}px; width:${width}px; z-index:${i + 1}; transform:rotate(${tilt}deg);">
          <img src="${work.image}" alt="${copy.title}" loading="lazy" />
          <figcaption>${copy.title}, ${work.year}</figcaption>
        </figure>
      `;
    }).join("");
  }

  // Draggable Atelier velocity-tilt physics
  let dragState = null;

  atelierBoard.addEventListener("pointerdown", (e) => {
    const sheet = e.target.closest(".atelier-sheet");
    if (!sheet) return;
    sheet.setPointerCapture(e.pointerId);
    topZ += 1;
    sheet.style.zIndex = String(topZ);
    sheet.classList.add("dragging");

    dragState = {
      sheet,
      id: sheet.dataset.id,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      origLeft: parseFloat(sheet.style.left) || 0,
      origTop: parseFloat(sheet.style.top) || 0,
      baseTilt: parseFloat(sheet.dataset.tilt) || 0,
      moved: false
    };
  });

  atelierBoard.addEventListener("pointermove", (e) => {
    if (!dragState) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    const vx = e.clientX - dragState.lastX;
    dragState.lastX = e.clientX;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      dragState.moved = true;
    }
    const maxL = atelierBoard.clientWidth - dragState.sheet.offsetWidth - 8;
    const maxT = atelierBoard.clientHeight - dragState.sheet.offsetHeight - 8;
    const nextL = Math.max(8, Math.min(maxL, dragState.origLeft + dx));
    const nextT = Math.max(8, Math.min(maxT, dragState.origTop + dy));
    const dynamicTilt = Math.max(-8, Math.min(8, dragState.baseTilt + vx * 0.35));

    dragState.sheet.style.left = `${nextL}px`;
    dragState.sheet.style.top = `${nextT}px`;
    dragState.sheet.style.transform = `rotate(${dynamicTilt}deg) scale(1.03)`;
  });

  function endAtelierDrag() {
    if (!dragState) return;
    dragState.sheet.classList.remove("dragging");
    dragState.sheet.style.transform = `rotate(${dragState.baseTilt}deg)`;
    const wasClick = !dragState.moved;
    const id = dragState.id;
    dragState = null;
    if (wasClick) openLightbox(id);
  }

  atelierBoard.addEventListener("pointerup", endAtelierDrag);
  atelierBoard.addEventListener("pointercancel", endAtelierDrag);

  document.getElementById("atelierReset").addEventListener("click", () => {
    renderAtelier(getFilteredWorks());
  });

  // View Switcher
  function setActiveView(view) {
    currentView = view;
    document.querySelectorAll(".view-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === view);
    });
    worksGrid.hidden = view !== "grid";
    walkView.hidden = view !== "walk";
    indexView.hidden = view !== "index";
    atelierView.hidden = view !== "atelier";

    if (view === "atelier") {
      renderAtelier(getFilteredWorks());
    } else if (view === "grid") {
      observeReveals();
    }
  }

  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => setActiveView(btn.dataset.view));
  });

  // Horizontal Walk scroll helpers
  document.getElementById("walkPrev").addEventListener("click", () => {
    walkTrack.scrollBy({ left: -460, behavior: "smooth" });
  });
  document.getElementById("walkNext").addEventListener("click", () => {
    walkTrack.scrollBy({ left: 460, behavior: "smooth" });
  });

  let walkDrag = null;
  walkTrack.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    walkDrag = { x: e.clientX, sl: walkTrack.scrollLeft, moved: false };
  });
  walkTrack.addEventListener("pointermove", (e) => {
    if (!walkDrag) return;
    const dx = e.clientX - walkDrag.x;
    if (Math.abs(dx) > 6) walkDrag.moved = true;
    walkTrack.scrollLeft = walkDrag.sl - dx;
  });
  walkTrack.addEventListener("pointerup", () => {
    setTimeout(() => { walkDrag = null; }, 0);
  });

  walkTrack.addEventListener("click", (e) => {
    if (walkDrag && walkDrag.moved) return;
    const piece = e.target.closest(".walk-piece");
    if (piece) openLightbox(piece.dataset.id);
  });

  /* -------------------------------------------------------------
   * 6. Lightbox + True-Scale View in Room
   * ----------------------------------------------------------- */
  function resetZoom() {
    lbMedia.classList.remove("zoomed");
    lbImg.style.transformOrigin = "center center";
    lbZoomTip.textContent = I18N[currentLang]["lb.zoomHint"];
  }

  function renderRoomScale(work) {
    const wallW = roomWall.clientWidth || lbRoom.clientWidth || 640;
    const wallH = roomWall.clientHeight || 360;

    // Below frame: floor (72px) + bench (37px) + gap (22px) + top clearance (24px)
    const availH = Math.max(140, wallH - 155);
    const maxBenchByWidth = Math.min(240, wallW * 0.45);
    const pxPerIn = Math.max(1.4, Math.min(maxBenchByWidth / 72, availH / 76));

    const benchPx = Math.round(72 * pxPerIn);
    const wPx = Math.round(work.wIn * pxPerIn);
    const hPx = Math.round(work.hIn * pxPerIn);

    roomBench.style.width = `${benchPx}px`;
    roomFrame.style.width = `${wPx}px`;
    roomFrame.style.height = `${hPx}px`;
    roomImg.removeAttribute("width");
    roomImg.removeAttribute("height");
    roomImg.src = work.image;
    roomImg.alt = `${work[currentLang].title} in gallery room`;

    const nums = work.size.match(/[\d.]+/g) || [work.wIn, work.hIn];
    const cmStr = nums.map((n) => Math.round(parseFloat(n) * 2.54)).join(" × ");
    const scaleNotes = {
      jp: `実寸スケール目安：${work.size}（約 ${cmStr} cm）／ベンチ幅 183 cm 基準`,
      fr: `Aperçu à l'échelle réelle : ${work.size} (env. ${cmStr} cm) au-dessus d'un banc de galerie de 183 cm`,
      it: `Anteprima in scala reale: ${work.size} (circa ${cmStr} cm) sopra una panca da galleria di 183 cm`,
      en: `True-to-scale wall preview: ${work.size} (${cmStr} cm) above a 72 in (183 cm) gallery bench`
    };
    roomScaleNote.textContent = scaleNotes[currentLang] || scaleNotes.en;
  }

  window.addEventListener("resize", () => {
    if (!lightbox.hidden && lbMode === "room") {
      const list = getFilteredWorks();
      if (list[lbIndex]) renderRoomScale(list[lbIndex]);
    }
  });

  function setLightboxMode(mode) {
    lbMode = mode;
    document.querySelectorAll(".lb-mode-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.lbmode === mode);
    });
    lbMedia.hidden = mode !== "sheet";
    lbRoom.hidden = mode !== "room";
    if (mode === "room") {
      const list = getFilteredWorks();
      if (list[lbIndex]) renderRoomScale(list[lbIndex]);
    }
  }

  function renderLightbox() {
    const list = getFilteredWorks();
    if (!list.length) return;
    if (lbIndex < 0) lbIndex = list.length - 1;
    if (lbIndex >= list.length) lbIndex = 0;

    const work = list[lbIndex];
    const copy = work[currentLang];

    resetZoom();
    lbImg.removeAttribute("width");
    lbImg.removeAttribute("height");
    lbImg.src = work.image;
    lbImg.alt = `${copy.title} — ${copy.medium}`;
    const editionLabel = currentLang === "fr"
      ? "Édition"
      : currentLang === "it"
        ? "Edizione"
        : currentLang === "jp"
          ? "エディション"
          : "Edition";
    lbTitle.textContent = `${copy.title}, ${work.year}`;
    lbMeta.textContent = `${copy.medium} · ${work.size} · ${editionLabel} ${work.edition}`;
    lbDesc.textContent = copy.note;
    lbCount.textContent = `${lbIndex + 1} / ${list.length}`;

    if (lbMode === "room") {
      renderRoomScale(work);
    }
  }

  function openLightbox(workId) {
    let list = getFilteredWorks();
    let idx = list.findIndex((w) => w.id === workId);
    if (idx === -1) {
      currentFilter = "all";
      document.querySelectorAll(".med-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.filter === "all");
      });
      renderAllViews();
      list = WORKS;
      idx = WORKS.findIndex((w) => w.id === workId);
    }
    lbIndex = Math.max(0, idx);
    setLightboxMode("sheet");
    renderLightbox();
    lightbox.hidden = false;
    document.documentElement.classList.add("lb-open");
    document.body.classList.add("lb-open");
    stopAutoSlide();
  }

  function closeLightbox() {
    resetZoom();
    lightbox.hidden = true;
    document.documentElement.classList.remove("lb-open");
    document.body.classList.remove("lb-open");
    startAutoSlide();
  }

  /* -------------------------------------------------------------
   * 7. Theme & Language
   * ----------------------------------------------------------- */
  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    const themeMeta = document.getElementById("themeColorMeta");
    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "nocturne" ? "#10100f" : "#faf7f0");
    }
    try {
      localStorage.setItem("hp_gallery_theme", theme);
    } catch {}
    const key = theme === "daylight" ? "theme.nocturne" : "theme.daylight";
    themeLabel.setAttribute("data-i18n", key);
    themeLabel.textContent = I18N[currentLang][key];
  }

  document.getElementById("themeToggle").addEventListener("click", () => {
    applyTheme(currentTheme === "daylight" ? "nocturne" : "daylight");
  });

  function applyLanguage(lang) {
    const normalized = lang === "ja" ? "jp" : lang;
    currentLang = I18N[normalized] ? normalized : "en";
    const htmlLangMap = { en: "en", fr: "fr", it: "it", jp: "ja" };
    const titleMap = {
      en: "Hrishita Paul — Printmaker | Woodcut, Collagraph & Mokuhanga",
      fr: "Hrishita Paul — Artiste Graveuse | Xylogravure & Mokuhanga",
      it: "Hrishita Paul — Artista Incisora | Xilografia & Mokuhanga",
      jp: "リシタ・ポール（Hrishita Paul）— 版画家・プリントメイカー"
    };
    document.documentElement.lang = htmlLangMap[currentLang] || "en";
    document.title = titleMap[currentLang] || titleMap.en;
    try {
      localStorage.setItem("hp_gallery_lang", currentLang);
    } catch {}
    const dict = I18N[currentLang];

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll(".lang-btn").forEach((b) => {
      const active = b.dataset.lang === currentLang;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });

    renderStage();
    renderAllViews();
    if (!lightbox.hidden) renderLightbox();
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    if (btn.tagName === "A") {
      btn.addEventListener("click", () => {
        try {
          localStorage.setItem("hp_gallery_lang", btn.dataset.lang);
        } catch {}
      });
    } else {
      btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
    }
  });

  // Hero stage controls
  document.getElementById("stagePrev").addEventListener("click", () => {
    slideIdx = (slideIdx - 1 + FEATURED_IDS.length) % FEATURED_IDS.length;
    renderStage();
    startAutoSlide();
  });

  document.getElementById("stageNext").addEventListener("click", () => {
    slideIdx = (slideIdx + 1) % FEATURED_IDS.length;
    renderStage();
    startAutoSlide();
  });

  stageDots.addEventListener("click", (e) => {
    const dot = e.target.closest(".stage-dot");
    if (!dot) return;
    slideIdx = Number(dot.dataset.slide);
    renderStage();
    startAutoSlide();
  });

  stageFrame.addEventListener("click", () => {
    openLightbox(FEATURED_IDS[slideIdx]);
  });

  stageFrame.addEventListener("mouseenter", stopAutoSlide);
  stageFrame.addEventListener("mouseleave", () => {
    if (lightbox.hidden) startAutoSlide();
  });

  // Medium filter buttons
  document.querySelectorAll(".med-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      document.querySelectorAll(".med-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderAllViews();
    });
  });

  // Grid & Index events
  worksGrid.addEventListener("click", (e) => {
    const item = e.target.closest(".work-item");
    if (item) openLightbox(item.dataset.id);
  });

  worksGrid.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const item = e.target.closest(".work-item");
      if (item) {
        e.preventDefault();
        openLightbox(item.dataset.id);
      }
    }
  });

  indexList.addEventListener("mouseover", (e) => {
    const row = e.target.closest(".index-row");
    if (!row) return;
    const work = WORKS.find((w) => w.id === row.dataset.id);
    if (work) updateIndexPreview(work);
  });

  indexList.addEventListener("click", (e) => {
    const row = e.target.closest(".index-row");
    if (row) openLightbox(row.dataset.id);
  });

  // Lightbox Mode & Zoom events
  document.querySelectorAll(".lb-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLightboxMode(btn.dataset.lbmode));
  });

  let lbPanState = null;
  let suppressNextLbClick = false;

  function updateLbZoomOrigin(cx, cy) {
    const rect = lbMedia.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((cx - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((cy - rect.top) / rect.height) * 100));
    lbImg.style.transformOrigin = `${x}% ${y}%`;
  }

  lbMedia.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" || !lbMedia.classList.contains("zoomed")) return;
    lbPanState = { startX: e.clientX, startY: e.clientY, moved: false };
    lbMedia.setPointerCapture(e.pointerId);
  });

  lbMedia.addEventListener("pointermove", (e) => {
    if (!lbPanState || !lbMedia.classList.contains("zoomed")) return;
    if (Math.hypot(e.clientX - lbPanState.startX, e.clientY - lbPanState.startY) > 6) {
      lbPanState.moved = true;
    }
    if (lbPanState.moved) updateLbZoomOrigin(e.clientX, e.clientY);
  });

  function endLbTouchPan() {
    if (!lbPanState) return;
    if (lbPanState.moved) {
      suppressNextLbClick = true;
      setTimeout(() => {
        suppressNextLbClick = false;
      }, 350);
    }
    lbPanState = null;
  }

  lbMedia.addEventListener("pointerup", endLbTouchPan);
  lbMedia.addEventListener("pointercancel", endLbTouchPan);

  lbMedia.addEventListener("click", (e) => {
    if (suppressNextLbClick) {
      suppressNextLbClick = false;
      return;
    }
    const zoomed = lbMedia.classList.toggle("zoomed");
    if (zoomed) {
      updateLbZoomOrigin(e.clientX, e.clientY);
      lbZoomTip.textContent = I18N[currentLang]["lb.zoomOut"];
    } else {
      resetZoom();
    }
  });

  lbMedia.addEventListener("mousemove", (e) => {
    if (!lbMedia.classList.contains("zoomed")) return;
    updateLbZoomOrigin(e.clientX, e.clientY);
  });

  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  document.getElementById("lbBackdrop").addEventListener("click", closeLightbox);
  document.getElementById("lbPrev").addEventListener("click", () => {
    lbIndex -= 1;
    renderLightbox();
  });
  document.getElementById("lbNext").addEventListener("click", () => {
    lbIndex += 1;
    renderLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") {
      lbIndex -= 1;
      renderLightbox();
    }
    if (e.key === "ArrowRight") {
      lbIndex += 1;
      renderLightbox();
    }
  });

  // Mobile nav
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");
  function closeMobileNav() {
    siteNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
  navToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = siteNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  siteNav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", closeMobileNav);
  });
  document.addEventListener("click", (e) => {
    if (siteNav.classList.contains("open") && !siteNav.contains(e.target) && !navToggle.contains(e.target)) {
      closeMobileNav();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && siteNav.classList.contains("open")) {
      closeMobileNav();
    }
  });

  // Init saved theme & optional ?lang=jp query parameter
  try {
    const saved = localStorage.getItem("hp_gallery_theme");
    if (saved === "nocturne" || saved === "daylight") {
      applyTheme(saved);
    }
  } catch {}

  const rawUrlLang = (new URLSearchParams(window.location.search).get("lang") || "").toLowerCase();
  const urlLang = rawUrlLang === "ja" ? "jp" : rawUrlLang;
  const pageLang = PAGE_LANG === "ja" ? "jp" : PAGE_LANG;
  const initialLang = I18N[urlLang] ? urlLang : I18N[pageLang] ? pageLang : "en";
  currentLang = initialLang;
  if (I18N[urlLang] && urlLang !== pageLang) {
    applyLanguage(urlLang);
  } else {
    renderStage();
    renderAllViews();
  }
  observeReveals();
  startAutoSlide();
})();
