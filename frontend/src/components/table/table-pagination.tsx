import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useCallback } from "react";

type TablePaginationProps = {
  page: number;
  setPage: (page: number) => void;
  pageSize: number;
  setPageSize: (pageSize: number) => void;
  totalPages: number;
};

export const TablePagination = ({
  page,
  setPage,
  pageSize,
  setPageSize,
  totalPages,
}: TablePaginationProps) => {
  return (
    <div className="mt-4 flex w-full items-center justify-between">
      <Paginator
        currentPage={page}
        lastPage={totalPages}
        onPageChange={setPage}
      />

      <Select
        value={String(pageSize)}
        onValueChange={(value) => setPageSize(Number(value))}
      >
        <SelectTrigger className="w-fit">
          <SelectValue placeholder="Select page size" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="10">10</SelectItem>
            <SelectItem value="15">15</SelectItem>
            <SelectItem value="30">30</SelectItem>
            <SelectItem value="50">50</SelectItem>
            <SelectItem value="100">100</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
};

type PaginatorProps = {
  currentPage: number;
  lastPage: number;
  onPageChange: (page: number) => void;
};

export const Paginator = ({
  currentPage,
  lastPage,
  onPageChange,
}: PaginatorProps) => {
  const totalPagesToDisplay = 5;

  const showLeftEllipsis = currentPage > Math.ceil(totalPagesToDisplay / 2);
  const showRightEllipsis =
    lastPage - currentPage > Math.floor(totalPagesToDisplay / 2);

  const handlePrevious = useCallback(() => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  }, [currentPage, onPageChange]);

  const handleNext = useCallback(() => {
    if (currentPage < lastPage) {
      onPageChange(currentPage + 1);
    }
  }, [currentPage, lastPage, onPageChange]);

  const getPageNumbers = useCallback(() => {
    if (lastPage <= totalPagesToDisplay) {
      return Array.from({ length: lastPage }, (_, i) => i + 1);
    }

    const half = Math.floor(totalPagesToDisplay / 2);
    let start = currentPage - half;
    let end = currentPage + half;

    if (start < 1) {
      start = 1;
      end = Math.min(totalPagesToDisplay, lastPage);
    }

    if (end > lastPage) {
      end = lastPage;
      start = Math.max(1, lastPage - totalPagesToDisplay + 1);
    }

    if (showLeftEllipsis) {
      start++;
    }

    if (showRightEllipsis) {
      end--;
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [currentPage, lastPage, showLeftEllipsis, showRightEllipsis]);

  const renderPaginationItems = useCallback(() => {
    const pageNumbers = getPageNumbers();
    return pageNumbers.map((pageNumber) => (
      <PaginationItem key={pageNumber}>
        <PaginationLink
          isActive={pageNumber === currentPage}
          onClick={() => onPageChange(pageNumber)}
        >
          {pageNumber}
        </PaginationLink>
      </PaginationItem>
    ));
  }, [currentPage, getPageNumbers, onPageChange]);

  return (
    <Pagination className="mx-0 w-fit">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={handlePrevious}
            aria-disabled={currentPage === 1}
          />
        </PaginationItem>
        {showLeftEllipsis && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}
        {renderPaginationItems()}
        {showRightEllipsis && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}
        <PaginationItem>
          <PaginationNext
            onClick={handleNext}
            aria-disabled={currentPage === lastPage}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};
