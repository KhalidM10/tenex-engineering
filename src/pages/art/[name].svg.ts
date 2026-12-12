import type { APIRoute } from 'astro';
import { drawingFile, drawingNames } from '../../lib/art';
export const getStaticPaths = () => drawingNames().map((name) => ({ params: { name } }));
export const GET: APIRoute = ({ params }) => new Response(drawingFile(params.name as string), { headers: { 'Content-Type': 'image/svg+xml' } });
