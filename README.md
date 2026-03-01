# NAVRANG - Ecommerce Clothing Store

A modern, fully-featured ecommerce clothing store built with React, TypeScript, and Vite. Inspired by the design and features of navrang.com.

## 🎯 Features

### 1. **Landing Page**
- Hero section with promotional banner
- Featured products showcase
- Category browsing
- Best sellers section
- Promotional offers
- Customer testimonials
- Newsletter subscription
- Social media links

### 2. **Shop Page**
- Product listing with grid layout
- Advanced filtering by:
  - Category
  - Price range
  - Color
  - Material
  - Rating
- Sorting options:
  - Featured
  - Newest
  - Price (Low to High)
  - Price (High to Low)
  - Rating
- Search functionality
- Responsive design

### 3. **Product Detail Page**
- Multiple product images with gallery
- Product specifications (Material, Color, etc.)
- Size and color selection
- Quantity selector
- Discount badges and pricing
- Customer ratings and reviews
- Related products
- Add to cart and wishlist functionality

### 4. **Cart Page**
- View all cart items
- Update quantities
- Remove items
- Order summary with:
  - Subtotal
  - Shipping cost (free over ₹500)
  - Tax calculation
  - Total amount
- Apply coupon code
- Proceed to checkout

### 5. **Checkout Page**
- Multi-step checkout process:
  - Step 1: Shipping Address
  - Step 2: Shipping Method
  - Step 3: Payment
- Form validation
- Order summary sidebar
- Progress indicator
- Multiple shipping options

### 6. **Payment Page**
- Multiple payment methods:
  - Credit/Debit Card
  - UPI
  - Net Banking
  - Cash on Delivery
- Card payment form with validation
- Order confirmation page
- Order tracking information

### 7. **Additional Features**
- Wishlist functionality
- Search products
- Responsive header with sticky navigation
- Footer with useful links and contact info
- State management with Zustand
- Smooth transitions and animations

## 🛠 Tech Stack

- **Frontend Framework**: React 19
- **Language**: TypeScript
- **Build Tool**: Vite
- **Routing**: React Router DOM v7
- **State Management**: Zustand
- **Styling**: CSS3 with custom properties
- **HTTP Client**: Axios (for future API integration)

## 📦 Installation & Running

1. **Navigate to the project directory:**
   ```bash
   cd path/to/Ecomm
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser and navigate to:**
   ```
   http://localhost:5173
   ```

## 🏗 Project Structure

```
src/
├── components/          # Reusable components
│   ├── Header.tsx      # Navigation header
│   ├── Header.css
│   ├── Footer.tsx      # Footer
│   ├── Footer.css
│   ├── ProductCard.tsx # Product card component
│   └── ProductCard.css
├── pages/              # Page components
│   ├── Landing.tsx     # Home page
│   ├── Landing.css
│   ├── Shop.tsx        # Product listing
│   ├── Shop.css
│   ├── ProductDetail.tsx
│   ├── ProductDetail.css
│   ├── Cart.tsx
│   ├── Cart.css
│   ├── Checkout.tsx
│   ├── Checkout.css
│   ├── Payment.tsx
│   └── Payment.css
├── store/              # Zustand store
│   └── cartStore.ts   # Cart state management
├── data/               # Sample data
│   └── products.ts    # Product catalog
├── types/              # TypeScript types
│   └── index.ts       # Type definitions
├── styles/             # Global styles
│   └── index.css
├── App.tsx             # Main app with routing
└── main.tsx            # Entry point
```

## 🎨 Customization

### Adding Products
Edit `src/data/products.ts` to add more products to the store. Each product should follow this structure:
```typescript
{
  id: '1',
  name: 'Product Name',
  category: 'category-id',
  price: 899,
  originalPrice: 1299,
  image: 'image-url',
  images: ['image1', 'image2'],
  description: 'Product description',
  material: 'Material type',
  color: 'Color name',
  discount: 31,
  rating: 4.5,
  reviews: 128,
  stock: 15,
  isSoldOut: false,
}
```

### Changing Colors
Update CSS custom properties in `src/index.css`:
```css
:root {
  --primary-color: #d4a574;
  --primary-dark: #a67c52;
  --primary-light: #e8c9ac;
  --text-color: #333;
  --text-light: #666;
  --border-color: #ddd;
  --bg-light: #f9f9f9;
  --success-color: #27ae60;
  --error-color: #e74c3c;
  --warning-color: #f39c12;
}
```

### Updating Images
Replace sample image URLs in `src/data/products.ts` with your own product images.

## 📱 Responsive Design

The application is fully responsive with breakpoints for:
- **Desktop**: ≥1200px
- **Tablet**: 768px - 1199px
- **Mobile**: <768px

## 🛒 Features Breakdown

### Cart Management
- Add products to cart with size and color selection
- Update item quantities
- Remove items
- Real-time cart total calculation
- Free shipping over ₹500

### Checkout Flow
- Multi-step process with progress indicator
- Address validation
- Multiple shipping methods
- Shipping cost calculation

### Payment Options
- Credit/Debit Card
- UPI payments
- Net Banking
- Cash on Delivery (COD)

### Product Features
- Advanced search across product name, category, and description
- Category-based filtering
- Price range filtering
- Product comparison features
- Wishlist functionality
- Customer ratings and reviews

## 🔒 Security Features

- Type-safe with TypeScript
- Input validation on all forms
- Secure payment form structure
- HTTPS ready
- XSS protection through React
- No sensitive data stored locally (except cart)

## 📝 Scripts

```bash
# Start development server with HMR
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## 🚀 Deployment

To build for production:
```bash
npm run build
```

The optimized build files will be in the `dist/` directory, ready for deployment to any static hosting service.

### Deploy to Vercel:
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify:
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

## 🎓 Key Technologies

- **React 19**: Latest React with modern hooks and features
- **React Router v7**: Client-side routing and navigation
- **Zustand**: Lightweight state management
- **TypeScript**: Type-safe JavaScript
- **Vite**: Lightning-fast build tool
- **CSS3**: Modern styling with CSS variables

## 📦 Sample Products

The store includes 12 sample products in various categories:
- Kurti with pant & dupatta sets (3 colors)
- Mul Cotton Anarkali
- Mul Cotton Flared Anarkali
- Cotton Co-ord Sets
- Premium Side Open Kurti
- Aari Work Kurti
- Classic Cotton Dupatta
- Lounge Wear Set
- Bottom Wear Pants
- Umbrella Kurti

## 🎯 Future Enhancements

- [ ] Backend API integration
- [ ] User authentication and accounts
- [ ] Order history and tracking
- [ ] Product reviews and ratings (user submissions)
- [ ] Wishlist persistence (database)
- [ ] Admin dashboard for product management
- [ ] Email notifications
- [ ] Multi-language support (i18n)
- [ ] Real payment gateway integration
- [ ] Inventory management
- [ ] Advanced product filters
- [ ] Product recommendations
- [ ] View product images/reviews from other customers

## 🤝 Contributing

This is a sample ecommerce application created for educational purposes. Feel free to use it as a foundation for your own projects.

## 📄 License

This project is available for educational and commercial use.

---

**Created with ❤️ for building modern ecommerce experiences**

**Project started**: February 2026
**Stack**: React 19 + TypeScript + Vite
