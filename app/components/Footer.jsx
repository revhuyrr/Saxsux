
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGithub } from '@fortawesome/free-brands-svg-icons';

const Footer = () => {
  return (
    <footer className="cx-inner-footer">
      <div className="container mx-auto flex justify-between items-center">
        {/* Left aligned text */}
        <div>
          <p className="text-lg font-semibold">
            Chutxani
          </p>
          <p className="text-sm text-gray-400">
            Episode and stream availability depends on the configured providers.
          </p>
        </div>

        {/* GitHub Icon */}
        <div>
          <a
            href="https://github.com/revhuyrr/Saxsux"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:text-gray-400"
          >
            {/* Font Awesome GitHub icon */}
            <FontAwesomeIcon icon={faGithub} className="w-6 h-6" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
