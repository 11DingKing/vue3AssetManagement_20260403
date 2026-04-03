export interface BaseEntity {
  id?: number
  createTime?: string
  updateTime?: string
}

export interface Category extends BaseEntity {
  name: string
  code: string
  description: string
  sort: number
  status: number
}

export interface Device extends BaseEntity {
  name: string
  code: string
  categoryId: number | null
  categoryName: string
  brand: string
  model: string
  sn: string
  location?: string
  departmentId: number | null
  departmentName: string
  manager?: string
  status: number
  purchaseDate: string
  price: number
  description: string
}

export interface Department extends BaseEntity {
  name: string
  parentId: number
  sort: number
  leader: string
  phone: string
  status: number
}

export interface DepartmentTreeNode extends Department {
  children: DepartmentTreeNode[]
}

export interface UsageRecord extends BaseEntity {
  deviceId: number | null
  deviceName: string
  deviceCode: string
  borrower: string
  departmentName: string
  borrowDate: string
  returnDate: string
  actualReturnDate: string
  status: number
  remark: string
}

export interface RepairRecord extends BaseEntity {
  deviceId: number | null
  deviceName: string
  deviceCode: string
  faultDesc: string
  repairVendor: string
  repairCost: number
  reportDate: string
  finishDate: string
  status: number
  remark: string
}

export interface RoleRecord extends BaseEntity {
  name: string
  code: string
  description: string
  status: number
}

export interface UserRecord extends BaseEntity {
  username: string
  password?: string
  nickname: string
  email: string
  phone: string
  roleId: number | null
  roleName: string
  departmentName: string
  status: number
}

export interface SessionUser {
  id: number
  username: string
  nickname: string
  avatar: string
  roleId: number | null
  roleName: string
  roleCode: string
  departmentName: string
  status: number
}

export interface LoginForm {
  username: string
  password: string
}

export interface MenuMeta {
  [key: string]: unknown
  title: string
  icon: string
  requiresAuth?: boolean
}

export interface AppMenuItem {
  path: string
  name?: string
  component?: () => Promise<unknown>
  meta: MenuMeta
  children?: AppMenuItem[]
}
