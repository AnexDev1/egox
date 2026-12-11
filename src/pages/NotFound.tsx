import { Link } from 'react-router-dom';

export default function NotFound({ what = 'page' }: { what?: string }) {
  return (
    <div className="wrap band" style={{ textAlign: 'center' }}>
      <h1>We couldn't find that {what}</h1>
      <p className="lede" style={{ margin: '14px auto 24px' }}>
        It may have been removed from this demo, or the link is incomplete. Demo records live in each browser, so a record created on another device won't appear here unless its QR link carries it.
      </p>
      <div className="btn-row" style={{ justifyContent: 'center' }}>
        <Link className="btn primary" to="/">Go home</Link>
        <Link className="btn" to="/trees">Tree registry</Link>
      </div>
    </div>
  );
}
