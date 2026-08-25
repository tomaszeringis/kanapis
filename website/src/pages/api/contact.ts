import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json();
  const backendUrl = process.env.BACKEND_API_URL;

  if (!backendUrl) {
    return new Response(JSON.stringify({
      error: 'Backend API not configured'
    }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }

  const payload = {
    name: body.name,
    email: body.email,
    subject: body.subject || `[Quote] ${body.productName || body.category}`,
    message: body.message,
    website: body.name_hp || '',
    recaptchaToken: body.recaptchaToken || '',
    category: body.category,
    productId: body.productId,
    advisorAnswers: body.advisorAnswers,
  };

  const res = await fetch(backendUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  return new Response(JSON.stringify(data), {
    status: res.status,
    headers: { 'Content-Type': 'application/json' },
  });
};
