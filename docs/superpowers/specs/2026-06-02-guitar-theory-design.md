# 吉他乐理学习小程序 — 设计文档

- 日期：2026-06-02
- 作者：junjie.wang
- 状态：已确认，待写实现计划

## 1. 目标与背景

做一个**自己用**的乐理学习小程序，第一阶段聚焦**吉他乐理**，但架构必须**灵活、可扩展到其他乐器**（尤克里里、贝斯等）。

- 前端：**微信小程序**
- 后端：**Python + FastAPI**
- 存储：**SQLite**
- 第一阶段**不做声音**（练耳/发声列入后续 P3）

## 2. 架构

采用「**知识数据由后端下发、计算在前端完成**」的方案：

```
微信小程序 (前端)                  FastAPI (后端)              SQLite
─────────────────                ───────────────            ────────
指板渲染 / 乐理计算  ──HTTP/JSON──▶  /instruments  乐器定义     静态知识数据
和弦图 / 音阶高亮                    /theory       公式/调式      (启动时从 JSON 载入)
收藏/进度 UI                        /favorites    收藏 CRUD     user_data 表
                                    /progress     练习进度
```

- 后端是「**乐理知识 + 乐器定义**」的数据源，提供结构化 JSON。
- 前端拿到「配方」后在本地完成指板渲染与高亮计算，**可缓存、响应快、可离线浏览**。
- **扩展新乐器：后端新增一条乐器定义即可，前端零改动。**

### 选型理由（备选方案对比）

- 方案 A（逻辑全在后端）：每次操作需联网、慢、不可离线 —— 否决。
- 方案 B（逻辑全在前端）：扩展乐器/改公式需发版小程序 —— 与「灵活扩展」目标冲突，否决。
- **方案 C（知识下发 + 前端计算）：兼顾扩展性与体验 —— 采用。**

## 3. 数据模型

**核心原则：所有乐理用「半音数 (0–11)」表达，与乐器无关；乐器只提供每根弦的起始音。** 前端把两者组合即可算出任意乐器指板上的位置。

### 静态知识数据（后端 JSON → 启动载入）

```
Instrument（乐器定义）
  id: "guitar-standard"
  name: "吉他（标准定弦）"
  string_count: 6
  tuning: ["E4","B3","G3","D3","A2","E2"]   # 1弦 → 6弦
  fret_count: 24
  # 扩展示例: "ukulele", 4弦, ["A4","E4","C4","G4"]

ScaleFormula（音阶公式，乐器无关）
  id: "major"  name: "大调"  intervals: [0,2,4,5,7,9,11]   # 半音偏移

ChordFormula（和弦公式，乐器无关）
  id: "maj7"  name: "大七和弦"  symbol: "maj7"  intervals: [0,4,7,11]

ModeTable / IntervalTable —— 同样用半音偏移表达，乐器无关
```

### 用户数据（SQLite）

```
Favorite
  id (PK), user_id, type ("scale" | "chord"), payload (JSON), created_at

Progress
  id (PK), user_id, module, item, attempts, correct, updated_at
```

> 自己用：先用简单的 `user_id` 字段（默认 "me"），暂不做登录鉴权；以后要多用户再加。

## 4. 模块拆分与开发分期

| 模块 | 内容 | 分期 |
|---|---|---|
| 指板组件 Fretboard | 通用指板渲染（按乐器定义画弦/品/点位、高亮音） | P0 |
| 指板音名 Notes | 显示/隐藏每个品的音名，记忆练习 | P0 |
| 音阶 Scales | 选调 + 音阶类型，指板高亮、根音标记 | P1 |
| 和弦 Chords | 和弦构成、指法图、指板位置 | P1 |
| 收藏/进度 | 收藏音阶/和弦、记录练习正确率 | P1 |
| 音程 Intervals | 两音音程识别与构成 | P2 |
| 调性和声 Keys/Harmony | 调号、级数和弦 I–IV–V、和弦进行 | P2 |
| 练耳/节奏 | （需声音）听辨 | P3（后续） |

P0/P1 先做出能用的核心，P2/P3 逐步增量。

## 5. API 设计（FastAPI）

```
GET    /api/instruments              所有乐器定义
GET    /api/instruments/{id}         单个乐器
GET    /api/theory/scales            所有音阶公式
GET    /api/theory/chords            所有和弦公式
GET    /api/theory/intervals         音程表
GET    /api/theory/modes             调式表
GET    /api/favorites?user_id=       获取收藏
POST   /api/favorites                新增收藏
DELETE /api/favorites/{id}           删除收藏
GET    /api/progress?user_id=        获取进度
POST   /api/progress                 上报一次练习结果
GET    /docs                         FastAPI 自动接口文档
```

## 6. 目录结构

```
/Users/admin/guitar-theory/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI 入口
│   │   ├── models.py          # SQLModel/Pydantic 模型
│   │   ├── database.py        # SQLite 连接
│   │   ├── data/              # 乐器/音阶/和弦 等静态 JSON 知识库
│   │   │   ├── instruments.json
│   │   │   ├── scales.json
│   │   │   └── chords.json
│   │   └── routers/           # instruments / theory / favorites / progress
│   ├── requirements.txt
│   └── README.md
└── miniprogram/               # 微信小程序
    ├── app.json / app.js
    ├── pages/                 # 各功能页面
    ├── components/fretboard/  # 通用指板组件
    └── utils/theory.js        # 前端乐理计算
```

## 7. 前置依赖 / 注意事项

- 运行微信小程序需安装**微信开发者工具**；正式预览需要小程序 **AppID**（开发期可用「测试号」）。
- 第一阶段无声音，指板/和弦图为纯视觉渲染。
- 乐理半音映射统一以 C=0、C#=1 … B=11 为基准。
