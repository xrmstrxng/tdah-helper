import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { AppError } from '@echodump/contracts';

export interface AuthenticatedRequest {
  /** Set by the access token guard from the token's `sub`. */
  userId?: string;
}

/** The authenticated user's ID. Every repository call filters by it. */
export const CurrentUserId = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  const { userId } = context.switchToHttp().getRequest<AuthenticatedRequest>();
  // Only reachable on a @Public() route by mistake.
  if (!userId) throw new AppError('UNAUTHENTICATED');
  return userId;
});
