# zy-cli

zyplayer-doc 知识库命令行工具，用于在终端管理空间、文档和通讯录，查询数据统计。

## 安装

```bash
npm install -g zyplayer
```

## 快速开始

```bash
# 1. 绑定设备到知识库
zy-cli config init

# 2. 查看空间列表
zy-cli space list

# 3. 搜索文档
zy-cli page search --keywords 部署指南
```

## 命令概览

```
zy-cli config <sub>     配置管理
zy-cli space <sub>      空间管理
zy-cli page <sub>       文档管理
zy-cli stats <sub>      数据统计
zy-cli contact <sub>    通讯录
```

### config — 配置管理

| 命令 | 说明 |
|------|------|
| `zy-cli config init` | 设备码绑定，连接知识库服务 |
| `zy-cli config show` | 查看当前连接配置 |
| `zy-cli config clear` | 清除连接配置 |

### space — 空间管理

| 命令 | 说明 |
|------|------|
| `zy-cli space list` | 查看有权限的空间列表，支持 `--id`、`--name` 名称模糊搜索及 `--authType` 角色筛选 |
| `zy-cli space detail` | 查看单个空间的负责人、控制规则和当前用户角色等详情 |
| `zy-cli space update` | 新增或修改空间 |
| `zy-cli space share` | 设置空间公开分享 |
| `zy-cli space member-list` | 查看空间成员 |
| `zy-cli space member-add` | 添加或更新用户、部门、群组的空间授权 |
| `zy-cli space member-remove` | 移除空间成员 |

### page — 文档管理

| 命令 | 说明 |
|------|------|
| `zy-cli page list` | 查看空间文档列表 |
| `zy-cli page search` | 全文搜索文档 |
| `zy-cli page detail` | 获取文档内容与详情 |
| `zy-cli page rename` | 修改文档或目录名称 |
| `zy-cli page publish` | 发布文档的待发布内容 |
| `zy-cli page update` | 新增或修改文档 |
| `zy-cli page sync-dir` | 批量同步目录中的 Markdown/HTML 文档 |
| `zy-cli page upload` | 上传文件到文档库 |
| `zy-cli page delete` | 删除文档 |
| `zy-cli page share` | 分享文档 |
| `zy-cli page copy` | 复制文档到指定目录或空间 |
| `zy-cli page move` | 迁移文档到指定目录或空间 |
| `zy-cli page member-list` | 查看文档成员 |
| `zy-cli page member-add` | 添加或更新用户、部门、群组的文档授权 |
| `zy-cli page member-remove` | 移除文档成员 |

### stats — 数据统计

| 命令 | 说明 |
|------|------|
| `zy-cli stats page-list` | 查看空间内各文档的统计列表 |
| `zy-cli stats page-trend` | 查看指定文档的统计趋势 |
| `zy-cli stats space-yesterday` | 查看空间昨日汇总统计 |
| `zy-cli stats space-trend` | 查看空间汇总统计趋势 |
| `zy-cli stats user-list` | 查看空间内各用户的统计列表 |
| `zy-cli stats user-trend` | 查看指定用户的统计趋势 |

所有统计命令都需要 `--spaceId`。列表和趋势需要用 `--startDt`、`--endDt` 指定日期范围，格式为 `yyyyMMdd`。用 `--dimension` 选择统计维度，`1` 为日（默认），`2` 为周，`3` 为月。CLI 使用设备绑定账号的空间统计查看权限。

```bash
zy-cli stats space-yesterday --spaceId 1
zy-cli stats space-trend --spaceId 1 --startDt 20261101 --endDt 20261114
zy-cli stats page-list --spaceId 1 --startDt 20261101 --endDt 20261114 --sortColumn visitCount --sortOrder descending
zy-cli stats page-trend --spaceId 1 --pageId 1708 --startDt 20261101 --endDt 20261114
zy-cli stats user-trend --spaceId 1 --userId 1 --startDt 20261101 --endDt 20261114 --dimension 2
```

### contact — 通讯录

| 命令 | 说明 |
|------|------|
| `zy-cli contact search-user` | 按姓名/账号/邮箱/手机号搜索用户 |
| `zy-cli contact search-dept` | 按部门名模糊搜索部门 |
| `zy-cli contact group-list` | 查询当前用户可访问的群组，支持名称、范围和分页筛选 |

### 群组查询与成员授权

群组查询、新增授权参数及继承授权查询需要服务端 **V3.1.5 或更高版本**。

```bash
# 查询群组，列表位于 data 数组，总数位于顶层 total，记录中的 id 即 groupId
zy-cli contact group-list --search "研发" --scope all --pageNum 1 --pageSize 10

# 为群组授予空间查看权限，并禁止下载
zy-cli space member-add --spaceId 21 --groupId 8 --roleType 4 --allowDownload 2

# 修改已有群组授权，groupAuthId 取成员列表中 authType=3 的记录 id
zy-cli space member-add --spaceId 21 --groupId 8 --groupAuthId 56 --roleType 3 --allowDownload 0

# 授予部门文档查看权限，包含子部门、子文档并允许下载
zy-cli page member-add --pageId 123 --departmentIds 2 --roleType 6 --includeChildren 1 --includeChildrenPage 1 --allowDownload 1

# 禁止群组访问文档，始终包含子文档
zy-cli page member-add --pageId 123 --groupId 8 --roleType 7

# 查询空间的群组授权；查询文档的直接及继承授权
zy-cli space member-list --spaceId 21 --authType 3
zy-cli page member-list --pageId 123 --spaceId 21 --includeInherited
```

- `contact group-list` 的 `scope` 为 `all`（全部可访问，默认）、`managed`（我管理的）或 `created`（我创建的）；查询受当前用户的群组可见范围限制。默认第 1 页、每页 10 条，最多 100 条。结果的 `data` 为群组数组，每项包含 `id`、`groupName`、`canManage`，顶层 `total` 为符合条件的群组总数。
- 成员授权至少传入 `--userIds`、`--departmentIds`、`--groupId` 中的一项。新增群组授权传 `--groupId`，修改已有群组授权还需 `--groupAuthId`，两者须匹配同一条授权记录；成员列表中群组记录的 `authType=3`、`dataId` 为群组 ID。
- 空间角色为 `2=管理员`、`3=协作者`、`4=查看者`，群组仅支持 3、4。文档角色为 `5=协作者`、`6=查看者`、`7=禁止访问`，禁止访问始终包含子文档。
- `--allowDownload` 为 `0=沿用空间设置`、`1=允许`、`2=禁止`，仅对协作者和查看者生效；不传时新建默认 0，更新保留原值。`--includeChildren` 表示部门授权包含子部门，文档另用 `--includeChildrenPage` 控制子文档。
- `--expirationTime "yyyy-MM-dd HH:mm:ss"` 设置授权有效期，不传为永久有效。`--includeInherited` 是包含继承授权的布尔开关，需要空间管理员权限。继承授权应修改或删除其来源记录。

### 空间详情、草稿和发布

以下新增能力需要服务端 **V3.1.5 或更高版本**。

```bash
# 查询空间详情
zy-cli space detail --id 21

# 按ID筛选空间；按名称模糊搜索
zy-cli space list --id 21
zy-cli space list --name "研发"

# 只查询当前用户可协作或管理的空间
zy-cli space list --authType editor

# 创建空间时指定负责人；不指定则使用当前用户
zy-cli space update --name "研发知识库" --type 2 --ownerUserId 1001

# 读取最新编辑原文和版本，需要编辑权限
zy-cli page detail --id 123 --fromEdit

# 按需提供文档访问密码
zy-cli page detail --id 123 --accessPassword "访问密码"

# 修改名称；发布待发布内容
zy-cli page rename --id 123 --name "新版部署指南"
zy-cli page publish --id 123
```

`page detail` 默认在 `data.content` 中返回适合 AI 阅读的正文，例如将富文本转为 Markdown。保存或发布后，阅读正文可能稍后才更新。

修改文档前使用布尔开关 `--fromEdit` 读取最新编辑原文，包含尚未发布的修改。引用文档不支持编辑态读取。更新时必须通过 `--editVersion` 传入该次详情返回的 `data.wikiPage.editVersion`。版本冲突时先重新读取正文并合并修改，再用新版本提交，不能只换版本号重试。更新时必须指定 `--file`，空文件表示清空正文，API 文档的非空文件仍须符合编辑器 JSON 格式。`page publish` 发布待发布内容，`page share` 设置公开分享。

`space detail` 复用空间列表接口按 ID 查询，返回完整空间信息；`space list` 的 ID、名称及角色筛选可以组合使用。`--authType` 为字符串，`manager` 筛选当前用户是空间管理员的空间，`editor` 筛选当前用户是协作者或管理员的空间，不传则不限制角色。

## 使用示例

更新示例中的 `--editVersion 5` 须替换为读取待修改正文时的实际版本。`sync-dir` 沿用同步开始时目录返回的版本，冲突时记录失败，不会自动获取新版本覆盖。

```bash
# ===== 空间管理 =====

# 新增空间
zy-cli space update --name "我的知识库" --type 2 --explain "个人笔记空间"

# 修改空间
zy-cli space update --id 21 --name "新名称"

# 设置空间发布到互联网
zy-cli space share --spaceId 21 --openDoc 1

# 设置空间密码访问
zy-cli space share --spaceId 21 --openDoc 1 --shareEnablePassword 1 --sharePassword abc123

# 添加空间成员（管理员）
zy-cli space member-add --spaceId 21 --userIds 1001,1002 --roleType 2

# 移除空间成员
zy-cli space member-remove --authId 56

# ===== 文档管理 =====

# 查看空间文档列表
zy-cli page list --spaceId 21

# 扁平输出文档列表，方便脚本 grep
zy-cli page list --spaceId 21 --flat

# 只查看某个目录下的文档，并限制树深度
zy-cli page list --spaceId 21 --parentId 123 --depth 1

# 按关键词全局搜索文档
zy-cli page search --keywords 部署

# 搜索指定空间下的文档
zy-cli page search --spaceId 21 --keywords API 文档 --pageSize 50

# 获取文档详情和阅读正文
zy-cli page detail --id 123

# 新增 Markdown 文档（通过文件传入内容）
zy-cli page update --spaceId 21 --name "新文档" --editorType 2 --file ./doc.md

# 修改文档
zy-cli page update --id 123 --editVersion 5 --spaceId 21 --name "修改后标题" --editorType 2 --file ./doc.md

# 新增 API 接口文档（文件为 API 编辑器的 JSON 正文）
zy-cli page update --spaceId 21 --name "更新用户资料" --editorType 6 --file ./update-user.api.json

# 批量同步目录中的 Markdown/HTML 文档，根据文件后缀确定编辑器类型
zy-cli page sync-dir --spaceId 43 --parentId 18384 --dir ./docs --pattern "*.md"

# 创建引用文档（指向其他文档，源文档更新时自动同步）
zy-cli page update --spaceId 21 --name "引用副本" --editorType 10 --quotePageId 456 --quoteSpaceId 22

# 上传本地文件到文档库（HTML 类型）
zy-cli page upload --spaceId 21 --file ./doc.md --editorType 1

# 上传表格文件
zy-cli page upload --spaceId 21 --file ./data.xlsx --editorType 9 --name "数据表"

# 删除文档到回收站
zy-cli page delete --pageId 123 --spaceId 21 --delFlag 1

# 从回收站彻底删除
zy-cli page delete --pageId 123 --spaceId 21 --delFlag 2

# 分享文档（公开）
zy-cli page share --id 123 --shareFlag 1 --shareIncludeChildren 1

# 分享文档（密码保护 + 有效期）
zy-cli page share --id 123 --shareFlag 1 --sharePassword pass123 --shareExpirationDate "2026-12-31 23:59:59"

# 取消分享
zy-cli page share --id 123 --shareFlag 0

# 复制文档到同空间其他目录
zy-cli page copy --pageId 123 --spaceId 21 --parentId 45

# 迁移文档到其他空间
zy-cli page move --pageId 123 --spaceId 22 --parentId 0

# 添加文档成员（协作者）
zy-cli page member-add --pageId 123 --userIds 1001 --roleType 5

# 移除文档成员
zy-cli page member-remove --authId 78

# ===== 通讯录 =====

# 按用户名搜索
zy-cli contact search-user --userName 张三

# 按邮箱搜索
zy-cli contact search-user --email zs@example.com

# 按账号搜索
zy-cli contact search-user --userNo zhangsan

# 搜索部门
zy-cli contact search-dept --name 技术部
```

## 注意事项

- 使用前必须通过 `zy-cli config init` 完成设备绑定
- 文档 ID、空间 ID 等可通过 `list` 命令获取

## License

MIT
