# Split - Fintech Expense Management App

A modern, full-stack fintech application built with Next.js for smart expense management and expense splitting.

## 🚀 Features

### Authentication & Onboarding
- **User Registration & Login**: Secure authentication with form validation
- **Multi-step Onboarding**: Guided setup process for new users
- **Financial Profile Setup**: Income, expenses, goals, and risk tolerance assessment

### Banking Integration
- **Plaid Integration**: Connect bank accounts securely (stubs included)
- **Account Management**: View balances and transaction history
- **Real-time Sync**: Automatic transaction categorization and updates

### Expense Management
- **Expense Tracking**: Monitor spending across categories
- **Group Expenses**: Split bills with friends, roommates, or family
- **Budget Management**: Set and track spending limits
- **Smart Categorization**: Automatic expense categorization

### Dashboard & Analytics
- **Financial Overview**: Real-time balance and spending insights
- **Transaction History**: Detailed view of all financial activity
- **Visual Analytics**: Charts and graphs for financial trends

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Forms**: React Hook Form with Zod validation
- **Icons**: Lucide React
- **Banking**: Plaid API integration (stubs included)
- **State Management**: React hooks and context
- **Build Tool**: Next.js App Router

## 📁 Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Main dashboard
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # Reusable components
│   ├── auth/              # Authentication components
│   ├── onboarding/        # Onboarding flow components
│   ├── plaid/             # Plaid integration components
│   └── ui/                # Base UI components
└── lib/                   # Utilities and services
    ├── plaid.ts           # Plaid API service
    ├── types.ts           # TypeScript interfaces
    ├── utils.ts           # Utility functions
    └── validations.ts     # Zod validation schemas
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (recommended: 20+)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd split-fintech
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Add your Plaid credentials:
   ```env
   PLAID_CLIENT_ID=your_plaid_client_id
   PLAID_SECRET=your_plaid_secret
   PLAID_ENV=sandbox
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Configuration

### Plaid Setup

1. **Create a Plaid account** at [plaid.com](https://plaid.com)
2. **Get your API credentials** from the Plaid dashboard
3. **Update environment variables** with your credentials
4. **Replace stubs** in `src/lib/plaid.ts` with actual API calls

### Environment Variables

```env
# Plaid Configuration
PLAID_CLIENT_ID=your_client_id
PLAID_SECRET=your_secret_key
PLAID_ENV=sandbox

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

## 📱 Usage

### Authentication Flow

1. **Sign Up**: Create a new account with email and password
2. **Onboarding**: Complete the 3-step financial profile setup
3. **Bank Connection**: Connect your bank accounts via Plaid
4. **Dashboard**: Access your financial overview and tools

### Key Features

- **Switch between Login/Signup**: Toggle between authentication modes
- **Multi-step Onboarding**: Complete profile setup step by step
- **Bank Integration**: Connect multiple bank accounts securely
- **Dashboard Navigation**: Use tabs to navigate between different views

## 🔒 Security Features

- **Form Validation**: Client and server-side validation with Zod
- **Secure Authentication**: Password hashing and secure session management
- **Plaid Security**: Bank-level security for financial data
- **Input Sanitization**: Protection against XSS and injection attacks

## 🧪 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript type checking
```

### Code Quality

- **TypeScript**: Full type safety across the application
- **ESLint**: Code linting and formatting
- **Prettier**: Consistent code formatting
- **Component Architecture**: Reusable, modular components

## 🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub**
2. **Connect repository** to Vercel
3. **Set environment variables** in Vercel dashboard
4. **Deploy automatically** on push to main branch

### Other Platforms

- **Netlify**: Compatible with Next.js
- **Railway**: Easy deployment with environment variable support
- **AWS/GCP**: Use Docker containers for deployment

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check this README and code comments
- **Issues**: Report bugs via GitHub Issues
- **Discussions**: Use GitHub Discussions for questions

## 🔮 Roadmap

- [ ] **Real-time Notifications**: Push notifications for transactions
- [ ] **Mobile App**: React Native companion app
- [ ] **Advanced Analytics**: Machine learning insights
- [ ] **Multi-currency Support**: International expense tracking
- [ ] **API Documentation**: OpenAPI/Swagger specs
- [ ] **Webhook Support**: Real-time bank updates
- [ ] **Export Features**: PDF reports and CSV downloads

---

Built with ❤️ using Next.js and modern web technologies.
