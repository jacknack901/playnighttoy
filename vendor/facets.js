/* 商品分類規則：從商品名稱認出「作品、品項、廠商」。
   要加作品或別名，照格式加一行即可；沒有商品的項目不會顯示。 */
(function () {
  'use strict';
  // 顯示名稱|別名|別名…（比對時不分大小寫，也會比對顯示名稱）
  var WORKS = [
    '寶可夢|pokemon|pokémon|pok é mon|ポケモン|ポケピース|モンコレ|モンポケ|ピカチュウ|皮卡丘|プラコロ|サガラ|もちもの|ポケカ|傑尼龜|妙蛙種子|小火龍|伊布|小智|莉莉艾|耿鬼|噴火龍',
    'LoveLive!|lovelive|love live|蓮之空|虹咲|ラブライブ', '偶像大師|アイドルマスター|sidem|學園偶像', 'BanG Dream!|bang dream|バンドリ', '初音未來|初音|鏡音|巡音|重音teto|弱音|亞北|kaito|雪未來|賽車未來|世界計畫|piapro',
    '航海王|海賊王|one piece|ワンピース|草帽團|onepiece', '七龍珠|龍珠|dragon ball|ドラゴンボール', '咒術迴戰|咒迴|呪術廻戦', '排球少年|ハイキュー', '我的英雄學院|ヒーローアカデミア|我英', '坂本日常|sakamoto days', '膽大黨|ダンダダン', '我推的孩子|推しの子', '鬼滅之刃|鬼滅の刃|鬼滅', '進擊的巨人|進撃の巨人', '藍色監獄|ブルーロック', '鑽石王牌|ダイヤのa', '東京卍復仇者|東京復仇者',
    '新石紀|dr.stone', '文豪野犬|文豪汪|文豪ストレイドッグス', '家庭教師', '閃電十一人|イナズマイレブン', '名偵探柯南|柯南|名探偵コナン', '火影忍者|博人傳|ナルト|naruto', '銀魂|ぎんたま', '獵人HUNTER|獵人西索|貪婪之島|hunter×hunter|hunterxhunter|ハンター×ハンター', '死神BLEACH|bleach|ブリーチ', '獵魔士|巫師3', '電鋸人|鏈鋸人|チェンソーマン', '葬送的芙莉蓮|芙莉蓮|フリーレン',
    '藥師少女的獨語|藥師少女|藥屋少女|薬屋のひとりごと', '莉可麗絲|lycoris', '孤獨搖滾|ぼっち・ざ・ろっく|ぼっちざろっく', '轉生史萊姆|關於我轉生變成史萊姆|利姆路|転生したらスライム|転スラ', 'Re:從零開始|re:zero|從零開始的異世界|愛蜜莉雅', '無職轉生|無職転生', '刀劍神域|sao |ソードアート', '狼與香辛料|赫蘿|狼と香辛料', '幼女戰記|幼女戦記', '為美好的世界獻上祝福|為美好的世界|この素晴らしい世界|このすば',
    '紫羅蘭永恆花園|ヴァイオレット・エヴァーガーデン', '吹響吧！上低音號|上低音號', '戀上換裝娃娃|戀上換裝|着せ恋|着せ替え人形は恋', '艾莉同學|鄰座艾莉', '隔壁的天使|お隣の天使', '出租女友', '五等分的新娘|五等分', '義呆利', '遊戲人生', '終結的熾天使', '魔法少女小圓', '庫洛魔法使|庫洛米魔法使|カードキャプター|cardcaptor', '美少女戰士|セーラームーン|sailor moon', '新世紀福音戰士|福音戰士|ヱヴァンゲリヲン|エヴァンゲリオン|evangelion', '黃金拼圖', '桃源暗鬼', '婚姻毒素', '防風少年|wind breaker', '灌籃高手|スラムダンク|slam dunk', '影子籃球員|黒子のバスケ', '網球王子|テニスの王子様', '輝夜姬|超時空輝耀姬', '搖曳露營|ゆるキャン', '間諜家家酒|スパイファミリー|spy×family|spy x family', '勇氣爆發', '無頭騎士異聞錄', '天官賜福', '魔道祖師', '銀河英雄傳說', '銀河特急', '魔法騎士雷阿斯', '蠟筆小新|クレヨンしんちゃん', '哆啦A夢|哆啦a夢|doraemon|ドラえもん', '數碼寶貝|デジモン|digimon', '星靈感應', '混沌思緒諾亞', 'PSYREN', '惡魔人', '日本三國', '冰之城牆', '莫恩加塔的魔法師',
    '超人力霸王|奧特曼|ultraman|ウルトラマン', '假面騎士|仮面ライダー|kamen rider', '哥吉拉|godzilla|mogera|ゴジラ', '機動戰士鋼彈|鋼彈|gundam|ガンダム|機動戦士', 'ZOIDS', '變形金剛|transformers|トランスフォーマー', '戰鬥陀螺|beyblade|ベイブレード', '遊戲王|zexal|巨神兵|翼神龍|yugioh|yu-gi-oh|遊戯王',
    '原神', '崩壞：星穹鐵道|星穹鐵道|スターレイル', '崩壞3rd|崩壞3', '絕區零|ゼンレスゾーンゼロ', '鳴潮|wuthering waves', '明日方舟|arknights|アークナイツ', '蔚藍檔案|ブルーアーカイブ|blue archive', '勝利女神：妮姬|勝利女神|妮姬|nikke', '賽馬娘|馬娘|ウマ娘', '碧藍航線|アズールレーン', '碧藍幻想|グランブルーファンタジー', '棕色塵埃', '邊獄公司', 'Fate|fgo', '東方Project|東方project', '刀劍亂舞|刀剣乱舞', '千銃士', 'Stella Sora', '活俠傳',
    '最終幻想|final fantasy|ファイナルファンタジー', '尼爾：自動人形|尼爾:|尼爾：', '女神異聞錄|ペルソナ', '惡靈古堡|biohazard|バイオハザード', '魔物獵人|monster hunter|モンスターハンター|モンハン', '艾爾登法環', '潛水員戴夫', '空洞騎士', '心跳文學社', '楓之谷', '洛克人|ロックマン', '星之卡比|カービィ|kirby', '瑪利歐|mario|マリオ', '薩爾達|zelda|ゼルダ', '斯普拉遁|漆彈大作戰|スプラトゥーン|splatoon', '塔麻可吉|塔麻歌子|たまごっち|tamagotchi', '吉伊卡哇|chiikawa|ちいかわ', '三麗鷗|sanrio|大耳狗|酷洛米|布丁狗|美樂蒂|hello kitty|雙星仙子|サンリオ|ハローキティ|シナモロール|クロミちゃん|マイメロディ|ポムポムプリン', '角落小夥伴|すみっコぐらし|すみっこぐらし', '史努比|snoopy|スヌーピー', '迪士尼|disney|ディズニー|唐老鴨|玩具總動員|腦筋急轉彎', '漫威|marvel|蜘蛛人', '東京喵喵', '反叛的魯路修|魯路修|コードギアス', '涼宮春日|涼宮ハルヒ', '向日葵馬戲團', '月姬・魔法使之夜|月姬|魔法使之夜', 'WHITE ALBUM', '別對映像研出手', '百日戰記', '邂逅命定之人', '棺材、旅人、怪蝙蝠', '歌衣Meika', 'GA 藝術科美術設計班', '校園大萌主', 'Charisma', '躍動青春', '烏菈菈迷路帖', '百瀨同學', '13歲女演員的情書', '彈千', '新世界狂歡', 'Who howls at night?', '與妳相戀', '暗部共生少女', '槍彈辯駁', '黃金神威|ゴールデンカムイ', '英雄聯盟', '頭文字D', '快打旋風|ストリートファイター|street fighter', '海綿寶寶|スポンジ・ボブ|spongebob', '第一神拳', '真珠美人魚', 'MF文庫J', 'SHINE POST',
    'hololive|ホロライブ', 'OVERLORD|オーバーロード|不死者之王', '小魔女DoReMi|おジャ魔女|doremi', '小小兵|ミニオンズ|minions', '米飛兔|miffy|ミッフィー', '烙印勇士|ベルセルク|berserk', '吉卜力|宮崎駿|魔法公主|龍貓|神隱少女|霍爾|天空之城|ジブリ', '光之美少女|プリキュア|precure', '一拳超人|ワンパンマン', 'JOJO的奇妙冒險|jojo|ジョジョ', '彈丸論破|ダンガンロンパ'
  ];
  // 品項：由上往下，第一個符合的算數
  var KINDS = [
    ['黏土人・figma', /黏土人|黏土娃|figma|nendoroid/i], ['組裝模型', /^(hasegawa|platz|tomytec|kato) |moderoid|plamax|組裝|プラモ|kadopla|hexa gear|littlearmory/i], ['比例模型', /1\/\d+|pvc|pop up parade|scale|figuarts|完成品|雕像|公仔|景品|figure|軟膠/i],
    ['卡牌與卡具', /カードゲーム|デッキ|卡牌|補充包|卡套|集換式|プレイマット|スリーブ|tcg/i],
    ['抱枕・寢具', /抱枕|毛毯|枕|被套|ブランケット|クッション/i], ['玩偶', /玩偶|ぬいぐるみ|絨毛|kuripan|chocopuni|布偶|マスコット|nui|もっちり/i],
    ['立牌', /立牌|アクリルスタンド|acrylic stand|壓克力磚/i], ['徽章', /徽章|バッジ|胸章/i], ['鑰匙圈・吊飾', /鑰匙|吊飾|吊墜|キーホルダー|チャーム|キーチェーン|掛飾|手機鏈/i],
    ['服飾配件', /t恤|t\/c|シャツ|襯衫|夾克|頸掛帶|保護套|連帽|外套|上衣|帽|襪|包|ポーチ|袋|バッグ|領帶|髮夾|瀏海夾|戒指|項鍊|ソックス|パーカー|半袖|長袖|眼鏡|メガネ|手錶/i],
    ['杯盤・生活用品', /杯|毛巾|タオル|盤|碗|筷|傘|マグ|便當|水壺|餐具|香水|蠟燭|時鐘|ボトル/i], ['掛軸・海報', /掛軸|海報|畫布|タペストリー|ポスター|複製原|色紙|畫板|畫框/i],
    ['文具・紙品', /l夾|定規|ジェットストリーム|證件套|文件夾|貼紙|明信片|筆|便條|紙|ファイル|ノート|シール|ステッカー|寫真|相片|相卡|卡片|小卡|透卡|壓克力卡|桌墊|滑鼠墊|橡皮擦|日曆|月曆|年曆|膠帶|書|えんぴつ|メモ/i],
    ['拼圖・積木', /拼圖|積木|パズル|樂高/i], ['盒玩・一中盒', /盒玩|一中盒|全\d+種|食玩|盲盒/i]
  ];
  // 廠商：看商品名稱開頭。「顯示名稱|別名」
  var MAKERS = ['COSPA', 'Medicos', 'GSC|good smile|goodsmile', 'KADOKAWA', 'Edith', 'MOVIC', 'TEAM Entertainment|team ent', 'Azumaker', 'Luface', 'Parflette', 'Playful Mind Company|playful mind', 'HASEGAWA', 'A3', 'CRUX', 'Bushiroad', 'DMM', 'PROOF', 'Atfes', 'Coly', 'SQUARE ENIX', 'KOTOBUKIYA|壽屋', 'Furyu', 'CAPCOM', 'TOMYTEC', 'Algernon', 'Twincre', 'Lushnext', 'BANPRESTO', 'BANDAI', 'Takara Tomy|takaratomy|takara tomy', 'BellFine', 'PLATZ', 'Myethos', 'Ensky', 'Granup', 'SK JAPAN', 'FUJIMI', 'SEGA', 'TAITO', 'MEGAHOUSE', 'D-techno', 'Anique', 'Sync Innovation', 'NEOWIZ', 'P2C', 'Hobby Stock', 'Penguin Parade', 'KATO', 'Yomiuri', 'Avengerz', 'Cygames', 'TOHO', 'Sentinel', 'APEX', 'QuesQ', 'Kenelephant', 'Philter|pilter', 'ALTER', 'FREEing', 'UNION CREATIVE', 'Phat!', 'Max Factory', 'Threezero', 'F-toys', 'AliceGlint', 'BecomeTrue', 'GNFTOYZ', 'JINART', 'SO-ZO', 'Culture Entertainment', 'Anicraft', 'Morimotosangyo', '研達'];
  var CENTER = /pokemoncenter-online\.com|pok[eé]mon\s*center|寶可夢中心/i;
  var NO_END = /寶可夢|pok[eé]mon|ポケモン|淘寶|淘宝|taobao/i;

  /* 商品分類：看品名判斷。後端 Code.gs 的 shopCategoryV281270_ 是同一套規則，要改就兩邊一起改。 */
  function shopCategory(name, current, tags) {
    const s = String(name || '').normalize('NFKC'), cur = String(current || ''), has = function (r) { return r.test(s); };
    if (/分類固定/.test(String(tags || ''))) return cur === '其他' || !cur ? '娃娃' : cur;
    if (/^(GK|寶可夢中心|陀螺|逆轉金幣)$/.test(cur)) return cur;
    if (has(/一番賞|一番くじ|ichiban\s*kuji/i)) return '一番賞';
    if (has(/戰鬥陀螺|爆旋陀螺|BEYBLADE|ベイブレード/i) && !has(/壓克力|立牌|徽章|貼紙|吊飾|T恤/) || /^\s*陀螺/.test(s)) return '陀螺';
    if (has(/逆轉\s*(金幣|硬幣|幣)|逆轉\s*Bariba|逆転\s*(コイン|バリバリ|Bariba)|バリバリバース|バリバコイン|Bariba\s*(ri|硬幣|coin)/i)) return '逆轉金幣';
    if (has(/扭蛋|轉蛋|ガシャポン|ガチャ(?!ピン)|gashapon|capsule\s*toy/i)) return '扭蛋';
    if (has(/TCG|集換式|卡牌遊戲|カードゲーム|補充包|擴充包|預組|起始牌組|構築牌組|牌套|牌盒|卡牌墊|デッキ(シールド|ケース)|スリーブ|プレイマット|ダメカン|booster|寶可夢卡牌/i) && !has(/玩偶|公仔/)) return '卡牌';
    const box = has(/一中盒|盲盒|盒玩|盲抽|食玩|POP\s?MART|泡泡瑪特|blind\s*box|ブラインド|(\d+\s*(個|入|PCS)|整)\s*\/?\s*一?(中盒|組\s*[((]?隨機)/i) || has(/隨機/) && has(/盒|\d+\s*個一組/);
    const plush = has(/絨毛|趴娃|娃娃|玩偶|布偶|抱偶|毛絨|ぬいぐるみ|マスコット|もふ|ぬいコレ|petadoll|東方Project 迷你款|Pokémon fit|Chibi玩偶|MOCHIPICO|MOFU|KYURUMARU|Fluffy Puffy|plush/i) && !has(/戀上換裝|娃娃(機|屋|衣|服|包|收納|支架)|娃衣|娃包|痛包|黏土娃|玩偶(服|衣|包|收納)|ポーチ|リュック|バッグ|ポシェット|收納包|化妝包|小包|背包|拖鞋|スリッパ|ブランケット|毯|貼紙|徽章|立牌|明信片|L夾|T恤|指偶|壓克力|公仔/i);
    if (box) return '盲盒';
    if (plush) return '娃娃';
    if (has(/\bZOIDS\b|KATO|HASEGAWA|FUJIMI|AOSHIMA|PLAMAX|Dioramansion|創彩少女庭園|六角機牙|阿爾卡納蒂亞|TOMYTEC|PLATZ|POP RACE|TOMICA|多美小汽車|MINI\s?GT|INNO64|HobbyJapan 1\/|PLAMATEA|MODEROID|組裝模型|模型套件|KOTOBUKIYA [A-Z]{2}\d{3}|塑膠模型|拼裝|プラモ|(^|[^A-Z])(HG|MG|RG|PG|SD)(UC|CE|BF)?\s*1\/|鋼彈模型|1\/(12|18|24|32|35|43|48|60|64|72|76|80|87|100|144|150|160|200|220|350|700)(?!\d)/i) && !has(/壓克力|立牌|貼紙|徽章|T恤|PVC|可動|鑰匙圈/)) return '模型';
    // 看得出來是用品、紙類、壓克力、服飾的，一律周邊
    const goods = has(/壓克力|アクリル|立牌|スタンド|徽章|胸章|缶バッジ|吊飾|鑰匙|キーホルダー|キーチェーン|掛件|掛飾|貼紙|ステッカー|シール|磁鐵|マグネット|L夾|文件夾|資料夾|ファイル|色紙|複製(簽名|原)|海報|掛軸|掛布|畫板|畫框|明信片|ポストカード|相片|相卡|透卡|拍立得|收藏卡|風卡|票根|卡套|卡包|卡夾|證件|記事|筆|ペン|えんぴつ|ノート|メモ|便條|便籤|文具|書籤|悠遊卡|紙膠帶|膠帶|印章|桌墊|滑鼠墊|杯|マグ|タンブラー|水壺|ボトル|餐|碗|盤|筷|毛巾|タオル|手帕|ハンカチ|T恤|Tシャツ|帽|キャップ|外套|連帽|襪|ソックス|髮(帶|圈|夾)|圍裙|睡衣|戒指|リング|耳環|ピアス|項鍊|ネックレス|手環|手鍊|手錶|包包|背包|後背包|托特|收納|袋|ポーチ|リュック|バッグ|バック|皮夾|錢包|サイフ|ケース|傘|抱枕|クッション|毯|ブランケット|拖鞋|時鐘|(室內|檯|夜|計|Logo|掛)燈|ライト|拼圖|片 My Pok|ピース|摺紙|鍵帽|手機|月曆|カレンダー|雜誌|畫冊|設定集|圖鑑|CD|香水|積木|ナノブロック|文庫|指偶|紀念套票|人形立|面具|扇|鏡|ミラー|扣環|カラビナ|プレート|グッズ/i);
    const scale = has(/PVC|黏土人|ねんどろいど|Nendoroid|figma|S\.?H\.?\s?(Figuarts|MonsterArts)|POP UP PARADE|P\.O\.P|F:NEX|1\/(3(\.5)?|4|5|6|7|8|9|10)(?!\d)|Be@rbrick|BE@RBRICK|Harmonia|可動|合金|完成品|ARTFX|Structure Arts|Melty Princess|G\.E\.M|嘟嘟臉|LOOK UP|フィギュア|モンコレ|雕像/i);
    const prize = has(/景品|BANPRESTO|FURYU|TAITO|SEGA|Trio-Try|BiCute|Luminasta|FIGURIZM|AMP\+|Desktop\s*Cute|VIBRATION STARS|Grandista|Q posket|HYOKOFIG|SOFVIMATES|Coreful|Vivit|system service|One-Seventh|SK JAPAN|PM坐姿|BLOOD OF SAIYANS|EXQ|WCF|Muchute|4\.5醬|Tenitol/i);
    if (scale && !has(/立牌|壓克力|貼紙|徽章|T恤|吊飾|ポーチ/)) return cur === '景品' && !has(/PVC|F:NEX|黏土人/) ? '景品' : 'PVC';
    if (cur === 'PVC' && !goods) return 'PVC';
    if (cur === '卡牌' && !goods && !/Pok[eé]mon Center|日本代購/i.test(String(tags || ''))) return '卡牌';
    if (cur === '景品') return goods && !has(/公仔|ver\./i) ? '周邊' : '景品';
    if (goods) return '周邊';
    if (prize) return '景品';
    if (has(/公仔|手辦|軟膠/)) return 'PVC';
    if (cur === '一番賞' || cur === '盲盒' || cur === 'PVC' || cur === '娃娃' || cur === '模型') return cur;
    return '周邊';
  }

  function table(list) {
    return list.map(function (s) { var a = s.split('|'); return { name: a[0], keys: a.map(function (k) { return k.toLowerCase(); }) }; });
  }
  var works = table(WORKS), makers = table(MAKERS);
  /* 作品標籤列：超過 6 個就多一顆「更多」，按了展開成清單；選好自動收起來，選到的排到最前面看得到 */
  var OPEN = {}, FRONT = {};
  function bar(id, list, label) {
    var more = (list.match(/<button/g) || []).length > 7;
    if (more && FRONT[id] && !OPEN[id]) { var a = list.split('</button>'), k = a.findIndex(function (x) { return x.indexOf('aria-pressed="true"') > 0; }); if (k > 1) a.splice(1, 0, a.splice(k, 1)[0]); list = a.join('</button>'); }
    return '<div class="fx-row' + (more && OPEN[id] ? ' open' : '') + '" data-fx="' + id + '"><div class="ki-list" role="group" aria-label="' + label + '">' + list + '</div>' + (more ? '<button type="button" class="fx-more" aria-expanded="' + !!OPEN[id] + '"><b>' + (OPEN[id] ? '收起' : '更多') + '</b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>' : '') + '</div>';
  }
  /* 每小時更新商品檔的程式（tools/refresh_catalogue.py）會用 Node 讀這支來分類，那裡沒有畫面。
   * 要用到 document 的，一律先判斷，不然商品檔會整批停止更新。 */
  var PAGE = typeof document !== 'undefined' ? document : { addEventListener: function () {} };
  PAGE.addEventListener('click', function (e) {   // 先於各頁自己的處理
    var t = e.target.closest && e.target.closest('.fx-row .ki-list button'); if (t) { var w = t.closest('.fx-row'); FRONT[w.dataset.fx] = !!OPEN[w.dataset.fx]; OPEN[w.dataset.fx] = false; }
  }, true);
  PAGE.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.fx-more'); if (!b) return;
    var r = b.parentElement, on = OPEN[r.dataset.fx] = !OPEN[r.dataset.fx];
    r.classList.toggle('open', on); b.setAttribute('aria-expanded', on); b.firstChild.textContent = on ? '收起' : '更多';
  });
  window.WLS_FACETS = {
    bar: bar,
    /* 全部作品的名稱，後台選單用 */
    all: function () { return works.map(function (w) { return w.name; }); },
    /* 跟主站同一條規則：寶可夢中心的商品自成一類，不混在周邊或卡牌裡 */
    category: function (id, cat, tags, name) { return cat === '寶可夢中心' || /^SHOP-PC-/i.test(id) || CENTER.test(tags) ? '寶可夢中心' : shopCategory(name, cat, tags); },
    sort: shopCategory,
    noEnd: function (name, tags) { return NO_END.test(name + ' ' + tags); },
    works: function (name, tags) {
      var s = (name + ' ' + tags).toLowerCase(), out = [];
      for (var i = 0; i < works.length; i++) for (var j = 0, k = works[i].keys; j < k.length; j++) if (s.indexOf(k[j]) >= 0) { out.push(works[i].name); break; }
      return out;
    },
    /* 照片上讀到的字常常斷開或混到別的牌子：連空白拿掉一起比，出現越多、字越長的越可能 */
    pick: function (text) {
      var s = String(text || '').normalize('NFKC').toLowerCase(), z = s.replace(/\s+/g, ''), best = '', top = 0;
      works.forEach(function (w) { var p = 0; w.keys.forEach(function (k) { var q = k.normalize('NFKC'), n = Math.max(s.split(q).length, z.split(q.replace(/\s+/g, '')).length) - 1; if (n > 0 && q.trim().length > 1) p = Math.max(p, q.length * (1 + Math.min(3, n) * .2)); }); if (p > top) { top = p; best = w.name; } });
      return best;
    },
    kind: function (name) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i][1].test(name)) return KINDS[i][0]; return '其他品項'; },
    maker: function (name) {
      var s = name.toLowerCase().replace(/^[\s【\[]*(new)?[\s\]】]*/, '');
      for (var i = 0; i < makers.length; i++) for (var j = 0, k = makers[i].keys; j < k.length; j++) if (s.indexOf(k[j]) === 0 && !/[a-z0-9]/.test(s.charAt(k[j].length))) return makers[i].name;
      return '';
    }
  };
})();
