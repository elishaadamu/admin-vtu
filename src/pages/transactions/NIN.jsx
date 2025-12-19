import React, { useEffect, useState } from "react";
import axios from "axios";
import CryptoJS from "crypto-js";
import { config } from "@/configs";
import {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Typography,
  Input,
  Button,
} from "@material-tailwind/react";
import { BanknotesIcon } from "@heroicons/react/24/solid";
import { FaPhoneAlt } from "react-icons/fa";

const ITEMS_PER_PAGE = 20;

export function NIN() {
  const [transactionTable, setTransactionTable] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchRef, setSearchRef] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Add these new states for statistics
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);

  const SECRET_KEY = import.meta.env.VITE_APP_SECRET_KEY;

  function decryptData(encryptedData) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      return null;
    }
  }

  useEffect(() => {
    const fetchUserData = async () => {
      const encryptedUser = localStorage.getItem('user');
      if (encryptedUser) {
        const userData = decryptData(encryptedUser);
        try {
          setIsLoading(true);
          const response = await axios.get(
            `${config.apiBaseUrl}/${config.endpoints.transactions}${userData.id}`,
            {
              headers: {
                'Content-Type': 'application/json'
              }
            }
          );
          console.log("API Response:", response.data); // Debug log
          setTransactionTable(response.data);

          // Calculate totals for nin transactions
          const Sub_Transactions = response.data.filter(
            transaction => transaction.TransactionType === 'NIN-Verification'
          );
          
          setTotalTransactions(Sub_Transactions.length);
          setTotalRevenue(Sub_Transactions.reduce((sum, t) => sum + (t.amount || 0), 0));

        } catch (error) {
          console.error("Error fetching transactions:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchUserData();
  }, []);

  // Filter transactions for only nin purchases
  const filteredTransactions = transactionTable.filter(transaction => {
    // Only show  nin transactions
    const Subscription = transaction?.TransactionType === 'NIN-Verification';
    const typeMatch =  Subscription;


    // Filter by reference number
    const refMatch = searchRef === '' || 
      transaction?.transactionReference.toLowerCase().includes(searchRef.toLowerCase());

    // Filter by date range
    const transactionDate = new Date(transaction.createdAt);
    const fromDate = dateFrom ? new Date(dateFrom) : null;
    const toDate = dateTo ? new Date(dateTo) : null;
    
    const dateMatch = (!fromDate || transactionDate >= fromDate) && 
                     (!toDate || transactionDate <= toDate);

    return typeMatch && refMatch && dateMatch;
  });



  // Pagination logic
  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="mt-12">
      {/* Statistics Cards */}
      <div className="mb-8 grid gap-y-10 gap-x-6 md:grid-cols-2">
        {/* Total Transactions Card */}
        <Card className="border border-blue-gray-100 shadow-sm">
          <CardHeader
            variant="gradient"
            color="blue"
            floated={false}
            shadow={false}
            className="absolute grid h-12 w-12 place-items-center"
          >
            <FaPhoneAlt className="w-6 h-6 text-white" />
          </CardHeader>
          <CardBody className="p-4 text-right">
            <Typography variant="small" className="font-normal text-[10px] text-blue-gray-600">
              Total NIN Transactions
            </Typography>
            <Typography variant="h4" className="text-[21px]" color="blue-gray">
            {totalTransactions === 0 ? (
  <span>Loading…</span>
) : (
  <span>{totalTransactions.toLocaleString()}</span>
)}    
            </Typography>
          </CardBody>
          <CardFooter className="border-t border-blue-gray-50 p-4">
            <Typography className="font-normal text-sm text-blue-gray-600">
              <strong className="text-green-500">All time</strong>
              &nbsp;transactions
            </Typography>
          </CardFooter>
        </Card>

        {/* Total Revenue Card */}
        <Card className="border border-blue-gray-100 shadow-sm">
          <CardHeader
            variant="gradient"
            color="green"
            floated={false}
            shadow={false}
            className="absolute grid h-12 w-12 place-items-center"
          >
            <BanknotesIcon className="w-6 h-6 text-white" />
          </CardHeader>
          <CardBody className="p-4 text-right">
            <Typography variant="small" className="font-normal text-[10px] text-blue-gray-600">
              Total Revenue
            </Typography>
            <Typography variant="h4" className="text-[21px]" color="blue-gray">
             {totalRevenue === 0 ? (
  <span>Loading…</span>
) : (
  <span>₦{totalRevenue.toLocaleString()}</span>
)}  
            </Typography>
          </CardBody>
          <CardFooter className="border-t border-blue-gray-50 p-4">
            <Typography className="font-normal text-sm text-blue-gray-600">
              <strong className="text-green-500">All time</strong>
              &nbsp;revenue
            </Typography>
          </CardFooter>
        </Card>
      </div>

      {/* Existing Transaction Table Card */}
      <Card className="overflow-hidden xl:col-span-2 border border-blue-gray-100 shadow-sm">
        <CardHeader variant="gradient" color="gray" className="mb-2 mt-2 p-6">
          <Typography variant="h6" color="white">
            NIN Transactions
          </Typography>
        </CardHeader>
        <CardBody className="overflow-x-scroll mt-4 px-0 pt-0 pb-0">
          {/* Search and Date Filters */}
          <div className="mt-4 flex flex-col md:flex-row mx-3 gap-4 md:mx-5">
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

          {/* Transactions Table */}
          <div className="relative overflow-x-auto sm:rounded-lg">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : paginatedTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64">
                <svg className="w-16 h-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-gray-500 text-lg font-medium">No NIN Verification transactions found</p>
                <p className="text-gray-400 text-sm">Try adjusting your search criteria</p>
              </div>
            ) : (
              <>
                <table className="w-full text-sm text-left text-gray-500">
                  <thead>
                    <tr>
                      {["Date", "Reference", "Transaction Type", "Amount", "Status", "Type"].map((el) => (
                        <th key={el} className="border-b border-blue-gray-50 py-3 px-6 text-left">
                          <Typography variant="small" className="text-[11px] font-medium uppercase text-blue-gray-400">
                            {el}
                          </Typography>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedTransactions.map((transaction, key) => (
                      <tr key={key} className={key % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                        <td className="py-3 px-6">
                          <Typography variant="small" color="blue-gray" className="font-light text-gray-600 text-xs">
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
                        </td>
                        <td className="py-3 px-6">
                          <Typography variant="small" className="text-xs font-medium text-blue-gray-600">
                            {transaction.transactionReference}
                          </Typography>
                        </td>
                         <td className="py-3 px-6">
                                                <Typography variant="small" className="text-xs font-medium text-blue-gray-600">
                                                  {transaction.TransactionType}
                                                </Typography>
                                              </td>
                        <td className="py-3 px-6">
                          <Typography variant="small" className="text-xs font-medium text-blue-gray-600">
                            ₦{transaction.amount?.toLocaleString()}
                          </Typography>
                        </td>
                        <td className="py-3 px-6">
                          <Typography variant="small" 
                            className={`text-xs font-medium px-2 py-1 rounded-full ${
                              transaction.status === 'success'
                                ? 'bg-green-500 text-white text-center w-20'
                                : 'bg-yellow-100 text-red-500'
                            }`}>
                            {transaction.status}
                          </Typography>
                        </td>
                        <td className="py-3 px-6">
                          <Typography variant="small" className="text-xs font-medium text-red-500">
                            {transaction.type === 'debit' ? 'Debit' : 'N/A'}
                          </Typography>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Pagination */}
                <div className="flex items-center justify-between border-t border-blue-gray-50 p-4">
                  <Typography variant="small" color="blue-gray" className="font-normal">
                    Showing {Math.min(ITEMS_PER_PAGE * (currentPage - 1) + 1, filteredTransactions.length)} to{" "}
                    {Math.min(ITEMS_PER_PAGE * currentPage, filteredTransactions.length)} of{" "}
                    {filteredTransactions.length} results
                  </Typography>
                  <div className="flex gap-2">
                    <Button
                      variant="outlined"
                      color="blue-gray"
                      size="sm"
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    
                    <div className="flex items-center gap-2">
                      {[...Array(totalPages)].map((_, i) => (
                        <Button
                          key={i + 1}
                          variant={currentPage === i + 1 ? "filled" : "outlined"}
                          color="blue-gray"
                          size="sm"
                          onClick={() => setCurrentPage(i + 1)}
                        >
                          {i + 1}
                        </Button>
                      ))}
                    </div>
                    
                    <Button
                      variant="outlined"
                      color="blue-gray"
                      size="sm"
                      onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

export default NIN;