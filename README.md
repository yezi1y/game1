# The Winter Ball · 年末舞会

Cassano 主控的独立番外。完整解压后，用浏览器打开 index.html。无需安装依赖，也不需要网络。请保留 assets 和其他文件的相对位置。

## 修改游戏

- index.html 包含标题页、画布、摇杆和对话框容器。
- style.css 控制字体、颜色、对话框和手机横竖屏布局。
- game.js 包含玩法与剧情。用编辑器搜索下表中的名称即可定位。
- assets/villa.webp 是四个场景共用的图集，左上舞厅、右上甜品厅、左下露台、右下入口大厅。替换时保持原尺寸和布局。
- assets/library.webp 是私人书房背景。
- 角色由画布代码绘制，音乐使用浏览器合成，两者都在 game.js 中。

| 想修改的内容 | 搜索 |
| --- | --- |
| 宾客名、服装颜色、各时段所在房间、日常台词 | const data |
| 九段长对话和分支 | const tales、function tale |
| 场景出口、物件位置 | const gates、spots |
| 走动、碰面、跨房间 | function tick、function travel |
| 舞会时间线与身份揭示 | function change |
| 圆舞曲、送甜品、棋局等 | function beginDance、function specialSpot、function extraPerson |
| 散场寻找和返程 | function finale、function afterBall、function home |
| 角色绘制与背景音乐 | function drawDoll、function music |

长对话以竖线分隔台词。开头由宾客先说，选择后的分支保留 Cassano| 前缀。角色编号与 data 数组顺序相对应，首位是 0。修改现有文本时请保留分隔符和编号。

## 可选的单文件导出

直接编辑三份源码，保存后刷新 index.html 即可测试。需要把游戏发给别人时，在本目录用 Python 3 运行 python build.py（部分系统使用 python3 build.py），会在同一目录生成 Winter-Ball-Stories.html。重复运行会覆盖上次导出文件。
