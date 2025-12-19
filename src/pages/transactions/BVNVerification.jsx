"use client";
import React, { useState } from "react";

const BVNVerification = () => {
  const [bvn, setBvn] = useState("");
  const [verified, setVerified] = useState(false);
  const [userData, setUserData] = useState(null);

  const handleVerify = (e) => {
    e.preventDefault();

    // Simulate verification (you can connect an API later)
    if (bvn.length === 11) {
      setUserData({
        fullName: "Elisha Adamu Inuwa",
        bvn: bvn,
        dob: "1997-05-22",
        phone: "+234 706 720 6984",
        email: "elishadamu97@gmail.com",
        gender: "Male",
        address: "Jos, Plateau State, Nigeria",
      });
      setVerified(true);
    } else {
      alert("Enter a valid 11-digit BVN number!");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      {/* BVN Card */}
      <div className="bg-white shadow-md border border-gray-200 w-full max-w-4xl rounded-md">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-center justify-between border-b border-gray-300 p-3">
          <div className="flex items-center space-x-2">
            <img
              src="https://techeconomy.ng/wp-content/uploads/2024/09/BVN124.jpg"
              alt="BVN Logo"
              className="h-10 w-10 object-contain"
            />
            <div className="text-sm font-semibold">Bank Verification Number</div>
          </div>
          <div className="text-gray-700 text-sm font-medium mt-2 md:mt-0 text-center md:text-right">
            The Bank Verification Number has successfully been verified.
          </div>
        </div>

        {/* Date */}
        <div className="text-right text-sm text-gray-500 pr-6 mt-2">
          Date: {new Date().toISOString().slice(0, 19)}
        </div>

        {/* BVN Input Form */}
        <form
          onSubmit={handleVerify}
          className="flex items-center justify-center gap-2 mt-4 mb-2"
        >
          <input
            type="text"
            value={bvn}
            onChange={(e) => setBvn(e.target.value)}
            placeholder="Enter your BVN"
            className="border border-gray-300 rounded-md px-3 py-2 w-60 text-sm focus:outline-none focus:ring focus:ring-blue-200"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-md"
          >
            Verify
          </button>
        </form>

        {/* Main content */}
        <div className="flex flex-col md:flex-row gap-6 p-6">
          {/* Image Placeholder */}
          <div className="border border-gray-400 w-full md:w-1/3 aspect-[3/4] flex items-center justify-center text-gray-400">
            <span>PHOTO</span>
          </div>

          {/* Personal Information */}
          <div className="flex-1">
            <h2 className="text-gray-800 font-semibold border-b border-gray-300 pb-2 mb-3">
              Personal Information
            </h2>

            {verified && userData ? (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between border-b border-gray-200 pb-1"><span>Full Name:</span> <span>{userData.fullName}</span></div>
                <div className="flex justify-between border-b border-gray-200 pb-1"><span>BVN:</span> <span>{userData.bvn}</span></div>
                <div className="flex justify-between border-b border-gray-200 pb-1"><span>Date of Birth:</span> <span>{userData.dob}</span></div>
                <div className="flex justify-between border-b border-gray-200 pb-1"><span>Phone Number:</span> <span>{userData.phone}</span></div>
                <div className="flex justify-between border-b border-gray-200 pb-1"><span>Email:</span> <span>{userData.email}</span></div>
                <div className="flex justify-between border-b border-gray-200 pb-1"><span>Gender:</span> <span>{userData.gender}</span></div>
                <div className="flex justify-between border-b border-gray-200 pb-1"><span>Address:</span> <span>{userData.address}</span></div>
              </div>
            ) : (
              <div className="text-gray-500 text-sm italic">
                Enter your BVN above to view details.
              </div>
            )}
          </div>
        </div>

        {/* Note Section */}
        <div className="border-t border-gray-300 p-4 text-sm text-gray-700">
          <span className="font-semibold">NOTE:</span> ......................................................
        </div>
      </div>
    </div>
  );
};

export default BVNVerification;