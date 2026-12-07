import { Link } from 'react-router';
import { Panel } from '../components/ui';

export function NotFoundPage() {
  return (
    <Panel className="py-10 text-center">
      <h1 className="text-lg font-bold">Page not found</h1>
      <Link to="/" className="mt-3 inline-block text-brand-400 underline">
        Go home
      </Link>
    </Panel>
  );
}
