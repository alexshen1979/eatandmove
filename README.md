# 吃了别躺

“吃了别躺”是一个微信小程序 MVP：每天一个嘴任务、一个腿任务，晚上两项打卡，没做到就救回来，并用搭子提醒提高回归率。

## 项目结构

- `backend`：Koa + TypeScript API，提供小程序与管理后台接口。
- `admin`：Vue 3 + Element Plus 管理后台。
- `miniprogram`：UniApp 微信小程序，源码在 `miniprogram/src`。
- `吃了别躺_MVP产品设计与需求文档.md`：产品需求文档。

## 本地启动

```bash
npm run install:all
npm run dev:backend
npm run dev:admin
```

小程序开发：

```bash
npm run dev:miniprogram
```

默认后端地址：`http://localhost:4010/api/v1`

微信开发者工具导入路径：`miniprogram/dist/build/mp-weixin`。

后台默认账号见 `.env.example`，生产环境请改成强密码。

## 测试

```bash
npm test
npm run build
```
