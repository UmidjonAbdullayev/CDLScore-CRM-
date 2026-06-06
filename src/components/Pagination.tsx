interface Props {
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  loading?: boolean;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, totalCount, pageSize, loading, onPageChange }: Props) {
  if (totalCount === 0) return null;

  const start = page * pageSize + 1;
  const end = Math.min((page + 1) * pageSize, totalCount);
  const canPrev = page > 0 && !loading;
  const canNext = page < totalPages - 1 && !loading;

  return (
    <div className="table-pagination">
      <span className="table-pagination-info">
        Showing {start.toLocaleString()}–{end.toLocaleString()} of {totalCount.toLocaleString()}
      </span>
      <div className="table-pagination-actions">
        <button
          type="button"
          className="btn btn-ghost"
          style={{ fontSize: 12 }}
          disabled={!canPrev}
          onClick={() => onPageChange(page - 1)}
        >
          <i className="ti ti-chevron-left" /> Previous
        </button>
        <span className="table-pagination-page">
          Page {page + 1} of {Math.max(totalPages, 1)}
        </span>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ fontSize: 12 }}
          disabled={!canNext}
          onClick={() => onPageChange(page + 1)}
        >
          Next <i className="ti ti-chevron-right" />
        </button>
      </div>
    </div>
  );
}
