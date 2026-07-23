import { redirect } from 'next/navigation';

// The public entry point is package selection.
export default function HomePage() {
  redirect('/packages');
}
