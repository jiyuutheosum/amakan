import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Marks a route as exempt from SessionGuard's JWT/session check. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
