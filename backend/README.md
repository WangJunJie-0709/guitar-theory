# Guitar Theory Backend

## 安装
    cd backend
    python3 -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt

## 运行
    uvicorn app.main:app --reload --port 8000

接口文档: http://127.0.0.1:8000/docs

## 测试
    pytest -v
