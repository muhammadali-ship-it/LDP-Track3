import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { storage } from "./storage";
import { insertUserSchema, insertPortalSchema, insertUserPortalAccessSchema } from "@shared/schema";
import { z } from "zod";

// Configure Google OAuth Strategy
const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_OAUTH_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_OAUTH_CLIENT_SECRET;

if (googleClientId && googleClientSecret) {
  // Use static production URL for OAuth callback to avoid redirect_uri_mismatch errors
  const getCallbackURL = () => {
    // Always use the production URL for OAuth to maintain consistency
    // This eliminates redirect_uri_mismatch errors caused by changing development domains
    return 'https://voyagerldp.replit.app/api/auth/google/callback';
  };

  passport.use(new GoogleStrategy({
    clientID: googleClientId,
    clientSecret: googleClientSecret,
    callbackURL: getCallbackURL()
  }, async (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails?.[0]?.value || "";
    
    // Check if user is from allowed domain
    if (!email.endsWith('@ldplogistic.com')) {
      return done(null, false, { message: 'Access restricted to @ldplogistic.com domain only' });
    }
    
    // Check if user exists in database by email first
    let user = await storage.getUserByEmail(email);
    
    if (user) {
      // User exists - check their status
      if (user.status === 'disabled') {
        console.log(`Login blocked for disabled user: ${email}`);
        return done(null, false, { message: 'disabled' });
      }
      if (user.status === 'pending') {
        console.log(`Login blocked for pending user: ${email}`);
        return done(null, false, { message: 'pending' });
      }
      
      // Update Google ID if needed
      if (user && (!user.googleId || user.googleId !== profile.id)) {
        user = await storage.updateUser(user.id, {
          googleId: profile.id,
          avatar: profile.photos?.[0]?.value || user.avatar,
        });
      }
      
      // Special check for kundan@ldplogistic.com to ensure admin role
      if (user && user.email === 'kundan@ldplogistic.com' && user.role !== 'admin') {
        console.log(`Updating ${user.email} to admin role`);
        user = await storage.updateUser(user.id, { role: 'admin' });
      }
      
      if (user) {
        console.log(`User ${user.email} logged in with role: ${user.role}, status: ${user.status}`);
      }
      return done(null, user);
      
    } else {
      // New user - must be created by admin first
      // Only auto-create for kundan@ldplogistic.com
      if (email === 'kundan@ldplogistic.com') {
        const newUser = await storage.createUser({
          googleId: profile.id,
          email: email,
          name: profile.displayName || "",
          avatar: profile.photos?.[0]?.value || "",
          role: 'admin',
          status: 'active'
        });
        console.log(`Admin account auto-created for ${email}`);
        return done(null, newUser);
      }
      
      // For all other users, they must be added by admin first
      console.log(`Login blocked for unregistered user: ${email}`);
      return done(null, false, { 
        message: 'not_registered' 
      });
    }
  } catch (error) {
    console.error('OAuth error:', error);
    return done(error, undefined);
  }
  }));
} else {
  console.warn("Google OAuth credentials not found. Google login will be disabled.");
}

passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await storage.getUser(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Middleware for authentication
const requireAuth = (req: any, res: any, next: any) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
};

const requireAdmin = (req: any, res: any, next: any) => {
  if (!req.isAuthenticated() || req.user.role !== 'admin') {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  app.use(session({
    secret: process.env.SESSION_SECRET || 'secure-gateway-secret-2025',
    resave: true, // Force session save
    saveUninitialized: true, // Save uninitialized sessions
    cookie: {
      secure: false, // Allow cookies over HTTP in development
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: 'lax', // Allow cookies on OAuth redirects
      path: '/', // Cookie available on all paths
      domain: undefined // Let browser handle domain
    },
    name: 'securegateway.sid' // Custom session cookie name
  }));

  app.use(passport.initialize());
  app.use(passport.session());

  // Test authentication route (for development)
  app.get('/api/auth/test', async (req: any, res) => {
    try {
      // Create or get test user with Muhammad Ali's email
      let testUser = await storage.getUserByEmail('muhammad.ali@ldplogistic.com');
      
      if (!testUser) {
        // Create test user if doesn't exist
        await storage.createUser({
          email: 'muhammad.ali@ldplogistic.com',
          name: 'Muhammad Ali',
          googleId: 'test-google-id-456',
          avatar: 'https://ui-avatars.com/api/?name=Muhammad+Ali&background=0D8ABC&color=fff',
          role: 'admin' // Give admin access for testing
        });
        // Fetch the created user
        testUser = await storage.getUserByEmail('muhammad.ali@ldplogistic.com');
      }
      
      if (!testUser) {
        return res.status(500).json({ message: 'Failed to create test user' });
      }
      
      // Log in the test user - ensure user object has all required properties
      const userForSession = {
        id: testUser.id,
        email: testUser.email,
        name: testUser.name,
        googleId: testUser.googleId,
        avatar: testUser.avatar,
        role: testUser.role,
        status: testUser.status,
        terminal49Url: testUser.terminal49Url,
        createdAt: testUser.createdAt,
        updatedAt: testUser.updatedAt
      };
      
      req.logIn(userForSession, (err: any) => {
        if (err) {
          console.error('Test login error:', err);
          return res.status(500).json({ message: 'Failed to create test session' });
        }
        
        // Save session
        req.session.save(async (saveErr: any) => {
          if (saveErr) {
            console.error('Session save error:', saveErr);
            return res.status(500).json({ message: 'Failed to save session' });
          }
          
          // Log the test access
          storage.logActivity({
            userId: testUser!.id,
            userName: testUser!.name,
            action: 'test_login',
            portalId: null,
            portalName: null,
            ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown',
            userAgent: req.headers['user-agent'] || 'Unknown',
            metadata: JSON.stringify({ testAccess: true })
          }).catch(console.error);
          
          console.log('Test user logged in:', testUser!.email);
          res.redirect('/dashboard');
        });
      });
    } catch (error) {
      console.error('Test auth error:', error);
      res.status(500).json({ message: 'Test authentication failed' });
    }
  });

  // Auth routes
  if (googleClientId && googleClientSecret) {
    app.get('/api/auth/google', 
      passport.authenticate('google', { scope: ['profile', 'email'] })
    );

    app.get('/api/auth/google/callback', (req, res, next) => {
      passport.authenticate('google', (err: any, user: any, info: any) => {
        if (err) {
          console.error('Authentication error:', err);
          return res.redirect('/?error=auth_error');
        }
        
        if (!user) {
          // Handle different failure reasons
          const errorMessage = info?.message || 'not_registered';
          console.log(`Authentication failed with message: ${errorMessage}`);
          return res.redirect(`/?error=${errorMessage}`);
        }
        
        // Log in the user
        req.logIn(user, async (err) => {
          if (err) {
            console.error('Login error:', err);
            return res.redirect('/?error=session_error');
          }
          
          // Save session and redirect
          req.session.save(async (err: any) => {
            if (err) {
              console.error('Session save error:', err);
              return res.redirect('/?error=session_error');
            }
            
            // Log successful authentication
            console.log(`User authenticated: ${user.email} with role: ${user.role}`);
            
            // Log login activity
            try {
              const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown';
              const userAgent = req.headers['user-agent'] || 'Unknown';
              
              await storage.logActivity({
                userId: user.id,
                userName: user.name,
                action: 'login',
                ipAddress: String(ipAddress),
                userAgent: String(userAgent),
                metadata: JSON.stringify({ 
                  role: user.role,
                  authMethod: 'google_oauth'
                })
              });
            } catch (logError) {
              console.error('Failed to log activity:', logError);
              // Don't fail login if logging fails
            }
            
            // Redirect based on user role
            const redirectPath = user.role === 'admin' ? '/admin' : '/dashboard';
            
            // Always redirect to production domain to maintain session
            res.redirect(`https://voyagerldp.replit.app${redirectPath}`);
          });
        });
      })(req, res, next);
    });
  } else {
    // Fallback routes when Google OAuth is not configured
    app.get('/api/auth/google', (req, res) => {
      res.status(501).json({ message: "Google OAuth not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables." });
    });

    app.get('/api/auth/google/callback', (req, res) => {
      res.redirect('/?error=oauth_not_configured');
    });
  }



  app.post('/api/auth/logout', async (req, res) => {
    if (req.user) {
      // Log logout activity
      try {
        const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown';
        const userAgent = req.headers['user-agent'] || 'Unknown';
        
        await storage.logActivity({
          userId: (req.user as any).id,
          userName: (req.user as any).name,
          action: 'logout',
          ipAddress: String(ipAddress),
          userAgent: String(userAgent),
          metadata: JSON.stringify({ 
            role: (req.user as any).role
          })
        });
      } catch (logError) {
        console.error('Failed to log logout activity:', logError);
      }
    }
    
    req.logout(() => {
      res.json({ message: "Logged out successfully" });
    });
  });
  
  // Secure Terminal 49 Proxy Route - Returns URL for iframe
  // Redirect endpoint for masked portals
  app.get('/api/redirect/portal/:portalId', requireAuth, async (req: any, res) => {
    try {
      const { portalId } = req.params;
      const userId = req.user.id;
      
      // Get user's portal access
      const userAccess = await storage.getUserPortalAccess(userId);
      const portalAccess = userAccess.find((access: any) => access.portalId === portalId);
      
      if (!portalAccess) {
        return res.status(403).send('Access denied');
      }
      
      // Get the actual portal URL
      const portalUrl = portalAccess.customUrl || portalAccess.portal.url;
      
      // Log access
      try {
        const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown';
        const userAgent = req.headers['user-agent'] || 'Unknown';
        
        await storage.logActivity({
          userId: userId,
          userName: req.user.name,
          action: 'portal_access',
          portalId: portalId,
          portalName: portalAccess.portal.name,
          ipAddress: String(ipAddress),
          userAgent: String(userAgent),
          metadata: JSON.stringify({ 
            accessType: 'redirect',
            masked: true
          })
        });
      } catch (logError) {
        console.error('Failed to log portal access:', logError);
      }
      
      // Redirect to the actual URL
      res.redirect(portalUrl);
    } catch (error) {
      console.error('Portal redirect error:', error);
      res.status(500).send('Failed to access portal');
    }
  });

  // Generic secure proxy endpoint for masked portals
  app.get('/api/proxy/portal/:portalId', requireAuth, async (req: any, res) => {
    try {
      const { portalId } = req.params;
      const userId = req.user.id;
      
      // Get user's portal access with mask settings
      const userAccess = await storage.getUserPortalAccess(userId);
      const portalAccess = userAccess.find((access: any) => access.portalId === portalId);
      
      if (!portalAccess) {
        console.log(`Portal access denied for user ${req.user.email}: No access to portal ${portalId}`);
        return res.status(403).json({ 
          message: "Access denied. You don't have access to this portal." 
        });
      }
      
      // Check if this portal should be masked
      if (!portalAccess.maskUrl) {
        return res.status(400).json({ 
          message: "This portal doesn't require secure access." 
        });
      }
      
      // Get the actual portal URL (either custom or default)
      const portalUrl = portalAccess.customUrl || portalAccess.portal.url;
      
      // Validate URL is HTTPS
      const url = new URL(portalUrl);
      if (url.protocol !== 'https:') {
        console.error(`Insecure portal URL attempted for user ${req.user.email}`);
        return res.status(400).json({ 
          message: "Security error: Portal URL must use HTTPS." 
        });
      }
      
      // Log access for auditing (without logging the full URL)
      console.log(`Secure portal access granted for user ${req.user.email} to ${portalAccess.portal.name} at ${new Date().toISOString()}`);
      
      // Log portal access activity
      try {
        const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown';
        const userAgent = req.headers['user-agent'] || 'Unknown';
        
        await storage.logActivity({
          userId: userId,
          userName: req.user.name,
          action: 'portal_access',
          portalId: portalId,
          portalName: portalAccess.portal.name,
          ipAddress: String(ipAddress),
          userAgent: String(userAgent),
          metadata: JSON.stringify({ 
            accessType: 'secure_viewer',
            masked: true
          })
        });
      } catch (logError) {
        console.error('Failed to log portal access:', logError);
      }
      
      // Return the URL and portal info for iframe use
      res.json({ 
        url: portalUrl,
        portal: {
          id: portalAccess.portal.id,
          name: portalAccess.portal.name,
          icon: portalAccess.portal.icon
        },
        user: req.user.email,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Secure portal proxy error:', error);
      res.status(500).json({ message: "Failed to access portal securely" });
    }
  });

  // Terminal 49 redirect endpoint
  app.get('/api/redirect/portal/terminal49', requireAuth, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      
      if (!user || !user.terminal49Url) {
        return res.status(403).send('Access denied. No Terminal 49 dashboard configured.');
      }
      
      // Log access
      try {
        const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown';
        const userAgent = req.headers['user-agent'] || 'Unknown';
        
        const portals = await storage.getAllPortals();
        const terminal49Portal = portals.find(p => p.name === 'Terminal 49');
        
        await storage.logActivity({
          userId: user.id,
          userName: user.name,
          action: 'portal_access',
          portalId: terminal49Portal?.id || null,
          portalName: 'Terminal 49',
          ipAddress: String(ipAddress),
          userAgent: String(userAgent),
          metadata: JSON.stringify({ 
            accessType: 'redirect',
            masked: true
          })
        });
      } catch (logError) {
        console.error('Failed to log portal access:', logError);
      }
      
      // Redirect to Terminal 49
      res.redirect(user.terminal49Url);
    } catch (error) {
      console.error('Terminal 49 redirect error:', error);
      res.status(500).send('Failed to access Terminal 49');
    }
  });

  // Legacy Terminal 49 endpoint (kept for backward compatibility)
  app.get('/api/proxy/terminal49/url', requireAuth, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      
      if (!user || !user.terminal49Url) {
        console.log(`Terminal 49 access denied for user ${req.user.email}: No URL configured`);
        return res.status(403).json({ 
          message: "Access denied. No Terminal 49 dashboard configured for your account." 
        });
      }
      
      // Validate URL is HTTPS
      const url = new URL(user.terminal49Url);
      if (url.protocol !== 'https:') {
        console.error(`Insecure Terminal 49 URL attempted for user ${req.user.email}`);
        return res.status(400).json({ 
          message: "Security error: Terminal 49 URL must use HTTPS." 
        });
      }
      
      // Log access for auditing (without logging the full URL)
      console.log(`Terminal 49 secure access granted for user ${req.user.email} at ${new Date().toISOString()}`);
      
      // Log portal access activity
      try {
        const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown';
        const userAgent = req.headers['user-agent'] || 'Unknown';
        
        // Find Terminal 49 portal
        const portals = await storage.getAllPortals();
        const terminal49Portal = portals.find(p => p.name === 'Terminal 49');
        
        await storage.logActivity({
          userId: user.id,
          userName: user.name,
          action: 'portal_access',
          portalId: terminal49Portal?.id || null,
          portalName: 'Terminal 49',
          ipAddress: String(ipAddress),
          userAgent: String(userAgent),
          metadata: JSON.stringify({ 
            accessType: 'secure_viewer'
          })
        });
      } catch (logError) {
        console.error('Failed to log portal access:', logError);
      }
      
      // Return the URL for iframe use (not a redirect)
      res.json({ 
        url: user.terminal49Url,
        user: user.email,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Terminal 49 proxy error:', error);
      res.status(500).json({ message: "Failed to access Terminal 49 dashboard" });
    }
  });

  // Legacy redirect endpoint (now redirects to secure viewer)
  app.get('/api/proxy/terminal49', requireAuth, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      
      if (!user || !user.terminal49Url) {
        console.log(`Terminal 49 access denied for user ${req.user.email}: No URL configured`);
        // Redirect to dashboard with error message instead of JSON
        return res.redirect('/dashboard?error=terminal49_not_configured');
      }
      
      // Log access for auditing
      console.log(`Terminal 49 redirect to secure viewer for user ${req.user.email} at ${new Date().toISOString()}`);
      
      // Redirect to secure viewer instead of directly to Terminal 49
      res.redirect('/secure-viewer/terminal49');
    } catch (error) {
      console.error('Terminal 49 proxy error:', error);
      // Redirect to dashboard with error
      res.redirect('/dashboard?error=terminal49_error');
    }
  });

  // User routes
  app.get('/api/user/me', requireAuth, (req: any, res) => {
    // Don't expose terminal49Url in the response for security
    const { terminal49Url, ...safeUser } = req.user;
    res.json(safeUser);
  });

  app.get('/api/user/portals', requireAuth, async (req: any, res) => {
    try {
      // Admin users get access to all portals
      if (req.user.role === 'admin') {
        const allPortals = await storage.getAllPortals();
        res.json(allPortals);
      } else {
        // Regular users get only their assigned portals with custom URLs and mask settings
        const userAccess = await storage.getUserPortalAccess(req.user.id);
        const userWithPortals = await storage.getUserWithPortals(req.user.id);
        const portals = userWithPortals?.portals || [];
        
        // For Terminal 49, check if user has a terminal49Url and use proxy route
        const fullUser = await storage.getUser(req.user.id);
        const modifiedPortals = portals.map(portal => {
          // Find the access settings for this portal
          const access = userAccess.find((a: any) => a.portalId === portal.id);
          
          // Check if URL should be masked
          if (access?.maskUrl) {
            return {
              ...portal,
              url: access.customUrl || portal.url, // Keep the actual URL for display purposes
              isSecureProxy: true,
              maskUrl: true,
              portalId: portal.id // Pass portal ID for secure viewer
            };
          }
          
          // Legacy Terminal 49 handling
          if (portal.name === 'Terminal 49' && fullUser?.terminal49Url) {
            return {
              ...portal,
              url: '/api/proxy/terminal49',
              isSecureProxy: true,
              isLegacyTerminal49: true // Flag for legacy handling
            };
          }
          
          // Use custom URL if available
          if (access?.customUrl) {
            return {
              ...portal,
              url: access.customUrl
            };
          }
          
          return portal;
        });
        
        res.json(modifiedPortals);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user portals" });
    }
  });

  // Admin stats endpoint
  app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const portals = await storage.getAllPortals();
      
      res.json({
        totalUsers: users.length,
        activePortals: portals.filter(p => p.status === 'active').length,
        todayLogins: 0, // Placeholder for login tracking
        adminUsers: users.filter(u => u.role === 'admin').length,
        terminal49Users: users.filter(u => u.terminal49Url).length // Track Terminal 49 configured users
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Admin endpoint to get portals with user counts
  app.get('/api/admin/portals-with-users', requireAdmin, async (req, res) => {
    try {
      const portalsWithUsers = await storage.getAllPortalsWithUsers();
      res.json(portalsWithUsers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch portals with users" });
    }
  });

  // Activity logs endpoints
  app.get('/api/admin/activity-logs', requireAdmin, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const logs = await storage.getActivityLogs(limit);
      res.json(logs);
    } catch (error) {
      console.error('Failed to fetch activity logs:', error);
      res.status(500).json({ message: "Failed to fetch activity logs" });
    }
  });

  app.get('/api/admin/activity-logs/user/:userId', requireAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const limit = parseInt(req.query.limit as string) || 100;
      const logs = await storage.getUserActivityLogs(userId, limit);
      res.json(logs);
    } catch (error) {
      console.error('Failed to fetch user activity logs:', error);
      res.status(500).json({ message: "Failed to fetch user activity logs" });
    }
  });

  app.get('/api/admin/activity-logs/portal/:portalId', requireAdmin, async (req, res) => {
    try {
      const { portalId } = req.params;
      const limit = parseInt(req.query.limit as string) || 100;
      const logs = await storage.getPortalActivityLogs(portalId, limit);
      res.json(logs);
    } catch (error) {
      console.error('Failed to fetch portal activity logs:', error);
      res.status(500).json({ message: "Failed to fetch portal activity logs" });
    }
  });

  // Webhook logs endpoints
  app.get('/api/admin/webhook-logs', requireAdmin, async (req, res) => {
    try {
      const { db } = await import('./db');
      const { webhookEvents } = await import('@shared/schema');
      const { desc, eq, like, and } = await import('drizzle-orm');
      
      const limit = parseInt(req.query.limit as string) || 100;
      const offset = parseInt(req.query.offset as string) || 0;
      const status = req.query.status as string;
      const event = req.query.event as string;
      
      // Build where conditions
      const conditions: any[] = [];
      if (status) {
        conditions.push(eq(webhookEvents.status, status));
      }
      if (event) {
        conditions.push(like(webhookEvents.event, `%${event}%`));
      }
      
      // Build query based on conditions
      let logs;
      if (conditions.length === 0) {
        logs = await db.select().from(webhookEvents)
          .orderBy(desc(webhookEvents.processedAt))
          .limit(limit)
          .offset(offset);
      } else if (conditions.length === 1) {
        logs = await db.select().from(webhookEvents)
          .where(conditions[0])
          .orderBy(desc(webhookEvents.processedAt))
          .limit(limit)
          .offset(offset);
      } else {
        logs = await db.select().from(webhookEvents)
          .where(and(...conditions))
          .orderBy(desc(webhookEvents.processedAt))
          .limit(limit)
          .offset(offset);
      }
      
      res.json({ data: logs });
    } catch (error) {
      console.error('Failed to fetch webhook logs:', error);
      res.status(500).json({ message: "Failed to fetch webhook logs" });
    }
  });

  app.get('/api/admin/webhook-logs/stats', requireAdmin, async (req, res) => {
    try {
      const { db } = await import('./db');
      const { webhookEvents } = await import('@shared/schema');
      const { sql, count, eq } = await import('drizzle-orm');
      
      // Get stats for the last 24 hours
      const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
      
      const stats = await db.select({
        total: count(),
        processed: count(sql`CASE WHEN status = 'processed' THEN 1 END`),
        failed: count(sql`CASE WHEN status = 'failed' THEN 1 END`),
        skipped: count(sql`CASE WHEN status = 'skipped' THEN 1 END`)
      }).from(webhookEvents)
        .where(sql`processed_at >= ${last24Hours}`);
      
      // Get recent events by type
      const eventTypes = await db.select({
        event: webhookEvents.event,
        count: count()
      }).from(webhookEvents)
        .where(sql`processed_at >= ${last24Hours}`)
        .groupBy(webhookEvents.event)
        .orderBy(sql`count DESC`)
        .limit(10);
      
      res.json({ 
        stats: stats[0] || { total: 0, processed: 0, failed: 0, skipped: 0 },
        eventTypes 
      });
    } catch (error) {
      console.error('Failed to fetch webhook stats:', error);
      res.status(500).json({ message: "Failed to fetch webhook stats" });
    }
  });

  app.get('/api/admin/webhook-logs/:id', requireAdmin, async (req, res) => {
    try {
      const { db } = await import('./db');
      const { webhookEvents } = await import('@shared/schema');
      const { eq } = await import('drizzle-orm');
      
      const log = await db.select().from(webhookEvents).where(eq(webhookEvents.id, req.params.id)).limit(1);
      
      if (log.length === 0) {
        return res.status(404).json({ message: "Webhook log not found" });
      }
      
      res.json(log[0]);
    } catch (error) {
      console.error('Failed to fetch webhook log details:', error);
      res.status(500).json({ message: "Failed to fetch webhook log details" });
    }
  });

  // User Management Routes
  app.get('/api/admin/users', requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post('/api/admin/users', requireAdmin, async (req, res) => {
    try {
      const { email, name, role, status } = req.body;
      const newUser = await storage.createUser({
        email,
        name,
        role: role || 'user',
        status: status || 'pending'
      });
      res.json(newUser);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create user" });
    }
  });

  app.patch('/api/admin/users/:userId', requireAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const updates = req.body;
      
      // If terminal49Url is provided, validate it
      if (updates.terminal49Url) {
        if (updates.terminal49Url.trim() === '') {
          // Allow clearing the URL
          updates.terminal49Url = null;
        } else {
          try {
            const url = new URL(updates.terminal49Url);
            if (url.protocol !== 'https:') {
              return res.status(400).json({ 
                message: "Terminal 49 URL must use HTTPS for security" 
              });
            }
            if (!url.hostname.includes('terminal49.com')) {
              return res.status(400).json({ 
                message: "Invalid Terminal 49 URL. Must be a terminal49.com domain" 
              });
            }
          } catch (e) {
            return res.status(400).json({ 
              message: "Invalid URL format for Terminal 49" 
            });
          }
        }
      }
      
      const updatedUser = await storage.updateUser(userId, updates);
      res.json(updatedUser);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update user" });
    }
  });

  app.delete('/api/admin/users/:userId', requireAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      await storage.deleteUser(userId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to delete user" });
    }
  });

  // Portal Management Routes
  app.get('/api/admin/portals', requireAdmin, async (req, res) => {
    try {
      const portals = await storage.getAllPortals();
      res.json(portals);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch portals" });
    }
  });

  app.post('/api/admin/portals', requireAdmin, async (req, res) => {
    try {
      const { name, url, description, icon, category, status, requiresCustomUrl } = req.body;
      const newPortal = await storage.createPortal({
        name,
        url,
        description,
        icon: icon || 'fas fa-globe',
        category: category || 'General',
        status: status || 'active',
        requiresCustomUrl: requiresCustomUrl || false
      });
      res.json(newPortal);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create portal" });
    }
  });

  app.patch('/api/admin/portals/:portalId', requireAdmin, async (req, res) => {
    try {
      const { portalId } = req.params;
      const updates = req.body;
      const updatedPortal = await storage.updatePortal(portalId, updates);
      res.json(updatedPortal);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update portal" });
    }
  });

  app.delete('/api/admin/portals/:portalId', requireAdmin, async (req, res) => {
    try {
      const { portalId } = req.params;
      await storage.deletePortal(portalId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to delete portal" });
    }
  });

  // Admin routes - User management
  app.get('/api/admin/users', requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      
      // Add demo users if in development mode
      if (process.env.NODE_ENV !== 'production') {
        const demoUsers = [
          {
            id: 'demo-admin-001',
            googleId: null,
            email: 'admin@demo.voyager',
            name: 'Demo Admin',
            avatar: 'https://ui-avatars.com/api/?name=Demo+Admin&background=10b981&color=ffffff',
            role: 'admin' as const,
            status: 'active' as const,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'demo-user-001',
            googleId: null,
            email: 'user@demo.voyager',
            name: 'Demo User',
            avatar: 'https://ui-avatars.com/api/?name=Demo+User&background=3b82f6&color=ffffff',
            role: 'user' as const,
            status: 'active' as const,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ];
        res.json([...users, ...demoUsers]);
      } else {
        res.json(users);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });
  
  // Get user portal permissions with custom URLs
  app.get('/api/admin/users/:id/portals', requireAdmin, async (req, res) => {
    try {

      
      const portalAccess = await storage.getUserPortalAccess(req.params.id);
      res.json(portalAccess);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user portals" });
    }
  });
  
  // Update user portal permissions with custom URLs
  app.put('/api/admin/users/:id/portals', requireAdmin, async (req, res) => {
    try {
      const { portalAccess } = req.body;
      if (!Array.isArray(portalAccess)) {
        return res.status(400).json({ message: "portalAccess must be an array" });
      }
      
      // Validate URLs if provided
      for (const access of portalAccess) {
        if (access.customUrl) {
          try {
            new URL(access.customUrl);
          } catch {
            return res.status(400).json({ 
              message: `Invalid URL provided: ${access.customUrl}` 
            });
          }
        }
      }
      

      
      await storage.updateUserPortalAccess(req.params.id, portalAccess);
      res.json({ success: true, message: "Portal permissions updated" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update portal permissions" });
    }
  });

  // Toggle URL masking for a user's portal
  app.put('/api/admin/users/:userId/portals/:portalId/mask', requireAdmin, async (req, res) => {
    try {
      const { userId, portalId } = req.params;
      const { maskUrl } = req.body;
      
      await storage.updatePortalMaskStatus(userId, portalId, maskUrl);
      res.json({ success: true, maskUrl });
    } catch (error) {
      console.error('Error updating portal mask status:', error);
      res.status(500).json({ message: 'Failed to update portal mask status' });
    }
  });

  app.post('/api/admin/users', requireAdmin, async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const newUser = await storage.createUser(userData);
      res.status(201).json(newUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid user data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.put('/api/admin/users/:id', requireAdmin, async (req, res) => {
    try {
      const userData = insertUserSchema.partial().parse(req.body);
      const updatedUser = await storage.updateUser(req.params.id, userData);
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(updatedUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid user data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  app.delete('/api/admin/users/:id', requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteUser(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ message: "User deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  // Admin routes - Portal management
  app.get('/api/admin/portals', requireAdmin, async (req, res) => {
    try {
      const portals = await storage.getAllPortalsWithUsers();
      res.json(portals);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch portals" });
    }
  });

  app.post('/api/admin/portals', requireAdmin, async (req, res) => {
    try {
      const portalData = insertPortalSchema.parse(req.body);
      const newPortal = await storage.createPortal(portalData);
      res.status(201).json(newPortal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid portal data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create portal" });
    }
  });

  app.put('/api/admin/portals/:id', requireAdmin, async (req, res) => {
    try {
      const portalData = insertPortalSchema.partial().parse(req.body);
      const updatedPortal = await storage.updatePortal(req.params.id, portalData);
      if (!updatedPortal) {
        return res.status(404).json({ message: "Portal not found" });
      }
      res.json(updatedPortal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid portal data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update portal" });
    }
  });

  app.delete('/api/admin/portals/:id', requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deletePortal(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Portal not found" });
      }
      res.json({ message: "Portal deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete portal" });
    }
  });

  // User portal access management
  app.post('/api/admin/user-access', requireAdmin, async (req, res) => {
    try {
      const accessData = insertUserPortalAccessSchema.parse(req.body);
      const access = await storage.grantUserPortalAccess(accessData.userId, accessData.portalId);
      res.status(201).json(access);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid access data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to grant access" });
    }
  });

  app.delete('/api/admin/user-access/:userId/:portalId', requireAdmin, async (req, res) => {
    try {
      const revoked = await storage.revokeUserPortalAccess(req.params.userId, req.params.portalId);
      if (!revoked) {
        return res.status(404).json({ message: "Access not found" });
      }
      res.json({ message: "Access revoked successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to revoke access" });
    }
  });

  // Test endpoint to verify authentication
  app.get('/api/test/verify-auth', (req: any, res) => {
    res.json({
      authenticated: req.isAuthenticated(),
      user: req.user || null,
      sessionID: req.sessionID,
      cookies: req.cookies
    });
  });

  // Test endpoint to create admin user manually (remove in production)
  app.post('/api/test/create-admin', async (req, res) => {
    try {
      const { email } = req.body;
      if (email === 'kundan@ldplogistic.com') {
        // Check if user exists
        let user = await storage.getUserByEmail(email);
        if (!user) {
          // Create admin user
          user = await storage.createUser({
            googleId: 'test-google-id-' + Date.now(),
            email: email,
            name: 'Kundan (Admin)',
            avatar: null,
            role: 'admin',
            status: 'active'
          });
          res.json({ message: 'Admin user created', user });
        } else {
          // Update to admin if not already
          if (user.role !== 'admin') {
            await storage.updateUser(user.id, { role: 'admin' });
            user.role = 'admin';
          }
          res.json({ message: 'User updated to admin', user });
        }
      } else {
        res.status(400).json({ message: 'Invalid email for admin creation' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Failed to create admin user', error });
    }
  });

  // System stats for admin dashboard
  app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch system stats" });
    }
  });

  // Public system initialization endpoint for demo purposes
  app.post('/api/system/init', async (req, res) => {
    try {
      // Check if system is already initialized
      const existingUsers = await storage.getAllUsers();
      const existingPortals = await storage.getAllPortals();
      
      if (existingUsers.length > 0 || existingPortals.length > 0) {
        return res.json({ message: "System already initialized" });
      }

      // Create demo admin user
      const adminUser = await storage.createUser({
        email: "admin@demo.com",
        name: "Demo Administrator",
        role: 'admin',
        status: 'active',
        googleId: null,
        avatar: null
      });

      // Create demo regular user
      const regularUser = await storage.createUser({
        email: "user@demo.com", 
        name: "Demo User",
        role: 'user',
        status: 'active',
        googleId: null,
        avatar: null
      });

      // Create default portals
      const defaultPortals = [
        {
          name: "ShipNexus",
          description: "Advanced shipping and logistics management platform",
          url: "https://shipnexus.example.com",
          icon: "fas fa-ship",
          status: 'active' as const
        },
        {
          name: "Terminal 49",
          description: "Container terminal operations and tracking system",
          url: "https://terminal49.example.com",
          icon: "fas fa-warehouse",
          status: 'active' as const
        },
        {
          name: "TAI TMS",
          description: "Transportation Management System for logistics optimization",
          url: "https://tai-tms.example.com",
          icon: "fas fa-truck",
          status: 'active' as const
        },
        {
          name: "HubSpot",
          description: "Customer relationship management and marketing platform",
          url: "https://hubspot.example.com",
          icon: "fab fa-hubspot",
          status: 'active' as const
        },
        {
          name: "LDP Insights",
          description: "Leadership development and performance analytics dashboard",
          url: "https://ldp-insights.example.com",
          icon: "fas fa-chart-pie",
          status: 'active' as const
        }
      ];

      const createdPortals = [];
      for (const portal of defaultPortals) {
        const newPortal = await storage.createPortal(portal);
        createdPortals.push(newPortal);
      }

      // Grant regular user access to all portals
      for (const portal of createdPortals) {
        await storage.grantUserPortalAccess(regularUser.id, portal.id);
      }

      res.json({ 
        message: "System initialized successfully",
        users: [adminUser, regularUser],
        portals: createdPortals
      });
    } catch (error) {
      console.error('System initialization error:', error);
      res.status(500).json({ message: "Failed to initialize system" });
    }
  });

  // Demo login endpoint for testing without Google OAuth
  app.post('/api/auth/demo-login', async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Manual session creation for demo purposes
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Login failed" });
        }
        res.json({ message: "Demo login successful", user });
      });
    } catch (error) {
      console.error('Demo login error:', error);
      res.status(500).json({ message: "Demo login failed" });
    }
  });

  // Initialize default portals if none exist (admin only)
  app.post('/api/admin/init-portals', requireAdmin, async (req, res) => {
    try {
      const existingPortals = await storage.getAllPortals();
      if (existingPortals.length === 0) {
        const defaultPortals = [
          {
            name: "ShipNexus",
            description: "Advanced shipping and logistics management platform",
            url: "https://shipnexus.example.com",
            icon: "fas fa-ship",
            status: 'active' as const
          },
          {
            name: "Terminal 49",
            description: "Container terminal operations and tracking system",
            url: "https://terminal49.example.com",
            icon: "fas fa-warehouse",
            status: 'active' as const
          },
          {
            name: "TAI TMS",
            description: "Transportation Management System for logistics optimization",
            url: "https://tai-tms.example.com",
            icon: "fas fa-truck",
            status: 'active' as const
          },
          {
            name: "HubSpot",
            description: "Customer relationship management and marketing platform",
            url: "https://hubspot.example.com",
            icon: "fab fa-hubspot",
            status: 'active' as const
          },
          {
            name: "LDP Insights",
            description: "Leadership development and performance analytics dashboard",
            url: "https://ldp-insights.example.com",
            icon: "fas fa-chart-pie",
            status: 'active' as const
          }
        ];

        for (const portal of defaultPortals) {
          await storage.createPortal(portal);
        }
      }
      res.json({ message: "Default portals initialized" });
    } catch (error) {
      res.status(500).json({ message: "Failed to initialize portals" });
    }
  });

  const httpServer = createServer(app);
  
  // Terminal49 Webhook endpoint
  app.post('/api/webhook/terminal49', async (req, res) => {
    const startTime = Date.now();
    let signatureVerified = false;
    let containersUpdated: string[] = [];
    let dataChanges: string[] = [];
    
    try {
      const { db } = await import('./db');
      const { webhookEvents, containers } = await import('@shared/schema');
      const { eq } = await import('drizzle-orm');
      const crypto = await import('crypto');
      
      // Capture request metadata
      const sourceIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'] || 'unknown';
      const requestHeaders = JSON.stringify(req.headers);
      
      // Get the raw body for signature verification
      const rawBody = JSON.stringify(req.body);
      const signature = req.headers['x-t49-webhook-signature'] as string;
      const webhookSecret = process.env.TERMINAL49_WEBHOOK_SECRET || '';
      
      // Verify webhook signature if secret is configured
      if (webhookSecret && signature) {
        const expectedSignature = crypto
          .createHmac('sha256', webhookSecret)
          .update(rawBody)
          .digest('hex');
        
        signatureVerified = signature === expectedSignature;
        
        if (!signatureVerified) {
          console.error('Invalid webhook signature');
          
          // Log failed signature verification
          const webhookData = req.body;
          const webhookId = webhookData.data?.id || 'unknown';
          const eventType = webhookData.data?.attributes?.event || 'unknown';
          
          await db.insert(webhookEvents).values({
            webhookId: webhookId,
            event: eventType,
            payload: rawBody,
            signatureVerified: false,
            sourceIp: sourceIp.toString(),
            userAgent: userAgent.toString(),
            headers: requestHeaders,
            processingTimeMs: (Date.now() - startTime).toString(),
            status: 'failed',
            error: 'Invalid webhook signature'
          });
          
          return res.status(401).json({ error: 'Invalid signature' });
        }
      } else if (webhookSecret) {
        // Secret configured but no signature provided
        signatureVerified = false;
      } else {
        // No secret configured (development mode)
        signatureVerified = true;
      }
      
      const webhookData = req.body;
      const webhookId = webhookData.data?.id;
      const eventType = webhookData.data?.attributes?.event;
      
      // Check if we've already processed this webhook
      const existing = await db.select().from(webhookEvents).where(eq(webhookEvents.webhookId, webhookId));
      if (existing.length > 0) {
        // Log duplicate webhook attempt
        await db.insert(webhookEvents).values({
          webhookId: webhookId + '_duplicate_' + Date.now(),
          event: eventType,
          payload: rawBody,
          signatureVerified,
          sourceIp: sourceIp.toString(),
          userAgent: userAgent.toString(),
          headers: requestHeaders,
          processingTimeMs: (Date.now() - startTime).toString(),
          status: 'skipped',
          error: 'Duplicate webhook - already processed'
        });
        
        return res.status(200).json({ message: 'Already processed' });
      }
      
      // Store webhook event
      await db.insert(webhookEvents).values({
        webhookId: webhookId,
        event: eventType,
        payload: rawBody,
        signatureVerified,
        sourceIp: sourceIp.toString(),
        userAgent: userAgent.toString(),
        headers: requestHeaders,
        status: 'processing'
      });
      
      console.log(`Processing webhook event: ${eventType}`);
      
      // Process different event types
      if (eventType === 'tracking_request.succeeded') {
        // A new tracking request succeeded - fetch and update shipment data
        const included = webhookData.included || [];
        
        for (const item of included) {
          if (item.type === 'shipment') {
            const shipmentId = await processShipmentUpdate(item, db, containers);
            if (shipmentId) {
              containersUpdated.push(shipmentId);
              dataChanges.push(`shipment_updated:${shipmentId}`);
            }
          } else if (item.type === 'container') {
            const containerId = await processContainerUpdate(item, db, containers);
            if (containerId) {
              containersUpdated.push(containerId);
              dataChanges.push(`container_updated:${containerId}`);
            }
          }
        }
        
        // Broadcast update to connected clients
        broadcastUpdate('shipment_updated', { event: eventType, timestamp: new Date() });
        
      } else if (eventType === 'container.updated') {
        // Container properties changed
        const included = webhookData.included || [];
        
        for (const item of included) {
          if (item.type === 'container') {
            const containerId = await processContainerUpdate(item, db, containers);
            if (containerId) {
              containersUpdated.push(containerId);
              dataChanges.push(`container_updated:${containerId}`);
            }
          } else if (item.type === 'container_updated_event') {
            // Process changeset to see what changed
            const changeset = item.attributes?.changeset || {};
            console.log('Container changes:', changeset);
            dataChanges.push(`changeset:${Object.keys(changeset).join(',')}`);
          }
        }
        
        // Broadcast update to connected clients
        broadcastUpdate('container_updated', { event: eventType, timestamp: new Date() });
        
      } else if (eventType?.includes('transport')) {
        // Transport events (vessel_arrived, full_out, etc.)
        const included = webhookData.included || [];
        
        for (const item of included) {
          if (item.type === 'container') {
            const containerId = await processContainerUpdate(item, db, containers);
            if (containerId) {
              containersUpdated.push(containerId);
              dataChanges.push(`transport_update:${containerId}`);
            }
          } else if (item.type === 'transport_event') {
            console.log('Transport event:', item.attributes);
            dataChanges.push(`transport_event:${item.attributes?.event || 'unknown'}`);
          }
        }
        
        // Broadcast update to connected clients
        broadcastUpdate('transport_event', { event: eventType, timestamp: new Date() });
      }
      
      // Mark webhook as processed with complete logging
      const processingTime = Date.now() - startTime;
      await db.update(webhookEvents)
        .set({ 
          status: 'processed',
          processingTimeMs: processingTime.toString(),
          containersUpdated: containersUpdated.join(','),
          dataChanges: dataChanges.join(';')
        })
        .where(eq(webhookEvents.webhookId, webhookId));
      
      res.status(200).json({ message: 'Webhook processed successfully' });
      
    } catch (error) {
      console.error('Webhook processing error:', error);
      
      // Try to mark webhook as failed
      try {
        const { db } = await import('./db');
        const { webhookEvents } = await import('@shared/schema');
        const { eq } = await import('drizzle-orm');
        const webhookId = req.body?.data?.id;
        
        if (webhookId) {
          const processingTime = Date.now() - startTime;
          await db.update(webhookEvents)
            .set({ 
              status: 'failed',
              error: error instanceof Error ? error.message : 'Unknown error',
              processingTimeMs: processingTime.toString(),
              containersUpdated: containersUpdated.join(','),
              dataChanges: dataChanges.join(';')
            })
            .where(eq(webhookEvents.webhookId, webhookId));
        }
      } catch (dbError) {
        console.error('Failed to update webhook status:', dbError);
      }
      
      // Return 200 to prevent retries for bad data
      res.status(200).json({ error: 'Error processed' });
    }
  });
  
  // Helper function to process shipment updates
  async function processShipmentUpdate(shipmentData: any, db: any, containers: any): Promise<string | null> {
    const { eq } = await import('drizzle-orm');
    const attributes = shipmentData.attributes || {};
    const relationships = shipmentData.relationships || {};
    
    const bolNumber = attributes.bill_of_lading_number;
    if (!bolNumber) return null;
    
    console.log(`Updating shipment: ${bolNumber}`);
    
    // Check if record exists
    const existing = await db.select().from(containers).where(eq(containers.bolNumber, bolNumber)).limit(1);
    
    const updateData = {
      shipmentId: bolNumber,
      bolNumber: bolNumber,
      normalizedNumber: attributes.normalized_number,
      customerName: attributes.customer_name,
      refNumbers: JSON.stringify(attributes.ref_numbers || []),
      tags: JSON.stringify(attributes.tags || []),
      shippingLineName: attributes.shipping_line_name,
      shippingLineScac: attributes.shipping_line_scac,
      polPortName: attributes.port_of_lading_name,
      polPortLocode: attributes.port_of_lading_locode,
      podPortName: attributes.port_of_discharge_name,
      podPortLocode: attributes.port_of_discharge_locode,
      podEtaAt: attributes.pod_eta_at,
      podAtaAt: attributes.pod_ata_at,
      // Add more fields as needed
    };
    
    if (existing.length > 0) {
      // Update existing record
      await db.update(containers)
        .set(updateData)
        .where(eq(containers.bolNumber, bolNumber));
    } else {
      // Insert new record
      await db.insert(containers).values(updateData);
    }
    
    return bolNumber;
  }
  
  // Helper function to process container updates
  async function processContainerUpdate(containerData: any, db: any, containers: any): Promise<string | null> {
    const { eq } = await import('drizzle-orm');
    const attributes = containerData.attributes || {};
    
    const containerNumber = attributes.number;
    if (!containerNumber) return null;
    
    console.log(`Updating container: ${containerNumber}`);
    
    // Find the container by number
    const existing = await db.select().from(containers).where(eq(containers.containerNumber, containerNumber)).limit(1);
    
    const updateData = {
      equipmentType: attributes.equipment_type,
      pickupLfd: attributes.pickup_lfd,
      availableForPickup: attributes.available_for_pickup,
      lastFreeDayOn: attributes.last_free_day_on,
      emptyTerminatedAt: attributes.empty_terminated_at,
      podDischargedAt: attributes.pod_discharged_at,
      podFullOutAt: attributes.pod_full_out_at,
      finalDestinationFullOutAt: attributes.final_destination_full_out_at,
      // Add more fields as needed
    };
    
    if (existing.length > 0) {
      // Update existing record
      await db.update(containers)
        .set(updateData)
        .where(eq(containers.containerNumber, containerNumber));
      
      return containerNumber;
    }
    
    return null;
  }
  
  // Create fresh CSV file from Terminal49 API and save to database
  app.get('/api/create-fresh-csv', async (req, res) => {
    try {
      const { spawn } = await import('child_process');
      const path = await import('path');
      const { db } = await import('./db');
      const { containers } = await import('@shared/schema');
      const { eq } = await import('drizzle-orm');

      console.log('Executing main.py to fetch fresh Terminal49 data...');
      
      // Execute main.py to fetch fresh data
      const pythonProcess = spawn('python3', ['main.py'], {
        cwd: process.cwd(),
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let output = '';
      let errorOutput = '';

      pythonProcess.stdout.on('data', (data) => {
        output += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      pythonProcess.on('close', async (code) => {
        if (code === 0) {
          console.log('main.py executed successfully');
          
          // Find the most recent CSV file created by main.py
          const fs = await import('fs');
          const files = fs.readdirSync(process.cwd());
          const csvFiles = files.filter(file => file.startsWith('shipments_data_') && file.endsWith('.csv'));
          
          if (csvFiles.length > 0) {
            // Sort by filename (which includes timestamp) to get the most recent
            csvFiles.sort().reverse();
            const latestCsvFile = csvFiles[0];
            const csvFilePath = path.join(process.cwd(), latestCsvFile);
            
            // Check if the CSV file exists and has content
            const stats = fs.statSync(csvFilePath);
            console.log(`CSV file created successfully: ${csvFilePath} (${stats.size} bytes)`);
            
            try {
              // Load container mapping
              let containerMapping: { [key: string]: string[] } = {};
              try {
                const mappingPath = path.join(process.cwd(), 'container_mapping.json');
                if (fs.existsSync(mappingPath)) {
                  const mappingContent = fs.readFileSync(mappingPath, 'utf-8');
                  containerMapping = JSON.parse(mappingContent);
                  console.log(`Loaded container mapping with ${Object.keys(containerMapping).length} shipments`);
                }
              } catch (e) {
                console.log('Container mapping not found, will use generated container numbers');
              }
              
              // Parse CSV and save to database
              const csvContent = fs.readFileSync(csvFilePath, 'utf-8');
              const lines = csvContent.trim().split('\n');
              
              console.log(`Parsing ${lines.length - 1} shipment records...`);
              
              // Clear existing data
              await db.delete(containers);
              
              const containerRecords = [];
              
              // Parse CSV (skip header line)
              for (let i = 1; i < lines.length; i++) {
                const values = parseCSVLine(lines[i]);
                
                if (values.length >= 37) {
                  const bolNumber = values[1] || '';
                  const actualContainers = containerMapping[bolNumber] || [];
                  
                  // If we have actual container numbers, create a record for each container
                  if (actualContainers.length > 0) {
                    actualContainers.forEach((containerNumber, containerIndex) => {
                      const containerRecord = {
                        shipmentId: bolNumber, // Use BOL as shipment ID for display
                        bolNumber: bolNumber,
                        normalizedNumber: values[2] || null,
                        customerName: values[3] || null,
                        refNumbers: values[4] || null,
                        tags: values[5] || null,
                        shippingLineName: values[6] || null,
                        shippingLineScac: values[7] || null,
                        shippingLineShortName: values[8] || null,
                        polPortName: values[9] || null,
                        polPortLocode: values[10] || null,
                        polEtdAt: values[11] || null,
                        polAtdAt: values[12] || null,
                        polOriginalEtdAt: values[13] || null,
                        polTimezone: values[14] || null,
                        podPortName: values[15] || null,
                        podPortLocode: values[16] || null,
                        podEtaAt: values[17] || null,
                        podAtaAt: values[18] || null,
                        podOriginalEtaAt: values[19] || null,
                        podTimezone: values[20] || null,
                        podVesselImo: values[21] || null,
                        podVesselName: values[22] || null,
                        podVoyageNumber: values[23] || null,
                        destinationName: values[24] || null,
                        destinationLocode: values[25] || null,
                        destinationEtaAt: values[26] || null,
                        destinationAtaAt: values[27] || null,
                        destinationOriginalEtaAt: values[28] || null,
                        destinationTimezone: values[29] || null,
                        lineTrackingLastAttemptedAt: values[30] || null,
                        lineTrackingLastSucceededAt: values[31] || null,
                        lineTrackingStoppedAt: values[32] || null,
                        lineTrackingStoppedReason: values[33] || null,
                        containerCount: values[34] || null,
                        containerIds: values[35] || null,
                        createdAt: values[36] || null,
                        updatedAt: values[37] || null,
                        // Use actual container number from mapping
                        containerNumber: containerNumber,
                        equipmentType: getEquipmentType(values[34] || '1'),
                        shippingLine: values[6] || null,
                        status: getStatus(values[33]),
                        pol: values[9] || null,
                        pod: values[15] || null,
                        podArrival: values[17] || values[18] || null,
                        podHolds: getHoldStatus(values[33]),
                        podFees: '',
                        podTerminal: getTerminal(values[15]),
                        shipmentTags: cleanTags(values[5] || ''),
                        isActivelyTracked: !values[33] || values[33] === ''
                      };
                      
                      containerRecords.push(containerRecord);
                    });
                  } else {
                    // No mapping found, create single record with generated container number
                    const containerRecord = {
                      shipmentId: bolNumber, // Use BOL as shipment ID for display
                      bolNumber: bolNumber,
                      normalizedNumber: values[2] || null,
                      customerName: values[3] || null,
                      refNumbers: values[4] || null,
                      tags: values[5] || null,
                      shippingLineName: values[6] || null,
                      shippingLineScac: values[7] || null,
                      shippingLineShortName: values[8] || null,
                      polPortName: values[9] || null,
                      polPortLocode: values[10] || null,
                      polEtdAt: values[11] || null,
                      polAtdAt: values[12] || null,
                      polOriginalEtdAt: values[13] || null,
                      polTimezone: values[14] || null,
                      podPortName: values[15] || null,
                      podPortLocode: values[16] || null,
                      podEtaAt: values[17] || null,
                      podAtaAt: values[18] || null,
                      podOriginalEtaAt: values[19] || null,
                      podTimezone: values[20] || null,
                      podVesselImo: values[21] || null,
                      podVesselName: values[22] || null,
                      podVoyageNumber: values[23] || null,
                      destinationName: values[24] || null,
                      destinationLocode: values[25] || null,
                      destinationEtaAt: values[26] || null,
                      destinationAtaAt: values[27] || null,
                      destinationOriginalEtaAt: values[28] || null,
                      destinationTimezone: values[29] || null,
                      lineTrackingLastAttemptedAt: values[30] || null,
                      lineTrackingLastSucceededAt: values[31] || null,
                      lineTrackingStoppedAt: values[32] || null,
                      lineTrackingStoppedReason: values[33] || null,
                      containerCount: values[34] || null,
                      containerIds: values[35] || null,
                      createdAt: values[36] || null,
                      updatedAt: values[37] || null,
                      // Use generated container number as fallback
                      containerNumber: generateContainerNumber(bolNumber, values[34] || '1', i),
                      equipmentType: getEquipmentType(values[34] || '1'),
                      shippingLine: values[6] || null,
                      status: getStatus(values[33]),
                      pol: values[9] || null,
                      pod: values[15] || null,
                      podArrival: values[17] || values[18] || null,
                      podHolds: getHoldStatus(values[33]),
                      podFees: '',
                      podTerminal: getTerminal(values[15]),
                      shipmentTags: cleanTags(values[5] || ''),
                      isActivelyTracked: !values[33] || values[33] === ''
                    };
                    
                    containerRecords.push(containerRecord);
                  }
                }
              }
              
              // Insert data in batches to avoid memory issues
              const batchSize = 100;
              let insertedCount = 0;
              
              for (let i = 0; i < containerRecords.length; i += batchSize) {
                const batch = containerRecords.slice(i, i + batchSize);
                await db.insert(containers).values(batch);
                insertedCount += batch.length;
                console.log(`Inserted batch ${Math.ceil((i + 1) / batchSize)}: ${insertedCount} records`);
              }
              
              console.log(`Successfully saved ${insertedCount} shipment records to database`);
              
              res.json({
                success: true,
                message: 'Fresh data fetched and saved to database successfully',
                filename: latestCsvFile,
                size: stats.size,
                recordsProcessed: insertedCount
              });
              
            } catch (dbError) {
              console.error('Database error:', dbError);
              res.status(500).json({ 
                error: 'Failed to save data to database', 
                details: dbError instanceof Error ? dbError.message : 'Unknown database error'
              });
            }
          } else {
            res.status(404).json({ error: 'No CSV file was created by main.py' });
          }
        } else {
          console.error('main.py execution failed:', errorOutput);
          res.status(500).json({ error: 'Failed to execute main.py', details: errorOutput });
        }
      });

      pythonProcess.on('error', (err) => {
        console.error('Failed to start main.py:', err);
        res.status(500).json({ error: 'Failed to start main.py process' });
      });
    } catch (error) {
      console.error('Unexpected error in create-fresh-csv:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Create fresh Excel file from Terminal49 API
  app.get('/api/create-fresh-excel', async (req, res) => {
    try {
      const { spawn } = await import('child_process');
      const path = await import('path');

      console.log('Executing main.py to fetch fresh Terminal49 data...');
      
      // Execute main.py to fetch fresh data
      const pythonProcess = spawn('python3', ['main.py'], {
        cwd: process.cwd(),
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let output = '';
      let errorOutput = '';

      pythonProcess.stdout.on('data', (data) => {
        output += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      pythonProcess.on('close', async (code) => {
        if (code === 0) {
          console.log('main.py executed successfully');
          
          // Find the most recent CSV file created by main.py
          const fs = await import('fs');
          const files = fs.readdirSync(process.cwd());
          const csvFiles = files.filter(file => file.startsWith('shipments_data_') && file.endsWith('.csv'));
          
          if (csvFiles.length > 0) {
            // Sort by filename (which includes timestamp) to get the most recent
            csvFiles.sort().reverse();
            const latestCsvFile = csvFiles[0];
            
            // Convert CSV to Excel using Python pandas
            const excelFileName = latestCsvFile.replace('.csv', '.xlsx');
            const excelFilePath = path.join(process.cwd(), excelFileName);
            
            // Create a Python script for Excel conversion with proper imports and formatting
            const pythonScript = `
import pandas as pd
import openpyxl
import openpyxl.styles
import sys
import os

try:
    csv_file = "${latestCsvFile}"
    excel_file = "${excelFileName}"
    
    print(f"Converting {csv_file} to {excel_file}")
    
    # Check if CSV file exists
    if not os.path.exists(csv_file):
        print(f"Error: CSV file {csv_file} not found")
        sys.exit(1)
    
    # Read CSV file
    df = pd.read_csv(csv_file)
    print(f"Read {len(df)} rows from CSV")
    
    # Write to Excel with proper formatting
    with pd.ExcelWriter(excel_file, engine='openpyxl') as writer:
        # Write to Excel with index=False to avoid extra index column
        df.to_excel(writer, sheet_name='Shipments', index=False, startrow=0, startcol=0)
        
        # Get the workbook and worksheet
        workbook = writer.book
        worksheet = writer.sheets['Shipments']
        
        # Format headers with bold font and background color
        for col_num, column_name in enumerate(df.columns, 1):
            cell = worksheet.cell(row=1, column=col_num)
            cell.font = openpyxl.styles.Font(bold=True)
            cell.fill = openpyxl.styles.PatternFill(start_color='CCCCCC', end_color='CCCCCC', fill_type='solid')
        
        # Auto-adjust column widths
        for column in worksheet.columns:
            max_length = 0
            column_letter = column[0].column_letter
            for cell in column:
                try:
                    if cell.value and len(str(cell.value)) > max_length:
                        max_length = len(str(cell.value))
                except:
                    pass
            adjusted_width = min(max_length + 2, 50)
            worksheet.column_dimensions[column_letter].width = adjusted_width
    
    # Verify the file was created and has content
    if os.path.exists(excel_file):
        file_size = os.path.getsize(excel_file)
        print(f"Excel file size: {file_size} bytes")
        if file_size == 0:
            print("Warning: Excel file is empty")
        else:
            print(f"Successfully converted to Excel: {excel_file}")
            
            # Test reading it back to verify content is accessible
            test_df = pd.read_excel(excel_file, sheet_name='Shipments')
            print(f"Verification: Can read back {len(test_df)} rows, {len(test_df.columns)} columns")
    else:
        print(f"Error: Excel file {excel_file} was not created")
    
except Exception as e:
    print(f"Error converting to Excel: {str(e)}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
`;
            
            const convertProcess = spawn('python3', ['-c', pythonScript], {
              cwd: process.cwd(),
              stdio: ['pipe', 'pipe', 'pipe']
            });

            let convertOutput = '';
            let convertError = '';

            convertProcess.stdout.on('data', (data) => {
              convertOutput += data.toString();
            });

            convertProcess.stderr.on('data', (data) => {
              convertError += data.toString();
            });

            convertProcess.on('close', (convertCode) => {
              console.log(`Excel conversion process exited with code: ${convertCode}`);
              console.log(`Convert output: ${convertOutput}`);
              console.log(`Convert error: ${convertError}`);
              
              if (convertCode === 0 && fs.existsSync(excelFilePath)) {
                const stats = fs.statSync(excelFilePath);
                console.log(`Excel file created successfully: ${excelFilePath} (${stats.size} bytes)`);
                
                res.json({
                  success: true,
                  message: 'Fresh Excel file created successfully',
                  filename: excelFileName,
                  csvFile: latestCsvFile,
                  size: stats.size
                });
              } else {
                console.error('Excel conversion failed');
                res.status(500).json({ 
                  error: 'Failed to convert to Excel', 
                  details: convertError,
                  csvFile: latestCsvFile
                });
              }
            });

            convertProcess.on('error', (err) => {
              console.error('Failed to start Excel conversion:', err);
              res.status(500).json({ error: 'Failed to start Excel conversion process' });
            });
          } else {
            res.status(404).json({ error: 'No CSV file was created by main.py' });
          }
        } else {
          console.error('main.py execution failed:', errorOutput);
          res.status(500).json({ error: 'Failed to execute main.py', details: errorOutput });
        }
      });

      pythonProcess.on('error', (err) => {
        console.error('Failed to start main.py:', err);
        res.status(500).json({ error: 'Failed to start main.py process' });
      });
    } catch (error) {
      console.error('Unexpected error in create-fresh-excel:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // Download fresh data endpoint (legacy)
  app.get('/api/download-fresh-data', async (req, res) => {
    try {
      const { spawn } = await import('child_process');
      const path = await import('path');
      
      // Run the Python script to fetch fresh data
      const pythonProcess = spawn('python3', ['main.py'], {
        cwd: process.cwd(),
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let output = '';
      let errorOutput = '';

      pythonProcess.stdout.on('data', (data) => {
        output += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      pythonProcess.on('close', async (code) => {
        if (code === 0) {
          // Find the most recent CSV file
          const fs = await import('fs');
          const files = fs.readdirSync(process.cwd());
          const csvFiles = files.filter(file => file.startsWith('shipments_data_') && file.endsWith('.csv'));
          
          if (csvFiles.length > 0) {
            // Sort by filename (which includes timestamp) to get the most recent
            csvFiles.sort().reverse();
            const latestCsvFile = csvFiles[0];
            const csvFilePath = path.join(process.cwd(), latestCsvFile);
            
            // Convert CSV to Excel using Python pandas
            const excelFileName = latestCsvFile.replace('.csv', '.xlsx');
            const excelFilePath = path.join(process.cwd(), excelFileName);
            
            // Create a Python script file for better error handling
            const pythonScript = `
import pandas as pd
import sys
import os

try:
    csv_file = "${latestCsvFile}"
    excel_file = "${excelFileName}"
    
    print(f"Converting {csv_file} to {excel_file}")
    
    # Check if CSV file exists
    if not os.path.exists(csv_file):
        print(f"Error: CSV file {csv_file} not found")
        sys.exit(1)
    
    # Read CSV file
    df = pd.read_csv(csv_file)
    print(f"Read {len(df)} rows from CSV")
    
    # Write to Excel with formatting
    with pd.ExcelWriter(excel_file, engine='openpyxl') as writer:
        df.to_excel(writer, sheet_name='Shipments', index=False)
        
        # Get the worksheet to apply formatting
        worksheet = writer.sheets['Shipments']
        
        # Auto-adjust column widths
        for column in worksheet.columns:
            max_length = 0
            column_letter = column[0].column_letter
            for cell in column:
                try:
                    if len(str(cell.value)) > max_length:
                        max_length = len(str(cell.value))
                except:
                    pass
            adjusted_width = min(max_length + 2, 50)
            worksheet.column_dimensions[column_letter].width = adjusted_width
    
    # The context manager automatically saves and closes the file
    
    # Verify the file was created and has content
    if os.path.exists(excel_file):
        file_size = os.path.getsize(excel_file)
        print(f"Excel file size: {file_size} bytes")
        if file_size == 0:
            print("Warning: Excel file is empty")
    else:
        print(f"Error: Excel file {excel_file} was not created")
    
    print(f"Successfully converted to Excel: {excel_file}")
except Exception as e:
    print(f"Error converting to Excel: {str(e)}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
`;
            
            const convertProcess = spawn('python3', ['-c', pythonScript], {
              cwd: process.cwd(),
              stdio: ['pipe', 'pipe', 'pipe']
            });

            let convertOutput = '';
            let convertError = '';

            convertProcess.stdout.on('data', (data) => {
              convertOutput += data.toString();
            });

            convertProcess.stderr.on('data', (data) => {
              convertError += data.toString();
            });

            convertProcess.on('close', (convertCode) => {
              console.log(`Excel conversion process exited with code: ${convertCode}`);
              console.log(`Convert output: ${convertOutput}`);
              console.log(`Convert error: ${convertError}`);
              
              if (convertCode === 0 && fs.existsSync(excelFilePath)) {
                console.log(`Excel file created successfully: ${excelFilePath}`);
                
                // Check file size to ensure it's valid
                const stats = fs.statSync(excelFilePath);
                console.log(`Excel file size: ${stats.size} bytes`);
                
                if (stats.size > 0) {
                  // Set proper headers for Excel file download
                  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
                  res.setHeader('Content-Disposition', `attachment; filename="${excelFileName}"`);
                  res.setHeader('Cache-Control', 'no-cache');
                  res.setHeader('Content-Length', stats.size);
                  
                  // Send the Excel file for download
                  res.sendFile(excelFilePath, (err) => {
                    if (err) {
                      console.error('SendFile error:', err);
                      res.status(500).json({ error: 'Failed to download Excel file' });
                    } else {
                      console.log(`Excel file downloaded successfully: ${excelFileName}`);
                      // Clean up files after successful download
                      setTimeout(() => {
                        try {
                          if (fs.existsSync(excelFilePath)) fs.unlinkSync(excelFilePath);
                        } catch (cleanupErr) {
                          console.error('Cleanup error:', cleanupErr);
                        }
                      }, 10000); // Wait 10 seconds before cleanup
                    }
                  });
                } else {
                  console.error('Excel file is empty, falling back to CSV');
                  res.download(csvFilePath, latestCsvFile, (err) => {
                    if (err) {
                      console.error('CSV download error:', err);
                      res.status(500).json({ error: 'Failed to download file' });
                    } else {
                      console.log(`CSV file downloaded as fallback: ${latestCsvFile}`);
                    }
                  });
                }
              } else {
                console.error('Excel conversion failed, falling back to CSV');
                console.error('Conversion error output:', convertError);
                // Fallback to CSV download
                res.download(csvFilePath, latestCsvFile, (err) => {
                  if (err) {
                    console.error('CSV download error:', err);
                    res.status(500).json({ error: 'Failed to download file' });
                  } else {
                    console.log(`CSV file downloaded as fallback: ${latestCsvFile}`);
                  }
                });
              }
            });

            convertProcess.on('error', (err) => {
              console.error('Failed to start Excel conversion:', err);
              // Fallback to CSV download
              res.download(csvFilePath, latestCsvFile, (fallbackErr) => {
                if (fallbackErr) {
                  console.error('Fallback download error:', fallbackErr);
                  res.status(500).json({ error: 'Failed to download file' });
                }
              });
            });
          } else {
            res.status(404).json({ error: 'No CSV file found' });
          }
        } else {
          console.error('Python script failed:', errorOutput);
          res.status(500).json({ error: 'Failed to fetch fresh data', details: errorOutput });
        }
      });

      pythonProcess.on('error', (err) => {
        console.error('Failed to start Python script:', err);
        res.status(500).json({ error: 'Failed to start data extraction' });
      });

    } catch (error) {
      console.error('Download fresh data error:', error);
      res.status(500).json({ error: 'Failed to process request' });
    }
  });

  // Server-Sent Events endpoint for real-time updates
  const sseClients = new Set<any>();
  
  app.get('/api/sse', (req, res) => {
    // Set up SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });
    
    // Keep connection alive
    const keepAlive = setInterval(() => {
      res.write(':keep-alive\n\n');
    }, 30000);
    
    // Add client to set
    sseClients.add(res);
    
    // Remove client on disconnect
    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });
  
  // Function to broadcast updates to all SSE clients
  function broadcastUpdate(event: string, data: any) {
    const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    sseClients.forEach(client => {
      client.write(message);
    });
  }
  
  // Shipments API endpoint - fetch from database
  app.get('/api/shipments', async (req, res) => {
    try {
      const { db } = await import('./db');
      const { containers } = await import('@shared/schema');
      
      // Fetch all containers from database
      const shipments = await db.select().from(containers).limit(100); // Limit for performance
      
      res.json({ data: shipments, count: shipments.length });
    } catch (error) {
      console.error('Error loading shipment data from database:', error);
      res.status(500).json({ error: 'Failed to load shipment data' });
    }
  });

  return httpServer;
}

// Helper functions for CSV parsing
function parseCSVLine(line: string): string[] {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

function getEquipmentType(containerCount: string): string {
  const count = parseInt(containerCount) || 1;
  return count > 2 ? '40_DH' : '20_DS';
}

function getStatus(stoppedReason: string): string {
  if (stoppedReason && stoppedReason !== '') {
    return 'hold';
  }
  return 'active';
}

function getHoldStatus(stoppedReason: string): string {
  if (stoppedReason === 'cancelled_by_user') {
    return 'cancelled';
  } else if (stoppedReason === 'all_containers_terminated') {
    return 'completed';
  } else if (stoppedReason && stoppedReason !== '') {
    return 'hold-customs';
  }
  return '';
}

function getTerminal(podPort: string): string {
  const terminals: { [key: string]: string } = {
    'Charleston': 'Charleston Terminal',
    'Los Angeles': 'Los Angeles Terminal', 
    'New York / New Jersey': 'Maher Terminals (Maher) [E41G]',
    'Savannah': 'Garden City Terminal',
    'Long Beach': 'Long Beach Container Terminal'
  };
  return terminals[podPort] || `${podPort} Terminal`;
}

function cleanTags(tags: string): string {
  if (!tags) return '';
  
  return tags
    .replace(/^\["|"\]$/g, '')
    .replace(/",\s*"/g, ', ')
    .replace(/"/g, '')
    .substring(0, 100);
}

function generateContainerNumber(bolNumber: string, containerIds: string, containerIndex: number): string {
  if (!bolNumber) return '';
  
  // Generate a different container number from the BOL to avoid duplication
  // Extract the shipping line code and base number
  const match = bolNumber.match(/^([A-Z]{4})(.+)$/);
  if (match) {
    const [, lineCode, baseNumber] = match;
    
    // Create a different number by modifying the base number
    // Use a simple transformation to ensure it's different from the BOL
    const numericPart = baseNumber.replace(/\D/g, ''); // Extract numbers only
    const lastDigits = numericPart.slice(-6); // Get last 6 digits
    
    // Generate a different number by adding 100000 and taking modulo to keep it in range
    const newNumber = (parseInt(lastDigits) + 100000) % 1000000;
    const paddedNumber = newNumber.toString().padStart(6, '0');
    
    // For multiple containers, add a suffix
    if (containerIndex > 1) {
      return `${lineCode}${paddedNumber}-${containerIndex}`;
    }
    
    return `${lineCode}${paddedNumber}`;
  }
  
  // If pattern doesn't match, create a simple variation
  return bolNumber.replace(/(\d)$/, (match, digit) => {
    const newDigit = (parseInt(digit) + 1) % 10;
    return newDigit.toString();
  });
}
