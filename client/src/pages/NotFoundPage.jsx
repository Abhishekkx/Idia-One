import { Button } from '../components/ui/Button.jsx';
import { EmptyState } from '../components/ui/Feedback.jsx';

export default function NotFoundPage() {
  return (
    <section className="container page page--narrow">
      <EmptyState title="This page does not exist" action={<Button to="/">Go to the home page</Button>}>
        The link may be old or mistyped.
      </EmptyState>
    </section>
  );
}
