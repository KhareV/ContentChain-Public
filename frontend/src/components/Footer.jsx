import React from "react";
import { Link } from "react-router-dom";
import { Github, Twitter, Send, Zap } from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    Product: [
      { name: "Marketplace", path: "/marketplace" },
      { name: "Dashboard", path: "/dashboard" },
      { name: "Analytics", path: "/analytics" },
    ],
    Resources: [
      { name: "Documentation", path: "#" },
      { name: "API Reference", path: "#" },
      { name: "Support", path: "#" },
    ],
    Company: [
      { name: "About", path: "#" },
      { name: "Blog", path: "#" },
      { name: "Careers", path: "#" },
    ],
    Legal: [
      { name: "Privacy Policy", path: "#" },
      { name: "Terms of Service", path: "#" },
      { name: "Cookie Policy", path: "#" },
    ],
  };

  const socialLinks = [
    { name: "Twitter", icon: Twitter, url: "https://twitter.com" },
    { name: "GitHub", icon: Github, url: "https://github.com" },
    { name: "Telegram", icon: Send, url: "https://telegram.org" },
  ];

  return (
    <footer className="bg-gradient-to-b from-gray-900/50 to-black border-t border-purple-500/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <Zap className="w-8 h-8 text-purple-400" />
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                ContentChain
              </span>
            </Link>
            <p className="text-gray-400 text-sm mb-4 max-w-xs">
              Decentralize your content, maximize your earnings. The future of
              content licensing on the blockchain.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-purple-800/30 flex items-center justify-center hover:bg-purple-700/50 transition-colors group"
                    aria-label={social.name}
                  >
                    <Icon className="w-5 h-5 text-gray-400 group-hover:text-purple-300 transition-colors" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Links Sections */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-white font-semibold mb-4">{category}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className="text-gray-400 text-sm hover:text-purple-300 transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-500 text-sm">
              © {currentYear} ContentChain. All rights reserved.
            </p>
            <p className="text-gray-500 text-sm mt-4 md:mt-0">
              Built with ❤️ on Ethereum
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
