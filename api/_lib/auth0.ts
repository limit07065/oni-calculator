import { VercelRequest, VercelResponse } from '@vercel/node';
import { verify } from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';

const client = jwksClient({
  jwksUri: `https://${process.env.AUTH0_DOMAIN}/.well-known/jwks.json`,
  cache: true,
  cacheMaxAge: 86400000, // 24 hours
});

function getKey(header: any, callback: any) {
  client.getSigningKey(header.kid, (err, key) => {
    if (err) {
      callback(err);
      return;
    }
    const signingKey = key?.getPublicKey();
    callback(null, signingKey);
  });
}

export interface AuthenticatedRequest extends VercelRequest {
  user?: {
    sub: string;
    email: string;
    name: string;
  };
}

export async function verifyAuth0Token(
  req: AuthenticatedRequest,
  res: VercelResponse
): Promise<boolean> {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No authorization token provided' });
      return false;
    }

    const token = authHeader.substring(7);

    return new Promise((resolve) => {
      verify(
        token,
        getKey,
        {
          audience: process.env.AUTH0_CLIENT_ID,
          issuer: `https://${process.env.AUTH0_DOMAIN}/`,
        },
        (err, decoded) => {
          if (err) {
            res.status(401).json({ error: 'Invalid token' });
            resolve(false);
            return;
          }

          req.user = decoded as any;
          resolve(true);
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: 'Token verification failed' });
    return false;
  }
}

export function requireAuth(
  handler: (req: AuthenticatedRequest, res: VercelResponse) => Promise<void>
) {
  return async (req: AuthenticatedRequest, res: VercelResponse) => {
    const isValid = await verifyAuth0Token(req, res);
    if (!isValid) return;
    
    return handler(req, res);
  };
}
