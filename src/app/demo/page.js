import { redirect } from 'next/navigation';

// The scroll story used to live at /demo; it is now the home page. Keep old links (incl. ?stage=N) working.
export default async function DemoRedirect({ searchParams }) {
  const params = new URLSearchParams(await searchParams);
  const query = params.toString();
  redirect(query ? `/?${query}` : '/');
}
