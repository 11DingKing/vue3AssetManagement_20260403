import type {
  Category,
  Department,
  DepartmentTreeNode,
  Device,
  RepairRecord,
  RoleRecord,
  UsageRecord,
  UserRecord
} from '@/types'

const CATEGORY_KEY = 'mock_categories'
const DEVICE_KEY = 'mock_devices'
const DEPT_KEY = 'mock_departments'
const USAGE_KEY = 'mock_usage_records'
const REPAIR_KEY = 'mock_repair_records'
const USER_KEY = 'mock_users'
const ROLE_KEY = 'mock_roles'

const defaultCategories: Category[] = [
  { id: 1, name: '服务器', code: 'SERVER', description: '各类机架式、塔式服务器设备', sort: 1, status: 1, createTime: '2025-06-01 10:00:00' },
  { id: 2, name: '网络设备', code: 'NETWORK', description: '交换机、路由器、防火墙等', sort: 2, status: 1, createTime: '2025-06-01 10:05:00' },
  { id: 3, name: '存储设备', code: 'STORAGE', description: 'NAS、SAN等存储设备', sort: 3, status: 1, createTime: '2025-06-02 09:00:00' },
  { id: 4, name: '终端设备', code: 'TERMINAL', description: '台式机、笔记本、一体机', sort: 4, status: 1, createTime: '2025-06-03 14:00:00' },
  { id: 5, name: '安防设备', code: 'SECURITY', description: '摄像头、门禁、报警器', sort: 5, status: 1, createTime: '2025-06-04 08:30:00' },
  { id: 6, name: '打印设备', code: 'PRINTER', description: '打印机、复印机、扫描仪', sort: 6, status: 0, createTime: '2025-06-05 11:00:00' }
]

const defaultDevices: Device[] = [
  { id: 1, name: 'Dell PowerEdge R750', code: 'DEV-2025-0001', categoryId: 1, categoryName: '服务器', brand: 'Dell', model: 'R750', sn: 'SN20250001', location: 'A栋机房-01柜', departmentId: 6, departmentName: '运维部', manager: '张三', status: 1, purchaseDate: '2025-03-15', price: 85000, description: '主业务数据库服务器', createTime: '2025-06-01 10:10:00' },
  { id: 2, name: 'HP ProLiant DL380', code: 'DEV-2025-0002', categoryId: 1, categoryName: '服务器', brand: 'HP', model: 'DL380 Gen10', sn: 'SN20250002', location: 'A栋机房-02柜', departmentId: 6, departmentName: '运维部', manager: '张三', status: 1, purchaseDate: '2025-01-20', price: 72000, description: '应用服务器', createTime: '2025-06-01 10:15:00' },
  { id: 3, name: 'Cisco Catalyst 9300', code: 'DEV-2025-0003', categoryId: 2, categoryName: '网络设备', brand: 'Cisco', model: 'C9300-48T', sn: 'SN20250003', location: 'A栋机房-网络柜', departmentId: 6, departmentName: '运维部', manager: '李四', status: 1, purchaseDate: '2025-02-10', price: 35000, description: '核心交换机', createTime: '2025-06-02 09:10:00' },
  { id: 4, name: 'Huawei S5735', code: 'DEV-2025-0004', categoryId: 2, categoryName: '网络设备', brand: '华为', model: 'S5735-L48T4S', sn: 'SN20250004', location: 'B栋弱电间', departmentId: 6, departmentName: '运维部', manager: '李四', status: 1, purchaseDate: '2025-04-05', price: 12000, description: '接入层交换机', createTime: '2025-06-02 09:30:00' },
  { id: 5, name: 'Synology RS1221+', code: 'DEV-2025-0005', categoryId: 3, categoryName: '存储设备', brand: '群晖', model: 'RS1221+', sn: 'SN20250005', location: 'A栋机房-03柜', departmentId: 6, departmentName: '运维部', manager: '王五', status: 1, purchaseDate: '2025-05-12', price: 28000, description: '文件备份NAS', createTime: '2025-06-03 14:10:00' },
  { id: 6, name: 'Lenovo ThinkPad X1 Carbon', code: 'DEV-2025-0006', categoryId: 4, categoryName: '终端设备', brand: '联想', model: 'X1 Carbon Gen11', sn: 'SN20250006', location: '研发部-3F', departmentId: 5, departmentName: '研发部', manager: '赵六', status: 1, purchaseDate: '2025-02-28', price: 12999, description: '开发人员笔记本', createTime: '2025-06-04 08:35:00' },
  { id: 7, name: 'Dell OptiPlex 7090', code: 'DEV-2025-0007', categoryId: 4, categoryName: '终端设备', brand: 'Dell', model: 'OptiPlex 7090', sn: 'SN20250007', location: '财务部-2F', departmentId: 3, departmentName: '财务部', manager: '孙七', status: 2, purchaseDate: '2024-08-20', price: 6500, description: '办公台式机', createTime: '2025-06-04 09:00:00' },
  { id: 8, name: 'Hikvision DS-2CD2T47', code: 'DEV-2025-0008', categoryId: 5, categoryName: '安防设备', brand: '海康威视', model: 'DS-2CD2T47', sn: 'SN20250008', location: 'A栋大厅', departmentId: 7, departmentName: '行政部', manager: '周八', status: 1, purchaseDate: '2025-01-10', price: 1200, description: '大厅监控摄像头', createTime: '2025-06-05 11:10:00' },
  { id: 9, name: 'HP LaserJet Pro M404dn', code: 'DEV-2025-0009', categoryId: 6, categoryName: '打印设备', brand: 'HP', model: 'M404dn', sn: 'SN20250009', location: '行政部-1F', departmentId: 7, departmentName: '行政部', manager: '吴九', status: 3, purchaseDate: '2023-06-15', price: 3200, description: '行政部激光打印机', createTime: '2025-06-05 11:30:00' },
  { id: 10, name: 'Palo Alto PA-820', code: 'DEV-2025-0010', categoryId: 2, categoryName: '网络设备', brand: 'Palo Alto', model: 'PA-820', sn: 'SN20250010', location: 'A栋机房-网络柜', departmentId: 6, departmentName: '运维部', manager: '李四', status: 1, purchaseDate: '2025-03-01', price: 48000, description: '边界防火墙', createTime: '2025-06-06 10:00:00' },
  { id: 11, name: 'Dell EMC Unity XT 380', code: 'DEV-2025-0011', categoryId: 3, categoryName: '存储设备', brand: 'Dell EMC', model: 'Unity XT 380', sn: 'SN20250011', location: 'A栋机房-04柜', departmentId: 6, departmentName: '运维部', manager: '王五', status: 1, purchaseDate: '2025-04-20', price: 156000, description: '核心存储阵列', createTime: '2025-06-06 10:30:00' },
  { id: 12, name: 'Apple MacBook Pro 14', code: 'DEV-2025-0012', categoryId: 4, categoryName: '终端设备', brand: 'Apple', model: 'MacBook Pro 14 M3', sn: 'SN20250012', location: '设计部-4F', departmentId: 5, departmentName: '研发部', manager: '郑十', status: 1, purchaseDate: '2025-05-08', price: 18999, description: '设计师工作站', createTime: '2025-06-07 09:00:00' }
]

const defaultDepartments: Department[] = [
  { id: 1, name: '总经办', parentId: 0, sort: 1, leader: '陈总', phone: '13800000001', status: 1, createTime: '2025-01-01 08:00:00' },
  { id: 2, name: '人事部', parentId: 1, sort: 1, leader: '刘经理', phone: '13800000002', status: 1, createTime: '2025-01-01 08:00:00' },
  { id: 3, name: '财务部', parentId: 1, sort: 2, leader: '王经理', phone: '13800000003', status: 1, createTime: '2025-01-01 08:00:00' },
  { id: 4, name: '市场部', parentId: 1, sort: 3, leader: '赵经理', phone: '13800000004', status: 1, createTime: '2025-01-01 08:00:00' },
  { id: 5, name: '研发部', parentId: 1, sort: 4, leader: '孙经理', phone: '13800000005', status: 1, createTime: '2025-01-01 08:00:00' },
  { id: 6, name: '运维部', parentId: 5, sort: 1, leader: '张三', phone: '13800000006', status: 1, createTime: '2025-01-01 08:00:00' },
  { id: 7, name: '行政部', parentId: 1, sort: 5, leader: '周经理', phone: '13800000007', status: 1, createTime: '2025-01-01 08:00:00' }
]

const defaultUsageRecords: UsageRecord[] = [
  { id: 1, deviceId: 6, deviceName: 'Lenovo ThinkPad X1 Carbon', deviceCode: 'DEV-2025-0006', borrower: '赵六', departmentName: '研发部', borrowDate: '2025-06-10', returnDate: '2025-09-10', actualReturnDate: '', status: 1, remark: '项目开发使用', createTime: '2025-06-10 09:00:00' },
  { id: 2, deviceId: 12, deviceName: 'Apple MacBook Pro 14', deviceCode: 'DEV-2025-0012', borrower: '郑十', departmentName: '研发部', borrowDate: '2025-06-12', returnDate: '2025-12-12', actualReturnDate: '', status: 1, remark: 'UI设计使用', createTime: '2025-06-12 10:00:00' },
  { id: 3, deviceId: 7, deviceName: 'Dell OptiPlex 7090', deviceCode: 'DEV-2025-0007', borrower: '孙七', departmentName: '财务部', borrowDate: '2025-03-01', returnDate: '2025-06-01', actualReturnDate: '2025-06-02', status: 2, remark: '日常办公', createTime: '2025-03-01 14:00:00' },
  { id: 4, deviceId: 8, deviceName: 'Hikvision DS-2CD2T47', deviceCode: 'DEV-2025-0008', borrower: '周八', departmentName: '行政部', borrowDate: '2025-05-20', returnDate: '', actualReturnDate: '', status: 1, remark: '安防监控长期使用', createTime: '2025-05-20 11:00:00' }
]

const defaultRepairRecords: RepairRecord[] = [
  { id: 1, deviceId: 7, deviceName: 'Dell OptiPlex 7090', deviceCode: 'DEV-2025-0007', faultDesc: '电源无法正常启动，开机后自动关机', repairVendor: 'Dell官方售后', repairCost: 350, reportDate: '2025-07-01', finishDate: '', status: 1, remark: '已送修', createTime: '2025-07-01 09:00:00' },
  { id: 2, deviceId: 9, deviceName: 'HP LaserJet Pro M404dn', deviceCode: 'DEV-2025-0009', faultDesc: '卡纸严重，打印模糊，硒鼓寿命到期', repairVendor: 'HP授权服务商', repairCost: 800, reportDate: '2025-06-15', finishDate: '2025-06-20', status: 2, remark: '已更换硒鼓和搓纸轮', createTime: '2025-06-15 14:00:00' },
  { id: 3, deviceId: 4, deviceName: 'Huawei S5735', deviceCode: 'DEV-2025-0004', faultDesc: '部分端口指示灯异常闪烁，无法正常转发数据', repairVendor: '华为技术支持', repairCost: 0, reportDate: '2025-07-10', finishDate: '2025-07-11', status: 2, remark: '固件升级解决', createTime: '2025-07-10 10:30:00' }
]

const defaultUsers: UserRecord[] = [
  { id: 1, username: 'admin', password: 'admin123', nickname: '系统管理员', email: 'admin@company.com', phone: '13800000000', roleId: 1, roleName: '超级管理员', departmentName: '总经办', status: 1, createTime: '2025-01-01 00:00:00' },
  { id: 2, username: 'zhangsan', password: '123456', nickname: '张三', email: 'zhangsan@company.com', phone: '13800000006', roleId: 2, roleName: '普通用户', departmentName: '运维部', status: 1, createTime: '2025-01-10 09:00:00' }
]

const defaultRoles: RoleRecord[] = [
  { id: 1, name: '超级管理员', code: 'SUPER_ADMIN', description: '拥有系统所有权限', status: 1, createTime: '2025-01-01 00:00:00' },
  { id: 2, name: '普通用户', code: 'USER', description: '普通用户', status: 1, createTime: '2025-01-01 00:00:00' }
]

function loadData<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

function saveData<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data))
}

export function getCategories(): Category[] { return loadData<Category>(CATEGORY_KEY) }
export function saveCategories(list: Category[]): void { saveData(CATEGORY_KEY, list) }

export function getDevices(): Device[] { return loadData<Device>(DEVICE_KEY) }
export function saveDevices(list: Device[]): void { saveData(DEVICE_KEY, list) }

export function getDepartments(): Department[] { return loadData<Department>(DEPT_KEY) }
export function saveDepartments(list: Department[]): void { saveData(DEPT_KEY, list) }

export function getUsageRecords(): UsageRecord[] { return loadData<UsageRecord>(USAGE_KEY) }
export function saveUsageRecords(list: UsageRecord[]): void { saveData(USAGE_KEY, list) }

export function getRepairRecords(): RepairRecord[] { return loadData<RepairRecord>(REPAIR_KEY) }
export function saveRepairRecords(list: RepairRecord[]): void { saveData(REPAIR_KEY, list) }

export function getUsers(): UserRecord[] { return loadData<UserRecord>(USER_KEY) }
export function saveUsers(list: UserRecord[]): void { saveData(USER_KEY, list) }

export function getRoles(): RoleRecord[] { return loadData<RoleRecord>(ROLE_KEY) }
export function saveRoles(list: RoleRecord[]): void { saveData(ROLE_KEY, list) }

export function initAllMockData(): void {
  const pairs: Array<[string, unknown[]]> = [
    [CATEGORY_KEY, defaultCategories],
    [DEVICE_KEY, defaultDevices],
    [DEPT_KEY, defaultDepartments],
    [USAGE_KEY, defaultUsageRecords],
    [REPAIR_KEY, defaultRepairRecords],
    [USER_KEY, defaultUsers],
    [ROLE_KEY, defaultRoles]
  ]

  pairs.forEach(([key, defaults]) => {
    if (localStorage.getItem(key) === null) {
      saveData(key, defaults)
    }
  })
}

export function generateId<T extends { id?: number }>(list: T[]): number {
  if (!list.length) return 1
  return Math.max(...list.map(item => item.id ?? 0)) + 1
}

export function formatNow(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function buildTree(list: Department[], parentId = 0): DepartmentTreeNode[] {
  return list
    .filter(item => item.parentId === parentId)
    .map(item => ({
      ...item,
      children: buildTree(list, item.id ?? 0)
    }))
    .sort((a, b) => a.sort - b.sort)
}
