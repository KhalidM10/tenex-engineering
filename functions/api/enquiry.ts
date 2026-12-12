/** Cloudflare Pages Function: POST /api/enquiry. Logic lives in src/server/enquiry.ts. */
import { handle, type Env } from '../../src/server/enquiry';

export const onRequest = (ctx: { request: Request; env: Env }) => handle(ctx.request, ctx.env);
