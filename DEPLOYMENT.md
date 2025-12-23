# 🚀 Deployment Guide

## Deployment ke Production

### 1. Pre-Deployment Checklist

- [ ] All code tested locally
- [ ] Service Worker working offline
- [ ] Notifications functional
- [ ] Install prompts appear
- [ ] Lighthouse score >90
- [ ] No console errors
- [ ] Images optimized
- [ ] HTTPS certificate ready
- [ ] All assets load correctly
- [ ] Cache invalidation strategy ready

### 2. Web Hosting Options

#### Option A: GitHub Pages (FREE)
```bash
# 1. Create GitHub repository
# 2. Push code to gh-pages branch
git branch -b gh-pages
git push origin gh-pages

# 3. Enable GitHub Pages in repo settings
# 4. Access at: https://username.github.io/repo-name

# Note: GitHub Pages uses HTTPS automatically!
```

#### Option B: Netlify (FREE)
```bash
# 1. Login to netlify.com
# 2. Drag & drop folder or connect GitHub
# 3. Automatic deployment on push
# 4. HTTPS included

# Or via CLI:
npm install -g netlify-cli
netlify deploy --prod --dir=.
```

#### Option C: Vercel (FREE)
```bash
# 1. npm install -g vercel
# 2. vercel --prod
# 3. Follow prompts
# 4. HTTPS included
```

#### Option D: Traditional Hosting
- Use cPanel/FTP hosting
- Upload files via FTP
- Install SSL certificate
- Configure .htaccess file

### 3. HTTPS Setup (IMPORTANT!)

Service Workers require HTTPS for security.

**Options:**
1. **Let's Encrypt** (FREE SSL)
   - Works with most hosting
   - Automatic renewal
   - Visit: https://letsencrypt.org

2. **Hosting Provider SSL**
   - Usually included with hosting
   - Check hosting documentation

3. **Cloudflare** (FREE)
   - Change nameservers
   - Automatic SSL
   - Visit: https://www.cloudflare.com

### 4. File Upload via FTP

```
FTP Server: your-domain.com
Username: your-username
Password: your-password

Files to upload:
- All .html files
- All .js files
- style.css
- manifest.json
- .htaccess (if Apache)
- images/ folder
```

### 5. Post-Deployment Testing

```
1. Visit https://your-domain.com
2. Open DevTools (F12)
3. Check Application tab:
   ✅ Service Worker: activated & running
   ✅ Manifest file loads
   ✅ Icons visible
   
4. Test offline:
   - Go to Network tab
   - Check "Offline"
   - Reload page
   - Should work!

5. Test installation:
   - Look for install button/prompt
   - Install to home screen
   - Launch and verify
```

### 6. Cache Management

**Update Cache Version:**
```javascript
// In sw.js, change cache name to force update
const CACHE_NAME = 'pwa-cache-v2'; // Was v1
```

This will:
1. Create new cache
2. Delete old cache on activation
3. Force users to get fresh content

**When to update:**
- Major changes to app
- New features
- Bug fixes
- Performance improvements

### 7. Monitoring & Analytics

**Google Analytics:**
```html
<!-- Add to index.html before </body> -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_ID');
</script>
```

**Sentry (Error Tracking):**
```html
<!-- Add to index.html -->
<script src="https://browser.sentry-cdn.com/7.0.0/bundle.min.js"></script>
<script>
  Sentry.init({
    dsn: "YOUR_SENTRY_DSN",
    environment: "production"
  });
</script>
```

### 8. Configuration by Hosting

#### Apache (.htaccess)
Already included in project!
- Redirects HTTP to HTTPS
- Sets proper cache headers
- Enables compression
- Handles Service Worker

#### Nginx
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL certificate
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    # Serve static files
    location ~ \.(js|css|svg|png|jpg|gif|ico|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "immutable";
    }

    # Service Worker - no cache
    location = /sw.js {
        expires -1;
        add_header Cache-Control "max-age=0, must-revalidate";
        add_header Service-Worker-Allowed "/";
    }

    # HTML files - no cache
    location ~ \.html$ {
        expires -1;
        add_header Cache-Control "max-age=0, must-revalidate";
    }

    # SPA routing - redirect to index.html
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

#### Firebase Hosting
```bash
# 1. npm install -g firebase-tools
# 2. firebase init
# 3. firebase deploy

# firebase.json
{
  "hosting": {
    "public": ".",
    "ignore": ["firebase.json", ".git"],
    "headers": [
      {
        "source": "/sw.js",
        "headers": [{
          "key": "Cache-Control",
          "value": "max-age=0"
        }]
      }
    ]
  }
}
```

### 9. Troubleshooting Deployment

**Service Worker not activating:**
- Check HTTPS is enabled
- Verify sw.js file location
- Check Service-Worker-Allowed header
- Clear browser cache completely

**App works locally but not deployed:**
- Check all file paths (use relative paths!)
- Verify manifest.json loads
- Check CORS headers
- Verify icons accessible

**Old version showing:**
- Clear browser cache
- Check cache headers
- Increment CACHE_NAME
- Use hard refresh (Ctrl+Shift+R)

### 10. Continuous Deployment

**GitHub Actions:**
```yaml
# .github/workflows/deploy.yml
name: Deploy PWA
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Netlify
        run: npx netlify-cli deploy --prod
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

### 11. Performance Optimization

**Minify CSS & JS:**
```bash
# Using terser for JS
npm install -g terser
terser app.js -o app.min.js -c -m

# Using csso for CSS
npm install -g csso-cli
csso style.css -o style.min.css
```

Then update HTML to use minified files.

**Image Optimization:**
```bash
# Using ImageOptim or similar
# Reduce icon file sizes
# Use SVG for icons (already doing this!)
```

### 12. Security Headers

Add to `.htaccess` or server config:
```apache
# Security headers
Header set X-Content-Type-Options "nosniff"
Header set X-Frame-Options "DENY"
Header set X-XSS-Protection "1; mode=block"
Header set Referrer-Policy "strict-origin-when-cross-origin"
```

## 📊 Production Checklist

- [ ] HTTPS enabled
- [ ] Service Worker active
- [ ] Manifest loads correctly
- [ ] Icons display
- [ ] Cache strategy working
- [ ] Offline page shows when needed
- [ ] Notifications functional
- [ ] Install button/prompt working
- [ ] Responsive on mobile
- [ ] Fast load time
- [ ] Lighthouse >90
- [ ] No console errors
- [ ] Analytics set up
- [ ] Error tracking set up
- [ ] Backup strategy in place

## 🔗 Useful Links

- [HTTPS Checker](https://www.ssllabs.com/ssltest/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [PWA Builder](https://www.pwabuilder.com/)
- [WebPageTest](https://www.webpagetest.org/)

---

**Ready to launch! 🎉**

Last Updated: 2025
