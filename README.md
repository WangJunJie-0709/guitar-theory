# 吉他乐理学习小程序

微信小程序 + FastAPI 后端，学习吉他乐理（指板音名 / 音阶 / 和弦 / 收藏）。
架构可扩展到其他乐器（后端新增一条乐器定义即可，前端零改动）。

## 启动后端

    cd backend
    python3 -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    uvicorn app.main:app --reload --port 8000

接口文档：http://127.0.0.1:8000/docs

## 打开小程序

1. 用微信开发者工具导入 `miniprogram/` 目录（测试号 appid）
2. 详情 → 本地设置 → 勾选「不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书」（因后端是 http 本地地址）
3. 预览首页 → 各功能页（指板音名 / 音阶 / 和弦 / 收藏）

## 测试

后端：

    cd backend && ./.venv/bin/pytest -v

前端乐理工具函数（需安装 Node.js）：

    cd miniprogram/utils && node --test

> 本机若未安装 Node.js，可用 macOS 自带的 JavaScriptCore (`jsc`) 跑同样的断言做验证。

## 设计与计划

- 设计文档：`docs/superpowers/specs/2026-06-02-guitar-theory-design.md`
- 实现计划：`docs/superpowers/plans/2026-06-02-guitar-theory-p0-p1.md`

## 后续 (P2/P3)

- P2：音程、调性与和声（级数和弦 I–IV–V、和弦进行）
- P3：声音（发声 / 练耳 / 节奏），练习模块接入进度上报
