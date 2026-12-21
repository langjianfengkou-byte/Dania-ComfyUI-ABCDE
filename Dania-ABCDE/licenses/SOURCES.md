# A–E 画法模型来源与分发说明

常用清单共 16 个权重。4 个文件逐字节计算的 SHA256 与发布页一致，另外 12 个 LoRA 尚未核实逐项分发许可。以下是来源记录，不能代替许可文件。

## 已核对的发布文件

[CircleStone Labs 的 Anima 模型卡](https://huggingface.co/circlestone-labs/Anima)列出配套编码器及 VAE。点击文件名可查发布仓库、文件大小和 SHA256。

|用途|文件|SHA256|
|---|---|---|
|A|[anima-aesthetic-v1.0.safetensors](https://huggingface.co/circlestone-labs/Anima/blob/main/split_files/diffusion_models/anima-aesthetic-v1.0.safetensors)|368aad0a7bdf33ed1571f4664466e0f25768ed8dc7d706697af46ab8c183bf41|
|B–E|[anima-base-v1.0.safetensors](https://huggingface.co/circlestone-labs/Anima/blob/main/split_files/diffusion_models/anima-base-v1.0.safetensors)|bd43b7cffe1ed1153d9c41e7beb2f18cb1273eafbaa3af3edd6a173dc90a006e|
|文本编码器|[qwen_3_06b_base.safetensors](https://huggingface.co/circlestone-labs/Anima/blob/main/split_files/text_encoders/qwen_3_06b_base.safetensors)|cd2a512003e2f9f3cd3c32a9c3573f820bb28c940f73c57b1ddaa983d9223eba|
|VAE|[qwen_image_vae.safetensors](https://huggingface.co/circlestone-labs/Anima/blob/main/split_files/vae/qwen_image_vae.safetensors)|a70580f0213e67967ee9c95f05bb400e8fb08307e017a924bf3441223e023d1f|

[CircleStone Labs 非商业许可](https://huggingface.co/circlestone-labs/Anima/blob/main/LICENSE.md)第 2–4 节规定非商业用途限制、向接收者提供许可副本、说明适用条款、显著展示第 3(b) 节指定声明及保留权利声明等条件。分发自行修改的衍生模型还有附加要求。请查阅原文完整条款。模型卡还标明 Cosmos-Predict2-2B 的衍生关系。两项 Qwen 文件已核实发布位置，未独立核定其各自分发条款。

## LoRA 来源待核

下列文件均未核实对应作者对权重再分发的说明。文件名与内嵌标题仅供定位，不代表授权。若需分享权重，请先核对对应版本原页及作者许可。

|线路|文件|可核线索|
|---|---|---|
|AB|anima-base-1-masterpiece-v51.safetensors|原页待核|
|AB|anima-highres-aesthetic-boost.safetensors|原页待核|
|AB|denia_anima_v1.safetensors|文件头作者 Techannel，标题 denia_v1。[角色 LoRA 版本线索](https://civitai.com/models/2939793?modelVersionId=3328175)未核对文件哈希|
|AB|rendering_detailer_base10-000400.safetensors|标题 rendering_detailer_base10|
|CDE|WUWA-in-game-v0.5.safetensors|内嵌标题 WUWA v4，不能仅凭标题确定发布版本|
|AB|YPuddin-FlatCuteStyle-Anima.safetensors|原页待核|
|AB|cunny_animaV1.0-000009.safetensors|标题 cunny_animaV1.0|
|CDE 白娅|pure_skin_v1.safetensors|标题 pure_skin_v1|
|AB|tsubasu_izumi_art_1a_anima-000048.safetensors|标题 tsubasu_izumi_art_1a_anima|
|AB|yusano_v5_step1500.safetensors|原页待核|
|CDE|@skintextureV1.safetensors|原页待核|
|CDE|denia_(wuthering_waves).safetensors|标题 denia_(wuthering_waves)|
