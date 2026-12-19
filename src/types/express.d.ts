// Adds `req.user` and `req.session` to Express's Request type so we can use
// them without casts. They are set by the requireAuth middleware and are
// undefined on routes that do not use it.

// Small shape of the logged-in user we attach to requests.
// Deliberately excludes passwordHash so it can never leak into a response.
interface AuthenticatedUser {
  id: string;
  email: string;
  createdAt: Date;
}

interface AuthenticatedSession {
  id: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      session?: AuthenticatedSession;
    }
  }
}

export {};
