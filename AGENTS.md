<!-- RDFZ lesson integration -->
# 实际接入方式

保留 shared 模式，使用现有 Vite 多入口构建和 Node 模型服务。根目录三个 HTML 引用 JSX，src 内 HTML 为页面片段，没有可免构建发布的完整成品。

package.json 的 build 执行 Vite 和 scripts/package.mjs。页面输出到 dist/public；服务入口为 dist/server/index.mjs，官方 rdfz-runtime/server.cjs 被复制为同目录 runtime.cjs。发布后入口导入 ./runtime.cjs，静态页面由 SDK 从 public 读取；服务无需仓库根 node_modules 或源码目录。SDK 由平台提供，不修改。健康检查 /api/health 在鉴权业务和数据初始化前返回，不获取数据锁。

Vite 按 NEXT_PUBLIC_BASE_PATH 设置资源基址。src/mount.jsx 从实际文档 URL 推导课件目录，用于 api/session 和 api/feedback，保留教师挂载前缀。无尾斜杠首页按课件目录处理；明确的 HTML 文件入口按所在目录处理，不对所有文档 URL 追加斜杠。

src/index.jsx 在挂载前把两个开放关卡卡片转换为真实 href，移除 onclick。普通首页和教师首页均在各自目录打开 game-friction.html、game-coulomb.html；两个子页返回同目录 index.html。没有教师界面，不新增角色操作。src/game-coulomb.jsx 将动态时代页面插入 pgTor 的实际父节点，保留原脚本执行顺序。

# 登录与存储

src/mount.jsx 随三个入口发布。主动登录入口为 window.GEWUIdentity.requestLogin()，仅在用户主动操作时调用，例如 button.addEventListener('click', () => window.GEWUIdentity.requestLogin())。函数在当前 frameElement 派发 rdfz:lesson-identity；启动、刷新、保存本机进度、接收快照均不派发。

window.GEWUIdentity.getStudent() 返回最近服务端确认身份的副本；await window.GEWUIdentity.confirmIdentity() 重新读取会话，匿名或失败返回 null。api/session 每次读取 context.student。message 监听在初始读取前安装，核验父窗口来源和同源 origin，按身份字段值去重。首次快照触发会话确认；身份、班级或分组变化以及退出时清空内存身份，取消旧会话和模型请求，通过代次校验丢弃旧身份模型响应。重复快照不重置页面，不刷新 iframe。

页面挂载、展开板块、实验和导航不等待身份加载。已有模型操作经 fetch 拦截器校验身份；匿名主动操作只请求登录并停止本次模型网络请求，原离线反馈继续可用。登录后由用户再次操作。关闭登录框、会话失败和服务端拒绝不会触发自动重新登录。

gewu-progress 继续保存浏览器本机进度，不声明已按学生归属或同步到班级。实验报告仍在浏览器生成下载。当前服务没有个人文件、附件或进度存储。未来新增按身份提交业务时，服务端必须逐请求校验 context.student、context.teacher 和所有者权限，并在确认身份后使用 context.dataScope.dataRoot 隔离文件、附件、缓存和存储。不得信任浏览器身份快照或缓存某次请求的身份作为共享服务身份。

# 模型

src/game-coulomb.js 的解释和检验操作共用 AI.ask，调用 api/feedback；server/index.mjs 要求当前请求具有 context.student 与 dataScope，使用 runtimeServices.chatCompletion，返回 result.content。保留原 system/user 提示词、非流式展示和失败后的离线反馈。摩擦关继续使用规则反馈。当前路径没有供应商直连或 Key 配置依赖。

服务端示例：const result = await runtimeServices.chatCompletion({ messages: [{ role: 'user', content: '问题' }], maxTokens: 1200, timeoutMs: 15000, signal: request.signal }); const text = result.content;

runtimeServices 必须来自当前有效业务请求，不缓存或借给请求结束后的任务。图像消息使用 {type:'image',image:{data,mimeType}}。模型由平台选择，不传供应商模型名和 temperature。

README 中旧供应商和独立启动说明不代表本次部署方式，实际使用官方 SDK 与宿主模型服务。

# 检查边界

本次只读检查了真实入口、资源引用、构建脚本、锁文件、发布依赖布局、业务路由、身份监听、模型调用及跨页往返路径。没有执行仓库脚本、安装依赖、修改工作区、构建、启动服务或进行浏览器测试；交互与路径结论均来自源码推演，仍需部署验收。
