# 吃完就躺

副标题：饭后 10 分钟，先别躺，走两步。

“吃完就躺”是一个饭后健康社交极简工具 MVP：每天一个嘴任务、一个腿任务，晚上两项打卡，没做到就救回来，并用搭子提醒提高回归率。名字保留年轻人的自嘲反差，产品文案始终把意图说清楚：不是鼓励躺平，而是吃完先别躺。

## 项目结构

- `backend`：Koa + TypeScript API，提供小程序与管理后台接口。
- `admin`：Vue 3 + Element Plus 管理后台。
- `miniprogram`：UniApp 微信小程序，源码在 `miniprogram/src`。
- `吃完就躺_MVP产品设计与需求文档.md`：产品需求文档。

MVP 已包含轻量商业化闭环：小程序可选择 8 元 7 天监督或 12 元月度监督，并通过模拟支付开通搭子权益；正式上线前将 `/orders/:orderNo/mock-pay` 替换为微信支付下单与回调。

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
npm run self-test
npm run build
```

## GitHub 发布

当前本地仓库远端已配置为：

```bash
git remote add origin https://github.com/alexshen1979/eatandmove.git
```

如果本机安装并登录了 GitHub CLI：

```bash
gh auth login
gh repo create alexshen1979/eatandmove --public --description "吃完就躺 - 饭后健康社交极简工具 MVP"
git push -u origin main
```

如果使用 GitHub Personal Access Token：

```bash
GITHUB_TOKEN=你的token node -e "fetch('https://api.github.com/user/repos',{method:'POST',headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN,'Content-Type':'application/json','User-Agent':'eatandmove'},body:JSON.stringify({name:'eatandmove',private:false,description:'吃完就躺 - 饭后健康社交极简工具 MVP'})}).then(async r=>console.log(r.status,await r.text()))"
git push -u origin main
```
