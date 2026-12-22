/* 商品分類規則：從商品名稱認出「作品、品項、廠商」。
   要加作品或別名，照格式加一行即可；沒有商品的項目不會顯示。 */
(function () {
  'use strict';
  // 顯示名稱|別名|別名…（比對時不分大小寫，也會比對顯示名稱）
  var WORKS = [
    '寶可夢|pokemon|pokémon|pok é mon|ポケモン|ポケピース|モンコレ|モンポケ|ピカチュウ|皮卡丘|プラコロ|サガラ|もちもの|ポケカ',
    'LoveLive!|lovelive|love live|蓮之空|虹咲', '偶像大師|アイドルマスター|sidem|學園偶像', 'BanG Dream!|bang dream', '初音未來|初音|鏡音|巡音|重音teto|弱音|亞北|kaito|雪未來|賽車未來|世界計畫|piapro',
    '航海王|海賊王|one piece', '七龍珠|dragon ball', '咒術迴戰|咒迴', '排球少年', '我的英雄學院', '坂本日常', '膽大黨', '我推的孩子', '鬼滅之刃', '進擊的巨人', '藍色監獄', '鑽石王牌', '東京卍復仇者|東京復仇者',
    '新石紀|dr.stone', '文豪野犬|文豪汪', '家庭教師', '閃電十一人', '名偵探柯南', '火影忍者|博人傳', '銀魂', '獵人HUNTER|hunter×hunter|hunterxhunter', '死神BLEACH|bleach', '獵魔士|巫師3', '電鋸人|鏈鋸人', '葬送的芙莉蓮|芙莉蓮',
    '藥師少女的獨語|藥師少女', '莉可麗絲|lycoris', '孤獨搖滾', '轉生史萊姆|關於我轉生變成史萊姆|利姆路', 'Re:從零開始|re:zero|從零開始的異世界|愛蜜莉雅', '無職轉生', '刀劍神域|sao ', '狼與香辛料|赫蘿', '幼女戰記', '為美好的世界獻上祝福|為美好的世界',
    '紫羅蘭永恆花園', '吹響吧！上低音號|上低音號', '戀上換裝娃娃|戀上換裝', '艾莉同學|鄰座艾莉', '隔壁的天使', '出租女友', '五等分的新娘|五等分', '義呆利', '遊戲人生', '終結的熾天使', '魔法少女小圓', '庫洛魔法使|庫洛米魔法使', '美少女戰士', '新世紀福音戰士|福音戰士', '黃金拼圖', '桃源暗鬼', '婚姻毒素', '防風少年|wind breaker', '灌籃高手', '影子籃球員', '網球王子', '輝夜姬|超時空輝耀姬', '搖曳露營', '間諜家家酒|spy×family|spy x family', '勇氣爆發', '無頭騎士異聞錄', '天官賜福', '魔道祖師', '銀河英雄傳說', '銀河特急', '魔法騎士雷阿斯', '蠟筆小新', '哆啦A夢|哆啦a夢|doraemon', '數碼寶貝', '星靈感應', '混沌思緒諾亞', 'PSYREN', '惡魔人', '日本三國', '冰之城牆', '莫恩加塔的魔法師',
    '超人力霸王|奧特曼|ultraman', '假面騎士', '哥吉拉|godzilla|mogera', '機動戰士鋼彈|鋼彈|gundam', 'ZOIDS', '變形金剛|transformers', '戰鬥陀螺|beyblade', '遊戲王|zexal',
    '原神', '崩壞：星穹鐵道|星穹鐵道', '崩壞3rd|崩壞3', '絕區零', '鳴潮', '明日方舟', '蔚藍檔案', '勝利女神：妮姬|勝利女神|妮姬|nikke', '賽馬娘|馬娘', '碧藍航線', '碧藍幻想', '棕色塵埃', '邊獄公司', 'Fate|fgo', '東方Project|東方project', '刀劍亂舞', '千銃士', 'Stella Sora', '活俠傳',
    '最終幻想|final fantasy', '尼爾：自動人形|尼爾:|尼爾：', '女神異聞錄', '惡靈古堡|biohazard', '魔物獵人|monster hunter', '艾爾登法環', '潛水員戴夫', '空洞騎士', '心跳文學社', '楓之谷', '洛克人', '星之卡比', '瑪利歐|mario', '薩爾達|zelda', '斯普拉遁|漆彈大作戰', '塔麻歌子', '吉伊卡哇|chiikawa', '三麗鷗|sanrio|大耳狗|酷洛米|布丁狗|美樂蒂|hello kitty|雙星仙子', '角落小夥伴', '史努比|snoopy', '迪士尼|disney|唐老鴨|玩具總動員', '漫威|marvel|蜘蛛人', '東京喵喵', '反叛的魯路修|魯路修', '涼宮春日', '向日葵馬戲團', '月姬・魔法使之夜|月姬|魔法使之夜', 'WHITE ALBUM', '別對映像研出手', '百日戰記', '邂逅命定之人', '棺材、旅人、怪蝙蝠', '歌衣Meika', 'GA 藝術科美術設計班', '校園大萌主', 'Charisma', '躍動青春', '烏菈菈迷路帖', '百瀨同學', '13歲女演員的情書', '彈千', '新世界狂歡', 'Who howls at night?', '與妳相戀', '暗部共生少女', '槍彈辯駁', '黃金神威', '英雄聯盟', '頭文字D', '快打旋風', '海綿寶寶', '第一神拳', '真珠美人魚', 'MF文庫J', 'SHINE POST'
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

  function table(list) {
    return list.map(function (s) { var a = s.split('|'); return { name: a[0], keys: a.map(function (k) { return k.toLowerCase(); }) }; });
  }
  var works = table(WORKS), makers = table(MAKERS);
  window.WLS_FACETS = {
    /* 跟主站同一條規則：寶可夢中心的商品自成一類，不混在周邊或卡牌裡 */
    category: function (id, cat, tags) { return cat === '寶可夢中心' || /^SHOP-PC-/i.test(id) || CENTER.test(tags) ? '寶可夢中心' : (cat || '其他'); },
    noEnd: function (name, tags) { return NO_END.test(name + ' ' + tags); },
    works: function (name, tags) {
      var s = (name + ' ' + tags).toLowerCase(), out = [];
      for (var i = 0; i < works.length; i++) for (var j = 0, k = works[i].keys; j < k.length; j++) if (s.indexOf(k[j]) >= 0) { out.push(works[i].name); break; }
      return out;
    },
    kind: function (name) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i][1].test(name)) return KINDS[i][0]; return '其他品項'; },
    maker: function (name) {
      var s = name.toLowerCase().replace(/^[\s【\[]*(new)?[\s\]】]*/, '');
      for (var i = 0; i < makers.length; i++) for (var j = 0, k = makers[i].keys; j < k.length; j++) if (s.indexOf(k[j]) === 0 && !/[a-z0-9]/.test(s.charAt(k[j].length))) return makers[i].name;
      return '';
    }
  };
})();
