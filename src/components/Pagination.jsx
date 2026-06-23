import { useTranslation } from "react-i18next";

const PAGE_SIZES = [10, 25];

// Pagination bar: a page-size selector (10 / 25) plus prev/next controls.
const Pagination = ({ page, pageCount, onPage, pageSize, onPageSize }) => {
  const { t } = useTranslation();

  return (
    <div className="pagination-bar">
      <label className="page-size">
        <span className="small cell-muted">{t("pagination.perPage")}</span>
        <select
          className="form-select form-select-sm"
          value={pageSize}
          onChange={(e) => onPageSize(Number(e.target.value))}
        >
          {PAGE_SIZES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>

      {pageCount > 1 && (
        <div className="page-nav">
          <button
            type="button"
            className="cal-icon-btn"
            disabled={page === 1}
            onClick={() => onPage(page - 1)}
            aria-label={t("pagination.prev")}
          >
            <i className="bi bi-chevron-left"></i>
          </button>
          <span className="small">
            {page} / {pageCount}
          </span>
          <button
            type="button"
            className="cal-icon-btn"
            disabled={page === pageCount}
            onClick={() => onPage(page + 1)}
            aria-label={t("pagination.next")}
          >
            <i className="bi bi-chevron-right"></i>
          </button>
        </div>
      )}
    </div>
  );
};

export default Pagination;
