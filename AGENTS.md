# Liquid Glass UI — Agent 工作指南

本文档为后续接手或协作开发的 AI Agent 提供项目背景、架构约定、避坑规范、标准改造流程与剩余目标。修改文档站或组件前请先完整阅读以下约定。

---

## 1. 项目定位与目标

**Liquid Glass UI** 是一个基于 **shadcn/ui（`base-nova` / `@base-ui/react`）+ Tailwind CSS v4 + Motion（`motion/react`）+ 内置 Liquid Glass 折射内核（`liquid-lens` / `liquid-surface`）** 构建的 **Apple macOS 27 & iOS 27 Liquid Glass 风格响应式组件库**。

### 核心目标
1. **将全部 shadcn/ui 基础组件升级为 Apple Liquid Glass 风格**：
   - 目前 `components/ui/` 中已通过 shadcn CLI 安装了完整的 63+ 个基础组件，需要将它们逐步按 **Apple macOS 27 UI Kit**（桌面端）与 **Apple iOS 27 UI Kit**（移动端）的尺寸、材质、交互与动效规范完成重构。
   - 官方设计稿本地存放路径（已加入 `.gitignore`，不提交至 Git；可直接用 Python `zipfile` + `json` 解析内部图层色值/圆角/模糊/间距）：
     - `sketch/Apple macOS 27 UI Kit.sketch`
     - `sketch/Apple iOS 27 UI Kit.sketch`
     - 若本地 `sketch/` 目录不存在或为空，请前往苹果官方设计资源页下载对应的 macOS / iOS Sketch UI Kit 并放入 `sketch/` 目录：https://developer.apple.com/design/resources/
2. **原生视口响应式跨端形态切换**：
   - 桌面端（`>= 768px`）遵循 macOS 27 交互与密度，移动端（`< 768px`）自动切换 iOS 27 触控人体工学或交互形态（例如 `Select` 在桌面端为悬浮下拉菜单，移动端自动切换为可下滑关闭的浮动 `Drawer` 列表）。
3. **全局 Liquid Glass 通透度可配置（透明 Clear ↔ 色调 Tinted）**：
   - 提供可独立安装复用的 `LiquidGlassProvider`、`useLiquidGlass()` 与 `LiquidGlassTintSlider`，让外部项目接入后也能像 Apple 系统设置一样实时调节全站玻璃通透度。
4. **纯静态文档站与 Shadcn Registry 分发**：
   - 文档站基于 Next.js 16 + Fumadocs 16（`output: 'export'` 纯静态导出，零后端依赖），内置静态多语言/中文全文搜索与 shadcn 风格的 `Preview / Code` + 桌面/平板/手机真实视口切换预览器。
   - 所有组件通过 `scripts/sync-registry.mjs` 自动同步并打包为 `public/r/<name>.json`（静态导出到 `out/r/<name>.json`），支持外部项目通过 `npx shadcn@latest add @liquid-glass/<component>` 一键安装。

---

## 2. 必须遵守的架构与设计约束（避坑必读）

### 2.1 纯视口响应式（严禁引入 `platform` 属性）
- **禁止**设计 `platform="ios" | "macos"` prop 或 `PlatformProvider`！
- 样式响应式统一使用 Tailwind 原生移动优先断点：**移动端（`< 768px`）默认 iOS 27，桌面端 `md:`（`>= 768px`）切换 macOS 27**。
- 当桌面与移动端的 **DOM 结构或交互容器完全不同** 时（如 `Select` 切 `Drawer`、`Dialog` 切 `Drawer`、`Popover` 切 `Sheet/Drawer` 等），使用 shadcn 内置的 `useIsMobile()`（`hooks/use-mobile.ts`，`768px` 断点）。
- **页面上直接显示**（不是打开才出现的浮层）且两端结构不同的内容不要只靠 `useIsMobile()`：它在 SSR 与水合阶段返回 `false`，手机上首屏会先显示桌面布局再切换。统一使用 `hooks/use-mobile.ts` 导出的 `useIsMobileLayout()`（基于 `useSyncExternalStore`，服务端快照为 `null`）：未知时两种布局都渲染、用 `md:hidden` / `max-md:hidden` 只显示其一，水合后只留一种（水合后才挂载的直接拿到结果，参考 `DataTable`、`Tree`、`Command`）。两份会同时挂载，调用方传入的 `ref` 不能同时交给两份（另一份卸载时会把它置为 `null`），所以 `Table` 的 `ref` / `children` 不适用这种做法；仅尺寸/位置有差异的控件（如 `Switch`、`Slider` 滑块）则直接用 Tailwind `md:` 响应式样式，不必双份渲染。

### 2.2 保持 shadcn 标准 API 简洁正交
- **不要过度发明或平铺冗余 `variant`**。以 `Button` 为准：仅保留 shadcn 原生 6 个语义变体（`default | secondary | outline | ghost | destructive | link`），通过正交属性（如 `glass?: boolean`）叠加液态玻璃效果。
- **不要人为制造方角/直角预设**：组件默认采用 Apple 27 圆角胶囊/柔和圆角，外部用户若需小圆角或直角直接在 `className` 用 Tailwind 覆盖（如 `rounded-md`）。
- 尽量 100% 兼容原有 shadcn JSX 结构与受控/非受控 props（含表单 `name`、`required` 等）。自己实现的选择器（手机端 `Select` / `Combobox`、`TreeSelect`）统一在触发器前渲染 `<FormValue>`（`components/ui/form-value.tsx`）提交表单值：浏览器不校验 `type="hidden"` 与 `readOnly` 的输入框，直接写隐藏输入框会让 `required` 失效。两端实现不同的组件须共用一份值，否则窗口跨过 768px 时会丢失已选内容。
- **全局设置与组件覆盖（统一规则）**：`<LiquidGlassProvider>` 提供 `locale` / `messages` / `glass` / `disableMotion` 与通透度 `tint`、强调色 `accent` 的全局设置，`<LiquidGlassConfig>`（同样这些项，`tint` / `accent` 为固定值）只覆盖某个子树；组件自身的同名属性永远优先。
  - **组件属性作用于其内部一切**：组件上显式传入的 `glass` / `disableMotion` / `locale` / `messages` 会作用于它的子部件、子元素、内部用到的其他组件与打开的浮层（`glass` 不会造成玻璃叠玻璃：玻璃表面上的控件仍由 Over-Glass 自动改为平涂）。实现上复合组件 / 表面导出一个薄包装，把属性交给 `<LiquidGlassConfig>`（或带文案的组件用 `<LiquidGlassComponentConfig component="<键>" … glass disableMotion>`），真正的实现在 `XxxImpl` / `XxxRoot` 中（参考 `dialog.tsx` 的 `DialogContent` → `DialogContentImpl`）；Button / Input / Switch 等不渲染其他库组件的叶子控件无需包装。新增复合组件须照此处理。
  - **通透度与强调色的局部化**：最外层 Provider 写入 `:root`（全局）；嵌套的 Provider 自动变为局部（`syncToRoot` 默认按是否嵌套判断，一般无需手传）；`<LiquidGlassConfig tint accent>` 渲染 `display: contents` 的 `[data-liquid-glass-scope]` 元素重新派生 CSS Token，并覆盖 `useLiquidGlass()` 的 `tint` / `accent`。**所有挂到 `<body>` 的 Base UI `Portal` 必须展开 `useLiquidGlassPortalProps()`**（`<XxxPrimitive.Portal {...portalProps}>`），否则局部区域里打开的浮层会退回全局通透度 / 强调色；只挂到组件自身 DOM 内插槽的 `createPortal` 不需要。优先级：组件属性 > 最近外层作用域（不透明表面 / 组合、外层组件的 `locale` / `messages`、`LiquidGlassConfig`）> Provider > 内置默认（玻璃、开启动效、英文）。组件里**禁止写 `glass = true` / `disableMotion = false` 这类默认值**（否则全局设置失效），一律解构为 `xxxProp` 再用 `useInheritedGlass()`（`liquid-surface`）/ `useLiquidReducedMotion()`（`liquid-glass-provider`，已合并系统「减少动态效果」，勿再单独调 `useReducedMotion()`）解析。
- **组件内置 i18n（不依赖任何 i18n 框架）**：语言为 `en` / `zh-CN` / `zh-TW` / `ja` / `ko` / `es` / `fr` / `de` / `pt` / `ru` / `it` / `ar` 共 12 种，任意 BCP 47 标签经 `resolveLiquidGlassLocale` 归一，未内置的语言（如 `vi`）回退英文、由 `messages` 补齐（原始标签经 `useLiquidGlassLocaleTag()` 读取，供 `Intl` 使用）。每个带文案的组件 / 区块自带 `Record<LiquidGlassLocale, XxxMessages>` 词典（12 种语言须全部补齐）并**导出 `XxxMessages` 类型**，统一用 `useLiquidGlassTranslation("<键>", TABLE, { locale, messages }?)` 取文案——按「内置文案 → 全局 / 作用域 `messages[键]` → 组件自身 `messages`」逐层深合并；键为组件名的 camelCase（`select`、`dropdownMenu`、`dataTable`、`vellum`…，完整列表见 `content/docs/i18n.mdx`「文案键一览」，新增组件须同步）。**根部件**（`Select`、`Dialog`、`DataTable`…）暴露 `locale` / `messages`（类型 `LiquidGlassTextProps<XxxMessages>`），复合组件用 `<LiquidGlassComponentConfig component="<键>">` 包住子树，使所有子部件与 Portal 浮层生效（参考 `components/ui/dialog.tsx` 的 `Dialog` → `DialogRoot` 包装写法）；单部件组件直接把 `{ locale, messages }` 传给 Hook（参考 `spinner.tsx`、`upload.tsx`）。`messages` 属于编写时的语言：组件切换到别的 `locale` 后不再继承外层 `messages`。非 React 的命令式逻辑由组件把解析好的文案或 locale 传入，不要自行读取全局语言；`Calendar` 的 `locale` 同时接受语言标签（`Intl` 格式化）与 react-day-picker `Locale` 对象。组件页文档末尾的「语言与文案」小节由 `node scripts/sync-i18n-docs.mjs` 生成（标记 `{/* i18n:auto */}` 之后的内容，勿手改），改文案或新增带文案组件后重新运行（新组件需先加入脚本的 `items` 列表）。`ar` 为从右到左语言，新增布局需检查方向。
- **从右到左（RTL）布局**：样式一律用逻辑方向类（`ps / pe / ms / me / start / end / text-start / border-s / rounded-s`），只有居中（`left-1/2 -translate-x-1/2`）、按像素坐标平移的指示器，以及明确指定物理方向的属性（`Sheet side="right"`、`Toaster position="top-right"`、`data-[side=left]`）才用左右类。表示前进 / 后退的箭头加 `rtl:rotate-180`，展开时旋转的箭头还要写 `rtl:…:rotate-90`；子菜单与侧栏提示的 `side` 用 `inline-end`。渲染期的动画方向用 `useDirection()`，拖动与 ← → 按键在事件里读 `getComputedStyle(el).direction`。代码、快捷键、色值、验证码、`+N` 计数固定从左到右（`dir="ltr"` 或 `[unicode-bidi:plaintext]`）。**不要用 `:dir()`**（Lightning CSS 会改写成按语言匹配，嵌套的 LTR 区域会失效）。文档站的 `RootProvider` 自带 `DirectionProvider`，必须传 `dir`，否则所有 Base UI 组件退回 LTR。

### 2.3 全局 Liquid Glass 通透度体系（透明 `0` ↔ 色调 `1`）
- `app/liquid-glass.css` 是 Liquid Glass 变量的**唯一来源**：文档站由 `app/global.css` 引入，`scripts/sync-registry.mjs` 从它解析出 `liquid-glass` registry 项（`:root` → light、`.dark` → dark、其余选择器 → `css`），改变量只改这一个文件，然后运行 `pnpm registry:build`。文件内只能写自定义属性；随通透度 / 强调色变化的变量必须放在与 `[data-liquid-glass-scope]` 共用的块里（放错会报错）；强调色预设由 `LIQUID_GLASS_ACCENTS` 自动生成，勿手改。仅文档站使用的样式写在 `app/global.css`，不会发给用户。它定义了连续控制变量 `--liquid-glass-tint`（`0` = Clear 透明，`0.5` = Regular 标准，`1` = Tinted 色调；**默认值统一为 `0.75`**，即 `LIQUID_GLASS_DEFAULT_TINT`，CSS Token 初始值与所有 `var(--liquid-glass-tint, 0.75)` 兜底须同步）及其派生变量：
  - `--liquid-surface-menu` / `--liquid-surface-sheet`
  - `--liquid-blur-{small,menu,medium,large}` / `--liquid-saturate`
  - `--liquid-panel-shadow` / `--liquid-panel-shadow-contact`（固定值，不随通透度变化）：平铺在页面上的面板（Card、Sidebar、`liquidPanelGlassClassName`、SettingsSplit、TabsList、Calendar、Command、Upload、Vellum）在浅色下的投影颜色，偏移和模糊仍写在各组件里。**不要再各写一份 `rgba(0,0,0,…)`，也不要调重**：投影会压暗面板四周，通透的面板看起来就像垫了一层白底。深色背景接近黑，投影看不出来，层次靠亮边，深色的投影照旧写在 `dark:` 里；浮在内容上的浮层（菜单、对话框、Toast）和 AppBar、`tab-bar` 要靠投影和下面的内容分开，也不用这两个变量
  - 变量、`data-*` 属性与 id 一律用 `--liquid-*` / `data-liquid-*` / `liquid-*` 命名（强调色为 `--liquid-accent`、`data-liquid-accent`），**不要再出现 `apple` 前缀**
- **所有新建/改造的玻璃表面组件**（面板、弹窗、菜单、卡片、气泡等）底色使用 `bg-(--liquid-surface-menu)` / `bg-(--liquid-surface-sheet)`，折射与模糊统一用 `<LiquidSurfaceBackdrop>`。
- **单一材质内核（禁止另起一套玻璃实现）**：所有玻璃（控件与浮层）统一由 `components/ui/liquid-surface.tsx` 的 `getLiquidGlassMaterial(size, tint)` 解算，尺寸档位取自 Apple 27 Sketch 设计稿：`small`（控件，`Regular - Small`：blur 6 / distortion 0.4）、`menu`（`Menus`：blur 20）、`medium`（卡片 / Toast / Calendar / Command / Dialog / AlertDialog / Sheet / Drawer 及移动端底部抽屉：blur 24）、`large`（Sidebar 等全高常驻容器：`Regular - Large` blur 30 / distortion 0.3）；底色浓度走缓入曲线 `--liquid-glass-ease = 0.1t + 0.9t²`（CSS Token 与 `getLiquidGlassMaterial` 共用），透明端保持轻量底纱（`0.14~0.18`），背景饱和度 `--liquid-saturate` 为 `1.2→1.4`（设计稿中大面板深色 `1.2` / 浅色 `1.4`；低于 `1` 会发灰、像毛玻璃），中间档（`0.5`）落在平衡柔雾（`0.36~0.39`），色调端接近不透明（`0.94`）；**控件玻璃（`liquidControlGlassClassName`：玻璃 Button / Input / SelectTrigger 等）与菜单浮层共用同一条不透明度曲线**（`fillOpacity = 0.18 + 0.76 × ease`，对应 `--liquid-surface-menu-alpha`，底色为不带透明度的 `--lq-control-from/-to`，切勿再叠一层带透明度的底色）；Slider / Switch / Tabs 的指示器不走这套控件玻璃，保持各自实现。主体模糊按尺寸档位从透明到色调平滑递增（`small 1.1→2.7px`、`menu 6→11px`、`medium 7→12px`、`large 8→14px`），面板在透明端也要把背后的文字化成色块，否则会和面板上的文字混在一起（对应 WWDC26「diffuses complex content behind it」；Apple 未公布数值，按观感调定，勿改回 2px 左右）；大半径模糊在低分辨率画面上计算（`liquid-gl` 的 `WIDE_BLUR` / `COARSEST`），否则 2 倍屏会碰到着色器 21px 的上限；**WebGL 下的 `small` 控件例外，几乎不模糊**（`clearBlurPx`，`0.3→1.1px`：整块模糊会盖住边缘弯折，按钮看起来就是毛玻璃），输入框类传 `clear: false` 保留 `small` 档模糊以保证文字可读；（SVG 回退路径）拖动通透度时 SVG 滤镜采用 A/B 双缓冲切换（`useFilterDoubleBuffer`），勿改回"原地改滤镜属性"或"每档换新 id"，前者 Chromium 不重绘、后者会闪烁。SVG 回退路径的折射使用 `C²` 平滑三次曲面 `BEVEL` 轮廓与双区边缘清晰折射带（`rimBlur` / `rimFocus`，平滑边缘权重存于独立的 `focus` 图 Alpha 通道），折射增益随通透度非线性反向增强（`refractionGain`：Clear `2.5` → Regular `1.0` → Tinted `0.2`），与苹果原生"越往左透明折射越强"一致；控件玻璃采用边缘带 `0.60 × 圆角半径`、整体凸面 `curvature: 0.28`、峰值位移 `0.38 × 高度 × gain`，面板叠加轻微凸面曲率（`menu 0.11 / medium 0.09 / large 0.07`）。玻璃表面（面板、浮层、栏与玻璃控件）统一挂 `<LiquidSurfaceBackdrop size="..." />`，并且**玻璃自带 SDF 边缘折射，不提供单独的 `refract` 开关**（`glass` 即玻璃 + 折射，`glass={false}` 即不透明；输入框类走 `useLiquidFieldRefraction(enabled, ref)`；渲染器见下一条，无 WebGL2 时内核自动退回 SVG 滤镜或同色同模糊的毛玻璃），**不要再加回 `refract` 属性或另换一种「无折射」底板**；毛玻璃模式与内核同色（`--liquid-surface-menu` / `--liquid-surface-sheet`）、同模糊（`--liquid-blur-{small,menu,medium,large}`，与 `GLASS_BLUR` 一一对应，改一处必须同步另一处；`LiquidPanelBackdrop` 与 `liquidControlSurfaceClassName` 仅为外部自定义表面保留）；所有内置玻璃控件与轨道（含 `Badge`、`Checkbox`、`RadioGroup`、`Slider` 轨道、`Switch` 轨道、`TabsList`）均已统一接入 `<LiquidSurfaceBackdrop size="small" />`，**禁止在 `components/ui/*` 中再用 `--liquid-blur-*` + `--liquid-surface-*` 另拼纯 CSS 毛玻璃**。玻璃 `Button` 用 `size="small"` 同一图层，`Input` / `Textarea` 用 `useLiquidFieldRefraction()`（同一 small 参数）。项目已移除 `@liqui-design/glass` 依赖（`liquid-lens.tsx` 最初由其改写而来，文件头与 `README.md` 的 MIT 版权声明必须保留），不要重新引入。设计稿所有玻璃样式 `chromaticAberrationMultiplier` 均为 `0`，故表面默认色散为 `0`。
- **渲染器统一为 WebGL2（`components/ui/liquid-gl.tsx` + `liquid-snapshot.tsx`）**：所有浏览器默认用 WebGL2 画玻璃，SVG `backdrop-filter: url()` 只是没有 WebGL2 时的回退（Chromium），再不行才是毛玻璃；`?liquid-renderer=svg|frost` 或 `<html data-liquid-renderer>` 可强制切换对比。原理：`liquid-snapshot` 把玻璃**背后**的 DOM 画进 Canvas2D（只画绘制顺序在玻璃之前的内容，遇到玻璃自身即停止；支持渐变、文字、图标、图片、`filter: blur()`、旋转色块，不支持阴影 / mask / 伪元素 / 无 CORS 的跨域图片），全页共享一个 WebGL2 上下文做合成、模糊、折射，每帧所有视图先画进共享画布的图集再统一拷贝到各自画布（每帧只等一次 GPU）。截图按「随什么滚动」分层（`SnapshotPart`）：页面、每个滚动容器的内容、每个 fixed / sticky 元素、`background-attachment: fixed` 的壁纸各一张，滚动时只在 GPU 里按偏移合成、不重拍；DOM 变动只让与之重叠且在玻璃之前的截图失效，滚动进行中推迟重拍；玻璃自身或祖先的动画 / 过渡期间逐帧重画（`ANIMATION_WINDOW`），玻璃**背后**正在运行的动画与播放中的视频自动跟随（`findMoving`；所有玻璃共用一份时间预算 `takeTurns()`，最久没更新的先重拍，画面来得晚就少拍，不要改回每块玻璃各算各的，否则一屏十几块玻璃会掉到三十几帧；用脚本恢复动画不会触发任何事件，须同时改一下该元素的属性来通知内核），画面静止时不占用 CPU。截图的颜色与模糊须与页面一致：渐变按自身的混色空间绘制（Tailwind v4 为 `in oklab`，见 `blended()`），内联 SVG 图标按形状用 `Path2D` 当场画出（`shapesOf()`；含渐变、文字等的才转成图片，加载完之前沿用上一张），不要改回一律转图片——图片是异步加载的，文字颜色渐变时图标会从透镜里消失；重复的网格 / 圆点背景只画一格再平铺（`patternOf()`，勿因格数多而跳过，否则大面板里的网格会消失），模糊先按低分辨率绘制再放大（`coarseFor()`）；Safari 没有画布滤镜，用叠画实现同样的高斯模糊，不要换成逐级缩放，圆形边缘会变形。接入方式：表面用 `<LiquidSurfaceBackdrop>`（默认 `webgl`），输入框类用 `useLiquidFieldRefraction()`（`<input>` / `<textarea>` 放不下画布，透镜画进游离画布后以 `data:` URL 作为最底层背景图，勿改成 `blob:`——它晚一帧才显示，滚动时会闪；悬停 / 聚焦罩色改走 `--lq-field-wash` 叠在其上，见 `liquidFieldWashClassName`；能放子元素的输入外壳直接放画布），随动透镜（Switch / Slider 拇指）用 `useLiquidGlLens()`（透镜只在调用 `paint()` 时重画：按住期间须把 `createSpringLoop` 的 `alive` 设为 `true`，否则弹簧一停，透镜里就是按下那一刻的静止画面），Tabs / AppBar 水滴由 `useLiquidIndicator` 内置。WebGL 路径的边缘光学以「一眼看出是液态玻璃而不是毛玻璃」为准：`LIQUID_RIM_PROFILE` 为四分之一圆边轮廓（`1 - √(1 - x²)`），最外几像素看向玻璃深处，画面沿边缘**折回是有意为之，不要再加位移上限**；边缘带宽见 `GL_RIM`（控件为短边 `34%` 且 ≤ `17px`，面板为短边 `30%` 且 ≤ `26px`），最外缘位移 = 带宽 × `edgePull`（`1.45→0.8`）；面板越大玻璃越厚，弯折带按 `GL_THICK_RIM` 加宽（短边 `16%` 且 ≤ `64px`），位移不随之增加，否则大面板的边缘只剩一条细线；面板用 `LIQUID_PANEL_PROFILE`，在同一轮廓上把最外一圈再加深到 `LIQUID_PANEL_PULL`（`1.9` 倍；`2.4` 倍时大面板边缘约 35px 内的内容全被推走，用户反馈偏离过大），细细一圈映出更深处的颜色，并以 `rimSoftness` 柔化，使边缘不显锐利；弯折深度取自越往里越圆的圆角（`uRounding`），方向取自更大的圆角（`uTurn`），否则四角会出现楔形折线；对角线方向的位移再减半（`CORNER_CALM`，胶囊两端不减），否则四角后面的圆形会被拉成水滴状。WebGL 路径**一律不叠穹顶曲率**（`curvature: 0`）。**亮边画在底色之上，不在着色器里画**（底色会把它盖住，面板宿主自己写的 `inset` 高光同样会被玻璃画布盖住）：面板由 `<LiquidSurfaceBackdrop>` 统一叠加 `liquidRimLightClassName`，控件写在 `liquidControlRim` 的内阴影里，按设计稿上下亮、左右弱，主光左上、回光右下，浅色控件顶部与两侧略暗；`glass={false}` 不加亮边。Switch / Slider / Tabs 水滴的透镜保持各自的 LIP / CONVEX 轮廓。改光学后用**网格线 / 文字背景**检查折回是否沿轮廓平滑、四角无折线；性能测试的 Chromium 须加 `--use-angle=metal --enable-gpu --ignore-gpu-blocklist`，否则是 SwiftShader 软件 GL，数字失真。`liquid-snapshot.tsx` 改写自 [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) 的 `dom-snapshot.ts`，文件头与 `README.md` 的 MIT 版权声明必须保留。
- **任意轮廓的玻璃（`optics.outline`，用于 `GlassText`）**：圆角矩形以外的形状仍走同一内核，只是 `liquid-gl` 改用 `OUTLINE` 着色器，厚度与斜面从贴图读取，不要另起一套实现。`liquid-outline.tsx` 先按 `Range` 量出的位置在画布上重画文字（整词绘制；宽度对不上时——等宽数字等——才逐字绘制，夹在中间的符号与相邻字一起画再裁开，否则 Safari 里「9:41」的冒号高度不对），再用距离变换求深度、对斜面做高斯柔化。文字盖不上 CSS 底色与内阴影，因此**底色、明暗与亮边画在着色器里**，是「亮边不在着色器里画」的唯一例外；底色取宿主的 `color`。笔画越细底色越浓（`legible()`），保证小字在通透度 `0` 时也能读。真实文字始终留在 DOM 中（填充透明，只投下阴影），文字变化时在同一帧内重算，约 20 毫秒，不适合逐帧变化。改动后须在 Chromium 与 WebKit 中把真实文字显示出来，与玻璃重叠核对位置。
- **滚动时不闪烁（改动内核或玻璃宿主前必读）**：浏览器先滚动、后执行脚本，「滚动后再重画画布」必然先显示一帧错位的画面，静止的壁纸就会在玻璃里跳动。内核用四种办法解决：① 面板随页面滚动而壁纸不动时，不动的部分画在玻璃内部一张 `position: sticky` 的画布上（`liquid-gl.tsx` 的 `hold()`），由浏览器自己让它停在原处，只有上下两端的弯折画在随玻璃滚动的小画布上；② 两端、按钮与输入框由 `keepPace()` 处理：页面上放一个没有尺寸的 `background-attachment: fixed` 元素，浏览器便会等脚本画完再显示这一次滚动，画不过来时自动停用 10 秒，优先保证滚动流畅；③ iOS 不支持 ②（脚本画出来的内容固定晚约 2 帧），由 `leadOf()` 按滚动速度把两端、按钮与输入框画到 2 帧之后的位置；④ 页面从固定的玻璃（`fixed` / `sticky`，如 `AppBar`、Toast）下面滚过时，玻璃每滚一段就要重拍。桌面端重拍足够快，折射全程连贯，单次重拍通常超过 `SLOW_TAKE` 的慢设备才退回「滚动时用毛玻璃」（`outruns()` / `waits()`）。**iOS 上折射同样全程连贯，但不靠脚本赶时间**：透镜只留边缘一圈（`cutToRim()`），中间由常驻的 `backdrop-filter`（`data-liquid-frost`，模糊与饱和度取自同一份 `glOptics`，即 `--lq-frost`）显示，它由浏览器与页面一起合成，永远同步；边缘那一圈的画布上下多画一截（`SPILL`），放在一条由 `ScrollTimeline` 推动的轨道上（`railOf()`），系统按滚动量平移它，脚本晚到也不会露出旧内容。脚本只决定弯折的位置，用 `leadOf()` 预测，上一次偏得多就减弱弯折（`MISS_LEAST` / `BEND_OUT`），跟上后再恢复。**不要改回「脚本画到哪算哪」**（脚本晚一点，边缘就和紧挨着的中间显示不同的内容，像一个圆环，用户一眼看出），**也不要改成滚动时整块换毛玻璃**（试过，用户觉得效果不好）；只有不支持 `ScrollTimeline` 的旧系统才这样退回。因此：
  - **玻璃宿主以及它到滚动容器之间的元素不要用 `overflow-hidden`**（会截住 sticky 画布），裁切圆角一律用 `overflow-clip`；它不会像 `hidden` 那样把 flex 子项的最小尺寸变成 `0`，需要收缩时补 `min-h-0 min-w-0`。
  - `<html>` / `<body>` 可能比页面矮（`h-full`，create-next-app 模板默认就有）：`liquid-snapshot` 不能因为它们的盒子在取景范围之外就跳过，底色、`fixed` 壁纸和溢出的内容仍要画（`isPageBox()`），否则第一屏以下的玻璃全是空画布。本站没有这样写，改动 `walk()` 的裁剪后须另外给 `<html>`、`<body>` 加 `h-full` 检查。
  - 面板不要加穹顶曲率，否则静止的壁纸会随滚动缓慢爬动，也无法使用 ①。
  - 滚动途中只有 ④ 的固定玻璃在截图用完时重拍，其余一律只移动已有截图；某个滚动容器的截图不应因容器自己滚动而失效。
  - **WebKit 的截图必须画在内存画布上**（`contextOf(canvas, true)`，即 `willReadFrequently`）：普通画布交给 WebGL 前要等显卡，一次约 5 毫秒起，内存画布约 1 毫秒。拼进同一张截图的辅助画布（模糊、文字蒙版、平铺图案）须与它同类，两类之间每传一次都要等显卡；截图里有其他玻璃的画布或视频时（`onGpu`）改用普通画布，边缘透镜的截图则直接略去其他玻璃的画布（`plain`）。
  - **WebKit 的玻璃画布只增不减**（`roomFor()`）：往新尺寸的画布上第一次拷贝要等显卡，iOS 上一次可达 0.25 秒，逐帧改变尺寸的玻璃（如 `AppBar` 标签栏收缩）会因此整屏停住。放得下时沿用原画布、只用左上角一块（从右到左时也靠左，由内核写 `right: auto`；恢复等大时还原画布原有的行内样式），动画途中需要变大时按 256px 一档放大；勿改回「画布与玻璃始终同尺寸」。iOS 上切过边缘的玻璃在动画期间同样略去其他玻璃的画布（`wasCut`），否则每帧都要从显卡读回。
  - 文字第一次以某个字体与字号绘制时要现找字形，一屏中文要几十毫秒，所以页面静止时由 `warmUp()` 分小段预先画一遍上下文。重拍突然变慢时先查是不是这里。
  - 折射的画布与它上面重画的底色、亮边放在同一个元素里（`useLiquidGl` 的 `lens`）整体淡入淡出，不要拆开各自淡，否则中途底色会变浅，等于又闪一下。
  - 轨道（`railOf()`）的几个 WebKit 规律，都是用条纹页把整张画布露出来、逐帧和静止画面比对查到的，改动后须照此复查：① 动画从头到尾不变，只改画布在轨道上的位置——新的范围比同时画的内容晚一帧生效；② 页面变长、变短，或浏览器工具栏收起时，系统仍按旧的长度换算，滚得越深偏得越多（3000px 处约 14px），须重设一次关键帧，且数值要略有不同，否则被当作没有变化；③ 两张画布轮换，在屏幕外那张上画好再换进来——画布的内容可能比它的新位置先上屏；④ 边界以外的弯折与里面对称、很快归零，左右两侧只留横向的弯折，否则位置差几像素就摊成一圈。
  - **iOS 上共用画布每帧只能拷出一次**（`isSpent()` / `fits()`）：同一帧里拷出后再画、再拷，每次要多等 50～80 毫秒，滚动会从 60 帧掉到几帧。放不下的留到下一帧，固定的玻璃先画；`ResizeObserver` 里的重画同样要让到下一帧。
  - 截图只因真正在玻璃背后的东西重拍：旁边的玻璃画成普通底色（`isBeside()`，它里面有 `sticky` 画布，否则每滚一帧所有卡片都要重拍）；盖在玻璃上面的固定元素（`isOver()`，如 `AppBar` 收起时的动画）和内核自己写的样式（`layered`）不算变化。
  - **边缘只画有把握的行，其余留空，露出下面的毛玻璃**（`shownTo()`）：毛玻璃永远和页面一致，画错一行就是一个圆环。留空的有三种：① 这一帧还没进屏幕的玻璃卡片——甩得快时 iOS 先滚到没画过的地方，玻璃有自己的图层，只出现一张空卡片，下一帧才有内容，而截图里早就有它；② 截图没拍到的行，画出来只有壁纸；③ 截图里缺图的地方，不论图有没有到，页面随时会先显示它。留空时要把玻璃的底色一起裁掉（`place()`：画布和底色在同一个裁剪框里，跟着页面走；透镜自己的底色由 `bare()` 去掉），否则底色叠三层，仍是一圈白或黑。
  - 轨道的动画到页面两端就停了，页面回弹时位置对不上：滚过头或即将滚过头时换成毛玻璃（`springs()`），回弹一结束立即恢复。回弹期间 iOS 报的固定元素位置时对时错，不能用来判断它是否跟着页面走（`stays()`）。
  - 系统还会在透镜滚出多画的范围时让它淡出（`tether()`，同样是 `ScrollTimeline` 动画，由系统执行），露出常驻在下面的毛玻璃。**WebKit 只改 `rangeStart` / `rangeEnd` 不会更新屏幕**（脚本读到的不透明度是 1，实际一直是 0），必须再调一次 `effect.updateTiming()`。主线程忙时 iOS 还会连续多帧只改 `scrollY` 而不发 `scroll` 事件（`missed()` 每帧自行比对），不要只靠事件判断是否停稳。
  - 换成毛玻璃时（`frost()`）WebKit 有两个条件，缺一个淡出就会被忙碌的主线程卡住，旧的一圈在屏幕上多留几百像素：先撤掉 `tether()` 的动画（同一元素的不透明度上有第二个动画时不交给系统执行），再空出下一帧（动画在开始后的下一帧末尾才交出去，见 `tick()` 的 `handsOver`）。
  - 图片以页面为准：页面上还没显示的图，玻璃里也不画（我们另取的那份可能先到）；页面上已显示而截图里没有的（滚动途中刚加载出来、跨域图片没取到或不允许跨域），边缘会空着而中间有图，先换成毛玻璃（`hollow()`），固定的玻璃随即补拍（`lacks`），不等滚动停下。
  - `cutToRim()` 只用于静止摆放的玻璃：浮层打开、关闭时祖先在淡入淡出，`backdrop-filter` 取不到背景，须用完整的透镜（`uncut()`）。
  - iOS 在页底回弹时会释放 `sticky` 元素上的文字图层（玻璃还在，文字与图标消失约 0.3 秒），`AppBar` 用 `BAR_KEEP` 的隐形长尾避免；`fixed` 元素没有这个问题。新增 `sticky` 栏须照此处理。`AppBar` 胶囊的显现在 iOS 上同样由滚动位置驱动（`data-app-bar-scroll`）。
  - WebKit 下 `hold()` 会给玻璃层加 `translateZ(0)`，不要删，也不能换成 `will-change`：否则 iOS 整页滚动时会按玻璃的旧位置裁切 sticky 画布，玻璃中段失去模糊，停下后也不恢复。
  - 改动后须**逐帧检查实际显示的画面**（桌面用 CDP `Page.startScreencast`，iOS 用模拟器 `xcrun simctl io <设备> recordVideo`），只看静止截图发现不了闪烁；整页滚动与容器内滚动要分别测，iOS 上两者的表现不同。iOS 必须用真实手势快滑（XCUITest 的 `press(forDuration:thenDragTo:withVelocity:thenHoldForDuration:)`），脚本 `scrollTo` 复现不了这些问题；用 `?liquid-renderer=frost` 做对照。快滑、慢拖都要录，并把通透度调到 `0` 放大看边缘：默认 `0.75` 下折射很淡，透镜整个没显示也看不出来。
- **材质只由 `glass` 参数决定（禁止按位置/上下文推断）**：所有带玻璃的组件统一暴露正交的 `glass?: boolean`，**默认值一律为 `true`**（未显式传入时继承所在表面的材质，见下方「材质继承」）；`variant` 只表示语义、颜色或布局，**不得再出现 `variant="glass"`**。`glass={false}` 统一表示 **100% 不透明**：
  - **表面类**（面板 / 浮层 / 栏：Card、Alert、Accordion、Table、Empty、Item、Attachment、CodeBlock、Calendar、Dialog、AlertDialog、Popover、DropdownMenu、ContextMenu、Select 弹出层、Combobox 弹出层、Command、Sheet、Drawer、HoverCard、Tooltip、Toast、Chart Tooltip、Menubar、NavigationMenu、Sidebar / SidebarInset）：仍渲染同一表面与 `<OverGlass>`，只是锁定为「通透度最右（Tinted）配色 + 不透明度 1」。实现统一走内核：面板用 `useGlassPanel()` 拿 `opaque`，宿主挂 `{...liquidOpaqueSurfaceProps(opaque)}`（`data-liquid-glass-scope` + `data-liquid-glass-opaque`，CSS 在 `app/liquid-glass.css` 中把 `--liquid-surface-*-alpha` 锁为 `1`），底板外包 `<LiquidOpaqueSurface enabled={opaque}>`（底板读 `useOpaqueSurface()` 后去掉 SVG 折射与 `backdrop-filter`）。**禁止再为表面写 `bg-popover` / `bg-background` 之类的另一套实色分支。**
  - **控件类**（Button、Toggle、ToggleGroup、ButtonGroup、Input、Textarea、InputGroup、InputOTP、SelectTrigger、ComboboxInput、Checkbox、RadioGroup、Slider、Switch、Badge、Bubble、Tabs、Questionnaire 选项、Carousel 按钮）：回到设计稿 `Bordered` 样式，所有填充必须 100% 不透明——`--liquid-fill-bordered-*` / `--liquid-fill-destructive-*` 为 `color-mix(in srgb, <原色> <a>%, var(--liquid-fill-base))` 的等效实色，组件内写死的半透明填充同样用 `bg-[color-mix(in_srgb,<色>_<a>%,var(--liquid-fill-base,var(--background)))]`（无底色的 `ghost` / `link` 除外）。
  - 已删除 `Toolbar` 组件与 `ControlLayer` / `useControlLayer()`，以及 `MenubarTrigger` / `NavigationMenuTrigger` 的单独 `glass`（栏本身始终是表面）；**不要再引入任何"放进某容器就自动变玻璃"的上下文**。多个按钮合并为共享玻璃胶囊用 `<ButtonGroup>`（默认玻璃，组内按钮自动 Over-Glass，推荐 `variant="ghost"`）。Slider / Switch / Tabs 的指示器（液态透镜拇指、拖拽水滴胶囊）仅在 `glass={true}` 时启用液态玻璃折射，`glass={false}` 时为纯实色指示器/滑块（无 SVG 透镜与透明折射）。
  - **材质继承**：组件的 `glass` 一律用 `useInheritedGlass(glassProp)` 解析——显式传入优先，未传时取所在表面的材质，任何表面之外取全局 `<LiquidGlassProvider glass>` / `<LiquidGlassConfig glass>`（默认 `true`；材质上下文 `LiquidGlassMaterialContext` 定义在 `liquid-glass-provider.tsx`，`liquid-surface.tsx` 复用）。**禁止在组件里写 `glass = true` 默认值**，否则全局设置失效。`glass={false}` 的表面 / 组合（Card、Dialog、Popover、菜单、Menubar、NavigationMenu、Sidebar、Calendar、ButtonGroup、InputGroup、ToggleGroup、Bubble 等）内部的组件，以及**从中打开的浮层**（Calendar 年月下拉、子菜单、Menubar 菜单、Sidebar 折叠子菜单与 Tooltip、表单里的 Select 弹出层……）都会自动不透明；玻璃表面里则保持玻璃。表面用 `<OverGlass opaque={...}>`（自带材质）或 `<LiquidMaterial glass={...}>`（仅材质，不触发 Over-Glass）向下提供，**新建表面 / 组合组件必须提供其中之一**。容器本身不会凭空把东西变成玻璃：只有用户显式传入的 `glass` 或全局设置才决定材质，表面只是把自己的材质传给内部，与「禁止放进容器就自动变玻璃」不冲突。
  - **组件内部的子部件**：材质归属于父组件的子部件（`ToggleGroupItem`、`InputGroupButton`、Calendar 日期按钮与年月下拉触发器、Combobox 清除 / 移除标签按钮、Pagination 链接）在内部固定 `glass={false}`，不对外暴露 `glass`。组件内部自带的浮层（Calendar 年月下拉、`DropdownMenuSubContent`、`CommandDialog` 等）不写死 `glass`，交给材质继承。独立控件（`MessageScrollerButton`、`SidebarTrigger`、Questionnaire 导航按钮与输入框）则透传 `glass`（未传时同样走继承）。**`Button` 等默认已是玻璃，组件内部新增使用时必须想清楚它属于哪一类。**
  - **文档站外壳**（`components/component-preview-client.tsx`、`preview-settings.tsx`、`search.tsx` 等）里的 `Button` 显式传 `glass={false}`，保持原有观感；**预览栏的 `TabsList` 用默认玻璃**，与下方展示的 Tabs 外观和拖动效果一致。「外观」面板跟随侧边栏为不透明，但其中的滑块与开关用 `glass`，拖动时是透镜。文档正文的 `<main>` 是页面本身，不要换成 `SidebarInset`：后者是玻璃表面，其中的控件会全部变成 Over-Glass 平涂，预览栏的 Tabs 就与示例不一致。
  - **Demo 规范**：带 `glass` 的组件，其每个 Demo 都接收 `glass` 参数（`export function XDemo({ glass = true }: { glass?: boolean })`），并把它传给示例中直接摆在页面上的组件（已在表面或组合里的组件会自动继承，不用传）；在 `lib/demos.tsx` 中标记 `glassCompare: true` 后，预览器（`components/preview-frame-stage.tsx`）会并排渲染 `<Demo glass />` 与 `<Demo glass={false} />`。宽 Demo（如数据表）再加 `glassCompareLayout: 'stack'` 改为上下堆叠。**不要再单独写「玻璃 vs 实体」对比示例**，示例里也不要再放一份写死 `glass={false}` 的对比元素；示例内的 `id` 用 `React.useId()` 生成，避免两份重复。
- **Over-Glass 自动切换（玻璃上不叠玻璃）**：玻璃表面必须用 `<OverGlass enabled={isGlass}>` 包裹其内容；`Button`（`glass` 失效）、`Input`、`Textarea`、`ComboboxInput`、`Card`、`Calendar` 通过 `useOverGlass()` 自动从玻璃切换为设计稿 `Over-Glass` 平涂样式（`Bordered` 浅色 `rgba(0,0,0,.12)` / 深色 `rgba(255,255,255,.12~.15)`，`Prominent` 为实色强调色）；显式 `surface` prop 可覆盖。新增玻璃表面组件时同样要提供 `<OverGlass>`。
  - **填充的底色由 `--liquid-fill-base` 决定**：页面上为 `--background`，玻璃层旁边的内容自动变为 `transparent`（`app/liquid-glass.css` 中 `[data-slot="liquid-surface-backdrop"] ~ *`），同一套填充放到玻璃上就是半透明平涂，不会盖出一块实色。**不要直接混 `var(--background)`**，否则玻璃上会出现实色块。
  - 自带玻璃轨道的控件（Tabs、Switch、Slider、Checkbox、RadioGroup、Badge、Kbd）在玻璃上同样改为平涂；玻璃按钮、提示、气泡菜单等小块玻璃的内容也要包 `<OverGlass>`，否则里面的 Kbd、Badge 会再叠一层玻璃。
  - 玻璃表面**内部不要再写 `bg-(--liquid-surface-*)`**：同一层底色叠两次会比周围深一截。吸顶表头只在有行滑到下面时才加底色与模糊（参考 `data-table.tsx`）。
- **零侵入兜底**：即使外部项目不使用 `<LiquidGlassProvider>`，组件也必须通过默认 CSS Token（`0.75`）正常渲染。
- **重要细节：激活态指示器与选区底色必须恒定**！如 `Tabs` 的激活胶囊指示器（浅色纯白 `bg-white`、深色固定炭灰）**不能**随 `--liquid-glass-tint` 变透，否则在 `tint = 0`（透明）时壁纸杂色会透进激活胶囊中降低可读性。

### 2.4 光学折射与视觉克制原则（Chrome / Safari 真实渲染踩坑总结）
- 以下 SVG / `LensFilter` 相关条目只适用于 SVG 回退路径。
- **静止边缘必须干净**：静止态表面禁用重阴影暗边与高亮度外白框；`LensFilter` 保持默认的 `toneLift: 0, toneRoll: 0`（避免白底发灰）与柔和细内高光，SDF 位移图仅向内收缩且外沿渐隐到 `0`（参考 `components/ui/liquid-lens.tsx`）。
- **色散（Chromatic Dispersion）与折射克制**：不要渲染浮夸的彩虹圈，`LiquidLens` 默认保持细腻折射与微弱边缘色散（`refraction: 28`, `dispersion: 0.055`）。
- **P3 屏位移图串色（折射整体往左上倾斜）**：Chromium 的 `feDisplacementMap` 读取位移图时会先从 sRGB 转到屏幕色彩空间，P3 屏上 R / G 互相混合，纯垂直折射会带出水平偏移；在滤镜内换矩阵、拆图、P3 标记 PNG 都无效。`liquid-lens.tsx` 因此把 x 存 R、y 存 B，并按 `(color-gamut: p3)` 用 `encodeP3` 预先抵消转换，勿改回 `R=x, G=y`。改折射后须在 P3 屏用竖条纹背景检查条纹是否仍笔直（sRGB 屏看不出此问题）。
- **防止 SVG 滤镜变黑/发灰（Alpha 3 倍叠加问题）**：多通道色散滤镜合成时，**只能由 G 通道保留 `1×Alpha`**，R/B 通道矩阵的 Alpha 行必须为 `0`，否则半透明背景在 `tint = 0` 下叠加后会被压暗成深灰块。
- **禁止在包含 `<LiquidLens>` 的父元素上直接挂 `backdrop-filter`**：这会在 Chromium 中形成嵌套 Backdrop Root，截断 `LiquidLens` 对下方背景文字的采样。若外框需要毛玻璃，请将其拆为**独立的同级背景层**（参见 `components/ui/tabs.tsx` 中的 `data-slot="tabs-glass-backdrop"`）。
- **菜单与选择列表对齐规则**：无论是桌面端悬浮菜单还是移动端列表，**选中勾选图标（`✓`）统一放在右侧**，使左侧图标与文字和分组标题对齐。
- **移动端底部 Drawer 统一标准（所有浮层/选择器通用）**：
  - 采用贴边顶部大圆角液态玻璃底部 Sheet（`[--drawer-inset:0px]`、`rounded-t-[32px]! rounded-b-none!`、顶部拖拽手柄 `showSwipeHandle`、底层挂载 `<LiquidSurfaceBackdrop radius={32} bezel={24} />`）；
  - 头部标题与描述文字**水平居中**，**默认不渲染右上角关闭按钮**（由下滑手势、点击遮罩或底部按钮关闭）；
  - 分组列表（Inset Grouped List）的**分组标题（Label）直接以纯文字形式置于圆角卡片外部上方**，禁止将分组标题包进背景框内，仅将列表项包在半透明圆角卡片容器中。
- **抽屉高度**：底部抽屉（无显式 `snapPoints`）打开时按首屏内容自适应测量并锁定高度（最高 `90dvh`，上限只写在 `drawer.tsx`），之后翻页 / 筛选不再改变抽屉高度；用户可拖拽顶部手柄或顶栏空白处无级自由调高 / 调矮（拖拽与回弹期间只用 `translateY` 移动，不逐帧重建折射贴图；快速上甩直达 `90dvh`，双击手柄在首屏高度与 `90dvh` 间切换，向下拖过阈值或快速下甩关闭）。在抽屉中使用的组件不要再给列表写 `max-h-[…dvh]`，也不要给 `DrawerContent` 写固定高度，列表用 `overflow-y-auto` 即可自动收缩滚动。菜单类组件的 `className` 同时用于桌面浮层与手机抽屉，其中的宽度与 `max-h-*` 只对桌面生效（手机端由组件在 `className` 之后重置），新组件须照此处理。滚动容器为 `flex` 时，其中带 `overflow-hidden` 的卡片须 `shrink-0`，否则卡片会被压缩裁切而无法滚动。
- **抽屉内分页（手机端不叠抽屉）**：底部 `Drawer` 内打开的 `DropdownMenu` / `ContextMenu` / `Popover` / `Select` / `Combobox` / `Command` / `CommandDialog` 自动成为当前抽屉的下一页（返回键 + 标题，上一页保持挂载），不再叠加第二个抽屉；`Dialog` / `AlertDialog` / `Sheet` 与手写的嵌套 `Drawer` 仍叠在上层。实现为 `hooks/use-drawer-page.ts`（`DrawerPagesContext` + `useDrawerPage()`）与 `drawer.tsx` 的 `DrawerPages` / `DrawerPage` / `DrawerPageTrigger`：菜单类组件在 `useDrawerPage()` 返回非 `null` 时渲染 `<DrawerPage>`，否则渲染自己的弹层；**新增在抽屉之上打开的弹窗，须在其 Portal 外包 `<DrawerPagesContext.Provider value={null}>`**，否则里面的菜单会跑到后面的抽屉里。触发器上的箭头用 `<DrawerPageChevron>` 包住（换页时自动改为向右）；换页动画统一由 `drawer.tsx` 的 `<DrawerPush depth within>` 完成（新旧两页首尾相接左右平移，旧页是提交前复制的静态副本；菜单子级也用它），勿在组件里另写位移动画，也勿让两页重叠（玻璃上文字会互相透出）；换页高度只用 `translate` 过渡，勿改为动画 `height`（会逐帧重建折射贴图）。因此可能出现在抽屉里的浮层一律用这些组件，不要自己写 `isMobile ? <Drawer> : <Popover>`（不会换页，会叠出第二个抽屉）。页内搜索框加 `data-page-search`，有鼠标时进入即聚焦，触屏聚焦「返回」以免弹出键盘。`DropdownMenuSub` 与 `ContextMenuSub` 的子级用各自的栈，更深一级打开时上一级须留在原位、只隐藏（换位置渲染会重新挂载，`useId` 变化后更深的子菜单就是空白页），焦点由 `hooks/use-submenu-focus.ts` 处理（「返回」按钮须带 `data-slot="drawer-back"`，子菜单触发器须带 `data-submenu`）。
- **手机底部固定元素**：凡是贴着屏幕底部的非模态元素（Toast、悬浮工具条、悬浮按钮等）都要加上 `var(--app-bar-bottom,0px)`（`AppBar` 标签栏占用的高度，含安全区，桌面端或未使用 `AppBar` 时为 `0`），避免与标签栏重叠；安全区依赖页面的 `viewport-fit=cover`（本站在 `app/layout.tsx` 中设置）。
- **触发器（Trigger）材质规则**：打开浮层的触发器（`DialogTrigger` / `PopoverTrigger` / `DropdownMenuTrigger` / `SheetTrigger` / `DrawerTrigger` / `HoverCardTrigger` / `TooltipTrigger` 等 `render={<Button glass … />}`、打开 Command / 发送 Toast 的按钮、`SelectTrigger`、Command 移动端搜索栏）**单独展示时用 `glass`，位于玻璃表面上时自动为 Over-Glass**（由 `useOverGlass()` 处理，Demo 中写 `glass` 即可）。浮层内部的普通操作按钮（取消 / 确认等）不写 `glass`。
- **悬停类浮层的触屏交互**：Base UI 的 `PreviewCard` / `Tooltip` 悬停逻辑为 `mouseOnly`，手指点按不会打开。`HoverCardTrigger` / `TooltipTrigger` 统一接入 `hooks/use-touch-press.ts`（`useTouchPress` + `withTouchPress`，按 `pointerType` 区分触屏，不按视口宽度），通过 Root 内部创建的 `createHandle()` 调用 `open(triggerId)` / `close()`：HoverCard 轻点切换（`<a href>` 触发器轻点保持跳转）、长按（`450ms`）弹出；Tooltip 轻点执行原动作、长按显示并在松手 `1.5s` 后隐藏；长按后吞掉随后的 click 并屏蔽系统长按菜单。新增仅靠悬停打开的组件时必须同样提供触屏入口。`ContextMenu` 的长按在界面上不可见，手机端须另有可见入口：触发区域内放 `<ContextMenuButton>`（「⋯」，桌面端隐藏），或在轻点没有其他作用的区域用 `openOnTap`；长按打开浮层的组件要在 `touchend` 中 `preventDefault()`，否则松手补发的点击会落到手指下的新内容上。
- **Motion 动效与无障碍**：使用 `lib/liquid-motion.ts` 中的 `LIQUID_SPRINGS` 与 `LIQUID_PRESS_SCALE`，带动效的组件暴露 `disableMotion` prop，并用 `const reduceMotion = useLiquidReducedMotion(disableMotionProp)` 判断（组件属性 → 全局 `disableMotion` → 系统「减少动态效果」）。该判断同样管 CSS 动画：`motion-reduce:` 只认系统设置，新增位移 / 缩放 / 展开类的 CSS 过渡必须也读这个 Hook（浮层写成 `reduceMotion ? "transition-opacity" : "transition-[transform,opacity] …"`，减少动态效果时只淡入淡出、不位移不缩放；页面内的展开、箭头旋转等加 `reduceMotion && "transition-none"` 直接到达最终状态；手指滑动关闭的浮层继续跟手滑出）。纯颜色过渡与加载指示不受影响。
- **文字超出由调用方处理**：调用方传参就能解决的事不在通用组件里处理（用户明确要求）——组件内部**不要**自动用 `Ellipsis` 包裹用户传入的文字，也**不要**为此给组件加 `min-w-0` / `max-w-full` / `wrap-*` 等默认样式。需要截断时由调用方把文字包进 `components/ui/ellipsis.tsx` 的 `<Ellipsis>`（控件内传 `selectable={false}`；`SelectValue` 用函数子元素 `{(value) => <Ellipsis>…</Ellipsis>}`），并通过 `className` 给外层容器加 `max-w-full` / `min-w-0`（会换行的列表加 `flex-nowrap`，grid 子项加 `*:min-w-0`），写法见 `components/demos/ellipsis-demos.tsx` 的 `EllipsisInComponentsDemo`。`Ellipsis` 只在超出时才挂载 Tooltip、全部实例共用一个 `ResizeObserver`，可放心用在大量单元格中。

### 2.5 纯静态导出与 Registry 兼容性
- `next.config.mjs` 只在构建时启用 `output: 'export'`（按 `phase` 判断；开发服务器开启它会对未生成的地址如 `/nope` 直接抛「missing param in generateStaticParams()」而不显示 404 页，勿改回固定值）。所有动态路由（如 `/preview/[name]`、`/docs/[[...slug]]`）必须实现 `generateStaticParams()`，切勿引入服务端 runtime API、动态 cookies/headers 或数据库依赖。
- **页面元数据（SEO）**：新增可被搜索的页面必须用 `lib/metadata.ts` 的 `pageMetadata({ lang, path, image })` 生成 `canonical` / `hreflang` / Open Graph（Next 对 `alternates` 与 `openGraph` 是整体覆盖而非合并，不要在页面里另写），并加入 `app/sitemap.ts`；分享图统一用 `lib/og-image.tsx` 的 `brandOgImage()`。所有语言共用一个根布局，导出的 HTML 一律是 `lang="en"`，由 `pnpm build` 末尾的 `scripts/localize-html.mjs` 按页面的 `hreflang` 改写 `<html lang dir>`（缺少 `canonical` 的页面会使构建失败）；不要为此拆成多个根布局，否则切换语言会整页刷新。
- 区块（`components/blocks/*`）同样只能依赖 npm 包、`hooks/*`、`lib/*`、`components/ui/*` 与其他区块，文档放在 `content/docs/blocks/`。
- 不要随意在 `components/ui/` 中引用文档站专用组件（`components/ui/*` 只应依赖 npm 包、`hooks/*`、`lib/liquid-motion` 或其他 `components/ui/*`；类名合并统一 `import { cn } from "cn"`（shadcn 的 `cn` 包，`lib/utils` 仅为文档站转导出），勿改回 `@/lib/utils`），确保 `scripts/sync-registry.mjs` 能干净打包为独立可用的 shadcn Registry 项。

---

## 3. 项目结构索引

| 路径 | 说明 |
| :--- | :--- |
| `components/ui/` | 组件库核心源码（69 个组件 + `liquid-*` 玻璃内核与 `form-value` 等基础文件，`scripts/sync-registry.mjs` 自动扫描源） |
| `components/blocks/<name>/` | 多文件区块（如 `data-table`）：整个目录由 `scripts/sync-registry.mjs` 打成一个 `registry:block`，文件安装到用户项目的 `@components/blocks/<name>/…`；目录内只用相对路径互相引用（脚本会拒绝 `@/components/blocks/<自身>` 与越出目录的相对导入），可选 `registry-item.json` 覆盖标题 / 描述 / 分类 / 安装提示并锁定依赖版本（如 `@tanstack/react-table@^9.3.1`）；文案按 §2.2「组件内置 i18n」约定放在区块自己的 `messages.ts`（参考 `file-preview/messages.ts`） |
| `components/ui/liquid-glass-provider.tsx` | 全局/局部 Liquid Glass 通透度 `LiquidGlassProvider`、`useLiquidGlass` 与 `LiquidGlassTintSlider` |
| `components/ui/liquid-lens.tsx` | 零脏边/零灰化圆角 SDF 光学凸透镜折射水滴组件（含安全单通道 Alpha SVG 滤镜） |
| `components/ui/liquid-indicator.tsx` | `Tabs` 与 `AppBar` 共用的滑动指示器引擎 `useLiquidIndicator()`（静止胶囊 + 按压 / 拖动折射水滴，拖动时以中心定位、宽度在相邻两项之间连续过渡；`selectOn="release"` 用于链接，松手才跳转），勿另写一套。选项放不下时在玻璃里面横向滚动用 `scrollable`（`TabsList scrollable`、`SettingsTabs`）：检测溢出、定位当前项、两头淡出不碰玻璃边缘、滚轮转横向都在里面，玻璃底板要放在滚动元素外面 |
| `components/ui/liquid-gl.tsx` | WebGL2 玻璃渲染器（共享上下文、分层截图合成、模糊与折射着色器、图集批量拷贝、滚动时静止的壁纸保持不动），以及 `useLiquidGl` / `useLiquidGlLens` / `getLiquidRenderer` |
| `components/ui/liquid-outline.tsx` | 文字轮廓：在页面排版的原位重画文字，并算出每一点的深度与斜面，供 `liquid-gl` 的 `optics.outline` 使用（`GlassText`） |
| `components/ui/liquid-snapshot.tsx` | 把玻璃背后的 DOM 画进 Canvas2D 供 WebGL2 采样（MIT 声明须保留） |
| `components/ui/liquid-surface.tsx` | 大面积浮层容器通用光学折射基座（`LiquidSurfaceBackdrop`，边缘 SDF 折射 + 中心平整 + 联动 `--liquid-glass-tint`） |
| `lib/liquid-motion.ts` | Apple macOS 27 / iOS 27 Motion 弹簧阻尼预设（`macosPress` / `iosPress` / `morph` / `specular`） |
| `hooks/use-mobile.ts` | 基于 `768px` 断点的设备宽度检测 Hook（`useIsMobile()`） |
| `components/demos/*-demos.tsx` | 文档站交互 Demo 组件 |
| `lib/demos.tsx` & `lib/demo-source.ts` | **Demo 注册表与源码自动提取器**（新增 Demo 必须在两处同步注册，以供 `/preview/[name]` 静态路由与 `Code` Tab 使用；`Code` 先显示示例函数，再附上它用到的同文件组件、常量与类型，超过 40 行的示例数据只留开头几条，因此要演示的组件应直接写在示例函数里、不要藏进辅助组件；`lib/demos.tsx` 中的 `component` 一律写成 `dynamic(() => import(…).then((m) => m.XDemo))`，勿改回顶部静态导入，否则每个预览框都会加载全部示例） |
| `components/component-preview.tsx` & `component-preview-client.tsx` | shadcn 风格 `Preview / Code` + 桌面/平板(`768px`)/手机(`390px`)真实视口 `iframe` 切换预览器 |
| `components/preview-settings.tsx` | 「外观」面板与其状态：强调色、玻璃通透度、预览背景（`漂浮胶囊 / 文字折射线 / 深色极光 / 纯色`）、减少动态效果 |
| `components/preview-scene.tsx` | 预览背景的画面 `PreviewScene`，以及首页各舞台用的 `BackdropStage`（背景随设置变化，深色极光时自带 `dark`）。动画统一用 `useSceneMotion()`：离开屏幕即暂停，减少动态效果时静止，设备连续低于 24 帧时自动停下。背景一动，上面的玻璃就要重画，因此运动的元素不要超过二十来个，不要用 `filter: blur()`（柔光用径向渐变），新增或改动后须在首页实测帧率（Chromium 与 WebKit）。导出的页面对所有人相同：React 读到设置之前由 `lib/backdrop.ts` 的 `<head>` 脚本与 `app/global.css` 的 `[data-scene]` 选出用户所选的背景，新增背景须同时在这两处登记，否则刷新时会先闪过默认背景 |
| `app/preview/[name]/page.tsx` | 供设备切换器嵌入的纯静态独立视口预览路由（自动接收全局背景与通透度同步） |
| `app/liquid-glass.css` | Liquid Glass 颜色、材质与通透度 CSS Token（文档站与 Registry 共用的唯一来源） |
| `app/global.css` | 仅文档站使用：Tailwind v4 主题、shadcn 基础色、Fumadocs 样式 |
| `scripts/sync-registry.mjs` | 自动扫描 `components/ui/*.tsx` 生成 `registry.json`（含 `liquid-glass` 样式基础包） |
| `lib/llms.ts` | 给 AI 的文档：`/llms.txt`、`/llms-full.txt` 为英文，其他语言在 `/<lang>/llms*.txt`（勿改回把 12 种语言拼成一份），单页为 `/llms.mdx/<页面>.md`；输出时 `<ComponentPreview>` 换成示例源码、`<Cards>` 换成链接列表、站内链接指向 `.md`。新增只在网页上渲染的 MDX 组件须在 `rewriteProse()` 中补一个 Markdown 替换 |
| `content/docs/` | Fumadocs 文档站 MDX 内容与侧边栏 `meta.json`（frontmatter 支持中文 `keywords` 写入静态全文搜索） |
| `sketch/` | 本地 Apple 官方设计稿目录（已 `.gitignore`，缺失时从 [Apple Design Resources](https://developer.apple.com/design/resources/) 下载 `Apple macOS 27 UI Kit.sketch` 与 `Apple iOS 27 UI Kit.sketch` 放入） |

---

## 4. 常用开发与验证命令

```bash
pnpm dev             # 启动本地文档站开发服务器 (http://localhost:3000)
pnpm types:check     # Next typegen + TypeScript 全量类型检查
pnpm registry:sync   # 仅同步生成根目录 registry.json
pnpm registry:build  # 同步 registry.json 并编译生成 public/r/*.json
pnpm build           # 完整构建（registry:build + next build 纯静态导出到 out/ + localize-html 改写 <html lang dir>）
pnpm start           # 启动静态产物预览服务 (serve out)
```

---

## 5. 改造一个组件的标准工作流（SOP）

每推进一个新组件时，按以下步骤执行以保持全库质量一致：

1. **提取官方设计参数**：检查 `sketch/Apple macOS 27 UI Kit.sketch` 与 `sketch/Apple iOS 27 UI Kit.sketch` 对应控件的尺寸、圆角、字号、填充色、阴影及交互态（若 `sketch/` 目录为空，先从 https://developer.apple.com/design/resources/ 下载放入）。
2. **改造源码 `components/ui/<name>.tsx`**：
   - 使用 Tailwind `md:` 响应式样式 + 必要时的 `useIsMobile()` 结构切换；
   - 接入 `--liquid-surface-*` / `--liquid-blur-*` / `--liquid-saturate` 或 `useLiquidGlass()`；
   - 保持标准 shadcn 导出名、简明清晰的 props 与 `motion/react` 动效（尊重 `useReducedMotion()`）。
3. **编写并注册 Demo**：
   - 在 `components/demos/<name>-demos.tsx` 编写交互示例；
   - 手机端为抽屉形态的组件须另有一个 `<name>-in-drawer` 示例与「在抽屉中使用」小节（`#in-drawer`）：外层用 `Popover`（桌面悬浮、手机抽屉），不要在桌面端也弹出 `Drawer`；
   - **同时更新 `lib/demos.tsx`（客户端组件映射）和 `lib/demo-source.ts`（服务端代码提取元信息及设备框高度）**，确保静态导出路由 `/preview/<demo-name>` 与 `Code` 源码视图同时生效。
4. **编写中文文档与搜索索引**：
   - 新建 `content/docs/components/<name>.mdx`，包含中文标题、简介、**中文 `keywords`（供内置静态全文搜索命中）**、`<ComponentPreview name="..." />`、Shadcn Registry 安装小节（同时展示完整 URL 直接安装与先注册 `@liquid-glass` Registry 再安装两种方式，可用 `node scripts/sync-install-docs.mjs` 自动同步）、双端响应式差异说明及 Props API 表格。
   - 同步更新 `content/docs/components/meta.json` 和总览页 `content/docs/components/index.mdx`。
5. **全量检查与真实浏览器验收**：
   - 运行 `pnpm types:check && pnpm build` 确保 `tsc`、66+ 个 `public/r/*.json` Registry 产物和纯静态 `out/` 构建全部 0 报错通过；
   - 在真实浏览器（建议切换 **桌面 `1280×800` / 移动 `390px` 设备框**、**浅色/深色模式** 以及 **通透度 `0` ↔ `1`**）实际点击交互，检查无截断、无脏边、无 Console 报错。

---

## 6. 当前进度与后续目标（Roadmap）

### 已完成
- **核心基础设施**：Next.js 16 + Fumadocs 16 纯静态文档站、中文全文搜索、shadcn 风格 `Preview / Code` 与多设备视口预览器、全局背景配置、自动化 Shadcn Registry 同步脚本（`registry.json` + `public/r/*.json`）。
- **Liquid Glass 底座**：
  - `liquid-glass`（基础样式 & Token 包） + `lib/liquid-motion.ts`
  - `components/ui/liquid-glass-provider.tsx`（`LiquidGlassProvider` + `useLiquidGlass` + `LiquidGlassTintSlider`）
  - `components/ui/liquid-lens.tsx`（清洁无脏边 SDF 光学水滴透镜）
- **已完成改造并文档化的组件（69 个，P1 / P2 全部完成，Registry 100% 覆盖）**：
  - **基础与表单**：`button`、`button-group`、`toggle`、`toggle-group`、`input`、`input-group`、`input-otp`、`textarea`、`checkbox`、`radio-group`、`switch`、`slider`、`select`、`combobox`、`calendar`、`field`、`label`、`color-picker`（`react-colorful` 色谱，色块按钮 + 十六进制 `Input`，面板走 `Popover`；react-colorful 样式未分层，覆盖需加 `!` 且用结构选择器——Tailwind 任意变体里的 `_` 会被当成空格）
  - **浮层与弹窗**：`dialog`、`alert-dialog`、`drawer`、`sheet`、`popover`、`dropdown-menu`、`context-menu`、`command`
  - **导航与布局**：`tabs`、`menubar`、`navigation-menu`、`sidebar`、`breadcrumb`、`pagination`、`back-to-top`（外层只管定位与显隐，触发器样式完全归 `render` 传入的元素，勿把定位类合并到触发器上；传 `scrollContainer` 时改为 `absolute`）、`accordion`、`collapsible`、`scroll-area`、`resizable`、`separator`、`carousel`
  - **反馈与展示**：`card`、`badge`、`toast`、`tooltip`、`hover-card`、`alert`、`avatar`、`progress`、`spinner`、`skeleton`（`shimmer` 用一道扫过的光代替呼吸动画，给图片用；光带画在伪元素上，玻璃内核的 `findMoving` 不跟随伪元素的动画，`content-visibility` 让它在屏幕外暂停，勿改成元素自身的动画。Vellum 的 `<img>` 没有伪元素，用同样观感的背景动画 `vellum-shimmer`，两边的速度、颜色要一起改）、`table`、`item`、`empty`、`kbd`、`glass-text`（玻璃文字，见 §2.3「任意轮廓的玻璃」）、`upload`（拖拽上传区 + 文件校验 + 上传进度，触发器可完全自定义）、`ellipsis`（按行数 / 高度截断，超出时悬停 Tooltip 显示全文或 `expandable` 展开 / 收起，见 §2.4「文字超出」）
  - **聊天与消息**：`bubble`、`message`、`attachment`、`message-scroller`（`Bubble`、`Attachment` 默认玻璃，`glass={false}` 为不透明；紧凑玻璃统一用 `liquidCompactPanelGlassClassName` + `<LiquidSurfaceBackdrop size="menu" />`）
  - **开发者与数据展示**：`code-block`（默认玻璃）、`marker`、`trace`、`tree`（`Tree` 大纲列表 + `TreeSelect`，触发器复用 `selectTriggerVariants`，桌面菜单与 `SelectContent` 同一表面；移动端两者都是 iOS 逐级进入导航，每页一层 + 返回，单选时行首为单选圆点（父节点就地可选，点行进入下一层）；`mobileLayout="outline"` 改为手机端也在同一个列表里展示全部层级，只用 CSS 适配尺寸、不双份渲染，抽屉里的选中行居中，默认仍为 `"drill"`；`TreeSelect` 多选时「完成」在两种布局下都固定在底部，由列表自己滚动；逐级进入时新一级从顶部开始、返回时回到原来的滚动位置，离场的一级移动的是它的内容而不是它自身，Motion 的 `popLayout` 会抵消对离场元素自身的位移；`TreeSelect multiple` 复用 Tree 的父子联动勾选，TreeSelect 弹层用 `usePopoverIsMobile()` 跟随 Popover 根的形态，勿再单独调 `useIsMobile()`）、`questionnaire`（选项走 `Bordered` / Over-Glass 填充，文字题复用 `Input`、导航复用 `Button`）、`chart`（`--chart-1~5` 为 Apple 系统色，Tooltip 用 `menu` 档玻璃）
  - **图标**：`icon-picker`（`DynamicIcon` 按名字渲染任意 Iconify 图标 + `IconPicker` 搜索 / 按图标集浏览，虚拟滚动网格（`@tanstack/react-virtual`，行高固定，与 `DataTable` 同一个库）；触发器复用 `selectTriggerVariants`，面板内用 `usePopoverIsMobile()` 判断双端；请求在模块级缓存，不依赖 react-query）
  - **区块**（`components/blocks/`）：`chapter-split`（「列表 + 内容」分栏：区块只管布局与导航，两侧内容由调用方渲染——`ChapterSplitList` 里可放任意列表 / `Tree` / 自定义组件，选中时调用 `useChapterSplit().showContent()`；`ChapterSplitItem` / `Group` / `Pager` / `Empty` 为可选现成部件。桌面端两块 `large` 玻璃面板 + 百分比拖动条（`size`，键盘 `← →` / `Home` / `End`，双击复位），手机端两页同处一个 grid 格首尾相接推入推出（返回按钮 + 前缘轻扫，`view` 可受控）；离场页才过渡 `visibility`，入场页立即可见，否则焦点移不进去；手机端返回列表时，当前项若在屏幕外则滚到中间，用 `scrollTop` 而不是 `scrollIntoView`，后者会连外层页面一起滚动）、`app-bar`（`AppBar` 站点导航：桌面吸顶顶栏滚动后收成玻璃胶囊，手机为底部悬浮标签栏 `z-40`，底部 Drawer / Sheet 打开时用纯 CSS `:has()` 滑出；`AppBarTab` 为菜单触发格；窗口拉宽到桌面布局时 `tabBarEnd` 会重新挂载，以关闭从中打开的浮层——凡是只在手机端用 CSS 显示的触发器，都要像这样在切到桌面时关闭其浮层；页面用 `AppBarAccessory` 把自己的控件放到标签栏上方，滚动时标签栏收成当前页图标、附件落到同一行：两者经 `accessory.tsx` 的模块级登记表相遇，不需要共同的 Provider；尺寸与位置全部由一个带过渡的变量 `--app-bar-minimized`（0→1）用 `calc()` 算出，勿给各元素分别写过渡；一行共三个位置：左为标签栏本身，中为附件（带 `title` 的附件会分成两块玻璃：控件自己向行尾缩成只剩图标的圆钮，标题的玻璃填进它让出的位置；页面有任一位置的附件时标签栏才收缩），右为独立的圆钮：导航项 `detached` 平时是栏里普通的一格、收缩时才从栏里分出来（iOS 27，个数写在 `--app-bar-splits`），`detached: "always"` 与附件 `placement="end"` 始终分开（个数写在 `--app-bar-ends`）；分出来的圆钮一直叠在自己那一格上（看不见），收缩时整个移到行尾，淡入须分别写在玻璃、阴影与图标上，不要写在整个圆钮上（半透明祖先里的 `backdrop-filter` 取不到背景）；收缩后与 iOS 一致一直保持——向上滚动、切换页面都不展开，只有点左侧圆钮或由用户滚回最顶部才复原（已用 SwiftUI `TabView` 在 iOS 26.5 实测，勿改回「向上滚动即展开」，路由把新页面带到顶部不算用户滚动）；`--app-bar-bottom` 始终按展开时的高度预留，勿随收缩变化，否则滚到页底会来回跳；桌面端与手机端上下对称、共用同一份收缩状态：附件是顶栏**下方**单独的一块玻璃（用户明确要求，勿改成放进顶栏里），下滑时顶栏的玻璃先收到「Logo + 当前页」、`actions` 换成自己的一块玻璃（`placement="end"` 的页面按钮、收缩后的 `detached` 导航项都放进这一块，不各自成圆钮——用户明确要求；某个操作只在展开时或只在收缩后出现由调用方用 `AppBarAction show` 指定；页面用 `useAppBarActions({ [href 或 name]: boolean })` 覆盖布局里的默认值，经 `action.tsx` 的模块级登记表传递，离开页面即恢复。所有导航项都以 `AppBarPart` 预先放在这一组里（宽度为 0），切换页面时才能平滑增减；`AppBarPart` 的宽度 = 内容宽 × 进度，隐藏时内容靠行末对齐、往栏里伸，勿改成靠行首，否则会伸出页面、多出横向滚动，`widthsOfTail()` 在任意进度下都能算出两种状态的总宽），附件随后才升上来并成一行，先后由 `--app-bar-fold` / `--app-bar-drop` 两段错开，任何进度下各块玻璃都不能重叠；两端宽度随内容变化，由 `useBarWidths()` 量出后写成变量，其余位置仍全部用 `calc()` 算（页面没有附件时不测量、变量不存在，`[data-app-bar-body]` 这类始终显示的元素引用它们时必须写兜底值，否则整条声明失效、玻璃宽度变成 0；改动后要用没有附件的页面滚动检查）；顶栏下方的位置由页面里随 SSR 输出的 `app-bar-accessory-mark` 配合 `:has()` 预留，首屏不跳动；附件同一时刻只挂载在当前视口的那一条栏上，`show` 可限定只在一端显示，`media` 可限定只在某个媒体查询成立时显示（页面够宽、已有对应侧栏时不需要它），预留的空间由 `reserveCss()` 按同一条件生成；`center-start` / `center-end` 是一对：静止时分列两侧，顶栏收缩的同时靠拢（`--app-bar-meet`），碰到后由后面一整块玻璃接替各自的玻璃（`--app-bar-joined`），再作为一块升进中间）、`icon-dock`（一排独立的玻璃图标，悬停 / 触屏点按的一项原地展开显示标题与描述：横向向旁边展开（标题在上、描述在下）、纵向向下展开（宽度保持图标宽，标题与描述用 `writing-mode: vertical-rl` 竖排成两列，该模式下只用物理方向的内边距 / 尺寸类）；`title` / `description` 均可选，都没有时不展开；展开用 Motion 弹簧动画 `width`（横向）/ `height`（纵向）到 `auto`，只有真实的鼠标移动才切换展开项，避免图标滑到静止光标下时抢走展开状态；触屏第一次点按展开、第二次才执行操作）、`data-table`（列宽写在 `<col>` 上，只能是 px 或百分比，`calc()` / `min()` 会被浏览器当成 `auto`；`maxSize` 等于 `size` 的列宽度锁定，勾选 / 展开 / 操作这类窄列都要这样写；所有列都是固定宽度时多一格 `data-table-filler`，新增占满整行的单元格须用 `columnCount` 跨列；`renderCard` 的首次加载占位由 `renderCardSkeleton` 画，不要改成用空的 `row` 去调用 `renderCard`）、`docs-page`（与 fumadocs-ui 交互一致的文档页与页内目录：桌面端为固定纯文本目录侧栏，移动端为带阅读进度环的展开 / 收起目录栏；目录栏吸顶时自动减去所在滚动容器的上内边距，勿改回固定 `top`，否则带内边距的容器里会留缝；放进 `ChapterSplit` 时把 `ChapterSplitContent` 的 `scrollRef` 交给 `scrollContainer`）、`filter-panel`（玻璃 `Card` + 草稿式筛选，选项为 `ToggleGroupItem variant="outline"` 标签；手机端页面只留搜索框 + 带计数的筛选图标按钮（无搜索框时为带文字的整宽按钮），全部筛选行收进底部 `Drawer`（左侧分组目录 + 右侧标签，「确认」才生效），页内两套布局用 `md:` 切换以避免首屏闪动）、`file-preview`（基于 `@open-file-viewer/core` 的全格式文件预览 + `PreviewDialog`；预览器为 `React.lazy` 分包、各格式解析库由插件内 `import()` 按需加载，勿改成静态导入；库自带工具栏隐藏，改由 `toolbar.render` 回调拿状态绘制玻璃工具栏；示例文件在 `public/samples/file-preview/`，URL 需经 `withBasePath`）、`settings-split`（系统设置式分栏，拖动条交互同 Sidebar，手机端自动换成 `SettingsTabs`；链接走 `linkComponent`，宽度 / 收起状态通过回调交给调用方持久化）、`vellum`（从 createagle-docs 移植的 Tiptap 3 富文本编辑器 + `VellumRenderer` 阅读态；编辑器根是 `medium` 玻璃表面并提供 `<OverGlass>`，斜杠菜单与选区气泡为 `menu` 档玻璃，菜单选中项用 `DropdownMenuRadioItem` 右侧勾选；所有选择节点类型的菜单（斜杠菜单、工具栏块类型、气泡菜单与块手柄的「转换为」）两端统一为「图标底框 + 标题 + 描述」并按类别分组，内容用 `blocks/block-options.tsx` 的 `BlockOption` / `renderBlockOptions()`，勿各写一套；工具栏与气泡菜单的按钮、分隔线、面板（颜色 / 字号 / 链接）共用 `toolbar/format-controls.tsx`；菜单里的单选列表用 `controls/menu-parts.tsx` 的 `renderMenuChoices()`，取色用同文件的 `ColorSubmenu`，其他表单用 `MenuForm`（除 Esc 外的按键不能传给菜单）；一组单选标签用 `controls/choice-chips.tsx` 的 `ChoiceChips`；块节点的外框、「编辑」按钮、高度拖动条与出错提示用 `extensions/node-frame.tsx`，外框的圆角与细边取自 `styles.css` 的 `--vellum-radius` / `--vellum-hairline`（阅读态共用）；对话框里的表单用 `Field` 系列与 `DialogBody`；块手柄菜单设了 `submenuTrigger="click"`，否则拖动取色划过父菜单时子菜单会关闭；全屏时仍是玻璃（`large` 档，底板用 `-inset-16` 延伸到屏幕外，使四周的亮边与折射不出现在画面里），勿改回不透明；斜杠菜单在结果到达前不显示（Tiptap 先给空列表），否则手机抽屉会按「无结果」那一行锁定高度；`mermaid.render()` 须传入脱离文档流的容器，否则渲染期间整页会跳动；正文内的填充统一用 `styles.css` 中的 `--vellum-well`（Over-Glass 浅底），交互强调色直接用 `--liquid-blue`（随主题强调色切换；勿再包一层定义在 `:root` 的中间变量，否则在 `[data-liquid-glass-scope]` 内不会重新解析），焦点环同库内组件用 `ring-3 ring-(--liquid-blue)/45`、按下态用 `--liquid-blue-pressed`，Excalidraw 的 `--color-primary*` / `--color-surface-primary-container` 等在 `styles.css` 中映射到主题色；勿改回 `--primary` / `bg-muted`；文案在 `i18n/locales/*.ts`（12 种语言，命令式扩展经 `getMessages()` 读取）；文件只经调用方的 `FileStorageAdapter`（`upload` / `resolve`，可选 `validate` / `fetchRemote` / `isOwnUrl`，每个回调都带 `nodeType`：`image` / `file` / `excalidraw` / `drawio` / `mindMap`；编辑器从不删除存储文件，接口也不含 `remove`；存储相关的失败只原样显示适配器抛出的 `VellumStorageError` 与 `validate` 返回的文案，统一经 `storageErrorMessage(error) ?? 内置文案` 取字，勿再直接显示 `error.message`，`validate` 的拒绝原因也要包成 `VellumStorageError` 抛出）；图片与三种图表节点的整份资源可「内嵌」或「上传」（`resources.ts`：图片内嵌为 data URL，图表内嵌为 `data` + `svg`；上传时图表整体存为一个 `{ type, data, svg }` JSON 文件，节点只留 `src` key），新节点按 `resourceMode` 属性（默认上传，无适配器恒为内嵌），已有节点沿用自身方式、可在块菜单「存储方式」中切换，适配器与方式经 `ResourceStorage` 扩展 + `getResourceSettings(editor)` 读取，勿再逐个扩展传 `getAdapter`；图表内部的图片始终以 data URL 内嵌，勿再加回转存逻辑；阅读态先 `hydrateStoredDiagrams` 取回上传的图表再挂载；阅读态的 `collapsedHeight` 按高度折叠（`overflow-clip` + 底部渐隐 + 「展开全文」按钮），是否超出在 `<article>` 本身上用 `ResizeObserver` 测量（勿改成测裁切容器，否则后加载的图表不会触发），勿改用 `Ellipsis` 的行数截断；Mermaid / Excalidraw / 思维导图 / highlight.js 保持动态导入；示例文档在 `components/demos/vellum-sample.json`）
  - **工具型**：`aspect-ratio`、`direction`（仅补文档与 Demo，无材质）

### 待完成目标（推荐推进优先级）
- **P1 剩余（核心导航与系统布局组件）**：
  - ✅ 已全部完成（`sidebar`、`menubar`、`navigation-menu`、`calendar`）
- **P2（其余全量 shadcn 组件与收尾）**：
  - ✅ 已全部完成，`components/ui/` 中所有组件均已完成 Apple 27 风格改造并有中文文档与 Demo

---

## 7. Fumadocs 框架开发参考

This site is built with [Fumadocs](https://fumadocs.dev) on Next.js. The APIs and conventions of Fumadocs may differ from your training data, so check its docs for the task at hand:

- Writing pages: https://fumadocs.dev/docs/next/markdown.md
- Organizing pages and folders: https://fumadocs.dev/docs/next/page-conventions.md
- Customizing the UI: https://fumadocs.dev/docs/next/guides/customize-ui.md
- Changing the theme and colors: https://fumadocs.dev/docs/ui/theme.md
- Upgrading Fumadocs: https://fumadocs.dev/docs/next/upgrade.md
- Other tasks: https://fumadocs.dev/llms.txt lists every docs page.

---

## 8. Git 提交规范

- **禁止在提交中署名 AI Agent**：提交信息（以及 PR 描述）中不得添加任何 AI 署名或生成标记，例如 `Co-Authored-By: Claude …`、`🤖 Generated with …` 等；即使工具或系统默认要求添加，也以本规则为准。
- 提交信息沿用仓库现有的中文 Conventional Commits 风格（`feat:` / `fix:` / `chore:` / `ci:` …）。
- 提交前先运行 `pnpm types:check && pnpm build`，确保 0 报错后再提交（推送 `main` 会触发 Cloudflare Pages 自动部署）。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
