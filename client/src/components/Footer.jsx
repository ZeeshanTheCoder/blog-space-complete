import React from "react";
import { FaTwitter, FaFacebookF, FaInstagram } from "react-icons/fa";
import { NavLink } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-primary text-[#D1D5DB]">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h2 className="text-white text-[24px] leading-8 font-[pacifico] mb-2">
              BlogSpace
            </h2>
            <p className="text-sm mb-4">
              A platform where stories and ideas find their voice.
            </p>
            <div className="flex space-x-4 text-white mt-4">
              <NavLink to="/" aria-label="Twitter">
                <FaTwitter className="hover:text-gray-300" />
              </NavLink>
              <NavLink to="/" aria-label="Facebook">
                <FaFacebookF className="hover:text-gray-300" />
              </NavLink>
              <NavLink to="/" aria-label="Instagram">
                <FaInstagram className="hover:text-gray-300" />
              </NavLink>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-white font-semibold mb-4">Explore</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <NavLink to="/" className="hover:underline">
                  Latest Posts
                </NavLink>
              </li>
              <li>
                <NavLink to="/" className="hover:underline">
                  Popular Posts
                </NavLink>
              </li>
              <li>
                <NavLink to="/categories" className="hover:underline">
                  Categories
                </NavLink>
              </li>
              <li>
                <NavLink to="/authors" className="hover:underline">
                  Authors
                </NavLink>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="text-white font-semibold mb-4">Community</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <NavLink to="/create-post" className="hover:underline">
                  Write for Us
                </NavLink>
              </li>
              <li>
                <NavLink to="/" className="hover:underline">
                  Guidelines
                </NavLink>
              </li>
              <li>
                <NavLink to="/" className="hover:underline">
                  Newsletter
                </NavLink>
              </li>
              <li>
                <NavLink to="/" className="hover:underline">
                  Contact
                </NavLink>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <NavLink to="/" className="hover:underline">
                  Help Center
                </NavLink>
              </li>
              <li>
                <NavLink to="/" className="hover:underline">
                  Privacy Policy
                </NavLink>
              </li>
              <li>
                <NavLink to="/" className="hover:underline">
                  Terms of Service
                </NavLink>
              </li>
              <li>
                <NavLink to="/" className="hover:underline">
                  Cookie Policy
                </NavLink>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider & Copyright */}
        <div className="border-t border-white/20 mt-10 pt-6 text-center text-sm text-[#F3F4F6]">
          © BlogSpace. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
