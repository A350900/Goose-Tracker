import { Link } from '../lib/router.tsx'

export const Loading = () => <div className="state" aria-busy="true"><span className="spinner" /> Loading…</div>

export const ErrorState = ({ message }: { message: string }) => (
  <div className="state state-error">
    <p>{message}</p>
    <Link href="/" className="btn">Back to home</Link>
  </div>
)

export const SampleBadge = () => (
  <span className="badge badge-sample" title="Fleet counts are rounded sample data for development, not verified figures.">Sample data</span>
)
