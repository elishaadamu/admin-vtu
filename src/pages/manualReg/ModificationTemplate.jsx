import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export const ModificationTemplate = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { registration } = location.state || {};

  const handlePrint = () => {
    // Temporarily hide the print button
    const printButton = document.getElementById("print-button");
    if (printButton) printButton.style.display = "none";

    window.print();

    // Restore the print button after printing
    if (printButton) printButton.style.display = "block";
  };

  if (!registration) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>No registration data provided.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-4xl flex justify-between mb-4 print:hidden">
        <button
          onClick={() => navigate(-1)}
          className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded"
        >
          Back
        </button>
        <button
          id="print-button"
          onClick={handlePrint}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Print Slip
        </button>
      </div>

      {/* Modification Card */}
      <div className="bg-white shadow-md border border-gray-200 w-full max-w-4xl rounded-md">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-center justify-between border-b border-gray-300 p-3">
          <div className="flex items-center space-x-2">
            <img
              src="https://techeconomy.ng/wp-content/uploads/2024/09/BVN124.jpg" // NIMC Logo
              alt="NIN Logo"
              className="h-auto w-20 object-contain"
            />
            <div className="text-sm font-semibold">NIN Modification Slip</div>
          </div>
          <div className="text-gray-700 text-sm font-medium mt-2 md:mt-0 text-center md:text-right">
            NIN Modification Details
          </div>
        </div>

        {/* Date */}
        <div className="text-right text-sm text-gray-500 pr-6 mt-2">
          Date: {new Date(registration.createdAt).toLocaleString()}
        </div>

        {/* Main content */}
        <div className="flex flex-col md:flex-row gap-6 p-6">
          {/* Image Placeholder */}
          <div className="border border-gray-400 w-full md:w-1/3 aspect-[3/4] flex items-center justify-center text-gray-400 bg-gray-100">
            {registration.passport ? (
              <img src={registration.passport} alt="User" className="w-full h-full object-contain" />
            ) : (
              <span>PHOTO</span>
            )}
          </div>

          {/* Personal Information */}
          <div className="flex-1">
            <h2 className="text-gray-800 font-semibold border-b border-gray-300 pb-2 mb-3">
              Personal Information
            </h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between border-b border-gray-200 pb-1">
                <span>Full Name:</span>
                <span>{`${registration.surName} ${registration.firstName} ${registration.middleName || ""}`}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-1">
                <span>NIN:</span>
                <span>{registration.ninNumber}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-1">
                <span>Service Type:</span>
                <span>{registration.modificationType}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-1">
                <span>State of Origin:</span>
                <span>{registration.stateOfOrigin}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-1">
                <span>LGA:</span>
                <span>{registration.localGovernment}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-1">
                <span>Phone Number:</span>
                <span>{registration.phone}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-1">
                <span>Email:</span>
                <span>{registration.email}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-1">
                <span>Address:</span>
                <span>{registration.address || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-1">
                <span>Gender:</span>
                <span>{registration.gender}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-1">
                <span>Amount:</span>
                <span>{registration.modificationAmount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Note Section */}
        <div className="border-t border-gray-300 p-4 text-sm text-gray-700">
          <span className="font-semibold">NOTE:</span> This slip is for record purposes.
        </div>
      </div>
    </div>
  );
};
