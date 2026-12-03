<!-- RDFZ lesson integration -->
# 实际接入方式

保留 shared 模式，使用 Vite 多入口构建与现有 Node 模型服务。根目录三个 HTML 引用 JSX，src 内 HTML 为页面片段；未提交可免构建发布的成品。

package.json 的 build 执行 Vite 构建及 scripts/package.mjs。页面产物为 dist/public；服务入口为 dist/server/index.mjs，同目录 runtime.cjs 由打包脚本复制官方 rdfz-runtime/server.cjs 得到。SDK 由平台提供，不重写。服务只依赖 Node 内置模块，运行工作目录为 dist，静态目录为 public。健康检查 /api/health 在身份与业务处理之前返回就绪状态，不读取业务目录或获取数据锁。

Vite 使用 NEXT_PUBLIC_BASE_PATH 配置资源基址，并补齐末尾斜杠。src/index.jsx 在传入 mount 前将两个开放关卡卡片转换为真实链接，移除原 onclick；路径计算位于模块作用域，避免内联事件中的 URL 被 document.URL 遮蔽。从实际首页文档推导目录，兼容无尾斜杠入口、index.html 入口及教师挂载前缀。摩擦与库仑子页均以 index.html 返回同目录首页。没有教师界面，不新增教师操作。

src/game-coulomb.jsx 保留原脚本，仅将四类时代页面的插入目标调整为 pgTor 的实际父节点，兼容 React 挂载容器。

# 登录与存储

src/mount.jsx 随三个入口打包。window.GEWUIdentity.requestLogin() 在当前 frameElement 派发 rdfz:lesson-identity，仅供用户主动操作调用。例如：button.addEventListener('click', () => window.GEWUIdentity.requestLogin())。不新增登录按钮，也不在启动、刷新、本机进度保存或身份快照处理时打开登录框。

window.GEWUIdentity.getStudent() 返回最近服务端确认身份的副本；await window.GEWUIdentity.confirmIdentity() 可重新确认身份，匿名或失败返回 null。api/session 使用每个请求的 context.student。宿主消息仅触发重新确认，不能作为业务授权凭据。

message 监听先于初始会话读取安装，核验父窗口来源与同源 origin，按身份字段值去重。首次快照重新确认会话；学生、班级、分组变化或退出时清空内存身份、取消旧会话及模型请求，并以代次检查丢弃迟到响应。重复快照不重置页面，不刷新 iframe。

页面初始化、展开板块、实验和导航不等待身份加载。现有 AI.ask 请求由统一拦截器检查身份：匿名时只为本次用户操作请求登录并停止模型网络请求，保留离线反馈；确认后由用户再次操作。关闭登录框不影响教学流程，收到身份快照或服务端拒绝响应不会再次弹窗。

gewu-progress 保留原浏览器本机进度，未按平台学生归属，未同步到班级。实验报告仍在浏览器生成下载。当前服务没有业务文件、附件或进度存储。未来新增按身份提交业务时，须由服务端逐请求校验 context.student、context.teacher 及权限，并在身份确认后使用 context.dataScope.dataRoot 隔离文件、附件、缓存与存储；不得信任浏览器快照或跨请求缓存身份。

# 模型

src/game-coulomb.js 的两处教学操作共用 AI.ask，经 api/feedback 调用 server/index.mjs。服务端要求当前请求具有 context.student 与 dataScope，使用 runtimeServices.chatCompletion，保留 system/user 提示词、非流式响应和失败后的原离线反馈。摩擦关保留规则反馈。

服务端调用示例：const result = await runtimeServices.chatCompletion({ messages: [{ role: 'user', content: '问题' }], maxTokens: 1200, timeoutMs: 15000, signal: request.signal }); 返回文本读取 result.content。图像输入使用 {type:'image',image:{data,mimeType}}。平台服务仅用于当前有效请求，不缓存 runtimeServices，不借给后台任务。

README 中旧供应商配置及独立启动说明不代表本次宿主接入；实际采用官方 SDK 和宿主模型服务。

# 检查边界

已只读检查入口、页面片段、构建配置、打包脚本、服务路由、导航、身份监听、本机存储及模型调用点。普通无尾斜杠首页与适用教师首页均按目录解析关卡路径；具体 HTML 子页的 index.html 返回链接保持各自挂载前缀。未安装依赖、执行仓库脚本、构建或进行浏览器测试。上述交互结论来自源码推演，部署后仍需实际验收。
