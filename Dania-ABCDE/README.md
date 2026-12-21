# 达妮娅 A–E 线 | ComfyUI 工作流与源文件

适用环境为已经能运行的 ComfyUI。白娅、黑娅各 5 套，全部使用 ComfyUI 内置节点。可直接编辑，也可由有本机工具权限的 DeepSeek Harness 通过 API 调用。无需安装第二套 ComfyUI。

## 先看你拿到的包

- **完整版**含 `models/`，共 16 个权重，原始大小 11.31 GB。只保留一份共用模型。请先解压到新建的短路径，如 `D:\Dania-ABCDE`。不要在压缩包窗口里直接打开。
- **源码版**含同样的工作流、接口和源文件，不附权重。已有模型的用户可对照 `MODELS.txt` 核对。
- Windows 下建议使用 NTFS 或 exFAT 保存完整版 ZIP。请用支持 ZIP64 的解压工具（如 7-Zip），解压时保留目录结构及隐藏文件。保留压缩包和完整解压目录共需约 21 GB，另复制一套权重还需约 11.31 GB。
- 仅供非商业用途。Anima 的原始条款和声明在 [LICENSE](licenses/Anima-LICENSE.md) 与 [NOTICE](NOTICE.txt)。分发前请读 [模型来源与授权核对](licenses/SOURCES.md)。部分第三方权重的再分发许可尚未核实。

## 手动导入，三步完成

1. **合并模型。** 关闭你要更新的 ComfyUI 或等队列空闲。把包内 `models` 下面的 `diffusion_models`、`text_encoders`、`vae`、`loras` 合并到现有 ComfyUI 的 `models` 中。保留 LoRA 的子目录。同名文件先比对，内容一致就跳过，不要直接覆盖不同版本。不要套成 `models/models`。
2. **打开工作流。** 启动或刷新 ComfyUI。把 `workflows` 里的任意一份 JSON 拖到画布，或在工作流菜单中打开。以白娅 E 线为例，文件是 `workflows/E-White.json`。不需要同时打开其他文件。
3. **修改画面。** 在绿色「编辑画面」区域找到正向词，替换从 `Standing beside` 到 `medium shot` 的整段示例，保留其余人物和风格词。点击运行。成图在当前 ComfyUI 输出目录的 `Dania` 子目录。如果多次出图相同，改种子或打开随机种子。A、B 两段采样的种子建议同步。

Windows 便携版目录示例

```text
ComfyUI_windows_portable/
  ComfyUI/
    models/
      diffusion_models/anima-base-v1.0.safetensors
      diffusion_models/anima-aesthetic-v1.0.safetensors
      text_encoders/qwen_3_06b_base.safetensors
      vae/qwen_image_vae.safetensors
      loras/anima/...
      loras/dania-wuwa040/...
```

| 画法 | 白娅 | 黑娅 | 画布 |
| --- | --- | --- | --- |
| A · Aesthetic | A-White.json | A-Black.json | 1280 × 1920 |
| B · Base | B-White.json | B-Black.json | 1280 × 1920 |
| C · 3D | C-White.json | C-Black.json | 1088 × 1512 |
| D · 柔光 CG | D-White.json | D-Black.json | 1088 × 1512 |
| E · 动画光影 | E-White.json | E-Black.json | 1088 × 1512 |

A、B 使用两段采样，C、D、E 共享基础模型并分别保留原画法参数。文件名只表示画法和形态，包内没有自动选线策略。

## 交给 DeepSeek 安装和使用

在有本机文件、终端和本地 HTTP 权限的 DeepSeek Harness 中，把解压后的 **Dania-ABCDE** 文件夹作为工作目录打开，保留隐藏目录 `.dsh`。可以直接发送下面这段话。

> 请读这个目录的 README.md 和 .dsh/skills/dania-comfyui/SKILL.md。在我的现有 ComfyUI 里安装这套工作流。核对实际使用的模型目录和本机端口，按 MODELS.txt 合并所需文件，跳过相同文件，遇到同名不同内容先告诉我。用包里的 tools/comfy.py 检查 10 套工作流，完成后列出缺项。安装阶段不生成图片。

装好后，一句调用示例

> 请用 E 线白娅画她穿着蓝色长裙，站在午后的图书馆窗边，双手拿着一本绿色的书。用本机 ComfyUI，完成后给我成图路径。

项目技能只在相应工作目录生效。若客户端没有自动发现技能，让它直接读取 [调用说明](.dsh/skills/dania-comfyui/SKILL.md)。普通网页聊天在没有本地工具连接时无法管理电脑文件。

## 出错先看这里

- **模型变红。** 按 `MODELS.txt` 核对文件名和目录，尤其是 `loras/anima/character`、`loras/anima/style` 和 `loras/dania-wuwa040`。跨系统导入时若分隔符不同，在对应加载节点重选同一个模型即可。程序接口会根据本机列表转换分隔符。
- **找不到节点或某项采样算法。** 这里用 ComfyUI 0.44.0 的原生节点校验。检查现有版本是否支持 Anima、BetaSamplingScheduler 和 er_sde。不要按陌生提示随意安装第三方节点。
- **连接失败。** 查看 ComfyUI 网页地址，按实际端口改命令。多个实例时要核对准备用哪一个。
- **排队很久。** 记下 prompt_id，用原编号查询。排队不等于出图，不要重复提交。
- **显存不足。** 先关闭其他占显存的任务，保留批量 1。改尺寸前另存一份工作流。实际速度和显存需求取决于设备。

## 各目录的用途

- `workflows/` 是十份可拖入画布的可编辑源文件。
- `api/` 是同名的十份 API 图谱，和画布版参数一致。[API.md](API.md) 说明如何提交和回读。
- `source/` 是可读的构图源码、原始模板和画布布局生成程序。日常使用不需要执行源码。见 [源文件说明](source/README.md)。
- `tools/comfy.py` 是可选的 Python 标准库工具，只对指定的本机 ComfyUI 发送请求。没有启动器、后台服务或远程账户。
- `models.json` 提供大小与 SHA-256。此包不含个人聊天、QQ 绑定、生成记录、训练集或本机密钥。


## 新增样片与视频素材

[离线画册](Samples/00-画风对照.html) · [视频素材与复现说明](Samples/00-视频素材说明.txt)

基础模板保持不变。新增 20 份已填词的工作流和同名 API 文件在 Samples/Reproduce。四组新图均使用白娅模板。泳池 D、E 已按选片要求调整，使用对应 JSON 还原。Samples/05-Archive 与 06-Reference 供欣赏和参考。
