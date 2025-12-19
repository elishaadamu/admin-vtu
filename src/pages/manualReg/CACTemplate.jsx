import React from 'react';
import { useCAC } from '@/context/CACContext';
import cacLogo from "@/assets/images/cac-logo.png";
import './manual-reg.css';

export function CACTemplate() {
  const { selectedRegistration } = useCAC();

  // Add handlePrint function
  const handlePrint = () => {
    // Get original title
    const originalTitle = document.title;
    
    // Set new title (this will be the PDF file name)
    const fileName = `CAC_Registration_${selectedRegistration.businessName1 || 'Form'}_${new Date().toLocaleDateString('en-CA')}`;
    document.title = fileName;
    
    // Print
    window.print();
    
    // Restore original title
    document.title = originalTitle;
  };

  function displayValue(value) {
    return value || '\u00A0'; // Use a non-breaking space for blank values
  }



  function formatDate(dateString) {
    if (!dateString) return '\u00A0'; // Use a non-breaking space for blank values
    
    const date = new Date(dateString);
    const months = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
    
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    // Add ordinal suffix to day
    const ordinal = (d) => {
      if (d > 3 && d < 21) return 'th';
      switch (d % 10) {
        case 1: return "st";
        case 2: return "nd";
        case 3: return "rd";
        default: return "th";
      }
    };

    return `${month} ${day}${ordinal(day)}, ${year}`;
  }

  if (!selectedRegistration) {
    return <div>No registration selected</div>;
  }

  
  return (
    <div className='max-w-[1024px] a4-container w-[794px] h-full font-manual-reg mx-auto bg-white p-6'>
      <button
        onClick={handlePrint}
        className="bg-blue-500 flex justify-end text-white px-4 py-2 rounded print:hidden transition-all duration-300 hover:scale-105 hover:shadow-md hover:shadow-blue-500/50"
      >
        Print Form
      </button>

      <div className='page-1'>
        <div className='flex flex-col items-center justify-center '>
            <h1 className='text-2xl font-bold mb-1'>APPLICATION TO REGISTER BUSINESS NAME</h1>
              <img src={cacLogo} alt="CAC Logo" className='w-[175px] h-auto' />
                <h5 className='text-[12px] font-bold mt-2'>FG-CAC FREE REGISTRATION OF 250,000 BUSINESS NAMES</h5>
          </div>
          <div className='border w-[90%] border-black flex flex-col  justify-center mx-auto '>
            <div className='flex flex-row  border-b border-black gap-2 items-center'>
                <p className='font-bold text-[18px] pl-2'>Proposed Business Name</p>
                <p className=' text-lg'>Please type your proposed name as provided in option 1 to 3 below.</p>
            </div>
            <div className='flex flex-col'>
                <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Option 1</p>
                    <p className='flex-[70%] pl-2'>{displayValue(selectedRegistration.businessName1)}</p>
                </div>
                <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Option 2</p>
                    <p className='flex-[70%] pl-2 '>{displayValue(selectedRegistration.businessName2)}</p>
                </div>
                <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Option 3</p>
                    <p className='flex-[70%] pl-2 '>{displayValue(selectedRegistration.businessName3)}</p>
                </div>
                <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Date of commencement of business</p>
                    <p className='flex-[70%] pl-2 '>{formatDate(selectedRegistration.dateOfCommencement)}</p>
                </div>
                <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 font-bold '>General Nature of Business</p>
                </div>
                <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%]'></p>
                    <p className='flex-[70%] pl-2  border-l border-black'>Please give a brief description of the business activities below:</p>
                </div>
                <div className="flex  text-[18px] border-b border-black">
                    {/* Left Column */}
                    <div className="w-[40%] border-r border-black pl-2">
                        <p className="font-bold">General Nature of Business</p>
                    </div>

                    {/* Right Column */}
                    <div className="w-[70%]">
                        <div className="border-b border-black pl-2">{displayValue(selectedRegistration.natureOfBusiness1)}</div>
                        <div className=" pl-2">{displayValue(selectedRegistration.natureOfBusiness2)}</div>
                    </div>
                </div>
            </div>
            <div className='flex flex-row  items-center border-b border-black'>
                <p className='text-[18px] font-bold pl-2'>Address of Principal Place of Business</p>
            </div>
            <div className='flex flex-row text-[18px] items-center border-b border-black'>
                <p className='flex-[40%]'></p>
                <p className='flex-[70%] pl-2  border-l border-black'>Please give the address of principal place of business</p>
            </div>
            <div className='flex flex-row text-[18px]  border-b border-black'>
                <div className='flex-[75%] border-black'>
                    <div className='flex h-[30%] justify-start border-b border-black'>
                            <p className='w-[48.6%]  text-[18px] border-r pl-2 border-black'>Address</p>
                        <p className='text-[12px] pl-2 mt-2 items-center' >{displayValue(selectedRegistration.businessAddress)}</p>
                    </div>
                    <div className='flex h-[70%] justify-start  border-black'>
                            <p className='w-[48.6%]  text-[18px] border-r border-black pl-2'>City/Town/Village</p>
                <p className='text-[18px] pl-2 items-center' >{displayValue(selectedRegistration.businessCity)}</p>
                    </div>
                </div>
                <div className='flex-[25%] pl-2 border-l border-black'>
                    <p>
                        You must ensure that the address shown in this section is easily traceable.
                    </p>
                </div>
            </div>
            <div className="flex  text-[18px] border-b border-black">
                    {/* Left Column */}
                    <div className="w-[40%] border-r border-black pl-2">
                        <p className="">Local Government State</p>
                    </div>

                    {/* Right Column */}
                    <div className="w-[70%]">
                        <div className="border-b border-black  pl-2">{displayValue(selectedRegistration.businessLGA)}</div>
                        <div className=" pl-2">{displayValue(selectedRegistration.localGovernmentState2)}</div>
                       
                    </div>
                </div>
                <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[100%] pl-2  border-black font-bold'>Address of Branch (if any)</p>
                    
                </div>
                <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 '>Address</p>
                    <p className='flex-[70%] pl-2 border-l border-black '>{displayValue(selectedRegistration.branchAddress)}</p>
                </div>
                <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>City/Town/Village</p>
                    <p className='flex-[70%] pl-2 '>{displayValue(selectedRegistration.branchCity)}</p>
                </div>
                <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Local Government</p>
            <p className='flex-[70%] pl-2 '>{displayValue(selectedRegistration.branchLGA)}</p>
                </div>
                <div className='flex flex-row text-[18px] items-center '>
                    <p className='flex-[40%] pl-2 border-r border-black'>State</p>
                    <p className='flex-[70%] pl-2 '>{'\u00A0'}</p>
                </div>
               
          </div>
          <p className='text-center text-sm my-10 font-bold'>Free 250,000 FG/CAC BUSINESS NAMES REGISTRATION FOR MSMES October 2020</p>

          </div>
          <div className='border page-break page-2 w-[90%] border-black flex flex-col justify-center mx-auto '>
              <div className='flex flex-col'>
                  <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-black font-bold'>Proprietor's details</p>
                    
              </div>
              <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Surname</p>
                    <p className='flex-[70%] pl-2'>{displayValue(selectedRegistration.surname)}</p>
              </div>
              <div className='flex flex-row text-[18px] items-center border-b border-black'>
              <p className='flex-[40%] pl-2 border-r border-black'>First name</p>
                    <p className='flex-[70%] pl-2'>{displayValue(selectedRegistration.firstName)}</p>
              </div>
              <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Other name(s)</p>
                    <p className='flex-[70%] pl-2'>{displayValue(selectedRegistration.otherName)}</p>
              </div>
              <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Former name(s)</p>
                    <p className='flex-[70%] pl-2'>{displayValue(selectedRegistration.formerName)}</p>
              </div>
              <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Nationality</p>
                    <p className='flex-[70%] pl-2 '>{displayValue(selectedRegistration.nationality)}</p>
              </div>
              <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Former nationality</p>
                    <p className='flex-[70%] pl-2 '>{displayValue(selectedRegistration.formerNationality)}</p>
              </div>
              <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Gender</p>
                    <p className='flex-[70%] pl-2 '>{displayValue(selectedRegistration.gender == "f" ? "Female" : "Male")}</p>
              </div>
              <div className='flex flex-row text-[18px] items-center border-b border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Date of birth</p>
                    <p className='flex-[70%] pl-2 '>{formatDate(selectedRegistration.dateOfBirth)}</p>
              </div>
              <div className='flex flex-row text-[18px]  border-b border-black'>
                <div className='flex-[70%] border-black'>
                    <div className='flex h-[20%] justify-start border-b border-black'>
                            <p className='w-[52%]  text-[18px] border-r pl-2 border-black'>Phone number</p>
                        <p className='text-[18px] pl-2 items-center' >{displayValue(selectedRegistration.phoneNumber)}</p>
                    </div>
                     <div className='flex h-[20%] justify-start border-b border-black'>
                            <p className='w-[52%]  text-[18px] border-r pl-2 border-black'>Email</p>
                        <p className='text-[18px] pl-2 items-center' >{displayValue(selectedRegistration.email)}</p>
                    </div>
                     <div className='flex h-[20%] justify-start border-b border-black'>
                            <p className='w-[52%]  text-[18px] border-r pl-2 border-black'>Identity number</p>
                        <p className='text-[18px] pl-2 items-center' >{displayValue(selectedRegistration.identityNumber)}</p>
                    </div>
                     <div className='flex h-[20%] justify-start border-b border-black'>
                            <p className='w-[52%]  text-[18px] border-r pl-2 border-black'>Identity type</p>
                        <p className='text-[18px] pl-2 items-center' >{displayValue(selectedRegistration.identityType)}</p>
                    </div>
                    
                </div>
                <div className='flex-[30%] flex pb-5 flex-col justify-center pt-2 pl-2 border-l border-black'>
                <p className='font-bold text-[14px] mb-2 text-center '>Recent Passport Photograph</p>
                <div className='w-full h-[100px] flex items-center justify-center'>
                <img src={`${selectedRegistration.passport?.url}`} alt="CAC Logo" className='w-[100%] h-[100%] object-contain' />
                </div>
                </div>
            </div>
           
            <div className='flex flex-row text-[18px] items-center border-b border-black'>
                  <p className='flex-[40%] pl-2 border-r  font-bold'>Signature</p>
                  <div className='flex-[70%] mr-[2px] border-l border-black flex flex-row gap-2  justify-around pl-2'>
                    <div className='w-full mt-2'> 
                <img src={`${selectedRegistration.signature?.url}`} className='object-contain' alt="Signature" />  
                    </div>
                    <div>
                      <p className='font-bold text-[14px]'>Attestation:</p>
                      <p className='text-[10px]'>I/We, the undersigned, being proprietor(s) of the above named business name hereby certify that the foregoing particulars are, to the best of my/our knowledge and belief, correct and I/we undertake to notify the Registrar of Business Names whenever any change is made or occurs in any of them other than the age of any of the proprietors.</p>
                    </div>
                  </div>
              </div>
              <div className='flex flex-row text-[18px] items-center  border-black'>
                    <p className='flex-[40%] pl-2 border-r border-black'>Date</p>
                    <p className='flex-[70%] pl-2 '>{formatDate(selectedRegistration.updatedAt)}</p>
              </div>   
            </div>
            
          </div>
<div class="bg-white p-6 rounded  max-w-3xl mx-auto">
  <h2 class="text-lg font-semibold mb-4">Note:</h2>
  <ol class="list-decimal list-inside space-y-2 ">
    <li>Fill this application form by electronic means.</li>
    <li>Sign the application form.</li>
    <li>Affix your recent passport photograph to the application form.</li>
    <li>
      Scan the completed form in PDF format together with a scanned copy of a recognized and valid photo identification
      (Data Page of International Passport, Driver’s license, National Identity Card or Voter’s Card) and send via email to the Aggregator of your relevant State.
    </li>
  </ol>
            <p className='text-center text-sm my-10 font-bold'>Free 250,000 FG/CAC BUSINESS NAMES REGISTRATION FOR MSMES October 2020</p>
</div>



        </div>
    );
}

export default CACTemplate;