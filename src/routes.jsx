import {
  HomeIcon,
  UserCircleIcon,
  ServerStackIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  IdentificationIcon,
  BuildingOfficeIcon,
  PencilSquareIcon,
  BanknotesIcon,
  CreditCardIcon,
  ChartBarIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
  AcademicCapIcon,
  ShieldCheckIcon,
  DocumentDuplicateIcon,
  CheckBadgeIcon,
  MagnifyingGlassIcon,
  CogIcon,
  DocumentChartBarIcon,
  XCircleIcon,
} from "@heroicons/react/24/solid";
import { Home, Profile, Tables } from "@/pages/dashboard";
import { SignOut } from "@/pages/auth";
import { FaUsers, FaMoneyBillWave, FaPhone, FaWifi } from "react-icons/fa";
import { GrTransaction } from "react-icons/gr";
import { MdPhoneIphone, MdDataUsage, MdEditDocument } from "react-icons/md";
import { NINPricing, BVNPricing, IPEPricing, DemographicPricing, Personalisation, Validationpricing, DataPricing} from "@/pages/apiPricing";
import { RiVerifiedBadgeFill } from "react-icons/ri";
import { 
  BsBank2, 
  BsFillPersonVcardFill, 
  BsBuildingsFill,
  BsFillFileTextFill 
} from "react-icons/bs";
import { HiDocumentText } from "react-icons/hi";
import { Transactions, NIN, BVN, IPE, Data, Airtime, Funding } from "@/pages/transactions";
import { BankAgency, BVNLicence, CACReg, Modification, Enrollment, Validation, EnrollmentTemplate, BVNModification, ModificationTemplate, PersonalisationPage, DemoSearch } from "@/pages/manualReg";


const icon = {
  className: "w-5 h-5 text-inherit",
};

export const routes = [
  {
    layout: "dashboard",
    pages: [
      {
        icon: <HomeIcon {...icon} className="w-6 h-6 text-blue-500" />,
        name: "dashboard",
        path: "/home",
        element: <Home />,
      },
      {
        icon: <UserCircleIcon {...icon} className="w-6 h-6 text-green-500" />,
        name: "profile",
        path: "/profile",
        element: <Profile />,
      },
      {
        icon: <UserGroupIcon {...icon} className="w-6 h-6 text-purple-500" />,
        name: "Users Tables",
        path: "/users-table",
        element: <Tables />,
      },
    ],
  },
  {
    title: "Transaction Types",
    layout: "dashboard",
    pages: [
      {
        icon: <GrTransaction {...icon} className="w-6 h-6 text-gray-700" />,
        name: "All Transactions",
        path: "/transactions",
        element: <Transactions />,
      },
     
      {
        icon: <IdentificationIcon {...icon} className="w-6 h-6 text-red-500" />,
        name: "BVN Transactions",
        path: "/bvn",
        element: <BVN />,
      },
     
      {
        icon: <BanknotesIcon {...icon} className="w-6 h-6 text-green-600" />,
        name: "Wallet Funding",
        path: "/funding",
        element: <Funding />,
      },
      {
        icon: <BuildingOfficeIcon {...icon} className="w-6 h-6 text-orange-500" />,
        name: "IPE Transactions",
        path: "/ipe",
        element: <IPE />,
      },
      {
        icon: <ShieldCheckIcon {...icon} className="w-6 h-6 text-indigo-500" />,
        name: "NIN Verification",
        path: "/nin",
        element: <NIN />,
      },
    ],
  },

   {
    title: "API Pricing",
    layout: "dashboard",
    pages: [
      {
        icon: <CurrencyDollarIcon {...icon} className="w-6 h-6 text-blue-600" />,
        name: "NIN",
        path: "/api-nin",
        element: <NINPricing />,
      },
      {
        icon: <CreditCardIcon {...icon} className="w-6 h-6 text-green-600" />,
        name: "BVN",
        path: "/api-bvn",
        element: <BVNPricing />,
      },
      {
        icon: <ChartBarIcon {...icon} className="w-6 h-6 text-orange-600" />,
        name: "IPE",
        path: "/api-ipe",
        element: <IPEPricing />,
      },
      {
        icon: <ChartBarIcon {...icon} className="w-6 h-6 text-orange-600" />,
        name: "Data",
        path: "/api-data",
        element: <DataPricing />,
      },
    ],
  },
  {
    title: "auth pages",
    layout: "auth",
    pages: [
      {
        icon: <XCircleIcon {...icon} className="w-6 h-6 text-red-600" />,
        name: "sign out",
        path: "/sign-out",
        element: <SignOut />,
      },
    ],
  },
];

export default routes;
