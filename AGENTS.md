<!-- RDFZ lesson integration -->
# 实际接入方式

保留 shared 模式，使用 Vite 多入口构建和已有 Node 模型服务。根目录三个 HTML 引用 JSX，src 内 HTML 为页面片段，没有免构建成品。

package.json 的 build 执行 Vite 构建与 scripts/package.mjs。静态产物为 dist/public，服务入口为 dist/server/index.mjs。打包脚本将平台提供的 rdfz-runtime/server.cjs 复制为 dist/server/runtime.cjs，入口以 ./runtime.cjs 导入。发布后入口和 SDK 同在 server 目录，不依赖源码树或运行时 node_modules。静态资源由 SDK 从 public 读取。GET /api/health 在身份检查、业务数据初始化之前返回就绪状态，不读取业务目录或获取锁。

Vite 按 NEXT_PUBLIC_BASE_PATH 配置构建基址。首页 src/index.jsx 在挂载前将两个开放关卡转换为真实链接并移除原 onclick，兼容无尾斜杠入口、index.html 入口和教师挂载前缀。两个关卡返回同目录 index.html。没有教师界面，不新增教师操作。

src/mount.jsx 从当前实际文档推导课件目录，移除已知 HTML 文件名，或为无尾斜杠挂载根补齐目录语义。会话与模型请求因此保留普通入口和教师入口前缀，不使用构建资源基址代替业务挂载目录。公共资源仍使用 Vite 构建基址。

src/game-coulomb.jsx 保留原脚本，仅将时代页面的插入目标调整为 pgTor 的实际父节点，兼容 React 挂载容器。

# 登录与存储

src/mount.jsx 随三个真实入口打包。window.GEWUIdentity.requestLogin() 在当前 frameElement 派发 rdfz:lesson-identity，仅供用户主动操作调用。例如：button.addEventListener('click', () => window.GEWUIdentity.requestLogin())。不新增登录按钮，不在启动、刷新、本机记录保存或身份快照处理时打开登录框。

window.GEWUIdentity.getStudent() 返回最近服务端确认身份的副本；await window.GEWUIdentity.confirmIdentity() 可重新确认，匿名或失败返回 null。GET api/session 使用当前请求的 context.student，宿主消息只触发会话同步，不能作为业务授权凭据。

message 监听先于初始会话读取安装，核验 event.source 与 event.origin，按身份字段值去重。首次快照重新确认会话；身份、班级、分组变化或退出时清空内存身份，取消旧会话及模型请求，并通过代次检查丢弃迟到响应。重复快照不重置页面，不刷新 iframe。

页面初始化、展开板块、实验和导航不等待身份读取。AI.ask 的用户操作经统一请求拦截器校验身份：匿名时派发一次登录事件，停止本次模型请求并使用原离线反馈；确认后由用户再次操作。关闭登录框、会话读取失败和收到快照均不阻断匿名教学流程，也不自动再次弹窗。

gewu-progress 保留原浏览器本机进度，不宣称按学生归属或同步到班级。实验报告仍由浏览器生成下载。当前服务没有业务文件、附件或进度存储。未来新增按身份提交业务时，服务端须逐请求校验 context.student、context.teacher 和所有者权限；身份确认后使用 context.dataScope.dataRoot 隔离文件、附件、缓存与存储，不信任浏览器身份字段，不缓存初始化请求的身份。

# 模型

src/game-coulomb.js 的解释与检验操作共用 AI.ask，通过 api/feedback 调用 server/index.mjs。服务端要求当前请求具有 context.student 和 dataScope，调用 runtimeServices.chatCompletion，保留原 system/user 提示词、非流式展示及失败时的离线反馈。不需要供应商密钥，不直连供应商；摩擦关保留原规则反馈。

现有服务端示例：const result = await runtimeServices.chatCompletion({ messages: [{ role: 'user', content: '问题' }], maxTokens: 1200, timeoutMs: 15000, signal: request.signal }); 文本读取 result.content。图像消息使用 {type:'image',image:{data,mimeType}}。runtimeServices 必须来自当前有效业务请求，不能缓存或借给已结束请求之后的后台任务。

README 中旧供应商配置与独立启动说明不适用于本次宿主部署；实际采用官方 SDK 和宿主模型服务。

# 检查边界

本次仅只读核对入口、资源引用、构建脚本、发布目录、服务路由、导航、身份监听、存储与模型调用。按普通入口和教师入口推演首页到两个开放关卡再返回首页；具体 HTML 的相对返回链接保持挂载前缀。修正后的会话与模型 API 同样保留前缀。未安装依赖、执行仓库脚本、构建或进行浏览器测试，部署后仍需实际验收。
