import './StudioLoader.css';

export default function StudioLoader({ page = false }: { page?: boolean }) {
  return (
    <div
      role="status"
      className={page ? 'studio-loader page-loader' : 'studio-loader'}
    >
      <span className="sr-only">
        {page ? 'Loading page' : 'Loading sculptures'}
      </span>
      <div className="loader-seal" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
