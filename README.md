# AI Fashion Recommendation Board

A comprehensive MERN stack application that provides AI-powered fashion recommendations tailored to users' body types, occasions, and style preferences.

## 🌟 Features

### Core Features
- **AI-Powered Recommendations**: Get personalized outfit suggestions using OpenAI GPT-4
- **Photo Analysis**: Upload photos for body type and skin tone analysis
- **User Profiles**: Detailed profile setup with style preferences
- **Save & Share**: Save favorite looks and share with the community
- **Explore Gallery**: Browse and discover trending styles from other users

### Premium Features
- **Unlimited Recommendations**: No daily limits for premium users
- **Detailed Styling Tips**: Advanced AI recommendations with accessories and brands
- **Priority Support**: Enhanced customer support
- **Advanced Analytics**: Detailed style insights and trends

### Admin Features
- **User Management**: Manage user accounts and subscriptions
- **Content Moderation**: Approve/reject public recommendations
- **Outfit Library**: Manage outfit database for AI recommendations
- **Analytics Dashboard**: Track platform usage and trends

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **OpenAI API** for AI recommendations
- **Stripe** for payment processing
- **Cloudinary** for image storage
- **Passport.js** for Google OAuth

### Frontend
- **React 18** with functional components
- **React Router** for navigation
- **React Query** for data fetching
- **Tailwind CSS** for styling
- **Heroicons** for icons
- **React Hot Toast** for notifications

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- OpenAI API key
- Stripe account (for payments)
- Cloudinary account (for image storage)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-fashion-board
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Environment Setup**
   
   Create a `.env` file in the root directory:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/ai-fashion-board
   
   # JWT Secret
   JWT_SECRET=your_jwt_secret_key_here
   
   # Google OAuth
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   
   # Cloudinary
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   
   # OpenAI API
   OPENAI_API_KEY=your_openai_api_key
   
   # Stripe Payment
   STRIPE_SECRET_KEY=your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   
   # App Settings
   NODE_ENV=development
   PORT=5000
   CLIENT_URL=http://localhost:3000
   ```

   Create a `.env` file in the `client` directory:
   ```env
   REACT_APP_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   ```

5. **Start the development servers**
   
   Backend (from root directory):
   ```bash
   npm run dev
   ```
   
   Frontend (in a new terminal):
   ```bash
   cd client
   npm start
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📁 Project Structure

```
ai-fashion-board/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   └── ...
│   └── package.json
├── models/                 # MongoDB models
├── routes/                 # Express routes
├── middleware/             # Custom middleware
├── server.js              # Express server
├── package.json
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/google` - Google OAuth login
- `GET /api/auth/me` - Get current user

### Recommendations
- `POST /api/recommendations/generate` - Generate AI recommendations
- `GET /api/recommendations/history` - Get user's recommendation history
- `GET /api/recommendations/:id` - Get specific recommendation
- `POST /api/recommendations/:id/regenerate` - Regenerate recommendation

### Users
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/avatar` - Upload user avatar
- `GET /api/users/saved-outfits` - Get saved outfits
- `POST /api/users/save-outfit/:id` - Save outfit

### Explore
- `GET /api/explore` - Get public recommendations
- `GET /api/explore/search` - Search recommendations
- `POST /api/explore/:id/like` - Like recommendation
- `GET /api/explore/trending` - Get trending recommendations

### Payment
- `POST /api/payment/create-checkout-session` - Create Stripe checkout
- `POST /api/payment/webhook` - Stripe webhook handler
- `GET /api/payment/subscription-status` - Get subscription status

### Admin
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/users` - Manage users
- `GET /api/admin/recommendations/pending` - Pending approvals
- `PUT /api/admin/recommendations/:id/approve` - Approve/reject recommendation

## 🎨 Design System

The application uses a custom design system built with Tailwind CSS:

### Colors
- **Primary**: Pink/Rose tones (#ec4899)
- **Secondary**: Blue tones (#0ea5e9)
- **Accent**: Yellow/Orange for premium features

### Components
- Custom button styles (btn-primary, btn-secondary, btn-outline)
- Card components with consistent styling
- Form inputs with focus states
- Loading animations and transitions

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS protection
- Helmet.js for security headers

## 💳 Payment Integration

- Stripe integration for premium subscriptions
- Webhook handling for subscription events
- Secure payment processing
- Subscription management

## 🤖 AI Integration

- OpenAI GPT-4 for outfit recommendations
- Structured prompts for consistent results
- Fallback recommendations for reliability
- Photo analysis capabilities (planned)

## 📱 Responsive Design

- Mobile-first approach
- Responsive navigation
- Touch-friendly interfaces
- Progressive Web App features

## 🚀 Deployment

### Production Build
```bash
# Build frontend
cd client
npm run build
cd ..

# Start production server
npm start
```

### Environment Variables for Production
- Set `NODE_ENV=production`
- Use production MongoDB URI
- Configure production Stripe keys
- Set secure JWT secret

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email support@aifashionboard.com or create an issue in the repository.

## 🔮 Future Enhancements

- Mobile app development
- Advanced photo analysis with computer vision
- Social features and user following
- Integration with fashion retailers
- AR/VR try-on features
- Multi-language support
