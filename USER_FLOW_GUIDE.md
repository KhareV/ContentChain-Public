# ContentChain User Flow Guide

## Application Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER LANDS ON APP                           │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │  Wallet Connected?   │
              └──────────┬───────────┘
                         │
          ┌──────────────┴──────────────┐
          │                             │
          ▼ NO                          ▼ YES
    ┌──────────┐              ┌─────────────────┐
    │  Header  │              │  Check Profile  │
    │  Shows:  │              │   Exists?       │
    │ Connect  │              └────────┬────────┘
    │  Button  │                       │
    └──────────┘         ┌─────────────┴─────────────┐
                         │                           │
                         ▼ NO                        ▼ YES
              ┌──────────────────────┐    ┌─────────────────────┐
              │   Header Shows:      │    │   Header Shows:     │
              │ "Create Profile"     │    │  Profile Menu       │
              │      Button          │    │  - Avatar           │
              └──────────┬───────────┘    │  - Username         │
                         │                │  - Dropdown Links   │
                         │                └─────────┬───────────┘
                         │                          │
                ┌────────┴─────────┐                │
                │                  │                │
        ┌───────▼──────┐   ┌──────▼────────┐      │
        │ Try Access   │   │ Click Create  │      │
        │ Protected    │   │   Profile     │      │
        │    Page      │   │    Button     │      │
        └───────┬──────┘   └──────┬────────┘      │
                │                 │                │
                │                 ▼                │
                │    ┌─────────────────────┐       │
                └───→│  Profile Prompt     │       │
                     │  - Explanation      │       │
                     │  - Create Button    │       │
                     │  - Go Back Button   │       │
                     └──────────┬──────────┘       │
                                │                  │
                                ▼                  │
                     ┌─────────────────────┐       │
                     │  Create Profile     │       │
                     │       Page          │       │
                     │  - Fill Form        │       │
                     │  - Submit TX        │       │
                     └──────────┬──────────┘       │
                                │                  │
                                ▼                  │
                     ┌─────────────────────┐       │
                     │  Profile Created!   │       │
                     │  → Full Access      │       │
                     └──────────┬──────────┘       │
                                │                  │
                                └──────────────────┘
                                         │
                                         ▼
                            ┌────────────────────────┐
                            │   ACCESS ALL FEATURES  │
                            │                        │
                            │  ✅ Dashboard          │
                            │  ✅ Analytics          │
                            │  ✅ My Licenses        │
                            │  ✅ Transactions       │
                            │  ✅ Mint NFT           │
                            │  ✅ Edit Profile       │
                            └────────────────────────┘
```

## Page Access Matrix

| Page             | Requires Wallet | Requires Profile | Notes                     |
| ---------------- | --------------- | ---------------- | ------------------------- |
| Home             | ❌              | ❌               | Public landing page       |
| Marketplace      | ❌              | ❌               | Browse content            |
| Content Details  | ❌              | ❌               | View specific content     |
| Create Profile   | ✅              | ❌               | Profile creation form     |
| View Profile     | ❌              | ❌               | View any user's profile   |
| Reviews          | ❌              | ❌               | View content reviews      |
| Verification     | ❌              | ❌               | View verification info    |
| **Dashboard**    | ✅              | ✅               | Creator analytics         |
| **Analytics**    | ✅              | ✅               | Detailed metrics          |
| **My Licenses**  | ✅              | ✅               | User's purchased licenses |
| **Transactions** | ✅              | ✅               | Transaction history       |
| **Edit Profile** | ✅              | ✅               | Modify profile data       |
| **Mint NFT**     | ✅              | ✅               | Create content NFTs       |

**Legend:**

- ✅ = Required
- ❌ = Not Required
- **Bold** = Protected by ProfileGuard

## Header States

### State 1: Wallet Not Connected

```
┌────────────────────────────────────────────────────┐
│  ContentChain    [Nav Links...]    [Connect Button] │
└────────────────────────────────────────────────────┘
```

### State 2: Wallet Connected, No Profile

```
┌────────────────────────────────────────────────────────────┐
│  ContentChain  [Nav Links...]  [Create Profile] [Connected] │
└────────────────────────────────────────────────────────────┘
```

### State 3: Wallet Connected, Profile Exists

```
┌────────────────────────────────────────────────────────────┐
│  ContentChain  [Nav Links...]  [👤 Username ▼] [Connected] │
│                                        │                    │
│                                        └─────────┐          │
│                                    ┌─────────────▼───────┐  │
│                                    │ 👤 View Profile     │  │
│                                    │ ⚙️ Settings         │  │
│                                    │ ✨ Mint NFT         │  │
│                                    │ 🏆 Verification     │  │
│                                    └─────────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

## Protected Page Flow

### Scenario A: User WITHOUT Profile Tries to Access Dashboard

```
User → /dashboard
         │
         ▼
  ┌──────────────────┐
  │  ProfileGuard    │
  │  Checks Profile  │
  └────────┬─────────┘
           │
           ▼ NO PROFILE
  ┌──────────────────────────┐
  │                          │
  │   Profile Required       │
  │                          │
  │   [Create Profile Now]   │
  │   [Go Back to Home]      │
  │                          │
  └──────────────────────────┘
```

### Scenario B: User WITH Profile Accesses Dashboard

```
User → /dashboard
         │
         ▼
  ┌──────────────────┐
  │  ProfileGuard    │
  │  Checks Profile  │
  └────────┬─────────┘
           │
           ▼ PROFILE EXISTS
  ┌──────────────────────────┐
  │                          │
  │   Dashboard Page         │
  │   - Your Content         │
  │   - Statistics           │
  │   - Filtered by Address  │
  │                          │
  └──────────────────────────┘
```

## Mobile Menu States

### Mobile Menu - No Profile

```
┌─────────────────────┐
│ Home                │
│ Marketplace         │
│ My Licenses         │
│ Dashboard           │
│ Analytics           │
│ Transactions        │
├─────────────────────┤
│ [Create Profile]    │
├─────────────────────┤
│ [Connect Wallet]    │
└─────────────────────┘
```

### Mobile Menu - With Profile

```
┌─────────────────────┐
│ Home                │
│ Marketplace         │
│ My Licenses         │
│ Dashboard           │
│ Analytics           │
│ Transactions        │
├─────────────────────┤
│ 👤 My Profile       │
│ ⚙️ Settings         │
│ ✨ Mint NFT         │
│ 🏆 Verification     │
├─────────────────────┤
│ [Connected]         │
└─────────────────────┘
```

## Component Interaction Flow

```
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│   App.jsx    │      │  Header.jsx  │      │ProfileGuard  │
│              │      │              │      │   .jsx       │
│  - Routes    │◄────►│  - Profile   │      │              │
│  - Guards    │      │    Menu      │      │ - Check      │
│              │      │  - Create    │      │ - Redirect   │
│              │      │    Button    │      │ - Prompt     │
└──────┬───────┘      └──────┬───────┘      └──────┬───────┘
       │                     │                     │
       │                     │                     │
       ▼                     ▼                     ▼
┌────────────────────────────────────────────────────────┐
│              useUserProfile Hooks                      │
│                                                        │
│  - useProfileExists(address)                          │
│  - useProfileDetails(address)                         │
│  - useCreateProfile()                                 │
│  - useUpdateProfile()                                 │
│                                                        │
│            ▼                                           │
│     UserProfile Contract                               │
│  (0xdd85786AbD93ea475579310340791F6aa0657fA5)         │
└────────────────────────────────────────────────────────┘
```

## Data Flow: Profile Check

```
1. User Connects Wallet
        │
        ▼
2. useAccount() hook provides address
        │
        ▼
3. useProfileExists(address) called
        │
        ▼
4. Contract call: UserProfile.hasProfile(address)
        │
        ├─► Returns: true
        │   └─► Show profile menu
        │       └─► Allow protected pages
        │
        └─► Returns: false
            └─► Show "Create Profile" button
                └─► Redirect protected pages to prompt
```

## Best Practices for Users

### First Time Users

1. ✅ Connect your wallet (MetaMask recommended)
2. ✅ Click "Create Profile" button in header
3. ✅ Fill out profile information
4. ✅ Approve transaction to create profile on-chain
5. ✅ Access all features once profile is created

### Returning Users

1. ✅ Connect your wallet
2. ✅ Your profile loads automatically
3. ✅ Access all features immediately
4. ✅ Use profile menu for quick navigation

### Security Tips

- 🔒 Your profile is stored on Sepolia testnet
- 🔒 Only you can edit your profile
- 🔒 Profile data is public but immutable without your signature
- 🔒 Always verify transaction details before signing

## Troubleshooting

### "Profile Required" message appears

**Solution:** Click "Create Profile Now" and complete the profile form

### Profile menu doesn't show after creating profile

**Solution:** Refresh the page or reconnect your wallet

### Can't access Dashboard/Analytics

**Solution:** Ensure you have created a profile and wallet is connected

### Profile picture doesn't display

**Solution:** Check IPFS gateway is accessible. Image should be uploaded to Pinata.

## Summary

This profile-centric flow ensures:

- ✅ **Clear User Journey:** Users always know what to do next
- ✅ **Data Protection:** Sensitive pages require profiles
- ✅ **Easy Navigation:** Quick access to profile features
- ✅ **Mobile Friendly:** Full functionality on all devices
- ✅ **Intuitive Design:** Visual feedback and helpful prompts
