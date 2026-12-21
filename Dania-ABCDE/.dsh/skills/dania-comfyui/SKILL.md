---
name: dania-comfyui
description: "通过本机 ComfyUI 使用达妮娅 A–E 线工作流。支持白娅和黑娅，提供安装检查、提交单张图、按任务编号查结果。"
---

# 达妮娅工作流

本技能只提供使用方法。路线与形态由调用方决定。不要更改用户在其他会话中的绘图偏好。

## 路径

本文件原位在 `Dania-ABCDE/.dsh/skills/dania-comfyui/SKILL.md`，向上三级目录即工作流包根目录。脚本 `tools/comfy.py` 使用 Python 3.9+ 标准库，和包内 `api/` 配套。如果用户把技能单独放入其他项目，请定位完整解压目录，勿假定该项目根目录就是包目录。Windows 便携版可用 ComfyUI 自带的 `python_embeded/python.exe`。执行方式见根目录 README.md。只在已授权的本机路径操作。

## 接入与检查

1. 先确定接收方 ComfyUI 实际使用的 models 目录及本机服务端口。不要安装第二套 ComfyUI。按 README.md 合并模型，保留同名原件，有冲突先报告。用户仅希望安装或验证时不要执行生成。
2. 在包根目录执行 `python tools/comfy.py --check --url http://127.0.0.1:8188`，替换成本机实际端口。该命令逐套检查节点和模型，不会出图。若返回 incomplete，按 issues 汇总缺项，workflows 列出的线路可以使用。需要核对文件时用 `python tools/comfy.py --verify "实际的 models 目录"`。
3. 工具调用时选用现有工作流名，例如 `A-Black` 或 `E-White`。White 对应白娅，Black 对应黑娅。用户要中文画面时，将当次服装、动作、环境和构图准确写成英文场景描述，人物设定、画风和 LoRA 已在源图内。把场景作为单个参数传递，避免将用户文字拼接成可执行脚本。若本地不允许命令执行，可按 API.md 使用已授权的本机 HTTP 工具。

## 调用

下面是一条示例命令，仅在用户确实请求生成时提交。将线路、场景和端口换成实际选择。

```text
python tools/comfy.py --submit E-White --scene "Reading by a sunny window, holding a green book, blue dress" --url http://127.0.0.1:8188 --wait 45
```

- 返回值每行一个 JSON。收到 `queued` 立即记下 `prompt_id`。未拿到成图时按原编号执行 `python tools/comfy.py --status 任务编号 --url http://127.0.0.1:8188 --wait 45`，按需要继续查单。不要重复提交。
- 仅当返回 `saved` 时，用 `images` 中的 subfolder、filename 与实际 ComfyUI 输出目录拼接本机文件路径。如果客户端支持，按用户要求展示这张图。也可通过返回的本机 url 打开。生成和对外送达分开核对。
- 如果提交时断线、超时或队列状态不确定，查本机队列和历史。明确报错时说明原因，避免把已排队或已保存描述成已送达。


## 复现样片

用户指名样片时，按 Samples/00-视频素材说明.txt 选择 Samples/Reproduce/api 下的组别和线路，保留其中完整正负词与种子，按 API.md 的原生接口做法调用本机 ComfyUI。模型名用 /object_info 核实本机路径。常规 --submit 只读取基础模板。
