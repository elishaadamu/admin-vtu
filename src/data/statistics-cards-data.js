import {
  BanknotesIcon,
  UserPlusIcon,
  UsersIcon,
  ChartBarIcon,
} from "@heroicons/react/24/solid";
import { GrTransaction } from "react-icons/gr";

export const statisticsCardsData = (
  itemCount, 
  itemTotalCost, 
  transactionCount,
  totalAmount,
  transactionGrowth, 
  revenueGrowth
) => [
    {
      color: "green", // Changed from gray to green for revenue
      icon: BanknotesIcon,
      title: "All Time Revenue",
      value: totalAmount ? `₦${totalAmount.toLocaleString()}` : "Loading...",
      footer: {
        color: "text-green-500",
        value: "Total",
        label: "lifetime earnings",
      },
    },
    {
      color: "blue", // Changed from gray to blue for all transactions
      icon: GrTransaction,
      title: "All Time Transactions",
      value: transactionCount === 0 ? "Loading..." : `${transactionCount}`,
      footer: {
        color: "text-blue-500",
        value: "Total",
        label: "transactions processed",
      },
    },
    {
      color: "purple", // Changed from gray to purple for current week
      icon: GrTransaction,
      title: "Current Week Transactions",
      value: itemCount === 0 ? "Loading..." : `${itemCount}`,
      footer: {
        color: transactionGrowth >= 0 ? "text-green-500" : "text-red-500",
        value: `${transactionGrowth >= 0 ? '+' : ''}${transactionGrowth}%`,
        label: "than last week",
      },
    },
    {
      color: "orange", // Changed from gray to orange for current revenue
      icon: BanknotesIcon,
      title: "Current Week Revenue",
      value: itemTotalCost === 0 ? "Loading..." : `₦${itemTotalCost.toLocaleString()}`,
      footer: {
        color: revenueGrowth >= 0 ? "text-green-500" : "text-red-500",
        value: `${revenueGrowth >= 0 ? '+' : ''}${revenueGrowth}%`,
        label: "than last week",
      },
    }
];

export default statisticsCardsData;
