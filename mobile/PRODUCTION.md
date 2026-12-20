# 面向普通用户的线上 App

最终 App 不能依赖开发者电脑。需要把项目后端部署到手机可访问的服务器地址。当前负责人提供的地址是 `http://43.110.53.68`；用户手机 App 访问这个地址，管理员在电脑浏览器访问 `http://43.110.53.68/admin`。

后端正式部署建议使用 HTTPS、持久化磁盘或 PostgreSQL 保存社交数据、随机的 `PLAYMATE_JWT_SECRET`，并配置 `PLAYMATE_ADMIN_USERNAMES`。当前 HTTP 地址可以用于负责人提供的演示服务器；`127.0.0.1`、局域网地址和 `10.0.2.2` 不能用于普通用户分发。

## 构建用户 APK

```powershell
cd mobile
npm install
.\build-player-apk.ps1 -ServerUrl "http://43.110.53.68" -BuildType debug
```

APK 输出到 `mobile/android/app/build/outputs/apk/debug/app-debug.apk`。正式发布需要配置签名密钥并构建 release 版本。
