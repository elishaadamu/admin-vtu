import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Typography,
  Card,
  CardHeader,
  CardBody,
  IconButton,
  Menu,
  MenuHandler,
  MenuList,
  MenuItem,
  Avatar,
  Tooltip,
  Progress,
  Input,
} from "@material-tailwind/react";
import {
  EllipsisVerticalIcon,
  ArrowUpIcon,
} from "@heroicons/react/24/outline";
import { StatisticsCard } from "@/widgets/cards";
import { StatisticsChart } from "@/widgets/charts";
import {
  statisticsCardsData,
  statisticsChartsData,
  projectsTableData,
  ordersOverviewData,
} from "@/data";
import { CheckCircleIcon, ClockIcon } from "@heroicons/react/24/solid";
import CryptoJS from "crypto-js";
import { config } from "@/configs";


const SECRET_KEY = import.meta.env.VITE_APP_SECRET_KEY;

function decryptData(encryptedData) {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  } catch (error) {
    console.error('Decryption error:', error);
    return null;
  }
}

export function Home() {
  const [userData, setUserData] = useState(null);
  const [itemCount, setItemCount] = useState(0);
  const [itemTotalCost, setItemTotalCost] = useState(0);
  const [transactionGrowth, setTransactionGrowth] = useState(0);
  const [revenueGrowth, setRevenueGrowth] = useState(0);
  const [transactionCount, setTransactionCount] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [transactionTable, setTransactionTable] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [displayCount, setDisplayCount] = useState(10);
  const [activeMenuItem, setActiveMenuItem] = useState('all'); // Add this state for active menu item
  const [searchRef, setSearchRef] = useState(''); // New state for search reference
  const [dateFrom, setDateFrom] = useState(''); // New state for date from
  const [dateTo, setDateTo] = useState(''); // New state for date to
  const [isLoading, setIsLoading] = useState(true); // Add new state for loading


  
  useEffect(() => {
    const fetchUserData = async () => {
      const encryptedUser = localStorage.getItem('user');
      if (encryptedUser) {
        const decryptedData = decryptData(encryptedUser);
        const userId = decryptedData?.id || null;

        try {
          const response = await axios.get(
            `${config.apiBaseUrl}/${config.endpoints.transactions}${userId}`,
            {
              headers: {
                'Content-Type': 'application/json'
              }
            }
          );
console.log('Fetched transactions:', response.data);

          const transactions = Array.isArray(response.data) ? response.data : [];
          const transactionTable = response.data
          
         
          // Calculate all-time metrics
          const transactionsCount = transactions.length;
          const allTimeTotal = transactions.reduce((acc, transaction) => acc + (transaction.amount || 0), 0);
          
          // Get current and last week's dates
          const now = new Date();
          const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

          // Filter transactions for current and last week
          const thisWeekTransactions = transactions.filter(t => 
            new Date(t.createdAt) >= oneWeekAgo && new Date(t.createdAt) <= now
          );
          const lastWeekTransactions = transactions.filter(t => 
            new Date(t.createdAt) >= twoWeeksAgo && new Date(t.createdAt) < oneWeekAgo
          );

          // Calculate metrics
          const thisWeekCount = thisWeekTransactions.length;
          const lastWeekCount = lastWeekTransactions.length;
          const thisWeekTotal = thisWeekTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);
          const lastWeekTotal = lastWeekTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);

          // Calculate growth percentages
          const transactionGrowth = lastWeekCount === 0 
            ? 100 
            : ((thisWeekCount - lastWeekCount) / lastWeekCount) * 100;
          
          const revenueGrowth = lastWeekTotal === 0 
            ? 100 
            : ((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100;

          setUserData(response.data);
          setItemCount(thisWeekCount);
          setItemTotalCost(thisWeekTotal);
          setTransactionGrowth(Math.round(transactionGrowth));
          setRevenueGrowth(Math.round(revenueGrowth));
          setTransactionCount(transactionsCount);
          setTotalAmount(allTimeTotal); // Fixed: Use allTimeTotal instead of undefined transactionsTotalCost
          setTransactionTable(transactionTable);

        } catch (error) {
          console.error('Error fetching user data:', error.response || error);
        }
      }
    };

    fetchUserData();
  }, []);

  // Update your useEffect where you fetch data
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('YOUR_API_ENDPOINT');
        const data = await response.json();
        setTransactionTable(data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);


  return (
    <div className="mt-12">
      <div className="mb-12 grid gap-y-10 gap-x-6 md:grid-cols-2 xl:grid-cols-4">
        {statisticsCardsData(
          itemCount, 
          itemTotalCost, 
          transactionCount,
          totalAmount,
          transactionGrowth, 
          revenueGrowth,
          transactionTable
        ).map(({ icon, title, footer, ...rest }) => (
          <StatisticsCard
            key={title}
            {...rest}
            title={title}
            icon={React.createElement(icon, {
              className: "w-6 h-6 text-white",
            })}
            footer={
              <Typography className="font-normal text-sm text-blue-gray-600">
                <strong className={footer.color}>{footer.value}</strong>
                &nbsp;{footer.label}
              </Typography>
            }
          />
        ))}
      </div>
      <div className="mb-6 grid grid-cols-1 gap-y-12 gap-x-6 md:grid-cols-2 xl:grid-cols-2">
        {statisticsChartsData(userData).map((props) => (
          <StatisticsChart
            key={props.title}
            {...props}
            footer={
              <Typography
                variant="small"
                className="flex items-center font-normal text-blue-gray-600"
              >
                <ClockIcon strokeWidth={2} className="h-4 w-4 text-blue-gray-400" />
                &nbsp;{props.footer}
              </Typography>
            }
          />
        ))}
      </div>
      <div className="mb-4 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="overflow-hidden xl:col-span-2 border border-blue-gray-100 shadow-sm">
          <CardHeader
            floated={false}
            shadow={false}
            color="transparent"
            className="m-0 flex items-center justify-between p-6"
          >
            <div>
              <Typography variant="h6" color="blue-gray" className="mb-1">
                User Activity
              </Typography>
              <Typography
                variant="small"
                className="flex items-center gap-1 font-normal text-blue-gray-600"
              >
                <CheckCircleIcon strokeWidth={3} className="h-4 w-4 text-blue-gray-200" />
                <span>Latest Transactions</span>
              </Typography>
            </div>
            <Menu placement="left-start">
              <MenuHandler>
                <IconButton size="sm" variant="text" color="blue-gray">
                  <EllipsisVerticalIcon
                    strokeWidth={3}
                    fill="currenColor"
                    className="h-6 w-6"
                  />
                </IconButton>
              </MenuHandler>
              <MenuList>
                <MenuItem
                  onClick={() => {
                    setFilterType('all');
                    setActiveMenuItem('all');
                  }}
                  className={`${activeMenuItem === 'all' ? 'bg-green-500 text-white' : ''}`}
                >
                  All Transactions
                </MenuItem>
               
                <MenuItem
                  onClick={() => {
                    setFilterType('wallet topup');
                    setActiveMenuItem('wallet');
                  }}
                  className={`${activeMenuItem === 'wallet' ? 'bg-green-500 text-white' : ''}`}
                >
                  Wallet Topup
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setFilterType('NIN-Verification');
                    setActiveMenuItem('nin');
                  }}
                  className={`${activeMenuItem === 'nin' ? 'bg-green-500 text-white' : ''}`}
                >
                  NIN Verification
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setFilterType('BVN-Verification');
                    setActiveMenuItem('ipe');
                  }}
                  className={`${activeMenuItem === 'bvn' ? 'bg-green-500 text-white' : ''}`}
                >
                  BVN Verification
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setFilterType('IPE-Verification');
                    setActiveMenuItem('ipe');
                  }}
                  className={`${activeMenuItem === 'ipe' ? 'bg-green-500 text-white' : ''}`}
                >
                  IPE Verification
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setFilterType('NIN validation');
                    setActiveMenuItem('validation');
                  }}
                  className={`${activeMenuItem === 'validation' ? 'bg-green-500 text-white' : ''}`}
                >
                  NIN Validation
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setFilterType('NIN Modification');
                    setActiveMenuItem('modification');
                  }}
                  className={`${activeMenuItem === 'modification' ? 'bg-green-500 text-white' : ''}`}
                >
                  NIN Modification
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setFilterType('Enrollment');
                    setActiveMenuItem('enrollment');
                  }}
                  className={`${activeMenuItem === 'enrollment' ? 'bg-green-500 text-white' : ''}`}
                >
                  Enrollment
                </MenuItem>
              </MenuList>
            </Menu>
          </CardHeader>
          <CardBody className="overflow-x-scroll px-0 pt-5 pb-2">
            {/* New search component */}
            <div className="mb-4 flex flex-col md:flex-row mx-3   gap-4 md:mx-5">
              <Input
                type="text"
                label="Search Reference"
                value={searchRef}
                onChange={(e) => setSearchRef(e.target.value)}
                className="w-72"
              />
              <Input
                type="date"
                label="Date From"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-72"
              />
              <Input
                type="date"
                label="Date To"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-72"
              />
            </div>
            <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : transactionTable.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64">
                  <svg 
                    className="w-16 h-16 text-gray-400 mb-4" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
                    />
                  </svg>
                  <p className="text-gray-500 text-lg font-medium">No transactions found</p>
                  <p className="text-gray-400 text-sm">Try adjusting your filters or search criteria</p>
                </div>
              ) : (
                <table className="w-full text-sm text-left text-gray-500">
                  <thead>
                    <tr>
                       {["Date", "Reference", "Transaction Type", "Amount", "Status", "Type"].map(
                        (el) => (
                          <th
                            key={el}
                            className="border-b border-blue-gray-50 py-3 px-6 text-left"
                          >
                            <Typography
                              variant="small"
                              className="text-[11px] font-medium uppercase text-blue-gray-400"
                            >
                              {el}
                            </Typography>
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {transactionTable
                      .filter(transaction => {
                        // Filter by transaction type
                        const typeMatch = filterType === 'all' || 
                          transaction?.TransactionType?.toLowerCase() === filterType.toLowerCase();

                        // Filter by reference number
                        const refMatch = searchRef === '' || 
                          transaction?.transactionReference?.toLowerCase().includes(searchRef.toLowerCase());

                        // Filter by date range
                        const transactionDate = new Date(transaction.createdAt);
                        const fromDate = dateFrom ? new Date(dateFrom) : null;
                        const toDate = dateTo ? new Date(dateTo) : null;
                        
                        const dateMatch = (!fromDate || transactionDate >= fromDate) && 
                                         (!toDate || transactionDate <= toDate);

                        return typeMatch && refMatch && dateMatch;
                      })
                      .slice(0, displayCount)
                      .map((transaction, key) => {
                        const className = `py-3 px-5 ${
                          key === Math.min(displayCount, transactionTable.length) - 1
                            ? ""
                            : "border-b border-blue-gray-50"
                        }`;

                        return (
                          <tr key={key}>
                            <td className={className}>
                              <div className="flex items-center gap-4">
                                <Typography
                                  variant="small"
                                  color="blue-gray"
                                  className="font-light text-gray-600 text-xs"
                                >
                                  {new Date(transaction.createdAt).toLocaleString('en-US', {
                                    weekday: 'short',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: 'numeric',
                                    hour12: true
                                  })}
                                </Typography>
                              </div>
                            </td>
                            <td className={className}>
                              <Typography
                                variant="small"
                                className="text-xs font-medium text-blue-gray-600"
                              >
                                {transaction.transactionReference}
                              </Typography>
                            </td>
                             <td className="py-3 px-6">
                        <Typography variant="small" className="text-xs font-medium text-blue-gray-600">
                          {transaction.TransactionType}
                        </Typography>
                      </td>
                            <td className={className}>
                              <Typography
                                variant="small"
                                className="text-xs font-medium text-blue-gray-600"
                              >
                                ₦{transaction.amount?.toLocaleString()}
                              </Typography>
                            </td>
                            <td className={className}>
                              <Typography
                                variant="small"
                                className={`text-xs font-medium px-2 py-1 rounded-full ${
                                  transaction.status === 'success'
                                    ? 'bg-green-500 text-white text-center w-20'
                                    : 'bg-yellow-100 text-red-500'
                                }`}
                              >
                                {transaction.status}
                              </Typography>
                            </td>
                            <td className={className}>
                              <Typography
                                variant="small"
                                className={`text-xs text-center font-medium px-2 py-1 rounded-full ${
                                  transaction.type === 'debit'
                                    ? 'text-red-500'
                                    : 'text-blue-500'
                                }`}
                              >
                                {transaction.type || 'N/A'}
                              </Typography>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              )}
            </div>
          </CardBody>
        </Card>
        
      </div>
    </div>
  );
}

export default Home;
