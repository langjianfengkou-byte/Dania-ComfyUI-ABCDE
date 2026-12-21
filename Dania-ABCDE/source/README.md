# 配方与源码

日常出图直接用上级目录提供的工作流，不要求安装 Node.js。

- `adult-ordinary-style.mjs` 组装五种画法。模板与条件词移到同一目录，资源路径改成相对路径。
- `anima-graph.mjs`、`E.graph.json`、`预设.json` 是底层构图器与历史预设。这里的 E.graph 是模板文件名，实际 E 线以 `api/E-White.json` 和 `api/E-Black.json` 为准。
- 其他 JSON 保留原始条件词、底图与节点接口。两份底图模板有完整性校验，请留好原件。
- `export.mjs` 展示如何从配方创建十套图谱。用 Node.js 22 在包根目录执行 `node source/export.mjs new-api`，写入一个尚不存在的新目录，已存在时会停止。脚本只生成 JSON。
- `layout.py` 读取包中 `api/` 的十个文件和 `source/node_info.json` 生成可编辑画布。运行会覆盖 `workflows/` 同名画布，只在副本上操作。
- 16 个模型完整覆盖本包十个标准工作流。上游源码中还有可选鬼针草、特殊旗袍和滑块分支，额外选件未打包，标准工作流不引用它们。本包不含超分和训练环境。

