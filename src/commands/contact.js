const { Option } = require('commander');
const { getConfig, request, buildParams, printResult, handleError } = require('../utils/helpers');

/**
 * zy-cli contact —— 通讯录（用户、部门和群组查询）
 */
module.exports = function(program) {
    const cmd = program.command('contact').description('通讯录管理（用户、部门和群组查询）');

    cmd.command('search-user')
        .description('搜索用户（通过 名字/手机号/邮箱/账号 搜索）')
        .option('--userName <userName>', '用户名（模糊搜索）')
        .option('--userNo <userNo>', '用户账号')
        .option('--email <email>', '邮箱')
        .option('--phone <phone>', '手机号')
        .action(async (opts) => {
            const config = getConfig();
            const fields = ['id', 'userNo', 'userName', 'email', 'phone', 'departmentList'];
            if (!config.url) { console.log('未配置知识库连接信息，请先执行 zy-cli config init'); return; }
            const params = buildParams(opts, ['userName', 'userNos', 'emails', 'phones'], { userNos: 'userNo', emails: 'email', phones: 'phone' });
            if (params.userNos) params.userNos = [params.userNos];
            if (params.emails) params.emails = [params.emails];
            if (params.phones) params.phones = [params.phones];
            try {
                const result = await request(config, '/openApi/v1/user/search', params);
                if (Array.isArray(result.data)) {
                    result.data = result.data.map(item => {
                        if (Array.isArray(item.departmentList)) {
                            item.departmentList = item.departmentList.map(d => ({ id: d.id, departmentName: d.departmentName }));
                        }
                        return item;
                    });
                }
                printResult(result, fields);
            }
            catch (err) { handleError(err); }
        });

    cmd.command('search-dept')
        .description('搜索部门（通过部门名模糊搜索）')
        .option('--name <name>', '部门名（必填）')
        .action(async (opts) => {
            const config = getConfig();
            const fields = ['deptId', 'deptName', 'parentId', 'deptDesc'];
            if (!config.url) { console.log('未配置知识库连接信息，请先执行 zy-cli config init'); return; }
            if (!opts.name) { console.log('--name 不能为空'); return; }
            const params = buildParams(opts, ['deptName'], { deptName: 'name' });
            try { printResult(await request(config, '/openApi/v1/dept/search', params), fields); }
            catch (err) { handleError(err); }
        });

    cmd.command('group-list')
        .description('查看当前用户可访问的群组列表')
        .option('--search <search>', '群组名称，模糊搜索')
        .addOption(new Option('--scope <scope>', '范围：all=全部可访问，managed=我管理的，created=我创建的')
            .choices(['all', 'managed', 'created']).default('all'))
        .option('--pageNum <n>', '页码，默认1', Number, 1)
        .option('--pageSize <n>', '每页数量，默认10，最多100', Number, 10)
        .action(async (opts) => {
            // 查询结果保留 data 数组和顶层 total，群组 id 可用于成员授权。
            const config = getConfig();
            if (!config.url) { console.log('未配置知识库连接信息，请先执行 zy-cli config init'); return; }
            // 将筛选和分页参数传给群组列表开放接口。
            const params = buildParams(opts, ['search', 'scope', 'pageNum', 'pageSize']);
            try { printResult(await request(config, '/openApi/v1/group/list', params)); }
            catch (err) { handleError(err); }
        });
};
