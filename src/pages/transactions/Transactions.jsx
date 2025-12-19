import React, { useEffect, useState } from "react";
import axios from "axios";
import CryptoJS from "crypto-js";
import { config } from "@/configs";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Input,
} from "@material-tailwind/react";

const ITEMS_PER_PAGE = 20;

export function Transactions() {
  const [transactionTable, setTransactionTable] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchRef, setSearchRef] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const SECRET_KEY = import.meta.env.VITE_APP_SECRET_KEY;

  function decryptData(encryptedData) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      console.error("Decryption error:", error);
      return null;
    }
  }

  useEffect(() => {
    const fetchTransactions = async () => {
      const encryptedUser = localStorage.getItem('user');
      if (encryptedUser) {
        const userData = decryptData(encryptedUser);
        if (!userData?.id) {
          console.error("No user ID found");
          setIsLoading(false);
          return;
        }

        try {
          const response = await axios.get(
            `${config.apiBaseUrl}/${config.endpoints.transactions}${userData.id}`,
            {
              headers: {
                'Content-Type': 'application/json'
              }
            }
          );

          console.log("API Response:", response.data); // Debug log
          
          if (Array.isArray(response.data)) {
            setTransactionTable(response.data);
          } else {
            console.error("Invalid data format received:", response.data);
            setTransactionTable([]);
          }
        } catch (error) {
          console.error("Error fetching transactions:", error);
          setTransactionTable([]);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Filter transactions
  const filteredTransactions = transactionTable.filter(transaction => {
    // Filter by reference number
    const refMatch = searchRef === '' || 
      transaction?.transactionReference?.toLowerCase().includes(searchRef.toLowerCase());

    // Filter by date range
    const transactionDate = new Date(transaction.createdAt);
    const fromDate = dateFrom ? new Date(dateFrom) : null;
    const toDate = dateTo ? new Date(dateTo) : null;
    
    const dateMatch = (!fromDate || transactionDate >= fromDate) && 
                     (!toDate || transactionDate <= toDate);

    return refMatch && dateMatch;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="mt-12">
      <Card className="overflow-hidden xl:col-span-2 border border-blue-gray-100 shadow-sm">
        <CardHeader variant="gradient" color="gray" className="mb-8 p-6 mt-4">
          <Typography variant="h6" color="white">
            All Transactions
          </Typography>
        </CardHeader>
        <CardBody className="overflow-x-scroll px-0 pt-2 pb-2">
          <div className="mb-4 flex flex-col md:flex-row mx-3 gap-4 md:mx-5">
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
                <p className="text-gray-500 text-lg font-medium">No transactions found</p>
                <p className="text-gray-400 text-sm">Try adjusting your search criteria</p>
              </div>
            ) : (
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
                        <Typography variant="small" className={`text-xs font-medium px-2 py-1 rounded-full ${
                          transaction.status === 'success'
                            ? 'bg-green-500 text-white text-center w-20'
                            : 'bg-yellow-100 text-red-500'
                        }`}>
                          {transaction.status}
                        </Typography>
                      </td>
                      <td className="py-3 px-6">
                        <Typography variant="small" className="text-xs font-medium text-red-500">
                          {transaction.type}
                        </Typography>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

export default Transactions;
