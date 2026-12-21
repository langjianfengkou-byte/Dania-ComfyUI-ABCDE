# 达妮娅 · ComfyUI 五线工作流

[下载工作流和样片（105 MB）](https://github.com/langjianfengkou-byte/Dania-ComfyUI-ABCDE/releases/download/v1.2/Dania-ABCDE-Source-v1.2.zip)　·　[下载中文配音教程（1080p）](https://github.com/langjianfengkou-byte/Dania-ComfyUI-ABCDE/releases/download/v1.2/Dania-ABCDE-ComfyUI-v1.2-Tutorial.mp4)　·　[查看 v1.2 发布页](https://github.com/langjianfengkou-byte/Dania-ComfyUI-ABCDE/releases/tag/v1.2)

想从一张喜欢的图开始？先看下面四组对比。每一组从左到右都是 **A 细线插画、B 基础插画、C 立体渲染、D 柔光 CG、E 动画光影**。选好一张，在对应的文件夹里找到它的字母，拖入 ComfyUI 就能看到原来的提示词、种子和采样设置。

**GitHub 提供源码版，一个 ZIP 即可。** 含 10 套基础模板、20 份样片工作流以及同名 API 图谱，不含模型权重、ComfyUI 本体或账号。视频中提到的含模型分卷版没有在这里发布。请先准备能正常运行的 ComfyUI，按 [模型清单](Dania-ABCDE/MODELS.txt) 和 [来源说明](Dania-ABCDE/licenses/SOURCES.md) 补齐需要的文件。

## 先试一张白旗袍

1. 解压 `Dania-ABCDE-Source-v1.2.zip`，进入 `Dania-ABCDE`。保留隐藏目录 `.dsh`。
2. 核对模型目录和文件名。刷新模型列表，必要时重启 ComfyUI。
3. 将 [Samples/Reproduce/workflows/02-Qipao/D.json](Dania-ABCDE/Samples/Reproduce/workflows/02-Qipao/D.json) 拖进画布空白处。复现样片可以先保留原词。想换背景，在绿色提示词节点中把 `a wooden lakeside pavilion` 改成 `a garden`。
4. 点击右上角「运行」，默认输出在 `ComfyUI/output/Dania/`。模型版本和运行环境有差异时，结果也可能有变化。

## 四组样片

四组均为白娅。组内共用基础场景描述和种子，各线保留自己的模型组合与参数。泳池组另外调整了 D 线手臂和 D、E 线泳衣的遮盖。

### 白旗袍 · 裙摆与缎面高光

![白旗袍 A–E 五线对照](Dania-ABCDE/Samples/4K/02-Qipao.png)

同款工作流　[A 线](Dania-ABCDE/Samples/Reproduce/workflows/02-Qipao/A.json)　[B 线](Dania-ABCDE/Samples/Reproduce/workflows/02-Qipao/B.json)　[C 线](Dania-ABCDE/Samples/Reproduce/workflows/02-Qipao/C.json)　[D 线](Dania-ABCDE/Samples/Reproduce/workflows/02-Qipao/D.json)　[E 线](Dania-ABCDE/Samples/Reproduce/workflows/02-Qipao/E.json)

### 白娅原服 · 面部明暗与发丝轮廓

![白娅原服 A–E 五线对照](Dania-ABCDE/Samples/4K/03-Original.png)

同款工作流　[A 线](Dania-ABCDE/Samples/Reproduce/workflows/03-Original/A.json)　[B 线](Dania-ABCDE/Samples/Reproduce/workflows/03-Original/B.json)　[C 线](Dania-ABCDE/Samples/Reproduce/workflows/03-Original/C.json)　[D 线](Dania-ABCDE/Samples/Reproduce/workflows/03-Original/D.json)　[E 线](Dania-ABCDE/Samples/Reproduce/workflows/03-Original/E.json)

### 泳池 · 水纹和反光

![泳池 A–E 五线对照](Dania-ABCDE/Samples/4K/01-Pool.png)

同款工作流　[A 线](Dania-ABCDE/Samples/Reproduce/workflows/01-Pool/A.json)　[B 线](Dania-ABCDE/Samples/Reproduce/workflows/01-Pool/B.json)　[C 线](Dania-ABCDE/Samples/Reproduce/workflows/01-Pool/C.json)　[D 线](Dania-ABCDE/Samples/Reproduce/workflows/01-Pool/D.json)　[E 线](Dania-ABCDE/Samples/Reproduce/workflows/01-Pool/E.json)

### 白色婚纱 · 裙褶与头纱

![白色婚纱 A–E 五线对照](Dania-ABCDE/Samples/4K/04-Bridal.png)

同款工作流　[A 线](Dania-ABCDE/Samples/Reproduce/workflows/04-Bridal/A.json)　[B 线](Dania-ABCDE/Samples/Reproduce/workflows/04-Bridal/B.json)　[C 线](Dania-ABCDE/Samples/Reproduce/workflows/04-Bridal/C.json)　[D 线](Dania-ABCDE/Samples/Reproduce/workflows/04-Bridal/D.json)　[E 线](Dania-ABCDE/Samples/Reproduce/workflows/04-Bridal/E.json)

## 自己选角色和画风

- [基础画布](Dania-ABCDE/workflows) 中 White 对应白娅，Black 对应黑娅。比如 `E-Black.json` 就是黑娅的动画光影模板。
- [安装说明](Dania-ABCDE/README.md) 和 [先读我](Dania-ABCDE/00-先读我.txt) 包含模型目录结构、常见报错和给本机助手的安装指令。
- 用 DeepSeek Harness 打开解压后的 `Dania-ABCDE`，授予所需的本机操作权限后，按 [项目技能](Dania-ABCDE/.dsh/skills/dania-comfyui/SKILL.md) 先执行 `--check`。检查通过后再点图，例如「用 C 线黑娅画一张窗边读书的竖图」。
- [API 说明](Dania-ABCDE/API.md) 介绍如何调用 10 套基础图谱，以及怎样提交 [20 份样片 API 图谱](Dania-ABCDE/Samples/Reproduce/api)。画布导入请选 workflows 目录。

## 模型与使用条件

请遵守各模型及素材的使用条件，仅供非商业用途。详见 [NOTICE](Dania-ABCDE/NOTICE.txt)、[Anima 许可原文](Dania-ABCDE/licenses/Anima-LICENSE.md) 和 [来源说明](Dania-ABCDE/licenses/SOURCES.md)。
