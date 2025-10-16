export const LicenseManagerABI = [
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "creator",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "EarningsWithdrawn",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "licenseId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "contentId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "licensee",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "enum LicenseManager.LicenseDuration",
        "name": "duration",
        "type": "uint8"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "price",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "expirationDate",
        "type": "uint256"
      }
    ],
    "name": "LicensePurchased",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "licenseId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "newExpirationDate",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "price",
        "type": "uint256"
      }
    ],
    "name": "LicenseRenewed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "licenseId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "licensee",
        "type": "address"
      }
    ],
    "name": "LicenseRevoked",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "previousOwner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "OwnershipTransferred",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "contentId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "perpetualPrice",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "oneMonthPrice",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "threeMonthPrice",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "sixMonthPrice",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "oneYearPrice",
        "type": "uint256"
      }
    ],
    "name": "PricingUpdated",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "contentCreators",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "contentPricing",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "perpetualPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "oneMonthPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "threeMonthPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "sixMonthPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "oneYearPrice",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "creatorEarnings",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_user",
        "type": "address"
      }
    ],
    "name": "getActiveLicenses",
    "outputs": [
      {
        "components": [
          {
            "internalType": "uint256",
            "name": "licenseId",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "contentId",
            "type": "uint256"
          },
          {
            "internalType": "address",
            "name": "licensee",
            "type": "address"
          },
          {
            "internalType": "enum LicenseManager.LicenseDuration",
            "name": "duration",
            "type": "uint8"
          },
          {
            "internalType": "uint256",
            "name": "purchaseDate",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "expirationDate",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "price",
            "type": "uint256"
          },
          {
            "internalType": "bool",
            "name": "isActive",
            "type": "bool"
          },
          {
            "internalType": "uint256",
            "name": "renewalCount",
            "type": "uint256"
          }
        ],
        "internalType": "struct LicenseManager.License[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_contentId",
        "type": "uint256"
      }
    ],
    "name": "getContentPricing",
    "outputs": [
      {
        "components": [
          {
            "internalType": "uint256",
            "name": "perpetualPrice",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "oneMonthPrice",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "threeMonthPrice",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "sixMonthPrice",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "oneYearPrice",
            "type": "uint256"
          }
        ],
        "internalType": "struct LicenseManager.LicensePricing",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_licenseId",
        "type": "uint256"
      }
    ],
    "name": "getLicense",
    "outputs": [
      {
        "components": [
          {
            "internalType": "uint256",
            "name": "licenseId",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "contentId",
            "type": "uint256"
          },
          {
            "internalType": "address",
            "name": "licensee",
            "type": "address"
          },
          {
            "internalType": "enum LicenseManager.LicenseDuration",
            "name": "duration",
            "type": "uint8"
          },
          {
            "internalType": "uint256",
            "name": "purchaseDate",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "expirationDate",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "price",
            "type": "uint256"
          },
          {
            "internalType": "bool",
            "name": "isActive",
            "type": "bool"
          },
          {
            "internalType": "uint256",
            "name": "renewalCount",
            "type": "uint256"
          }
        ],
        "internalType": "struct LicenseManager.License",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_user",
        "type": "address"
      }
    ],
    "name": "getUserLicenses",
    "outputs": [
      {
        "components": [
          {
            "internalType": "uint256",
            "name": "licenseId",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "contentId",
            "type": "uint256"
          },
          {
            "internalType": "address",
            "name": "licensee",
            "type": "address"
          },
          {
            "internalType": "enum LicenseManager.LicenseDuration",
            "name": "duration",
            "type": "uint8"
          },
          {
            "internalType": "uint256",
            "name": "purchaseDate",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "expirationDate",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "price",
            "type": "uint256"
          },
          {
            "internalType": "bool",
            "name": "isActive",
            "type": "bool"
          },
          {
            "internalType": "uint256",
            "name": "renewalCount",
            "type": "uint256"
          }
        ],
        "internalType": "struct LicenseManager.License[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_contentId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "_user",
        "type": "address"
      }
    ],
    "name": "hasActiveLicense",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "licenseCount",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "licenses",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "licenseId",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "contentId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "licensee",
        "type": "address"
      },
      {
        "internalType": "enum LicenseManager.LicenseDuration",
        "name": "duration",
        "type": "uint8"
      },
      {
        "internalType": "uint256",
        "name": "purchaseDate",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "expirationDate",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "price",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "isActive",
        "type": "bool"
      },
      {
        "internalType": "uint256",
        "name": "renewalCount",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "platformFee",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_contentId",
        "type": "uint256"
      },
      {
        "internalType": "enum LicenseManager.LicenseDuration",
        "name": "_duration",
        "type": "uint8"
      }
    ],
    "name": "purchaseLicense",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_contentId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "_creator",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "_perpetualPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "_oneMonthPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "_threeMonthPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "_sixMonthPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "_oneYearPrice",
        "type": "uint256"
      }
    ],
    "name": "registerContent",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_licenseId",
        "type": "uint256"
      }
    ],
    "name": "renewLicense",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "renounceOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_licenseId",
        "type": "uint256"
      }
    ],
    "name": "revokeLicense",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "transferOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_newFee",
        "type": "uint256"
      }
    ],
    "name": "updatePlatformFee",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_contentId",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "_perpetualPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "_oneMonthPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "_threeMonthPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "_sixMonthPrice",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "_oneYearPrice",
        "type": "uint256"
      }
    ],
    "name": "updatePricing",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "withdrawEarnings",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "withdrawPlatformFees",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

export default { abi: LicenseManagerABI };