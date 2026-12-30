[English](./README.md) | **中文**

# Share & Read Aloud

Obsidian 插件：将笔记清洗为纯文本后分享/复制，或通过 TTS 朗读。

## 功能

### 文本清洗 & 分享

- 清洗 Markdown（frontmatter、链接、代码块、表格等）为可读纯文本
- 优先调用系统分享 → 回退剪贴板 → 最后弹出预览窗

### TTS 朗读

- 调用云端 TTS API 朗读笔记或选中文本
- 支持 MiMo 和 Fish Audio；切换到 Fish Audio 后默认使用免费的 `s3-pro-free` 模型
- 长文本按目标字数均衡分组，支持预生成后续音频，请求启动至少间隔 1 秒
- 播放控制栏：暂停/恢复、上一段/下一段、进度条、倍速切换（0.75x~2.0x）
- IndexedDB 音频缓存，避免重复 API 调用
- 保存音频到 vault（WAV 格式）

## 命令

### 分享/复制

| 命令 | 说明 |
|------|------|
| Share cleaned current note | 分享当前笔记 |
| Copy cleaned current note | 复制当前笔记 |
| Share cleaned selected text | 分享选中文本 |
| Copy cleaned selected text | 复制选中文本 |

### TTS 朗读

| 命令 | 说明 |
|------|------|
| Read note aloud | 朗读整篇笔记 |
| Read selection aloud | 朗读选中文本 |
| Stop reading | 停止播放 |
| Pause/Resume reading | 暂停/恢复 |
| Save current TTS audio to vault | 保存音频到 vault |
| Clear TTS audio cache | 清空缓存 |

## 设置

在 Obsidian Settings → Community plugins → Share & Read Aloud 中配置：

- **TTS provider** — 选择 MiMo 或 Fish Audio
- **Fish Audio API Key** — 从 [Fish Audio](https://fish.audio/) 创建；`s3-pro-free` 在 Fair Use 限制下免费
- **Fish Audio Model** — 默认 `s3-pro-free`；`s3-pro` 为付费模型
- **Fish Audio Voice ID** — 可选的 Voice Library `reference_id`，留空使用服务默认音色
- **MiMo API Key / Model / Voice** — 继续支持原有 MiMo 配置
- **Style Instruction** — MiMo 风格指令（如"用温柔平稳的语调朗读"）
- **Playback Speed** — 默认播放倍速
- **Target Segment Characters** — 每组朗读目标字数，建议 300~500
- **Concurrent Prefetch Groups** — 预生成组数，默认 4；API 请求启动至少间隔 1 秒
- **Cache** — 缓存开关和过期天数
- **UI** — 播放控制栏、Toast 通知开关

## 安装

### 社区插件市场

在 Obsidian Settings → Community plugins 中搜索 **Share & Read Aloud**，点击 Install 即可。

### 手动安装

复制以下文件到 `.obsidian/plugins/share-and-read-aloud/`：

- `manifest.json`
- `main.js`
- `styles.css`

### 开发构建

```bash
npm install
npm run build
```

## 目录结构

```text
obsidian-share-and-read-aloud/
├── src/
│   ├── main.ts              # 插件入口 + 命令注册
│   ├── settings.ts          # 设置接口 + 设置页面
│   ├── constants.ts         # API 配置、音色预设
│   ├── normalize.ts         # Markdown 文本清洗
│   ├── tts-client.ts        # MiMo TTS 客户端和通用请求调度
│   ├── fish-audio-tts-client.ts # Fish Audio TTS API 客户端
│   ├── provider-tts-client.ts # 按设置选择 TTS 提供商
│   ├── text-segmenter.ts    # 长文本分段
│   ├── audio-player.ts      # 音频播放引擎
│   ├── audio-cache.ts       # IndexedDB 缓存
│   ├── player-bar.ts        # 播放控制栏 UI
├── docs/
│   └── mimo-tts-api.md      # MiMo TTS API 文档
├── esbuild.config.mjs
├── eslint.config.mjs
├── styles.css
├── manifest.json
├── package.json
├── tsconfig.json
└── versions.json
```

## Fish Audio 配置

1. 在 [Fish Audio](https://fish.audio/) 创建 API Key。
2. 打开插件设置，将 **TTS provider** 设为 **Fish audio**。
3. 填入 API Key，保持模型为 `s3-pro-free`。
4. 如需指定音色，填入 Fish Audio Voice Library 中的 `reference_id`；不填则使用默认音色。

`s3-pro-free` 是 Fish Audio 提供的免费 Fair Use 路由，不承诺生产级延迟或可用性；大量或正式使用前请查看[官方模型说明](https://docs.fish.audio/developer-guide/models-pricing/models/s3-pro)。

Fish Audio 的语气或情绪控制，请直接在笔记文本中写入方括号指令。

## MiMo TTS 预置音色

| 音色 | ID | 语言 | 性别 |
|------|-----|------|------|
| 冰糖 | `冰糖` | 中文 | 女 |
| 茉莉 | `茉莉` | 中文 | 女 |
| 苏打 | `苏打` | 中文 | 男 |
| 白桦 | `白桦` | 中文 | 男 |
| Mia | `Mia` | 英文 | 女 |
| Chloe | `Chloe` | 英文 | 女 |
| Milo | `Milo` | 英文 | 男 |
| Dean | `Dean` | 英文 | 男 |

## 风格控制

支持音频标签控制，在文本中加入风格标记：

- `(开心)今天天气真好！`
- `(慵懒)再让我睡五分钟……`
- `(磁性)夜已经深了，城市还在呼吸。`
- `(东北话)哎呀妈呀，这天儿也忒冷了吧！`

也支持自然语言指令，在设置页的 Style Instruction 中填写即可。

## 许可证

[MIT](./LICENSE)
