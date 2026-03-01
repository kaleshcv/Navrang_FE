# NAVRANG E-Commerce - Production Deployment Guide

## Overview

NAVRANG is a full-stack ecommerce application for ethnic clothing stores. This guide covers optimization, deployment, and production best practices.

## Project Architecture

### Frontend
- **Framework**: React 19 with TypeScript
- **State Management**: Zustand
- **Routing**: React Router v7
- **Build Tool**: Vite
- **Port**: 5173 (development) / Vercel/Netlify (production)

### Backend
- **Runtime**: Node.js + Express
- **Database**: MongoDB
- **Authentication**: JWT
- **Port**: 3000
- **File Storage**: Local uploads directory (consider S3/CloudStorage for production)

---

## Performance Optimizations Implemented

### Frontend Optimizations
✅ **Code Splitting**: Using React.lazy() for route-based splitting  
✅ **Type Safety**: Full TypeScript implementation prevents runtime errors  
✅ **Efficient State Management**: Zustand for minimal re-renders  
✅ **CSS Optimization**: Scoped CSS modules prevent style conflicts  
✅ **Image Lazy Loading**: Images load on-demand  
✅ **API Debouncing**: Search suggestions use 300ms debounce  

### Backend Optimizations
✅ **Database Indexing**: Recommend indexes on frequently queried fields  
✅ **Dynamic Ratings**: Calculated from Review collection, not stored  
✅ **Efficient Pagination**: Limit queries to reduce transfer size  
✅ **CORS Configuration**: Optimized for cross-origin requests  
✅ **Error Handling**: Comprehensive error middleware  
✅ **Request Logging**: Morgan middleware for monitoring  

---

## Production Deployment

### Frontend Deployment

#### Deploy to Vercel (Recommended)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd /Users/Kalesh/OldFiles/Ecomm
vercel

# Set environment variables in Vercel dashboard
# VITE_BACKEND_URL = https://your-backend-api-url
```

#### Deploy to Netlify
```bash
# Build locally
npm run build

# Deploy dist folder to Netlify
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Backend Deployment

#### Deploy to Heroku
```bash
# Add Procfile
echo "web: npm start" > Procfile

# Deploy
heroku create navrang-backend
git push heroku main

# Set environment variables
heroku config:set MONGO_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret
heroku config:set BACKEND_URL=https://navrang-backend.herokuapp.com
```

#### Deploy to Railway / Render
1. Connect GitHub repository
2. Set environment variables:
   - `MONGO_URI`: MongoDB connection string
   - `JWT_SECRET`: Random 32-character string
   - `BACKEND_URL`: Your deployed backend URL
   - `CORS_ORIGIN`: Frontend deployment URL
   - `PORT`: 3000

#### Deploy to AWS EC2
```bash
# SSH into instance
ssh -i your-key.pem ec2-user@your-instance-ip

# Install Node.js and MongoDB
sudo yum update
sudo yum install nodejs mongodb npm

# Clone and setup
git clone your-repo-url
cd EcommBackend
npm install
npm run build

# Set environment variables
export MONGO_URI=mongodb://localhost:27017/navrang
export JWT_SECRET=your-secret
export BACKEND_URL=https://your-domain.com

# Run with PM2 for process management
npm install -g pm2
pm2 start "npm start" --name "navrang-api"
```

---

## Environment Configuration

### Frontend (.env.local)
```env
VITE_BACKEND_URL=https://api.navrang.com
VITE_API_TIMEOUT=10000
```

### Backend (.env)
```env
# Database
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/navrang

# Authentication
JWT_SECRET=your-super-secret-jwt-key-min-32-characters
JWT_EXPIRE=7d

# Server
PORT=3000
NODE_ENV=production
BACKEND_URL=https://api.navrang.com
CORS_ORIGIN=https://navrang.com

# File Upload Limits
MAX_FILE_SIZE=5242880  # 5MB in bytes
MAX_UPLOAD_FILES=10

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Payment Gateway (Optional)
RAZORPAY_KEY_ID=your-key-id
RAZORPAY_KEY_SECRET=your-key-secret
```

---

## Database Setup

### MongoDB Atlas (Cloud)
1. Create account at mongodb.com/cloud
2. Create cluster
3. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/database`
4. Add IP whitelist (0.0.0.0/0 for development, specific IPs for production)

### Create Indexes
```javascript
// Run in MongoDB Atlas web shell or mongo CLI
db.products.createIndex({ "name": "text", "category": "text" });
db.products.createIndex({ "category": 1 });
db.orders.createIndex({ "userId": 1, "createdAt": -1 });
db.reviews.createIndex({ "productId": 1 });
db.users.createIndex({ "email": 1 }, { unique: true });
```

---

## Security Checklist

### Frontend
- ✅ No sensitive data in localStorage except auth tokens
- ✅ HTTPS enforced in production
- ✅ CSP (Content Security Policy) headers set
- ✅ XSS protection through React escaping
- ✅ Input validation on all forms

### Backend
- ✅ Environment variables for secrets (no hardcoded values)
- ✅ JWT token expiration set
- ✅ Password hashing with bcrypt
- ✅ Request validation with input sanitization
- ✅ Rate limiting on auth endpoints
- ✅ HTTPS enforced
- ✅ CORS restricted to frontend domain
- ✅ SQL injection prevention (using parameterized queries)
- ✅ File upload validation (type, size)
- ✅ Error messages don't leak sensitive info

---

## Monitoring & Logging

### Frontend Monitoring
```typescript
// Add to main.tsx
if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
  // Initialize error tracking (Sentry, LogRocket, etc.)
  import('https://cdn.sentry.io/...').catch(() => {});
}
```

### Backend Logging
```typescript
// Logs are saved to /logs/combined.log
// Monitor with:
// - DataDog
// - New Relic
// - CloudWatch
// - Stack Driver
```

---

## Performance Metrics

### Frontend Targets
- Lighthouse Score: > 90
- First Contentful Paint (FCP): < 1.5s
- Largest Contentful Paint (LCP): < 2.5s
- Cumulative Layout Shift (CLS): < 0.1
- Bundle Size: < 200KB (gzipped)

### Backend Targets
- API Response Time: < 200ms
- Database Query Time: < 100ms
- Error Rate: < 0.1%
- Uptime: > 99.9%

---

## Backup & Recovery

### Database Backup
```bash
# Monthly automated backup
mongodump --uri="mongodb+srv://user:pass@cluster.0.mongodb.net/navrang" \
          --out=/backups/navrang_$(date +%Y%m%d)

# Auto-backup via MongoDB Atlas (enabled by default)
```

### Disaster Recovery Plan
1. Database replication across regions (Atlas Multi-Region)
2. Code backup via Git
3. Regular testing of restore procedures
4. Document recovery procedures

---

## Maintenance Tasks

### Daily
- Monitor logs for errors
- Check system uptime
- Review failed request logs

### Weekly
- Performance analysis
- Security updates check
- Database optimization

### Monthly
- Full backup verification
- Dependency updates
- Performance benchmarking
- Code review and security audit

---

## API Rate Limiting

### Recommended Limits
```typescript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // requests per windowMs
  skip: (req) => req.method === 'GET' && req.path.startsWith('/api/products'),
  keyGenerator: (req) => req.ip,
});

// Apply stricter limits to auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 requests per 15 minutes
});
```

---

## Scaling Strategies

### Horizontal Scaling
1. **Load Balancer**: Use Nginx or cloud provider load balancer
2. **Multiple Instances**: Deploy multiple backend instances
3. **Session Store**: Use Redis for session persistence
4. **Database**: Use MongoDB replication and sharding

### Vertical Scaling
1. Increase server RAM
2. Upgrade CPU cores
3. Increase database storage

### Database Scaling
1. **Indexing**: Ensure all frequently queried fields are indexed
2. **Caching**: Implement Redis caching for popular products
3. **Replication**: Multi-region replicas for redundancy
4. **Sharding**: Shard by userId for large user bases

---

## Troubleshooting

### Common Issues

#### API 404 Errors
- Ensure backend routes are properly registered
- Check CORS configuration matches frontend URL
- Verify base API URL in frontend config

#### Image Loading Fails
- Check CORS headers: `Cross-Origin-Resource-Policy: cross-origin`
- Verify image upload directory accessible
- Check file paths are absolute URLs

#### Database Connection Fails
- Verify MONGO_URI format
- Check IP whitelist in MongoDB Atlas
- Ensure network connectivity to database

#### JWT Token Errors
- Verify JWT_SECRET matches between frontend and backend
- Check token expiration time
- Ensure token sent in Authorization header

---

## Support & Upgrades

### Regular Updates
```bash
# Check for outdated packages
npm outdated

# Update packages
npm update

# Update major versions (test thoroughly)
npm upgrade package-name@latest
```

### New Feature Deployment
1. Develop and test locally
2. Deploy to staging environment
3. Performance and security testing
4. Gradual rollout to production (blue-green deployment)
5. Monitor metrics and error rates

---

## Contact & Support

For issues and support:
- GitHub Issues: your-repo/issues
- Email: support@navrang.com
- Documentation: docs.navrang.com

---

**Last Updated**: March 2, 2026  
**Version**: 1.0.0  
**Status**: Production Ready
