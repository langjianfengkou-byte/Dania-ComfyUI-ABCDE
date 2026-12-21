# 本地 ComfyUI 调用

## 使用配套工具

先进入解压后的 Dania-ABCDE 目录。以下命令使用 Python 3.9 以上版本，只依赖标准库。Windows PowerShell 也可把 `python` 换成 `& 'D:\ComfyUI_windows_portable\python_embeded\python.exe'`。按实际安装路径、端口和文件名修改示例。

```powershell
# 可选文件核对，直接读取约 11.31 GB，计算 SHA-256
python tools/comfy.py --verify "D:\ComfyUI_windows_portable\ComfyUI\models"

# 检查正在运行的 ComfyUI 的节点和模型列表，不生成图片
python tools/comfy.py --check --url http://127.0.0.1:8188

# --check 一次检查全部十套。ready 表示都已就绪，incomplete 会在 issues 里
# 按工作流列缺项，workflows 是可以使用的部分。可先用已就绪的线路。
# --verify 还可逐项校验模型文件。它不要求服务正在运行。

# 提交一单。--seed 可省略，省略时产生一个随机种子
python tools/comfy.py --submit C-Black --scene "Reading at a wooden desk, dark cardigan, warm window light" --seed 1977 --url http://127.0.0.1:8188 --wait 60

# 如果仍在处理，把下面的编号换为上一步返回的 prompt_id
python tools/comfy.py --status "任务编号" --url http://127.0.0.1:8188 --wait 60
```

`--submit` 只接受实际存在的十个工作流名，不含 .json。场景替换正向词中的示例句，保留配方其余部分。使用保留原文的 API 文件时才可进行这种替换。脚本只连接本机 HTTP 端口，不改 ComfyUI 配置。

工具在标准输出上逐行返回 JSON。queued 表示已排队。saved 表示查询到输出文件，images 数组含 filename、subfolder、type 和本机预览地址 url。unconfirmed 表示仅在等待时限内没有确认。finished_no_image 表示任务已结束但没有可用输出。提交连接中断时先查看服务端队列和历史。查询任务不会再提交。

## 不使用配套脚本

1. 读取对应的 `api/*.json`。执行请求前用 `GET /object_info` 检查本地节点和模型路径。若使用 Linux，按本机枚举的相对名称设置 lora_name。
2. 只在内存副本替换示例场景。A、B 线正向节点为 6，负向为 7。C、D、E 线正向为 2，负向为 3。文本在各节点的 inputs.text。
3. A、B 线同时设置节点 3 的 inputs.noise_seed 和节点 22 的 inputs.seed。其余三线设置节点 124 的 inputs.noise_seed。
4. 向本机 `POST /prompt` 发送 JSON。请求体的 prompt 字段为完整的 API 图谱对象，不能传画布文件或字符串。记录返回的 prompt_id。
5. 读取 `GET /history/{prompt_id}` 的对应记录。A、B 的保存节点为 17，其余三线为 27。读取 outputs 中的 images，按实际返回的 filename、subfolder、type 构造 `GET /view` 查询，或在本机查看输出文件。

该工具只调用 ComfyUI。把本机成图发送到任何聊天软件需要接收方另有相应能力和授权。

