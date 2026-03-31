import React from 'react';

const Pagination = ({
    currentPage,
    totalData,
    rowPerPage,
    handlePage,
    handlePrev,
    handleNext,
    handleFirst,
    handleLast,
    handleRowPerPage,
    // total
}: {
    currentPage: number;
    totalData: number;
    rowPerPage: number;
    handlePage: (page: number) => void;
    handlePrev: () => void;
    handleNext: () => void;
    handleFirst: () => void;
    handleLast: () => void;
    handleRowPerPage: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    // total: number
}) => {
    const totalPages = Math.ceil(totalData / rowPerPage);
    const startItem = totalData === 0 ? 0 : (currentPage - 1) * rowPerPage + 1;
    const endItem = Math.min(currentPage * rowPerPage, totalData);
    const noData = totalData === 0;
    return (
        <div className="table-pagination">
            <div className="rows-per-page">
                <span>Rows per page:</span>
                <select
                    value={rowPerPage}
                    onChange={handleRowPerPage}
                >
                    {[5, 10, 25, 50, 100].map((n) => (
                        <option key={n} value={n}>
                            {n}
                        </option>
                    ))}
                </select>
                <span>
                    {startItem} - {endItem}
                </span>
            </div>
            <div className="flex items-center gap-2">
                <span>of</span>
                <span>{totalData}</span>
            </div>
            <div className="pagination-controls">
                <button
                    onClick={handleFirst}
                    disabled={noData || currentPage === 1}
                >
                    <i className="fa-solid fa-angles-left"></i>
                </button>
                <button
                    onClick={handlePrev}
                    disabled={noData || currentPage === 1}
                    className="borderbtn"
                >
                    <i className="fa-solid fa-angle-left"></i>
                </button>
                <span className="borderbtn">{noData ? 0 : currentPage}</span>
                <button
                    onClick={handleNext}
                    disabled={noData || currentPage === totalPages}
                    className="borderbtn"
                >
                    <i className="fa-solid fa-angle-right"></i>
                </button>
                <button
                    onClick={handleLast}
                    disabled={noData || currentPage === totalPages}
                >
                    <i className="fa-solid fa-angles-right"></i>
                </button>
            </div>
        </div>
    );
};

export default Pagination;
