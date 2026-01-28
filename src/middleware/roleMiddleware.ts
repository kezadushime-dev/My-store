import { Response, NextFunction } from 'express';

export const roleMiddleware = (roles: string[]) => {
    return (req: any, res: Response, next: NextFunction) => {
        if (!req.userRole) {
            return res.status(401).json({ error: "Unauthorized - Role not found" });
        }

        if (!roles.includes(req.userRole)) {
            return res.status(403).json({ 
                error: `Forbidden - Required roles: ${roles.join(' or ')}` 
            });
        }

        next();
    };
};

export const authorize = (...roles: string[]) => {
    return roleMiddleware(roles);
};