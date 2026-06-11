# Furniture Frontend

Premium React-based e-commerce frontend for furniture collection.

## Features

✨ **Premium  Design**
- Dark mode with gold/white accents
- Smooth animations and transitions
- Responsive design for all devices

🛍️ **E-commerce Features**
- Product catalog with filtering
- Shopping cart functionality
- Secure checkout
- Order management

💬 **Customer Support**
- Live chat widget
- Contact form
- Newsletter subscription

🔐 **Authentication**
- User registration and login
- Profile management
- Order history

🎨 **Admin Integration**
- Real-time product updates
- Admin panel synchronization
- Order notifications

📱 **Responsive**
- Mobile, tablet, and desktop support
- Touch-friendly interface

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
frontend/
├── public/              # Static files
├── src/
│   ├── assets/         # Images and styles
│   ├── components/     # Reusable components
│   ├── pages/          # Page components
│   ├── context/        # React Context (Cart, Auth)
│   ├── services/       # API services
│   ├── utils/          # Utility functions
│   ├── hooks/          # Custom hooks
│   ├── routes/         # Route configuration
│   ├── App.jsx         # Main app component
│   └── index.jsx       # Entry point
├── vite.config.js      # Vite configuration
└── package.json        # Dependencies
```

## Environment Variables

Create a `.env.local` file:

```
VITE_API_URL=http://localhost:5000/api
VITE_BACKEND_URL=http://localhost:5000
```

## Backend Integration

The frontend connects to the backend API at `http://localhost:5000/api`.

**Required Backend Endpoints:**

- `GET /api/products` - Fetch all products
- `GET /api/products/:id` - Get product details
- `POST /api/orders` - Create order
- `POST /api/emails/order-confirmation` - Send order email to sbuddies4@gmail.com
- `GET /api/users/profile` - User profile
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

## Key Components

### Header
- Navigation menu with logo
- Shopping cart badge
- Mobile responsive hamburger menu

### ProductCard
- Image gallery with zoom effect
- Product info display
- Add to cart button with hover effects

### Cart
- Add/remove items
- Quantity adjustments
- Order summary with totals

### Checkout
- Shipping information form
- Payment details input
- Order summary display

### ChatWidget
- Floating chat button
- Message history
- Mobile responsive

## Styling

All components use CSS variables for theming:

- Primary Dark: `#0f0f0f`
- Accent Gold: `#d4af37`
- Text Light: `#f5f5f5`

Custom animations and transitions provide smooth, feel.

## API Service

The `api.js` service handles all backend communication:

```javascript
import { productAPI, orderAPI, userAPI } from './services/api'

// Fetch products
const products = await productAPI.getAll()

// Create order
const order = await orderAPI.create(orderData)

// User login
const user = await userAPI.login(credentials)
```

## Context API

**CartContext** - Manages shopping cart state
**AuthContext** - Manages user authentication

## Hooks

**useFetchProducts** - Fetch products with loading state

## Email Notifications

Orders automatically send email notifications to `sbuddies4@gmail.com` via backend email service.

## SEO Optimization

- Meta tags and descriptions
- Open Graph (OG) tags
- Structured data for products
- SEO utility functions included

## Development

```bash
# Format code
npm run lint

# Development server with hot reload
npm run dev
```

## Production Build

```bash
npm run build
```

Generated files in `dist/` folder ready for deployment.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT
