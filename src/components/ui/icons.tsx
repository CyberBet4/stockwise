import React from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  Activity01Icon,
  Add01Icon,
  Alert02Icon,
  AlertCircleIcon,
  ArrowDataTransferHorizontalIcon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  BarChartIcon,
  BoxesIcon,
  BrainCircuitIcon,
  Building02Icon,
  Calendar03Icon,
  CallIcon,
  Cancel01Icon,
  ChartUpIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  ComputerIcon,
  DashboardSquare01Icon,
  DatabaseIcon,
  Delete02Icon,
  Exchange01Icon,
  FilterIcon,
  FingerprintScanIcon,
  GlobeIcon,
  Grid02Icon,
  HierarchyIcon,
  HospitalIcon,
  InformationCircleIcon,
  Key01Icon,
  Layers01Icon,
  Location01Icon,
  Logout01Icon,
  Mail01Icon,
  MailOpen01Icon,
  MedicineIcon,
  MinusSignIcon,
  MoreHorizontalIcon,
  Notification01Icon,
  PackageIcon,
  PencilEdit02Icon,
  RefreshIcon,
  RulerIcon,
  SaveIcon,
  ScaleIcon,
  Search01Icon,
  SentIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  SquareLock02Icon,
  StarIcon,
  Tag01Icon,
  Task01Icon,
  Tick02Icon,
  Timer01Icon,
  UserAdd01Icon,
  UserCheck01Icon,
  UserCircleIcon,
  UserGroupIcon,
  UserIcon,
  UserRemove01Icon,
  UserSettings01Icon,
  ViewIcon,
  WarehouseIcon,
} from '@hugeicons/core-free-icons'

export interface StockWiseIconProps extends Omit<React.SVGProps<SVGSVGElement>, 'ref'> {
  size?: string | number
  strokeWidth?: number
  color?: string
  absoluteStrokeWidth?: boolean
}

function createIcon(icon: IconSvgElement, displayName: string) {
  const Component = ({
    size = 24,
    strokeWidth = 1.8,
    absoluteStrokeWidth,
    ...props
  }: StockWiseIconProps) => (
    <HugeiconsIcon
      icon={icon}
      size={size}
      strokeWidth={strokeWidth}
      absoluteStrokeWidth={absoluteStrokeWidth}
      {...props}
    />
  )
  Component.displayName = displayName
  return Component
}

export const Activity = createIcon(Activity01Icon, 'Activity')
export const AlertCircle = createIcon(AlertCircleIcon, 'AlertCircle')
export const AlertTriangle = createIcon(Alert02Icon, 'AlertTriangle')
export const ArrowLeftRight = createIcon(ArrowDataTransferHorizontalIcon, 'ArrowLeftRight')
export const ArrowRight = createIcon(ArrowRight01Icon, 'ArrowRight')
export const BarChart3 = createIcon(BarChartIcon, 'BarChart3')
export const Bell = createIcon(Notification01Icon, 'Bell')
export const Boxes = createIcon(BoxesIcon, 'Boxes')
export const BrainCircuit = createIcon(BrainCircuitIcon, 'BrainCircuit')
export const Building2 = createIcon(Building02Icon, 'Building2')
export const CalendarDays = createIcon(Calendar03Icon, 'CalendarDays')
export const Check = createIcon(Tick02Icon, 'Check')
export const CheckCircle2 = createIcon(CheckmarkCircle02Icon, 'CheckCircle2')
export const ChevronDown = createIcon(ArrowDown01Icon, 'ChevronDown')
export const ChevronLeft = createIcon(ArrowLeft01Icon, 'ChevronLeft')
export const ChevronRight = createIcon(ArrowRight01Icon, 'ChevronRight')
export const ChevronUp = createIcon(ArrowUp01Icon, 'ChevronUp')
export const CircleAlert = createIcon(AlertCircleIcon, 'CircleAlert')
export const ClipboardList = createIcon(Task01Icon, 'ClipboardList')
export const Clock3 = createIcon(Clock01Icon, 'Clock3')
export const Database = createIcon(DatabaseIcon, 'Database')
export const Exchange = createIcon(Exchange01Icon, 'Exchange')
export const Eye = createIcon(ViewIcon, 'Eye')
export const Filter = createIcon(FilterIcon, 'Filter')
export const Fingerprint = createIcon(FingerprintScanIcon, 'Fingerprint')
export const Globe = createIcon(GlobeIcon, 'Globe')
export const Grid = createIcon(Grid02Icon, 'Grid')
export const Hierarchy = createIcon(HierarchyIcon, 'Hierarchy')
export const Hospital = createIcon(HospitalIcon, 'Hospital')
export const Info = createIcon(InformationCircleIcon, 'Info')
export const KeyRound = createIcon(Key01Icon, 'KeyRound')
export const Layers = createIcon(Layers01Icon, 'Layers')
export const LayoutDashboard = createIcon(DashboardSquare01Icon, 'LayoutDashboard')
export const Lock = createIcon(SquareLock02Icon, 'Lock')
export const LogOut = createIcon(Logout01Icon, 'LogOut')
export const Mail = createIcon(Mail01Icon, 'Mail')
export const MailCheck = createIcon(MailOpen01Icon, 'MailCheck')
export const MapPin = createIcon(Location01Icon, 'MapPin')
export const Medicine = createIcon(MedicineIcon, 'Medicine')
export const Minus = createIcon(MinusSignIcon, 'Minus')
export const Monitor = createIcon(ComputerIcon, 'Monitor')
export const MoreHorizontal = createIcon(MoreHorizontalIcon, 'MoreHorizontal')
export const Package = createIcon(PackageIcon, 'Package')
export const Pencil = createIcon(PencilEdit02Icon, 'Pencil')
export const Phone = createIcon(CallIcon, 'Phone')
export const Plus = createIcon(Add01Icon, 'Plus')
export const RefreshCw = createIcon(RefreshIcon, 'RefreshCw')
export const RotateCcw = createIcon(RefreshIcon, 'RotateCcw')
export const Ruler = createIcon(RulerIcon, 'Ruler')
export const Save = createIcon(SaveIcon, 'Save')
export const Scale = createIcon(ScaleIcon, 'Scale')
export const Search = createIcon(Search01Icon, 'Search')
export const Send = createIcon(SentIcon, 'Send')
export const ShieldAlert = createIcon(ShieldAlertIcon, 'ShieldAlert')
export const ShieldCheck = createIcon(ShieldCheckIcon, 'ShieldCheck')
export const Star = createIcon(StarIcon, 'Star')
export const Tag = createIcon(Tag01Icon, 'Tag')
export const TimerReset = createIcon(Timer01Icon, 'TimerReset')
export const Trash2 = createIcon(Delete02Icon, 'Trash2')
export const TrendingUp = createIcon(ChartUpIcon, 'TrendingUp')
export const User = createIcon(UserIcon, 'User')
export const UserCheck = createIcon(UserCheck01Icon, 'UserCheck')
export const UserCircle = createIcon(UserCircleIcon, 'UserCircle')
export const UserCog = createIcon(UserSettings01Icon, 'UserCog')
export const UserPlus = createIcon(UserAdd01Icon, 'UserPlus')
export const UserRound = createIcon(UserCircleIcon, 'UserRound')
export const UserX = createIcon(UserRemove01Icon, 'UserX')
export const Users = createIcon(UserGroupIcon, 'Users')
export const Warehouse = createIcon(WarehouseIcon, 'Warehouse')
export const X = createIcon(Cancel01Icon, 'X')
