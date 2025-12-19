import PropTypes from "prop-types";
import { Typography } from "@material-tailwind/react";
import { HeartIcon } from "@heroicons/react/24/solid";
import { Link } from "react-router-dom";

export function Footer() {
  const year = new Date().getFullYear();

  const footerDetails = [
    {
      label: "FYLDER",
      link: "https://fylder.com.ng",
    },
  ];


  return (
    <footer className="py-2">
      <div className="flex w-full flex-wrap items-center justify-center gap-6 px-2 md:justify-between">
        <Typography variant="small" className="font-normal text-inherit">
          &copy; {year}, {" "}
          <Link
            to={footerDetails[0].link}
            target="_blank"
            className="font-semibold text-blue-gray-900 transition-colors hover:text-blue-500"
          >
            {footerDetails[0].label}
          </Link>
          . All rights reserved.
        </Typography>
        
      </div>
    </footer>
  );
}




Footer.displayName = "/src/widgets/layout/footer.jsx";

export default Footer;
