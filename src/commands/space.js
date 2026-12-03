const { getConfig, request, buildParams, printResult, handleError } = require('../utils/helpers');

/**
 * zy-cli space —— 空间管理
 */
module.exports = function(program) {
    const cmd = program.command('space').description('空间管理');

    cmd.command('list')
        .description('查看空间列表')
        .option('--id <id>', '按空间ID筛选', Number)
        .option('--name <name>', '空间名称，模糊搜索')
        .option('--authType <type>', '当前用户角色筛选：manager=空间管理员，editor=空间协作者或管理员；不填则不限制角色')
        .action(async (opts) => {
            const config = getConfig();
            const fields = [
                    'id', 'name', 'type', 'spaceExplain', 'openDoc', 'versionControl', 'releaseControl', 'aiSyncEnable',
                    'uuid', 'favorite', 'isManager', 'isEditor'
            ];
            if (!config.url) { console.log('未配置知识库连接信息，请先执行 zy-cli config init'); return; }
            // 列表与详情共用开放接口，角色筛选由空间业务处理。
            const params = buildParams(opts, ['id', 'name', 'authType']);
            try { printResult(await request(config, '/openApi/v1/space/list', params), fields); }
            catch (err) { handleError(err); }
        });

    cmd.command('detail')
        .description('查看空间详情')
        .requiredOption('--id <id>', '空间ID', Number)
        .action(async (opts) => {
            // 通过列表接口按 ID 查询，保留完整空间信息。
            const config = getConfig();
            if (!config.url) { console.log('未配置知识库连接信息，请先执行 zy-cli config init'); return; }
            try {
                // 列表只会返回当前用户有权访问的目标空间。
                const result = await request(config, '/openApi/v1/space/list', { id: opts.id });
                if (Array.isArray(result.data)) result.data = result.data[0] || null;
                printResult(result);
            }
            catch (err) { handleError(err); }
        });

    cmd.command('update')
        .description('新增或修改空间')
        .option('--id <id>', '空间ID，有值为修改，无值为新增', Number)
        .option('--name <name>', '空间名（必填）')
        .option('--type <type>', '空间公开范围 1=所有登录用户可见 2=仅空间成员可见', Number)
        .option('--explain <explain>', '空间描述')
        .option('--ownerUserId <uid>', '负责人ID，新建时不填默认当前用户，修改时不填保留原负责人', Number)
        .action(async (opts) => {
            const config = getConfig();
            if (!config.url) { console.log('未配置知识库连接信息，请先执行 zy-cli config init'); return; }
            if (!opts.name) { console.log('--name 不能为空'); return; }
            const params = buildParams(opts, ['id', 'name', 'type', 'spaceExplain', 'chargeUserId'],
                { spaceExplain: 'explain', chargeUserId: 'ownerUserId' });
            try { printResult(await request(config, '/openApi/v1/space/update', params)); }
            catch (err) { handleError(err); }
        });

    cmd.command('share')
        .description('设置空间分享')
        .option('--spaceId <spaceId>', '空间ID（必填）', Number)
        .option('--openDoc <openDoc>', '是否发布到互联网 0=否 1=是（必填）', Number)
        .option('--shareEnablePassword <v>', '是否开启密码访问 0=否 1=是', Number)
        .option('--sharePassword <password>', '访问密码（shareEnablePassword=1 时必填）')
        .option('--loginRequired <v>', '是否开启登录验证 0=否 1=是', Number)
        .action(async (opts) => {
            const config = getConfig();
            if (!config.url) { console.log('未配置知识库连接信息，请先执行 zy-cli config init'); return; }
            if (!opts.spaceId) { console.log('--spaceId 不能为空'); return; }
            if (opts.openDoc === undefined) { console.log('--openDoc 不能为空'); return; }
            if (opts.shareEnablePassword === 1 && !opts.sharePassword) { console.log('开启密码访问时 --sharePassword 不能为空'); return; }
            const params = buildParams(opts, ['spaceId', 'openDoc', 'shareEnablePassword', 'sharePassword', 'loginRequired']);
            try { printResult(await request(config, '/openApi/v1/space/shareUpdate', params)); }
            catch (err) { handleError(err); }
        });

    cmd.command('member-list')
        .description('查看空间成员列表')
        .option('--spaceId <spaceId>', '空间ID（必填）', Number)
        .option('--authType <type>', '成员类型筛选：1=用户 2=部门 3=群组，不填返回全部', Number)
        .action(async (opts) => {
            const config = getConfig();
            if (!config.url) { console.log('未配置知识库连接信息，请先执行 zy-cli config init'); return; }
            if (!opts.spaceId) { console.log('--spaceId 不能为空'); return; }
            const params = buildParams(opts, ['moduleId', 'authType'], { moduleId: 'spaceId' });
            params.moduleType = 1;
            try { printResult(await request(config, '/openApi/v1/spaceAuth/list', params)); }
            catch (err) { handleError(err); }
        });

    cmd.command('member-add')
        .description('添加或更新空间成员授权')
        .option('--spaceId <spaceId>', '空间ID（必填）', Number)
        .option('--userIds <userIds>', '用户ID，多个逗号分隔')
        .option('--departmentIds <ids>', '部门ID，多个逗号分隔')
        .option('--groupId <id>', '群组ID，群组仅支持角色3或4', Number)
        .option('--groupAuthId <id>', '修改已有群组授权时填写成员列表中的记录id，须同时传groupId', Number)
        .option('--roleType <roleType>', '角色类型 2=管理员 3=编辑者 4=查看者（必填）', Number)
        .option('--allowDownload <v>', '下载权限 0=沿用空间设置 1=允许 2=禁止；仅协作者和查看者生效，不填时新建默认0、更新保留原值', Number)
        .option('--includeChildren <v>', '是否包含子部门 0=否 1=是', Number)
        .option('--expirationTime <expirationTime>', '有效期限，格式：yyyy-MM-dd HH:mm:ss，不填则永久有效')
        .action(async (opts) => {
            const config = getConfig();
            if (!config.url) { console.log('未配置知识库连接信息，请先执行 zy-cli config init'); return; }
            if (!opts.spaceId || !opts.roleType) { console.log('--spaceId 和 --roleType 不能为空'); return; }
            if (opts.groupAuthId !== undefined && !opts.groupId) { console.log('--groupAuthId 需要同时传 --groupId'); return; }
            if (!opts.userIds?.trim() && !opts.departmentIds?.trim() && !opts.groupId) { console.log('--userIds、--departmentIds、--groupId 至少填写一个'); return; }
            const params = buildParams(opts, ['spaceId', 'userIds', 'departmentIds', 'groupId', 'groupAuthId', 'roleType', 'allowDownload', 'includeChildren', 'expirationTime']);
            try { printResult(await request(config, '/openApi/v1/spaceAuth/addAuth', params)); }
            catch (err) { handleError(err); }
        });

    cmd.command('member-remove')
        .description('移除空间成员')
        .option('--authId <authId>', '授权记录ID（必填，取 member-list 响应中的 id）', Number)
        .action(async (opts) => {
            const config = getConfig();
            if (!config.url) { console.log('未配置知识库连接信息，请先执行 zy-cli config init'); return; }
            if (!opts.authId) { console.log('--authId 不能为空'); return; }
            const params = buildParams(opts, ['authId']);
            try { printResult(await request(config, '/openApi/v1/spaceAuth/delAuth', params)); }
            catch (err) { handleError(err); }
        });
};
