# 设备资产管理系统

## How to Run

```bash
# 开发模式
cd frontend-admin
npm install
npm run dev
# 访问 http://localhost:8081

# Docker 部署
docker-compose up -d --build
# 访问 http://localhost:8081
```

## Services

| 服务 | 端口 | 说明 |
|------|------|------|
| frontend-admin | 8081 | 管理后台前端 |

## 测试账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 系统管理员 |
| zhangsan | 123456 | 普通用户 |

## 题目内容

你是一个资深Vue 3前端专家，使用Composition API + Script Setup语法。请帮我创建一个基于Vue 3 + Vite + Element Plus + Pinia + Vue Router的后台管理系统前端项目，主题是“设备资产管理系统”。 

要求： 
- 使用Vue 3.4+，Composition API，<script setup>语法。 
- UI库：Element Plus（最新版），中文语言。 
- 状态管理：Pinia。 
- 路由：Vue Router，支持动态菜单（从后端获取菜单权限，但先用静态菜单模拟）。 
- 构建工具：Vite。 
- Axios封装请求，后端API基地址为 /api。 
- 项目布局：经典后台布局，包括左侧菜单、顶部导航、面包屑、右侧内容区。使用暗黑模式可选。 
- 登录页单独路由，其他页面需要登录守卫（模拟token）。 

核心菜单模块： 
1. 仪表盘（Dashboard）：显示设备总数、正常/维修中/报废统计（用ECharts简单图表）。 
2. 设备管理： 
- 设备列表（表格：ID、名称、编号、类型、购置日期、所在部门、状态、操作列：编辑/删除/查看） 
- 添加/编辑设备（表单弹窗） 
3. 部门管理：部门树形列表 + CRUD。 
4. 资产领用记录：表格列表（设备、领用人、领用日期、归还日期、状态）。 
5. 维修记录：类似领用记录。 
6. 系统设置：用户管理、角色管理（简单表格）。 

请先输出完整的项目目录结构，然后逐文件输出关键代码： 
- src/router/index.ts 
- src/store/index.ts (Pinia) 
- src/views/Layout.vue (主布局) 
- src/views/Login.vue 
- src/views/Dashboard.vue 
- 静态菜单配置 

代码要完整、可运行，包含必要的import和注释。使用TypeScript。


## 技术栈

- Vue 3.4+ / Composition API / `<script setup>`
- Vite 7
- Element Plus 2.x
- Pinia（状态管理）
- Vue Router（路由 + 登录守卫）
- Axios（HTTP 请求封装）
- ECharts（仪表盘图表）
- Sass（样式预处理）

## 项目结构

```text
.
├── README.md                          # 项目说明文档
├── docker-compose.yml                 # Docker 编排配置
├── .gitignore                         # Git 忽略规则
└── frontend-admin/                    # 前端管理后台工程
    ├── .gitignore                     # Git 忽略规则
    ├── Dockerfile                     # 前端镜像构建（多阶段构建）
    ├── nginx.conf                     # Nginx 静态资源与路由回退配置
    ├── package.json                   # 依赖与脚本
    ├── package-lock.json              # 锁定依赖版本
    ├── tsconfig.json                  # ts 配置
    ├── vite.config.ts                 # Vite 配置
    ├── index.html                     # 入口 HTML
    ├── src/
    │   ├── main.ts                    # 应用入口
    │   ├── App.vue                    # 根组件
    │   ├── env.d.ts                   # 环境变量类型声明
    │   ├── types.ts                   # 类型定义
    │   ├── api/
    │   │   └── request.ts             # Axios
    │   ├── layouts/                   # 主布局
    │   ├── router/                    # 路由与静态菜单配置、登录守卫
    │   ├── stores/                    # Pinia 状态管理
    │   ├── utils/
    │   │   └── mock-data.ts           # 本地 mock 数据与初始化工具
    │   ├── views/
    │   │   ├── login/index.vue        # 登录页
    │   │   ├── dashboard/index.vue    # 仪表盘（统计卡 + ECharts）
    │   │   ├── device/
    │   │   │   ├── index.vue          # 设备列表页
    │   │   │   └── DeviceForm.vue     # 设备新增/编辑弹窗
    │   │   ├── category/
    │   │   │   ├── index.vue          # 设备分类页
    │   │   │   └── CategoryForm.vue   # 分类新增/编辑弹窗
    │   │   ├── department/index.vue   # 部门树
    │   │   ├── usage/index.vue        # 资产领用记录
    │   │   ├── repair/index.vue       # 维修记录
    │   │   └── system/
    │   │       ├── user.vue           # 用户管理
    │   │       └── role.vue           # 角色管理
    │   └── styles/                    # 全局样式
    ├── public/                        # 公共静态资源目录
    └── dist/                          # 构建产物目录（npm run build 后生成）
```

## 功能说明

- **登录页**：模拟Token登录，渐变背景 + 浮动动画
- **仪表盘**：统计卡片 + ECharts饼图/柱状图 + 最近设备登记 + 分类分布
- **设备管理**：完整CRUD，搜索过滤，分页，表单弹窗
- **设备分类**：分类编码管理，启用/禁用状态
- **部门管理**：树形结构展示，支持多级部门
- **领用记录**：关联设备，领用/归还状态跟踪
- **维修记录**：关联设备，维修商/费用/进度跟踪
- **用户管理**：关联角色，`SUPER_ADMIN` 和普通用户权限
- **角色管理**：角色编码 + 权限分级

## 角色列表权限说明

- 角色编码为 `SUPER_ADMIN`：拥有系统管理权限（可访问系统设置菜单与路由）。
- 除 `SUPER_ADMIN` 外，其他角色统一为普通权限（不可访问系统设置）。
- 角色管理中，`SUPER_ADMIN` 角色编辑、删除为禁用状态。
- 新增角色时，若编码选择 `SUPER_ADMIN`，该角色即为系统管理权限；其他编码角色均为普通权限。

所有数据使用 localStorage 持久化，首次进入自动初始化演示数据。
