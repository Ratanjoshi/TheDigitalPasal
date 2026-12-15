import {
  MdDisplaySettings,
  MdOutlineFactCheck,
  MdOutlinePerson,
} from "react-icons/md";

import { FaMoneyBillWave } from "react-icons/fa";
import { CircleDollarSign, ClipboardList } from "lucide-react";
import { AiFillBank } from "react-icons/ai";
import { FiShoppingCart } from "react-icons/fi";
import { GiExpense } from "react-icons/gi";

import {
  Users,
  ImageIcon,
  Settings,
  UserCheck,
  LogsIcon,
  LandmarkIcon,
  Layers,
  ChartBarStacked,
  ClipboardPlus,
  Shirt,
  Tag,
  Sparkles,
  Warehouse,
} from "lucide-react";

export type SideListMenuType = {
  key: number;
  name: string;
  label?: string;
  section?: string;
  icon: React.ReactNode;
  path?: string;
  menu?: SideListMenuType[];
};

export const SideMenuList: SideListMenuType[] = [
  {
    key: 1,
    name: "Menu",
    label: "Catalog",
    section: "Store",
    icon: <LogsIcon />,
    menu: [
      {
        key: 1.1,
        name: "Product",
        label: "Products",
        path: "/admin/product/list",
        icon: <Shirt size={12} />,
      },
      {
        key: 1.2,
        name: "Product Category",
        label: "Categories",
        path: "/admin/product-category/list",
        icon: <ChartBarStacked size={12} />,
      },
      {
        key: 1.3,
        name: "Open Item",
        label: "Custom Sale",
        icon: <Sparkles size={12} />,
        path: "/admin/open-item/list",
      },
      {
        key: 1.4,
        name: "Addons",
        label: "Accessories",
        icon: <Tag size={12} />,
        path: "/admin/addons/list",
      },
    ],
  },
  {
    key: 11,
    name: "Inventory",
    label: "Stock",
    section: "Inventory",
    icon: <Warehouse />,
    path: "/admin/inventory/list",
  },
  {
    key: 3,
    name: "Finance",
    section: "Finance & Reports",
    icon: <CircleDollarSign />,
    menu: [
      {
        key: 3.1,
        name: "Revenue",
        icon: <FaMoneyBillWave />,
        path: "/admin/revenue/list",
      },
      {
        key: 3.2,
        name: "Purchase",
        icon: <FiShoppingCart />,
        path: "/admin/purchase/list",
      },
      {
        key: 3.3,
        name: "Purchase Category",
        icon: <Layers size={12} />,
        path: "/admin/purchase-category/list",
      },
      {
        key: 3.4,
        name: "Expense",
        icon: <GiExpense />,
        path: "/admin/expense/list",
      },
      {
        key: 3.5,
        name: "Expense Category",
        icon: <GiExpense />,
        path: "/admin/expense-category/list",
      },
      {
        key: 3.6,
        name: "Supplier",
        icon: <GiExpense />,
        path: "/admin/supplier/list",
      },
    ],
  },
  {
    key: 10,
    name: "Report",
    icon: <ClipboardList />,
    menu: [
      {
        key: 10.2,
        name: "Daily Reports",
        label: "Daily Reports",
        icon: <ClipboardPlus size={12} />,
        path: "/admin/daily-reports",
      },
    ],
  },
  {
    key: 2,
    name: "Customer",
    section: "Customers",
    icon: <UserCheck />,
    path: "/admin/customer/list",
  },
  {
    key: 8,
    name: "Cash and banks",
    section: "Banking",
    icon: <LandmarkIcon />,
    menu: [
      {
        key: 8.1,
        name: "Account",
        label: "Accounts",
        icon: <MdOutlineFactCheck />,
        path: "/admin/account/list",
      },
      {
        key: 8.2,
        name: "Transaction",
        icon: <GiExpense />,
        path: "/admin/transaction/list",
      },
      {
        key: 8.3,
        name: "Account Permission",
        label: "Permission",
        icon: <LandmarkIcon size={12} />,
        path: "/admin/account-permission/list",
      },
    ],
  },
  {
    key: 5,
    name: "Users and Roles",
    section: "Administration",
    icon: <Users />,
    menu: [
      {
        key: 5.1,
        name: "Users",
        path: "/admin/auth/list",
        icon: <MdOutlinePerson />,
      },
      {
        key: 5.2,
        name: "Roles",
        path: "/admin/roles/list",
        icon: <MdOutlineFactCheck />,
      },
    ],
  },
  {
    key: 6,
    name: "Media",
    path: "/admin/media-category/list",
    icon: <ImageIcon />,
  },

  // {
  //   key: 7,
  //   name: "Email",
  //   icon: <Mail />,
  //   menu: [],
  // },

  {
    key: 9,
    name: "Settings",
    section: "System",
    icon: <Settings />,
    path: "/admin/settings",
    menu: [
      {
        key: 9.1,
        name: "Company Settings",
        path: "/admin/settings/list",
        icon: <MdDisplaySettings />,
      },
      {
        key: 9.4,
        name: "Ledger",
        path: "/admin/ledger/list",
        icon: <ClipboardList size={12} />,
      },
      {
        key: 9.5,
        name: "Recently Deleted",
        path: "/admin/recently-deleted",
        icon: <MdOutlineFactCheck />,
      },
    ],
  },
];
