import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../ui/Button.jsx';

export function Closing() {
  const { user, isAdmin } = useAuth();
  const to = isAdmin ? '/admin' : user ? '/awards' : '/register';

  return (
    <div className="closing__row">
      <h2 className="closing__title">
        <span className="closing__label">Nominations close on</span>
        31 January 2027
      </h2>
      <div className="closing__side">
        <p>Create an account, choose up to two categories and send each nomination in a few minutes.</p>
        <Button to={to} size="lg">
          {isAdmin ? 'Open the admin' : 'Start a nomination'}
        </Button>
      </div>
    </div>
  );
}
