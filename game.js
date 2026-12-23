(() => {
  const $ = (s) => document.querySelector(s),
    cv = $("canvas"),
    c = cv.getContext("2d"),
    pop = $("#pop"),
    ui = $("#ui"),
    atlas = new Image(),
    lib = new Image();
  atlas.src = "assets/villa.webp";
  lib.src = "assets/library.webp";
  const rooms = ["中央舞厅", "甜品厅", "湖畔露台", "入口大厅", "私人书房"],
    routes = [[1, 3, 2], [4, 0], [0], [0], [1]],
    spots = [
      [
        480,
        332,
        "看月亮",
        "三扇窗里有三个月亮。往左走两步，它们又合成了一个。",
      ],
      [
        510,
        335,
        "尝甜点",
        "我挑走了塔尖的泡芙。侍者举着糖夹，十分郑重地补了一颗。",
      ],
      [
        474,
        341,
        "望向湖面",
        "山脚下有盏灯一明一暗。等了好一会儿，才发现是条回家的船。",
      ],
      [
        855,
        355,
        "看礼物",
        "礼物堆里有一只细长的盒子，写着「给今年终于学会自己系领结的人」。",
      ],
      [
        309,
        322,
        "翻留言簿",
        "十年前的那一页，有人歪歪扭扭地签了 Mattia。旁边一行小字说，Daniel 也来了。",
      ],
    ];
  let room = 0,
    t = 0,
    live = false,
    phase = 0,
    visited = new Set(),
    met = new Set(),
    seen = new Set(),
    notes = [],
    target = null,
    keys = {},
    joy = [0, 0],
    next = 0,
    follow = false,
    finish = false,
    beat = 0,
    muted = false,
    audio,
    clock = 0,
    away = 0,
    returning = false,
    story = 0;
  const data = [
    [
      "Liberali",
      "30012",
      "#633047",
      "#603721",
      "你的领结又歪了。",
      "别动。Ricci 负责挑领结，我负责把它系好。今晚你只管去玩。",
      "要是有人问起你是谁，你先告诉他你的名字。余下的等他再问。",
    ],
    [
      "Ricci",
      "30100",
      "#283e61",
      "#b27b43",
      "他自己挑的颜色。",
      "我们在镜子前站了四十分钟。最后你选了第一条。我早说过这条最好。",
      "我替你留了靠窗的座位。回去的时候，睡着了也没关系。",
    ],
    [
      "Fàbregas",
      "04040",
      "#303140",
      "#523122",
      "青年基地的事，明早谈。",
      "他们总问我，Como 自己培养的年轻人在哪里。我说，刚才还在我跟前。",
      "说来奇怪，他们肯听我讲你半个小时，却没人想到直接问你。",
    ],
    [
      "Milla",
      "11021",
      "#495354",
      "#b5aa95",
      "Jesús，右边那只杯子。",
      "认识这些人，我花了整整一个秋天。大半时间在高尔夫球场上捡球。",
      "你觉得今晚最有意思的是谁？记住这个答案，明年再想一遍。",
    ],
    [
      "Jesús",
      "11020",
      "#495371",
      "#432a24",
      "我已经换过三只杯子了。",
      "Milla 说有些人对外国人不大客气。所以我准备了七种问候。",
      "刚才来的那位只问了我一句，洗手间在哪儿。一个也没用上。",
    ],
    [
      "Pio",
      "00002",
      "#243042",
      "#41241e",
      "他也认识这家人？",
      "你跟 Mattia 一起来的？他进门连路都没看，就知道该往哪儿拐。",
      "他有没有提起过，小时候在哪里过圣诞节？……算了，让他自己说吧。",
    ],
    [
      "长兄",
      "04001",
      "#503538",
      "#312427",
      "我们把座次排错了。",
      "你就是 Como 的 Cassano？原来信上提到的是你。",
      "今晚有好几位先生得回去重写他们的信。",
    ],
    [
      "Salvatore",
      "02100",
      "#35504f",
      "#835436",
      "Pio，别盯着人家。",
      "你大可以直呼我名字。喊一声 Esposito 先生，会有三个人同时回头。",
      "看，我说什么来着？他俩都回头了。",
    ],
    [
      "管事先生",
      "34000",
      "#35303c",
      "#c6bdab",
      "夫人吩咐，留着他的房间。",
      "小先生，需要我替您收好外套吗？回程时，凭这张铜牌来取。",
      "有些孩子长得很快。还好，他们推门的习惯一点没变。",
    ],
    [
      "Daniel",
      "44200",
      "#4c4666",
      "#966036",
      "又躲到哪儿去了？",
      "我在等一位老朋友。他小时候输了棋，就偷偷把国王装进口袋。",
      "我找了十年。连大衣口袋都翻过了。",
    ],
    [
      "维奥拉",
      "12001",
      "#863349",
      "#763f21",
      "下一支舞，还是老规矩？",
      "第一支舞我想请乐师选曲。大家都挑自己会跳的，那多没意思。",
      "第三拍的时候，稍微往后退一步。对，就是这样。",
    ],
    [
      "年轻宾客",
      "21004",
      "#3e516a",
      "#bd8148",
      "今年还有预备席？",
      "我被安排在预备席。你呢？他们说我们坐在一起就会有话讲。",
      "其实他们猜对了。下次还坐一起吧。",
    ],
    [
      "伯爵夫人",
      "00410",
      "#225358",
      "#d1b9a1",
      "Como 今年带了个孩子。",
      "你跟哪一家来的？……Como？我倒不知道他们也有意大利孩子。",
      "我记住了，Cassano。刚刚是我问得失礼。",
    ],
    [
      "老先生",
      "41040",
      "#644435",
      "#cfc3ad",
      "西班牙人也讲起传统了。",
      "我上回见你这么大的孩子坐主桌，还是在米兰。那孩子连餐巾都够不着。",
      "姓什么？让我想想。哦，刚刚还在替你理领结呢。",
    ],
    [
      "白手套",
      "11111",
      "#ddd1b4",
      "#503738",
      "泡芙刚出炉。",
      "塔尖那颗有糖渍橙皮。您伸手的时候，我替您扶住盘子。",
      "嘘，您再看一眼。塔尖上又有一颗了。",
    ],
    [
      "侍者",
      "30033",
      "#e3d7c4",
      "#39231e",
      "马车停在南门。",
      "今晚的乐师很会照顾人。只要还有人在跳，他们就把尾声再弹一遍。",
      "去年他们弹了整整六遍。",
    ],
  ];
  function doll(i, x, y, r) {
    return {
      i,
      x,
      y,
      r,
      tx: x,
      ty: y,
      dir: 1,
      walk: false,
      wait: 2 + (i % 5),
      until: 0,
    };
  }
  let me = doll(16, 480, 469, 3),
    people = data.map((d, i) =>
      doll(
        i,
        [
          367, 596, 160, 245, 370, 680, 790, 552, 185, 630, 680, 420, 334, 466,
          416, 770,
        ][i],
        i < 2 ? 415 : 355 + ((i * 37) % 136),
        +d[1][0],
      ),
    );
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    clamp = (x, a, b) => Math.max(a, Math.min(x, b)),
    here = () => people.filter((p) => p.r === room),
    point = () => ({ x: spots[room][0], y: spots[room][1], spot: true });
  function clearMove() {
    keys = {};
    target = null;
    joy = [0, 0];
    $("#pad i").style.transform = "";
  }
  function closePop() {
    pop.hidden = true;
    pop.innerHTML = "";
    clearMove();
  }
  function panel(html, options, talk = false) {
    clearMove();
    pop.className = talk ? "talk" : "";
    pop.hidden = false;
    pop.innerHTML = "<article>" + html + "<div></div></article>";
    for (let [label, f] of options) {
      let b = document.createElement("button");
      b.textContent = label;
      b.onclick = () => {
        closePop();
        f?.();
      };
      $("article > div:last-child").append(b);
    }
    pop.scrollTop = 0;
  }
  function say(lines, done, choices) {
    let [name, msg] = lines[0];
    panel(
      "<b>" + name + "</b><p>" + msg + "</p>",
      lines.length === 1 && choices
        ? choices
        : [
            [
              lines.length > 1 ? "继续　›" : "好",
              lines.length > 1
                ? () => say(lines.slice(1), done, choices)
                : done,
            ],
          ],
      true,
    );
  }
  function note(s) {
    if (!notes.includes(s)) notes.push(s);
  }
  const gates = [
    [
      [1, 40, 388, 63, 325, "‹ "],
      [2, 920, 388, 897, 325, "› "],
      [3, 480, 491, 480, 518, "↓ "],
    ],
    [
      [4, 40, 388, 63, 325, "‹ "],
      [0, 920, 388, 897, 325, "› "],
    ],
    [[0, 40, 388, 63, 325, "‹ "]],
    [[0, 480, 357, 480, 259, "↑ "]],
    [[1, 920, 388, 897, 325, "› "]],
  ];
  let locked = new Set(),
    lastChat = -10;
  function moveRoom(r, walk = false) {
    let back = walk && gates[r].find((g) => g[0] === room);
    room = me.r = r;
    me.x = back ? (back[1] < 100 ? 120 : back[1] > 860 ? 840 : 480) : 480;
    me.y = back ? (back[2] === 491 ? 412 : back[2] === 357 ? 444 : 388) : 469;
    clearMove();
    me.walk = false;
    visited.add(r);
    $("#loc").textContent = "✧ " + rooms[r];
    locked = new Set(here().filter((q) => dist(me, q) < 68));
    lastChat = clock;
    next = t + 1;
    refresh();
  }
  function cross(g) {
    if (!g || finish) return;
    follow = false;
    moveRoom(g[0], true);
  }
  function gateTouch(g) {
    return (
      Math.abs(me.x - g[1]) < (g[1] === 480 ? 65 : 21) &&
      Math.abs(me.y - g[2]) < (g[1] === 480 ? 15 : 41)
    );
  }
  function drawGate(g) {
    let [r, x, y, l, h, icon] = g;
    c.save();
    c.translate(x, y);
    c.rotate(
      x < 100 ? -Math.PI / 2 : x > 860 ? Math.PI / 2 : y > 400 ? Math.PI : 0,
    );
    let fade = 0.72 + 0.22 * Math.sin(clock * 3);
    c.fillStyle = "rgba(255,212,103,.32)";
    c.beginPath();
    c.ellipse(0, 0, 39, 18, 0, 0, 7);
    c.fill();
    c.shadowColor = "#ffab26";
    c.shadowBlur = 14;
    c.strokeStyle = "#ffed9f";
    c.lineWidth = 3;
    c.globalAlpha = fade;
    for (let j of [-7, 3]) {
      c.beginPath();
      c.moveTo(-18, j + 6);
      c.lineTo(0, j - 4);
      c.lineTo(18, j + 6);
      c.stroke();
    }
    c.restore();
    label(l, h, icon + rooms[r], "#291921ef", "#ffda8d", 18);
  }
  function near() {
    return [...here(), point()].sort((a, b) => dist(me, a) - dist(me, b))[0];
  }
  function refresh() {
    $("#act").hidden = dist(me, point()) > 91;
    $("#act").textContent = spots[room][2];
    $("#time").textContent = "◷ " + stamp() + " ›";
  }
  function stamp() {
    let m = 1170 + Math.floor(Math.min(t, 1200) / 8);
    return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
  }
  let partner = -1,
    best = 0,
    dance = null,
    parcel = "",
    given = "",
    king = 0,
    prank = false,
    echo = "",
    echoEnd = 0;
  function tips() {
    return [
      [
        partner >= 0,
        "一支圆舞曲",
        partner >= 0
          ? "舞伴 " + data[partner][0] + " · 最高 " + best + "/6"
          : "到中央舞厅，打开舞卡邀请一位在场的宾客。",
      ],
      [
        !!given,
        "甜品快递",
        given ||
          (parcel
            ? "带着" + parcel + "去碰一碰 Ricci 或 Liberali。"
            : "去甜品厅，点桌前的 ✦ 选一颗泡芙。"),
      ],
      [
        king === 3,
        "迟到十年的棋局",
        [
          "书房里的留言簿，似乎夹了一张旧纸条。",
          "纸条画着一只礼盒。去入口大厅看看。",
          "黑王在我口袋里。找 Daniel 问清楚。",
          "十年后，棋局终于有了结果。",
        ][king],
      ],
      [
        prank,
        "同姓的烦恼",
        prank ? "三位先生同时答应了。" : "问问 Salvatore，舞会上该怎么称呼他。",
      ],
    ];
  }
  function directory() {
    panel(
      "<b>宾客行踪　·　" +
        stamp() +
        "</b>" +
        rooms
          .map(
            (r, k) =>
              "<p><b>" +
              r +
              "</b>　" +
              (people
                .filter((p) => p.r === k)
                .map(
                  (p) =>
                    (tales[p.i] && !memories.has(p.i) ? "✧ " : "") +
                    data[p.i][0],
                )
                .join("、") || "暂时无人") +
              "</p>",
          )
          .join("") +
        "<p>✧ 碰面后可以聊一段往事。若正忙着送礼，办完再聊。</p>",
      [
        ["返回舞卡", card],
        ["继续逛", null],
      ],
    );
  }
  function card() {
    let list = tips(),
      opts = [];
    if (room === 0) opts.push(["邀请舞伴", invite]);
    else
      opts.push([
        "去舞厅邀舞",
        () => {
          follow = false;
          moveRoom(0);
          invite();
        },
      ]);
    opts.push(
      ["宾客行踪", directory],
      ["翻手记", () => journal()],
      ["继续逛", null],
    );
    panel(
      "<b>舞卡　·　" +
        list.filter((v) => v[0]).length +
        " / 4 枚纪念印</b>" +
        list
          .map(
            ([ok, k, v]) =>
              "<p><b>" + (ok ? "✦ " : "◇ ") + k + "</b>　" + v + "</p>",
          )
          .join("") +
        '<div class="where">' +
        [0, 1, 7, 9]
          .map((i) => data[i][0] + " · " + rooms[people[i].r])
          .join("　") +
        "</div>",
      opts,
    );
  }
  function invite() {
    let choices = here()
      .filter((p) => ![8, 14, 15].includes(p.i))
      .map((p) => [data[p.i][0], () => beginDance(p.i)]);
    panel(
      "<b>一支圆舞曲</b><p>想邀请谁？每小节数到第三拍，点一下画面或按空格。共六小节。</p>",
      choices.concat([["再等等", null]]),
    );
  }
  function beginDance(i) {
    clearMove();
    follow = false;
    ui.hidden = true;
    dance = { i, start: performance.now(), hits: 0, played: -1, bar: -1 };
    beat = 0;
    clearTimeout(musicTimer);
    pulse();
  }
  function hit() {
    if (!dance) return;
    let z = (performance.now() - dance.start) / 600,
      bar = Math.floor(z / 3);
    if (bar >= 6 || bar === dance.bar) return;
    dance.bar = bar;
    let ok = z % 3 >= 1.85;
    if (ok) dance.hits++;
    echo = ok ? "漂亮！" : "早了一点";
    echoEnd = performance.now() + 520;
  }
  function danceFrame() {
    let z = (performance.now() - dance.start) / 600,
      i = dance.i,
      h = dance.hits;
    if (z >= 18) {
      dance = null;
      ui.hidden = false;
      partner = i;
      best = Math.max(best, h);
      lastChat = clock;
      locked = new Set(here().filter((p) => dist(me, p) < 75));
      let who = data[i][0];
      note("我和 " + who + " 跳了一支舞，合上了 " + h + " 次第三拍。");
      say(
        [
          [
            who,
            h >= 5
              ? "再跳一支？这次换你领舞。"
              : i === 1
                ? "你踩的是我的鞋。别看地板，它不会介意。"
                : i === 0
                  ? "没关系，我跟你跳。他们会以为我们发明了新舞步。"
                  : "刚才那一步很有意思。我也试试。",
          ],
          ["Cassano", "六小节里，我们合上了 " + h + " 次第三拍。"],
        ],
        null,
        [
          ["再跳一支", () => beginDance(i)],
          ["回舞厅", null],
        ],
      );
      return;
    }
    let a = (z * Math.PI) / 3,
      x = 480 + 125 * Math.sin(a * 0.67),
      y = 410 + 37 * Math.cos(a * 0.67);
    c.fillStyle = "#23102655";
    c.fillRect(0, 0, 960, 540);
    let light = c.createRadialGradient(x, y, 10, x, y, 205);
    light.addColorStop(0, "#ffe2a085");
    light.addColorStop(1, "#ffcd7200");
    c.fillStyle = light;
    c.fillRect(0, 0, 960, 540);
    for (let j of [1, 0]) {
      let dx = (j ? 1 : -1) * 65 * Math.cos(a),
        dy = (j ? 1 : -1) * 37 * Math.sin(a);
      let p = doll(j ? i : 16, x + dx, y + dy, 0);
      p.dir = dx < 0 ? 1 : -1;
      p.walk = true;
      drawDoll(p);
    }
    label(
      480,
      57,
      "Cassano   ×   " +
        data[i][0] +
        "　 ·　 " +
        (1 + Math.floor(z / 3)) +
        " / 6",
      "#27192ae6",
      "#ffe2a0",
      22,
    );
    for (let j = 0; j < 3; j++) {
      let on = Math.floor(z) % 3 === j;
      c.fillStyle = on ? (j === 2 ? "#9ef4ce" : "#ffe2a0") : "#241731df";
      c.beginPath();
      c.arc(385 + j * 95, 151, on ? 38 : 30, 0, 7);
      c.fill();
      c.fillStyle = on ? "#372038" : "#fff1cc";
      c.font = "bold 30px Georgia";
      c.fillText(j + 1, 385 + j * 95, 161);
    }
    label(
      480,
      230,
      performance.now() < echoEnd
        ? echo
        : "第三拍点一下　·　已合拍 " + h + " 次",
      "#27192ae6",
      "#fff2cf",
      22,
    );
  }
  function specialSpot() {
    if (room === 1 && !given) {
      seen.add(1);
      panel(
        "<b>白手套　·　最后一盘泡芙</b><p>「一位先生问了三次有没有咖啡味。另一位说，他的领结是酒红色，要配一样颜色的馅。」</p>",
        ["咖啡", "红樱桃", "糖渍橙皮"]
          .map((v) => [
            v,
            () => {
              parcel = v + "泡芙";
              note("我挑了" + parcel + "。");
              notice("带给 Ricci 或 Liberali · 舞卡可查位置");
            },
          ])
          .concat([
            [
              "我自己吃",
              () => {
                parcel = "";
                note(spots[1][3]);
                say([["Cassano", spots[1][3]]]);
              },
            ],
          ]),
      );
      return true;
    }
    if (room === 4 && !king) {
      seen.add(4);
      king = 1;
      note(spots[4][3]);
      say([
        ["Cassano", spots[4][3]],
        [
          "夹在书里的纸条",
          "Daniel，你要是还想赢，就去找那只领结盒子。落款是一个大大的 M。",
        ],
        ["Cassano", "进门那棵树下，好像就有一只。"],
      ]);
      return true;
    }
    if (room === 3 && king === 1) {
      seen.add(3);
      king = 2;
      note("领结盒子里躺着一枚黑王。");
      say([
        ["Cassano", "我把盒子摇了两下。里面滚出来一枚黑色的国王。"],
        ["盒盖内侧", "「请 Daniel 本人签收。迟到一年，罚一块蛋糕。」"],
        ["Cassano", "得找到 Daniel。舞卡上写了他在哪里。"],
      ]);
      return true;
    }
    return false;
  }
  function extraPerson(i, d) {
    if (i < 2 && parcel) {
      panel(
        "<b>" + d[0] + "</b><p>「刚刚从甜品厅出来？怎么一直背着手？」</p>",
        [
          [
            "递出" + parcel,
            () => {
              let right = parcel === (i ? "咖啡泡芙" : "红樱桃泡芙");
              given = d[0] + " 收到了" + parcel + "。";
              parcel = "";
              note(given);
              say([
                [
                  d[0],
                  right
                    ? i
                      ? "你怎么知道我问了三次？……好吧，第四次是替你问的。"
                      : "你居然还记得要和领结配色！来，把你的那颗也拿出来比一比。"
                    : "那我得躲着点吃。要是让他看见了，准说这颗原本是给他的。",
                ],
                [
                  "Cassano",
                  right
                    ? "他把泡芙掰开，把奶油多的那半递给了我。"
                    : "我帮忙挡了一下。那位先生正从玻璃的倒影里看我们。",
                ],
              ]);
            },
          ],
          ["先藏着", () => say([[d[0], d[5]]])],
        ],
      );
      return true;
    }
    if (i === 9 && king === 2) {
      say(
        [
          ["Daniel", "你真的找到了？他说过，谁送回国王，谁就替他走最后一步。"],
          ["Cassano", "可是棋盘呢？"],
          ["Daniel", "也被他收走了。"],
        ],
        null,
        [
          [
            "宣布和棋",
            () => settle("和棋", "恭喜你。整座宅邸终于有人愿意让我下桌了。"),
          ],
          [
            "替 Mattia 收十块蛋糕",
            () =>
              settle("十块蛋糕", "好。账单写 Mattia 少爷的名字。你负责签收。"),
          ],
        ],
      );
      return true;
    }
    if (i === 7 && !prank) {
      say([[d[0], d[5]]], null, [
        [
          "试着喊一声",
          () => {
            prank = true;
            note("我叫了一声 Esposito 先生，收到了三声答应。");
            say([
              ["Cassano", "Esposito 先生！"],
              [
                "门里、门外，还有楼梯上",
                "「什么事？」　「您说。」　「我吗？」",
              ],
              ["Salvatore", "……我就知道我不该告诉你。"],
            ]);
          },
        ],
        ["那我就叫你 Salvatore", null],
      ]);
      return true;
    }
    return false;
  }
  function settle(v, s) {
    king = 3;
    note("十年前那局棋，最后的结果是" + v + "。");
    say([
      ["Daniel", s],
      ["Cassano", "他在纸条背面签了名，又添上一句「证人，Cassano」。"],
    ]);
  }

  const memories = new Map();
  let escort = false;
  const tales = {
    0: [
      "第七次整理领结",
      "你刚才数到第几次了？|七。Ricci 三次，你四次。|那就算我赢了。|你们怎么比我还高兴？|你第一次来。以前他们带我去这种地方，我连一只袖扣都不能自己挑。|那你还替我挑了两只。|……说得对。来，把手伸出来。你要自己选，还是听听今晚为什么带你来？",
      [
        "自己挑袖扣",
        "Cassano|我要你左手那只。|这只旧了，背后还刻着我的名字。|那你戴我的。|好。待会儿他们要是问我哪儿来的，我就说，Como 的 Cassano 先生送的。",
        "我和 Mattia 各戴着一只对方的袖扣。",
      ],
      [
        "为什么是我？",
        "Cassano|老板让你们带我来的吗？|他只说今晚有一张预备席。我和 Samuele 都填了你的名字。|填了两遍？|嗯。管事还特地打来电话，问 Como 是不是有一对姓 Cassano 的双胞胎。",
        "原来他们各自替我报了一次名。",
      ],
    ],
    1: [
      "两位陪客",
      "把外套给我。名片留在你自己口袋里。|刚才有人把我的名片还给了你。|我知道。他以为你替我拿着。|你就让他这么以为？|我把我的也给他了。他现在拿着两张，正在窗边对名字。|他往这边来了。|这次呢？你想让我怎么介绍你？",
      [
        "让我自己来",
        "Cassano|你往边上站一点。|要多远？|让他看见我就行。|好。我就在这里。你说完了，记得也介绍一下我。",
        "Ricci 往旁边挪了半步，第一次由我来介绍他。",
      ],
      [
        "说你是陪我来的",
        "Cassano|你和 Mattia 都是陪我来的。|这倒是句实话。|你笑什么？|我在想，今晚挑衣服挑了两个小时的两位陪客，确实很体面。",
        "两位陪客穿得比我还讲究。",
      ],
    ],
    2: [
      "名单上的意大利人",
      "看见书桌上那份名单了吗？他们找我要了一整年。|青年基地那一份？|你也知道？|每次我一进办公室，你们就把那张纸翻过去。背面也能看见标题。|那我得换厚一点的纸。今天他们终于问我，Como 自己带大的意大利年轻人在哪儿。|你指给他们看了吗？|还没有。你愿意过去同他们说几句吗？",
      [
        "我想说说我们平时怎么过",
        "Cassano|我可以说星期二的事吗？|你是说训练完那辆没来接你们的车？|我们自己走回去了。|好。要是他们问起谁忘了派车，就让他们来问我。",
        "谈青年基地的时候，我也有一件事想说。",
      ],
      [
        "今天先让我看看他们",
        "Cassano|我还不知道他们是谁。|也是。他们把你的履历翻了个遍，你连他们叫什么都不知道。|所以呢？|所以这次我替你拿名单。你想先见哪位？",
        "老板把那份总是翻过去的名单交给了我。",
      ],
    ],
    3: [
      "高尔夫球场上的课",
      "Jesús 刚才说我教他的东西全没用上。|你教了他什么？|谁和谁不坐一桌，谁对西班牙人不太客气，谁嘴上说着欢迎，眼睛却在看你身后。|你是怎么记住这些的？|整个秋天，我陪他们打了十七场高尔夫。|赢了几场？|一场。那天我忘了问清楚对面是谁。你觉得今天谁最难应付？",
      [
        "一直笑的那位",
        "Cassano|他说我们 Como 真国际化。|他说这话的时候在看谁？|看我。|下次你就用你平时的口音，问问他家住在哪条街。你俩说不准还是邻居。",
        "Milla 教我，听人说话时也要看看他在看谁。",
      ],
      [
        "一个都没有",
        "Cassano|他们都觉得我听不懂。|那很好。|为什么？|你就有时间把他们认全。Jesús 一来，他们就要他先表态。",
        "我终于明白 Jesús 为什么一直握着杯子了。",
      ],
    ],
    4: [
      "第八种问候",
      "你会不会说那句特别长的意大利话？就是见到年长的先生时用的。|你说晚上好？|Milla 说得有这么短就好了。|你刚才说得挺好呀。|那个人问我 Como 还剩几个意大利人。我本来想把你叫过来。|后来呢？|后来我看见你在吃东西。就想，让他自己找吧。你会介意吗？",
      [
        "谢谢你没叫我",
        "Cassano|那颗泡芙真的很难拿。|最上面那颗？|你怎么知道？|我站在你后面等了十分钟。",
        "Jesús 为了让我吃完泡芙，独自应付了一位先生。",
      ],
      [
        "下次可以叫我",
        "Cassano|下次我帮你说。|那我怎么介绍你？|你就说，晚上好，这是我的朋友。|这句我会。要不要现在陪我试一遍？",
        "Jesús 学会了第八种问候。",
      ],
    ],
    5: [
      "没有寄出的请帖",
      "你知道 Mattia 小时候住在哪里吗？|你为什么不问他？|家里人问过。他说，有床的地方。|他平时就这么说话。|是啊。但我们还特地开了个会，讨论这句话是什么意思。|开了多久？|甜点端上来到咖啡凉掉。你会告诉他吗？",
      [
        "告诉他开会的事",
        "Cassano|我觉得他会很高兴。|高兴什么？|一句话就能让你们开会。|……拜托你，至少别告诉他我们还做了记录。",
        "Esposito 家为一句「有床的地方」开过一次会。",
      ],
      [
        "替他问一句",
        "Cassano|如果他就住在 Como 呢？|那就把请帖寄去 Como。|这不就好了？|你说得对。地址一直都在信封背面。",
        "Pio 把请帖翻过来，看了好久。",
      ],
    ],
    8: [
      "旧宅的规矩",
      "您的外套要挂在楼下，还是跟那位先生的放在一起？|为什么他的要放到楼上？|从前挂在楼下，他总趁大家吃饭，偷偷把外套取走。|他去哪儿？|去车道口等人。客人来得晚，他就在那里等到很晚。|没有人去找他吗？|有的。每次我走到门口，他都说自己只是下来看看天气。您要放在哪里？",
      [
        "放在一起",
        "Cassano|那就一起吧。|好。|要是他先来拿呢？|我会告诉他，还有位小先生在里面，别一个人先走了。",
        "我把外套交给了那位熟悉 Mattia 的管事。",
      ],
      [
        "我自己拿",
        "Cassano|我拿着吧。|怕有人先走？|万一他又去看天气，我给他送过去。|……好。您和他小时候倒是很像。",
        "散场以前，我也想去看看天气。",
      ],
    ],
    9: [
      "窗框上的两道线",
      "你是 Mattia 带来的？他有没有告诉你，他小时候在这里有多赖皮？|他说你踩着书量身高。|他连这个都记得？|所以是真的？|就一次。第二年我回来，书架最下面两层都空了。|谁拿走的？|你猜。你要帮谁保守秘密？",
      [
        "帮 Daniel",
        "Cassano|我不告诉他你还记得。|谢谢。|可是为什么要踩书？|因为量得最高的那个，可以替大家决定圣诞节去哪儿玩。",
        "Daniel 告诉我，最高的人决定圣诞节去哪里。",
      ],
      [
        "帮 Mattia",
        "Cassano|他把书藏在哪里了？|自己的房间。|你怎么知道？|我帮他搬的。他答应那年圣诞节陪我去湖边。",
        "原来他们两个早就串通好了。",
      ],
    ],
    15: [
      "一曲终了以后",
      "别急着鼓掌，小先生。|已经结束了呀。|你看那两位，还没舍得松手。只要他们还在跳，乐师就会再弹一次尾声。|去年也这样吗？|去年弹了六遍。第七遍的时候，有人去替提琴手翻谱了。|是谁？|你身边那位一直替你整理领结的先生。你要不要也试试？",
      [
        "等他们跳完",
        "Cassano|那我等一等。|听，乐师接上了。|这样他们就不用说再见了。|至少这一小会儿不用。",
        "有时候，慢一点鼓掌就能多听一段曲子。",
      ],
      [
        "我来翻谱",
        "Cassano|翻到哪一页？|最后一页，再往前翻一页。|这不就又回去了吗？|是啊。那位先生当时也是这么做的。",
        "我把曲谱翻回了前一页。",
      ],
    ],
  };
  function tale(i) {
    let v = tales[i];
    if (!v || memories.has(i)) return false;
    let who = data[i][0],
      lines = (str, first = 0) =>
        str.split("|").map((s, j) => [(j + first) % 2 ? "Cassano" : who, s]);
    let head = lines(v[1]);
    if (i === 5 && story)
      head[0][1] = "原来夫人一直给他留着房间。你知道我们之前怎么猜的吗？";
    let pick = v.slice(2).map(([label, text, memo], idx) => [
      label,
      () => {
        memories.set(i, idx);
        note("「" + v[0] + "」" + memo);
        say(lines(text.slice(8), 1), () => {
          if (i === 0)
            say([["Liberali", "走吧，想一起去见见他们吗？"]], null, [
              ["跟着他", () => (follow = true)],
              ["自己逛逛", null],
            ]);
          else notice("✧ 已记下「" + v[0] + "」");
        });
      },
    ]);
    say(head, null, pick);
    return true;
  }
  function afterBall() {
    let s =
      memories.get(0) === 0
        ? "你把手伸出来。看，我还戴着你的那枚袖扣。"
        : memories.has(5)
          ? "刚才 Pio 一直在问，你有没有跟我说什么。他到底怎么了？"
          : king === 3
            ? "Daniel 突然拿着一张签过字的纸来找我。你们两个达成了什么协议？"
            : partner >= 0
              ? "刚刚你和 " +
                data[partner][0] +
                " 跳舞的时候，Ricci 在旁边替你数拍子。"
              : "我刚刚去取外套，管事问我，怎么没把我们家的小先生一起带来。";
    say(
      [
        ["Liberali", "在这儿啊。"],
        [
          "Cassano",
          "我认得他的脚步声。他今天穿的那双鞋，右脚踩在木地板上会多响一下。",
        ],
        ["Liberali", s],
        ["Cassano", "你是专门来接我的吗？"],
        ["Liberali", "不然呢？Samuele 已经在门口等我们了。"],
        ["Cassano", "我还有最后一个问题。"],
      ],
      null,
      [
        [
          "为什么叫你少爷？",
          () =>
            say(
              [
                [
                  "Liberali",
                  "你听说了？小时候我在 Maldini 家住过很长一段时间。",
                ],
                ["Cassano", "那你怎么没跟我讲过？"],
                ["Liberali", "我以为你想听的是我小时候干过什么坏事。"],
                ["Cassano", "这个也想听。"],
                ["Liberali", "……上车再说。别让 Daniel 有机会先讲。"],
              ],
              leaveTogether,
            ),
        ],
        [
          "明年还带我来吗？",
          () =>
            say(
              [
                ["Liberali", "明年轮到你写邀请名单了。"],
                ["Cassano", "那我写两遍你的名字。"],
                ["Liberali", "为什么？"],
                ["Cassano", "一遍请你来跳舞，一遍请你记得带我回去。"],
                ["Liberali", "后一件不用写。我记得。"],
              ],
              leaveTogether,
            ),
        ],
      ],
    );
  }
  function leaveTogether() {
    escort = true;
    clearMove();
    bubble(people[0], "走吧，我们回家。");
  }
  function toward(r, d) {
    if (r === d) return null;
    let queue = [[r, null]],
      used = new Set([r]);
    while (queue.length) {
      let [a, first] = queue.shift();
      for (let g of gates[a]) {
        if (g[0] === d) return first || g;
        if (!used.has(g[0])) {
          used.add(g[0]);
          queue.push([g[0], first || g]);
        }
      }
    }
  }
  function travel(p, d, dt, speed) {
    let g = toward(p.r, d);
    if (!g) return;
    if (step(p, g[1], g[2], dt * speed) < 6) {
      let old = p.r,
        back = gates[g[0]].find((b) => b[0] === old);
      arrive(p, g[0], back[1], back[2]);
      p.tx = 135 + ((p.i * 137 + Math.floor(t) * 7) % 680);
      p.ty = 368 + ((p.i * 13) % 94);
      p.wait = 0;
      if (p.i === 0 && follow) moveRoom(p.r, true);
    }
  }
  function finale(dt) {
    let l = people[0],
      r = people[1];
    if (r.r !== 3) travel(r, 3, dt, 210);
    else step(r, 611, 420, dt * 150);
    if (!escort) {
      if (l.r !== room) {
        travel(l, room, dt, 228);
        return;
      }
      if (step(l, me.x, me.y, dt * 178) < 72) {
        l.walk = false;
        afterBall();
      }
      return;
    }
    if (room === 3) {
      step(l, 438, 416, dt * 155);
      if (
        step(me, 514, 432, dt * 150) < 6 &&
        r.r === 3 &&
        dist(r, { x: 611, y: 420 }) < 10 &&
        dist(l, { x: 438, y: 416 }) < 8
      )
        home();
      return;
    }
    let g = toward(room, 3);
    if (dist(me, l) > 64) step(me, l.x, l.y, dt * 192);
    if (dist(l, { x: g[1], y: g[2] }) < 7 && dist(me, l) > 69) return;
    travel(l, 3, dt, 133);
    if (l.r !== room) {
      moveRoom(l.r, true);
      me.x = l.x + (l.x > 500 ? -66 : 66);
      me.y = l.y;
    }
  }

  function interact(p = near()) {
    if (finish) return;
    if (!p || dist(me, p) > 112) return;
    follow = false;
    if (p.spot) {
      if (specialSpot()) return;
      let s = spots[room],
        again = seen.has(room);
      seen.add(room);
      note(s[3]);
      say([
        [
          "Cassano",
          again
            ? [
                "玻璃上映出了我的领结。",
                "这次我替 Ricci 也拿了一颗。",
                "船已经到岸了。",
                "盒子上没有署名。",
                "两个人的名字都写出了格子。",
              ][room]
            : s[3],
        ],
      ]);
      return;
    }
    lastChat = clock;
    locked.add(p);
    for (let q of here()) if (dist(me, q) < 67) locked.add(q);
    let i = p.i,
      d = data[i],
      again = met.has(i);
    met.add(i);
    p.wait = 5;
    p.tx = p.x;
    p.ty = p.y;
    if (extraPerson(i, d) || tale(i)) return;
    if (i === 0) {
      say(
        [["Liberali", story ? "你也想知道那间房的事？" : d[again ? 6 : 5]]],
        null,
        [
          [
            story ? "问起那间房" : "跟着他逛逛",
            () => {
              if (story) {
                note("Mattia 的旧房间里，窗框上还留着身高线。");
                say([
                  [
                    "Liberali",
                    "夫人每年都让我在窗框上划一条线。后来我长高了，Daniel 就踩着书量。",
                  ],
                  ["Cassano", "那现在谁更高？"],
                  ["Liberali", "你看，他又让你来问。"],
                ]);
              } else {
                follow = true;
                bubble(me, "等我一下！");
              }
            },
          ],
          ["自己去逛", null],
        ],
      );
      return;
    }
    if (i === 12 && !again) {
      say([[d[0], d[5]]], null, [
        [
          "自己介绍",
          () => {
            note("我第一次在舞会上自己报了名字。");
            say([
              [
                "Cassano",
                "我叫 Cassano，在 Como 长大。您下次来，我可以带您参观。",
              ],
              [d[0], "好啊。到时就劳烦 Cassano 先生了。"],
            ]);
          },
        ],
        [
          "看看身边的人",
          () => {
            let friend = here().find((q) => q.i < 2);
            say(
              friend
                ? [
                    [
                      data[friend.i][0],
                      "这位是 Cassano。今晚我们两个，是陪他来的。",
                    ],
                  ]
                : [["Cassano", "他们都在忙。我只好自己递出了名片。"]],
            );
          },
        ],
      ]);
      return;
    }
    if (i === 11 && !again) {
      note("明年，预备席上有人会给我留位置。");
    }
    say([
      [
        d[0],
        story && i === 5
          ? "原来那是他小时候的家。我们猜了一晚上，也没猜对。"
          : story && i === 9
            ? "我说 Mattia，别玩了。他说好啊，然后把你推到我跟前，叫我陪你玩。"
            : d[again ? 6 : 5],
      ],
    ]);
  }
  function bubble(p, s) {
    p.msg = s;
    p.until = t + 4;
  }
  function arrive(p, r, x, y) {
    Object.assign(p, { r, x, y, tx: x, ty: y, until: 0, wait: 3 });
  }
  function end() {
    returning = false;
    finish = true;
    follow = false;
    clearMove();
    ui.hidden = true;
    notice("22:00　·　Liberali 正来接你");
  }
  function home() {
    let last = seen.has(1)
      ? "Ricci 从我的口袋里摸出一只纸包。里面的泡芙已经压扁了一半。他吃掉了那一半。"
      : seen.has(2)
        ? "车子沿着湖岸转弯。我一直看着刚才那条船靠岸的地方。"
        : "我本想数清窗外的路灯。数到第八盏，头就倒在了 Ricci 的肩上。";
    say(
      [
        [
          "Ricci",
          "我就知道。一个说去接人，一个说马上回来，结果你们两个一起迟到。",
        ],
        ["Liberali", "那就罚我明年再去接他一次。"],
        ["Ricci", "等一下。领结呢？"],
        ["Cassano", "我已经自己解开啦。"],
      ],
      () => {
        live = false;
        ui.hidden = true;
        room = 2;
        if (king === 3)
          last =
            "Daniel 签过名的纸条在我手心里。Mattia 看了一眼，立刻问我站在哪一边。";
        else if (given)
          last = given + " 回家的车上，我发现自己口袋里多了一颗新的。";
        else if (partner >= 0)
          last =
            "车窗上映出我的手指，还在跟着 " + data[partner][0] + " 数第三拍。";
        panel(
          "<b>COMO　·　归途</b><p>" +
            last +
            "</p><p>" +
            (story === 1
              ? "临睡着前，我听见 Ricci 也叫了一声「Mattia 少爷」。他立刻挨了一下。"
              : "我快睡着的时候，听见他们在小声商量明年给我挑什么颜色。") +
            "</p><small>年末舞会　✦　完</small>",
          [
            ["回看手记", () => journal(true)],
            ["再赴舞会", () => location.reload()],
          ],
        );
      },
    );
  }
  function journal(final = false) {
    panel(
      "<b>✧　Cassano 的口袋手记</b><p>到过 " +
        visited.size +
        " 处　·　交谈过 " +
        met.size +
        " 人</p>" +
        (notes.map((n) => "<p>· " + n + "</p>").join("") ||
          "<p>第一张纸还空着。</p>") +
        (final
          ? ""
          : "<p>同行者　" +
            people
              .slice(0, 2)
              .map((p) => data[p.i][0] + " · " + rooms[p.r])
              .join("　") +
            "</p>"),
      final
        ? [["再赴舞会", () => location.reload()]]
        : [
            ["合上手记", null],
            [
              follow ? "自由活动" : "跟上 Liberali",
              () => {
                follow = !follow;
              },
            ],
          ],
    );
  }
  $("#book").onclick = card;
  let msg = "",
    until = 0;
  function notice(s) {
    msg = s;
    until = t + 5;
  }
  function change(n) {
    returning = false;
    away = 0;
    phase = n;
    people.forEach((p, i) => {
      p.goal = +data[i][1][n];
      p.depart = t + 1 + ((i * 7) % 22);
      p.trip = t + 45 + ((i * 11) % 52);
      p.back = 0;
      p.mate = null;
      if ((n === 1 && i < 2) || (n === 2 && [5, 10].includes(i)))
        arrive(p, 0, 320 + i * 32, 370 + ((i * 8) % 100));
    });
    if (follow) moveRoom(people[0].r);
    if (n === 1) {
      notice("20:00　·　请随意走走");
      if (room === 0)
        say([
          [
            "Liberali",
            "诸位，介绍一下。这是 Cassano，我们 Como 自己带大的年轻人。",
          ],
          ["Ricci", "两位刚才想问的事，现在可以问他本人了。"],
        ]);
    }
    if (n === 2) {
      notice("20:30　·　第一支圆舞曲");
      beat = 0;
    }
    if (n === 3) {
      arrive(people[0], 0, 368, 364);
      arrive(people[8], 0, 265, 366);
      arrive(people[9], 0, 160, 373);
      arrive(people[5], 0, 570, 393);
      arrive(people[6], 0, 690, 376);
      arrive(people[7], 0, 800, 395);
      for (let k of [0, 8, 9, 5, 6, 7]) people[k].goal = 0;
      if (follow) moveRoom(0);
      story = room === 0 ? 1 : 2;
      if (story === 1) {
        note("管事先生叫他「Mattia 少爷」。整桌的人都突然不说话了。");
        say([
          [
            "管事先生",
            "Mattia 少爷。夫人让我替她问您好。楼上那间房一直给您留着。",
          ],
          ["Cassano", "那三位姓 Esposito 的先生，一齐放下了杯子。"],
          ["Liberali", "替我谢谢夫人。还有，麻烦您把这个也收好。"],
          ["Cassano", "他递过去的是我的小外套。"],
          ["Daniel", "Mattia，你打算让他们猜到什么时候？"],
          ["Liberali", "不想玩这个了。走，带你认识 Cassano。"],
        ]);
      } else {
        note(
          "后来 Ricci 说，管事先生一声「Mattia 少爷」，让整桌人安静了下来。",
        );
        notice("21:00　·　舞厅里忽然安静了片刻");
      }
    }
    if (n === 4) notice("21:30　·　有人开始道别");
  }
  function advance(to) {
    t = to;
    next = t + 2;
    away = 0;
    returning = false;
    if (t >= 1200) end();
    else change(Math.floor(t / 240));
    refresh();
  }
  const stages = [
    "抵达",
    "自由社交",
    "第一支舞",
    "舞厅里的问候",
    "道别",
    "归途",
  ];
  $("#time").onclick = () =>
    panel(
      "<b>怀表　·　" +
        stamp() +
        "</b><p>此刻是「" +
        stages[phase] +
        "」。每四分钟进入下一段，拨快会略过期间的活动。</p><p>点地面、推摇杆或用方向键移动。碰到宾客就会交谈。走进金色出口或点出口名直接换场。</p>",
      [
        ["继续逛", null],
        ...(!finish
          ? [
              ["拨到" + stages[phase + 1], () => advance((phase + 1) * 240)],
              ...(phase < 4 ? [["直接回家", () => advance(1200)]] : []),
            ]
          : []),
      ],
    );
  function step(p, x, y, s) {
    let a = x - p.x,
      b = y - p.y,
      l = Math.hypot(a, b);
    p.walk = l > 2;
    if (l > 2) {
      p.x += a * Math.min(1, s / l);
      p.y += b * Math.min(1, s / l);
      if (Math.abs(a) > 2) p.dir = Math.sign(a);
    }
    return l;
  }
  function tick(dt) {
    t += dt;
    if (finish) {
      finale(dt);
      return;
    }
    if (t >= 1200) {
      end();
      return;
    } else if (!finish && Math.floor(t / 240) > phase) {
      change(phase + 1);
      if (!pop.hidden) return;
    }
    let l = people[0];
    for (let p of people) {
      if (p.trip == null) {
        p.goal = p.r;
        p.depart = 0;
        p.trip = 12 + ((p.i * 13) % 61);
        p.back = 0;
      }
      if (
        p.i !== 14 &&
        !(phase === 2 && [5, 10].includes(p.i)) &&
        t >= p.trip &&
        t % 240 < 201
      ) {
        let choices = gates[p.r];
        p.goal =
          choices[(p.i + phase + Math.floor(t / 40)) % choices.length][0];
        p.depart = t;
        p.trip = t + 66 + ((p.i * 5) % 34);
        p.back = t + 30 + ((p.i * 7) % 18);
      }
      if (p.back && t >= p.back) {
        p.goal = +data[p.i][1][phase];
        p.depart = t;
        p.back = 0;
      }
      if (p.goal !== p.r && t >= p.depart && target !== p) {
        travel(p, p.goal, dt, 59 + (p.i % 4) * 6);
        continue;
      }
      if (p.mate && p.mate.r !== p.r) p.mate = null;
      if (phase === 2 && [5, 10].includes(p.i)) {
        let a = t * 0.95 + (p.i === 5 ? 0 : Math.PI);
        step(p, 480 + 80 * Math.cos(a), 410 + 37 * Math.sin(a), dt * 108);
        continue;
      }
      if (p.wait > 0) {
        p.wait -= dt;
        p.walk = false;
        continue;
      }
      if (step(p, p.tx, p.ty, dt * (30 + (p.i % 4) * 6)) < 3) {
        p.wait = 2.5 + Math.random() * 5;
        p.tx = clamp(
          p.x +
            (p.x < 270 ? 1 : p.x > 690 ? -1 : Math.random() < 0.5 ? -1 : 1) *
              (90 + Math.random() * 210),
          90,
          870,
        );
        p.ty = 353 + Math.random() * 118;
      }
    }
    let group = here();
    for (let j = 0; j < group.length; j++)
      for (let k = 0; k < j; k++) {
        let a = group[j],
          b = group[k];
        if (
          a.goal !== a.r ||
          b.goal !== b.r ||
          (phase === 2 && [a.i, b.i].some((i) => [5, 10].includes(i)))
        )
          continue;
        let dx = a.x - b.x,
          dy = a.y - b.y;
        if (Math.abs(dy) < 54 && Math.abs(dx) < 75) {
          let sign = dx < 0 ? -1 : 1;
          a.x = clamp(a.x + sign * dt * 44, 65, 895);
          b.x = clamp(b.x - sign * dt * 44, 65, 895);
          if (a.walk && b.walk) {
            a.ty = a.y > 400 ? 355 : 467;
            b.ty = a.ty === 355 ? 467 : 355;
          }
        }
      }
    let x =
        joy[0] +
        (+!!keys.d - !!keys.a) +
        (+!!keys.arrowright - !!keys.arrowleft),
      y =
        joy[1] + (+!!keys.s - !!keys.w) + (+!!keys.arrowdown - !!keys.arrowup);
    me.walk = false;
    if (x || y) {
      follow = false;
      target = null;
      step(me, me.x + x * 100, me.y + y * 100, dt * 206);
    } else if (follow) {
      if (l.r !== room) moveRoom(l.r);
      if (dist(me, l) > 88) step(me, l.x, l.y, dt * 187);
    } else if (target) {
      if (target.r != null && target.r !== room) target = null;
      else if (target.i != null || target.spot) {
        if (dist(me, target) < (target.spot ? 66 : 43)) {
          let p = target;
          target = null;
          interact(p);
        } else step(me, target.x, target.y, dt * 215);
      } else if (step(me, target.x, target.y, dt * 215) < 3) target = null;
    }
    me.x = clamp(me.x, 39, 921);
    me.y = clamp(me.y, room === 3 ? 357 : 339, 492);
    if (!pop.hidden) return;
    if (!finish && !follow) {
      let exit = gates[room].find(gateTouch);
      if (exit) {
        cross(exit);
        return;
      }
      for (let q of [...locked])
        if (q.r !== room || dist(me, q) > 81) locked.delete(q);
      let bumped = here()
        .filter(
          (q) =>
            Math.abs(q.x - me.x) < 43 &&
            Math.abs(q.y - me.y) < 35 &&
            !locked.has(q),
        )
        .sort((a, b) => dist(me, a) - dist(me, b))[0];
      if (
        bumped &&
        clock - lastChat > 0.55 &&
        (!target || target.i == null || target === bumped) &&
        !target?.spot
      ) {
        interact(bumped);
        return;
      }
    }
    if (t >= next && !finish) {
      next = t + 6 + Math.random() * 3;
      let list = here(),
        p = list[Math.floor(Math.random() * list.length)];
      if (p) {
        let q = list.filter((o) => o !== p && dist(o, p) < 224)[0];
        let lines = [
          ["领结别再动了。", "过来，我给你介绍一下。"],
          ["小孩呢？", "这回换你去找。"],
          ["借一步说话。", "他就在那边。"],
          ["别紧张。", "先把杯子放下。"],
          ["我记得，老师。", "左手……还是右手？"],
          ["他常来这里吗？", "请让一让。"],
          ["请替我向夫人问好。", "请坐。"],
          ["你看那边。", "我去拿饮料。"],
          ["晚上好，小先生。", "我替您收好。"],
          ["他总爱赢。", "有谁见过 Mattia？"],
          ["一、二、三……", "请再来一曲！"],
          ["你也第一次来吗？", "明年见。"],
          ["他叫什么名字？", "原来如此。"],
          ["年轻真好啊。", "去年可热闹了。"],
          ["小心烫。", "再拿一颗吧。"],
          ["南门，请。", "当心台阶。"],
        ][p.i];
        bubble(
          p,
          Math.random() < 0.42 && (p.i !== 8 || story)
            ? data[p.i][4]
            : lines[Math.floor(Math.random() * 2)],
        );
        if (
          q &&
          Math.abs(q.x - p.x) > 86 &&
          p.goal === room &&
          q.goal === room &&
          !(phase === 2 && [q.i, p.i].some((v) => [5, 10].includes(v)))
        ) {
          p.walk = q.walk = false;
          p.wait = q.wait = 5.7;
          q.dir = Math.sign(p.x - q.x);
          p.dir = -q.dir;
          q.msg = ["是吗？", "晚上好。", "我也听说了。", "您请。"][
            Math.floor(Math.random() * 4)
          ];
          q.until = t + 5.5;
        }
      }
    }
    refresh();
  }
  cv.onpointerdown = (e) => {
    if (dance) {
      hit();
      return;
    }
    if (!live || !pop.hidden || finish) return;
    let b = cv.getBoundingClientRect(),
      x = ((e.clientX - b.left) * 960) / b.width,
      y = ((e.clientY - b.top) * 540) / b.height;
    let gate = gates[room].find(
      (g) =>
        (Math.abs(x - g[3]) < 63 && Math.abs(y - g[4]) < 24) ||
        (Math.abs(x - g[1]) < 43 && Math.abs(y - g[2]) < 26),
    );
    if (gate) {
      cross(gate);
      return;
    }
    follow = false;
    target =
      Math.abs(x - point().x) < 33 && Math.abs(y - point().y + 44) < 21
        ? point()
        : [...here()]
            .sort((a, b) => b.y - a.y)
            .find(
              (p) => Math.abs(p.x - x) < 34 && y > p.y - 119 && y < p.y + 23,
            ) ||
          (Math.abs(x - point().x) < 45 && Math.abs(y - point().y + 30) < 60
            ? point()
            : {
                x: clamp(x, 40, 920),
                y: clamp(y, room === 3 ? 357 : 339, 491),
              });
  };
  $("#act").onclick = () => {
    let p = dist(me, point()) <= 91 ? point() : near();
    if (dist(me, p) < 112) interact(p);
    else {
      follow = false;
      target = p;
    }
  };
  const pad = $("#pad");
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId);
    pad.onpointermove(e);
  };
  pad.onpointermove = (e) => {
    if (!pad.hasPointerCapture(e.pointerId)) return;
    let b = pad.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2,
      l = Math.max(1, Math.hypot(x, y));
    joy = [x / l, y / l];
    $("#pad i").style.transform =
      "translate(" + joy[0] * 70 + "%," + joy[1] * 70 + "%)";
  };
  pad.onlostpointercapture = clearMove;
  onkeydown = (e) => {
    let k = e.key.toLowerCase();
    if (dance) {
      if (!e.repeat && [" ", "enter"].includes(k)) hit();
      return;
    }
    if (e.repeat && !keys[k]) return;
    if (["enter", " ", "e"].includes(k)) {
      e.preventDefault();
      if (e.repeat) return;
      if (!pop.hidden) {
        if (pop.querySelectorAll("button").length === 1)
          pop.querySelector("button").click();
      } else if (live) $("#act").click();
      else $("#start").click();
    } else keys[k] = true;
  };
  onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
  onblur = clearMove;
  function label(x, y, str, bg, fg, size = 16) {
    c.font = "bold " + size + 'px Georgia,"Noto Sans CJK SC",sans-serif';
    let w = c.measureText(str).width + 22;
    x = clamp(x, w / 2 + 4, 956 - w / 2);
    c.fillStyle = bg;
    c.beginPath();
    if (c.roundRect) c.roundRect(x - w / 2, y - 14, w, 29, 10);
    else c.rect(x - w / 2, y - 14, w, 29);
    c.fill();
    c.textAlign = "center";
    c.fillStyle = fg;
    c.fillText(str, x, y + 6);
  }
  function drawDoll(p) {
    let i = p.i,
      d = data[i] || ["Cassano", "", "#126450", "#71351e"],
      hair = d[3],
      coat = d[2],
      ink = "#251723",
      skin = "#f7be8b",
      s = (i === 16 ? 2.64 : 3.05) * (p.y / 1200 + 0.66),
      a = p.walk ? Math.round(Math.sin(clock * 13) * 2) : 0;
    c.save();
    c.translate(Math.round(p.x), Math.round(p.y));
    c.scale(s * p.dir, s);
    c.fillStyle = "#230e2466";
    c.beginPath();
    c.ellipse(0, 0, 10, 2.2, 0, 0, 7);
    c.fill();
    function box(x, y, w, h, col) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    }
    for (let j of [-1, 1]) {
      let x = j < 0 ? -5 : 1;
      box(x, -11, 4, 11 - Math.max(0, j * a), ink);
      box(x + 1, -10, 2, 7 - Math.max(0, j * a), "#3a3442");
      box(x, -2 - Math.max(0, j * a), 5, 2, ink);
    }
    c.translate(
      0,
      -Math.abs(a) * 0.5 + (p.walk ? 0 : Math.sin(clock * 2 + i) * 0.25),
    );
    box(-6, -20, 12, 13, ink);
    box(-5, -20, 10, 12, coat);
    for (let j of [-1, 1]) {
      let x = j < 0 ? -8 : 5;
      box(x, -19, 3, 10 + j * a, ink);
      box(x + 1, -18, 2, 7 + j * a, coat);
      box(x, -11 + j * a, 3, 1, "#ffedcf");
      box(x, -10 + j * a, 3, 2, skin);
    }
    if ([10, 12].includes(i))
      for (let k = 0; k < 12; k++)
        box(-5 - (k >> 1), -14 + k, 10 + 2 * (k >> 1), 1, coat);
    for (let k = 0; k < 7; k++) {
      let w = 3 - (k >> 1);
      box(-w, -20 + k, w * 2 + 1, 1, "#fff2d6");
      box(-w - 1, -20 + k, 1, 1, "#c69b66");
    }
    box(-2, -19, 5, 2, i === 16 ? "#edb340" : "#772236");
    box(3, -16, 2, 1, "#fff1d8");
    box(0, -12, 1, 1, "#dfb365");
    box(0, -10, 1, 1, "#dfb365");
    box(-7, -31, 14, 10, ink);
    box(-5, -23, 10, 3, ink);
    box(-5, -29, 11, 7, skin);
    box(-3, -22, 7, 2, skin);
    box(-7, -25, 2, 3, "#d7916b");
    box(-2, -25, 1.5, 2.2, ink);
    box(4, -25, 1.5, 2.2, ink);
    box(-4, -23, 2, 1, "#ed9779");
    box(1, -21, 2, 0.6, "#a45846");
    box(-8, -31, 15, 5, ink);
    box(-6, -33, 11, 4, ink);
    box(-7, -31, 13, 4, hair);
    box(-5, -32, 10, 2, hair);
    box(-7, -28, 3, 4, hair);
    for (let k = 0; k < 6; k++) {
      let h = (i * 7 + k * 3) % 5;
      box(-6 + 2 * k, (-30 - h / 2) | 0, 3, h + 3, hair);
      box(-6 + k * 2, -30 - (h >> 1), 2, 1, "#ffcf842e");
    }
    if (i === 16 || i === 0) {
      box(-8, -30, 3, 3, hair);
      box(-5, -34, 4, 2, hair);
      box(1, -34, 3, 3, hair);
    }
    if (i === 3 || i === 13) {
      box(-4, -26, 5, 1, "#916035");
      box(2, -26, 5, 1, "#916035");
    }
    c.restore();
    if (i === 16) {
      c.fillStyle = "#fff4a3";
      c.strokeStyle = "#61401d";
      let h = p.y - s * 36 - 13 + Math.sin(clock * 3) * 3;
      c.beginPath();
      c.moveTo(p.x - 8, h);
      c.lineTo(p.x + 8, h);
      c.lineTo(p.x, h + 9);
      c.closePath();
      c.fill();
      c.stroke();
    }
  }
  function render() {
    c.setTransform(1.5, 0, 0, 1.5, 0, 0);
    let img = room === 4 ? lib : atlas;
    if (!img.naturalWidth) return;
    if (room === 4) c.drawImage(lib, 0, 0, 960, 540);
    else
      c.drawImage(
        atlas,
        (room % 2) * 836 + 2,
        Math.floor(room / 2) * 470 + 2,
        832,
        466,
        0,
        0,
        960,
        540,
      );
    let g = c.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, "#110b2155");
    g.addColorStop(0.3, "#36153405");
    g.addColorStop(0.76, "#33172810");
    g.addColorStop(1, "#1f102a99");
    c.fillStyle = g;
    c.fillRect(0, 0, 960, 540);
    for (let i = 0; i < 73; i++) {
      let x = (i * 117.7 + 7 * Math.sin(clock + i)) % 960,
        y = (i * 77 + clock * (room === 2 ? 20 : 4)) % 540;
      c.fillStyle =
        "rgba(255,245,210," + (0.38 + 0.32 * Math.sin(i + clock)) + ")";
      c.fillRect(x, y, (i % 3) + 1, (i % 3) + 1);
    }
    if (!live) return;
    if (dance) {
      danceFrame();
      return;
    }
    let mark = point();
    label(
      mark.x,
      mark.y - 44 + Math.sin(clock * 3) * 3,
      "✦",
      "#302032b0",
      "#ffe2a0",
      19,
    );
    let arr = [...here(), me].sort((a, b) => a.y - b.y);
    arr.forEach(drawDoll);
    let boxes = [];
    for (let p of [me, ...here()]) {
      let x = clamp(p.x, 57, 903),
        y = p.y + 15;
      while (
        boxes.some((b) => Math.abs(b.x - x) < 94 && Math.abs(b.y - y) < 26)
      )
        y -= 29;
      boxes.push({ x, y });
      label(
        x,
        y,
        p === me ? "Cassano" : data[p.i][0],
        p === me ? "#134637ef" : "#241829ca",
        "#fff4cf",
        15,
      );
    }
    let bs = [];
    for (let p of arr.filter((p) => p.until > t).slice(0, 3)) {
      let x = clamp(p.x, 119, 841),
        y = p.y - 142;
      while (bs.some((b) => Math.abs(x - b.x) < 210 && Math.abs(y - b.y) < 34))
        y -= 36;
      bs.push({ x, y });
      label(x, y, p.msg, "#fff3d9", "#422735", 17);
    }
    if (finish) {
      label(
        480,
        73,
        escort
          ? "一起回到入口大厅"
          : people[0].r === room
            ? "Cassano，原来你在这里。"
            : "22:00　·　Liberali 来接你了　/　" + rooms[people[0].r],
        "#24172cec",
        "#ffe2a4",
        19,
      );
      return;
    }
    gates[room].forEach(drawGate);
    if (t < until) label(480, 93, msg, "#24172cec", "#ffe2a4", 19);
    else if (follow)
      label(480, 90, "同行中 · 移动即可离队", "#22182ac9", "#ffe4b9");
  }
  function music() {
    if (!audio || muted || !live || document.hidden) return;
    let n = beat++,
      j = Math.floor(n / 3) % 8,
      k = n % 3,
      base = [50, 45, 47, 42, 43, 50, 45, 45][j],
      mel = [
        66, 69, 74, 73, 69, 64, 66, 71, 74, 73, 69, 66, 67, 71, 76, 74, 69, 66,
        64, 68, 71, 69, 64, 61,
      ];
    function play(m, v, len) {
      let o = audio.createOscillator(),
        g = audio.createGain(),
        a = audio.currentTime;
      o.type = "triangle";
      o.frequency.value = 440 * 2 ** ((m - 69) / 12);
      g.gain.setValueAtTime(0.0001, a);
      g.gain.exponentialRampToValueAtTime(v, a + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, a + len);
      o.connect(g).connect(audio.destination);
      o.start();
      o.stop(a + len);
    }
    play(base + (k ? 12 : 0), 0.045, 1);
    if (k) play(base + 7, 0.025, 0.7);
    play(mel[n % 24] + (Math.floor(n / 24) % 2 ? -12 : 0), 0.036, 1.35);
  }
  let musicTimer;
  function pulse() {
    music();
    musicTimer = setTimeout(pulse, dance ? 600 : phase === 2 ? 364 : 526);
  }
  $("#sound").onclick = () => {
    muted = !muted;
    $("#sound").textContent = muted ? "♫ 关" : "♫ 开";
    if (!muted) audio?.resume();
  };
  $("#start").onclick = () => {
    try {
      audio = new AudioContext();
      audio.resume();
    } catch {}
    live = true;
    ui.hidden = false;
    $("#cover").hidden = true;
    moveRoom(3);
    pulse();
    say(
      [
        ["Ricci", "别动，最后一下。"],
        [
          "Cassano",
          "这是他们今晚第六次替我整理领结。第七次，是 Liberali 哥哥。",
        ],
        ["Liberali", "好了。现在让他们看看，我们 Como 自己养大的小先生。"],
        ["Ricci", "今晚想去哪里都行。回家以前，记得让我们找得到你。"],
      ],
      () => notice("碰面交谈　·　舞卡里可看宾客行踪　·　金色出口换场"),
    );
  };
  let prev = 0;
  function frame(ms) {
    let dt = Math.min(0.06, (ms - prev) / 1000);
    prev = ms;
    clock += dt;
    if (live && !dance && pop.hidden && !document.hidden) tick(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
