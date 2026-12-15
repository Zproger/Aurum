import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FileUp, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { MonthSelector } from "@/components/layout/MonthSelector";
import { YearSelector } from "@/components/layout/YearSelector";
import { TransactionsTable } from "@/components/transactions/TransactionsTable";
import { TransactionFormModal } from "@/components/transactions/TransactionFormModal";
import { useTransactions, useDeleteTransaction, useTransactionYears } from "@/hooks/useTransactions";
import { useCategories } from "@/hooks/useCategories";
import { useTags } from "@/hooks/useTags";
import type { TransactionSort } from "@/api/transactions";
import { QueryStateNotice } from "@/components/ui/QueryStateNotice";
import { useTranslation } from "@/lib/i18n";
import { queryDisplayState } from "@/lib/queryDisplayState";
import { buildHierarchicalCategories, translateCategoryName } from "@/lib/categoryLabels";
import type { Transaction, TransactionType } from "@/types";
import { confirmAction } from "@/lib/confirm";
import { PageHeader } from "@/components/ui/Page";
import { Dialog } from "@/components/ui/Dialog";

const PAGE_SIZE = 20;

/** Parses a query-param month, falling back to `fallback` for anything
 * missing or out of range (e.g. a hand-edited URL). Must check `value`
 * for null before `Number()` — `Number(null)` is 0, not NaN, so a missing
 * param would otherwise silently pass the integer check and clamp to 1. */
function parseMonthParam(value: string | null, fallback: number): number {
  if (value === null) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 12 ? parsed : fallback;
}

function parseYearParam(value: string | null, fallback: number): number {
  if (value === null) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function TransactionsPage() {
  const { t, language } = useTranslation();
  const now = new Date();
  // Deep-linked from the Dashboard's "All transactions" link, which carries
  // the month/year the user was already looking at (?year=&month=) so this
  // page doesn't reset back to the current month.
  const [searchParams] = useSearchParams();
  const [year, setYear] = useState(() => parseYearParam(searchParams.get("year"), now.getFullYear()));
  const [month, setMonth] = useState(() => parseMonthParam(searchParams.get("month"), now.getMonth() + 1));
  const [type, setType] = useState<TransactionType | "">("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [tagId, setTagId] = useState<string>("");
  const [sort, setSort] = useState<TransactionSort>("date_desc");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Sort is an ordering, not a filter, so it does not count as "active".
  const activeFilterCount = [type, categoryId, tagId].filter(Boolean).length;

  // Raw text follows every keystroke; the debounced value is what actually
  // drives the query, so we're not refetching on every character typed.
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);
  const isSearching = search.length > 0;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const { data: categories } = useCategories();
  const { data: tags } = useTags();
  const { data: years } = useTransactionYears();
  const { data, isLoading, isError } = useTransactions({
    // A search looks for a purchase from an unknown month, so it must span
    // every period instead of being boxed into the currently selected one.
    year: isSearching ? undefined : year,
    month: isSearching ? undefined : month,
    search: isSearching ? search : undefined,
    type: type || undefined,
    category_id: categoryId ? Number(categoryId) : undefined,
    tag_id: tagId ? Number(tagId) : undefined,
    sort,
    page,
    page_size: PAGE_SIZE,
  });
  const displayState = queryDisplayState(data !== undefined, isLoading, isError);
  const deleteTransaction = useDeleteTransaction();

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;
  // Grouped by kind and hierarchical within each group (a subcategory right
  // under its own parent, indented) — a bare "Sweets" option next to
  // top-level categories reads as if it were one itself.
  const expenseCategoryOptions = buildHierarchicalCategories(
    (categories ?? []).filter((category) => category.kind === "expense"),
    language
  );
  const incomeCategoryOptions = buildHierarchicalCategories(
    (categories ?? []).filter((category) => category.kind === "income"),
    language
  );

  function openCreateModal() {
    setEditingTransaction(null);
    setModalOpen(true);
  }

  function openEditModal(transaction: Transaction) {
    setEditingTransaction(transaction);
    setModalOpen(true);
  }

  async function handleDelete(transaction: Transaction) {
    if (await confirmAction({ message: t("transactions.confirmDelete", { description: transaction.description }), tone: "danger" })) {
      deleteTransaction.mutate(transaction.id);
    }
  }

  /** Leaves search mode and switches the month/year selectors to whichever
   * month the picked transaction is in, so the user lands back in the normal
   * browsing view with it in context instead of a flat result list. */
  function handleJumpToMonth(transaction: Transaction) {
    const date = new Date(`${transaction.date}T00:00:00`);
    setYear(date.getFullYear());
    setMonth(date.getMonth() + 1);
    setSearchInput("");
    setSearch("");
    setPage(1);
  }


  // Rendered inline on desktop and inside the mobile filter sheet.
  const filterControls = (
    <>
    <Select
      value={type}
      onChange={(event) => {
        setType(event.target.value as TransactionType | "");
        setPage(1);
      }}
      className="sm:w-48"
    >
      <option value="">{t("transactions.allTypes")}</option>
      <option value="expense">{t("transactions.expense")}</option>
      <option value="income">{t("transactions.income")}</option>
      <option value="transfer">{t("transactions.transfer")}</option>
    </Select>
    <Select
      value={categoryId}
      onChange={(event) => {
        setCategoryId(event.target.value);
        setPage(1);
      }}
      className="sm:w-56"
    >
      <option value="">{t("transactions.allCategories")}</option>
      {expenseCategoryOptions.length > 0 && (
        <optgroup label={t("reports.expenseGroup")}>
          {expenseCategoryOptions.map((category) => (
            <option key={category.id} value={category.id}>
              {category.indented ? `    ↳ ` : ""}
              {translateCategoryName(category.name)}
            </option>
          ))}
        </optgroup>
      )}
      {incomeCategoryOptions.length > 0 && (
        <optgroup label={t("reports.incomeGroup")}>
          {incomeCategoryOptions.map((category) => (
            <option key={category.id} value={category.id}>
              {category.indented ? `    ↳ ` : ""}
              {translateCategoryName(category.name)}
            </option>
          ))}
        </optgroup>
      )}
    </Select>
    {tags && tags.length > 0 && (
      <Select
        value={tagId}
        onChange={(event) => {
          setTagId(event.target.value);
          setPage(1);
        }}
        className="sm:w-48"
      >
        <option value="">{t("transactions.allTags")}</option>
        {tags.map((tag) => (
          <option key={tag.id} value={tag.id}>
            {tag.name}
          </option>
        ))}
      </Select>
    )}
    <Select
      value={sort}
      onChange={(event) => {
        setSort(event.target.value as TransactionSort);
        setPage(1);
      }}
      className="sm:w-56"
    >
      <option value="date_desc">{t("transactions.sortDateDesc")}</option>
      <option value="amount_desc">{t("transactions.sortAmountDesc")}</option>
      <option value="amount_asc">{t("transactions.sortAmountAsc")}</option>
    </Select>
    </>
  );

  return (
    <div className="space-y-5">
      <PageHeader title={t("nav.transactions")} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className={`min-w-0 flex-1 ${isSearching ? "pointer-events-none opacity-50" : ""}`}>
            <MonthSelector
              month={month}
              onChange={(value) => {
                setMonth(value);
                setPage(1);
              }}
            />
          </div>
          <div className={isSearching ? "pointer-events-none opacity-50" : ""}>
            <YearSelector
              years={years ?? [now.getFullYear()]}
              year={year}
              onChange={(value) => {
                setYear(value);
                setPage(1);
              }}
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/transactions/import" className="flex-1 sm:flex-none">
            <Button variant="secondary" className="w-full sm:w-auto">
              <FileUp size={16} />
              {t("transactions.importButton")}
            </Button>
          </Link>
          <Button onClick={openCreateModal} className="flex-1 sm:w-auto">
            <Plus size={16} />
            {t("transactions.addButton")}
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <Input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder={t("transactions.searchPlaceholder")}
          className="pl-9 pr-9"
        />
        {searchInput && (
          <button
            type="button"
            aria-label={t("common.clear")}
            onClick={() => {
              setSearchInput("");
              setSearch("");
              setPage(1);
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-text-muted hover:bg-surface-2 hover:text-text-primary"
          >
            <X size={15} />
          </button>
        )}
      </div>
      {isSearching && <p className="text-xs text-text-muted">{t("transactions.searchAcrossAllTime")}</p>}

      {/* Desktop: filters inline. Phones: one "Filters" button opening a
       * bottom sheet, so four full-width selects do not push the list
       * below the fold. */}
      <div className="hidden gap-3 sm:flex sm:flex-row">
        {filterControls}
      </div>
      <div className="sm:hidden">
        <Button variant="secondary" className="w-full" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog">
          <SlidersHorizontal size={16} aria-hidden="true" />
          {activeFilterCount > 0 ? t("transactions.filtersActive", { count: activeFilterCount }) : t("transactions.filters")}
        </Button>
      </div>
      <Dialog open={filtersOpen} onClose={() => setFiltersOpen(false)} title={t("transactions.filters")}>
        <div className="flex flex-col gap-3">
          {filterControls}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setType("");
                setCategoryId("");
                setTagId("");
                setSort("date_desc");
                setPage(1);
              }}
            >
              {t("transactions.resetFilters")}
            </Button>
            <Button onClick={() => setFiltersOpen(false)}>{t("common.showResults")}</Button>
          </div>
        </div>
      </Dialog>

      <Card>
        <CardHeader>
          <CardTitle>{t("nav.transactions")}</CardTitle>
          {data && <span className="text-xs text-text-muted">{t("common.totalCount", { count: data.total })}</span>}
        </CardHeader>
        <CardContent>
          <QueryStateNotice
            state={displayState}
            unavailableText={t("transactions.unavailable")}
            staleText={t("transactions.stale")}
            className="mb-3"
          />
          {displayState === "loading" ? (
            <p className="py-12 text-center text-sm text-text-muted">{t("common.loading")}</p>
          ) : displayState === "unavailable" ? null : (
            <TransactionsTable
              items={data?.items ?? []}
              onEdit={openEditModal}
              onDelete={handleDelete}
              onJumpToMonth={isSearching ? handleJumpToMonth : undefined}
            />
          )}

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-center gap-3 text-sm">
              <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                {t("common.back")}
              </Button>
              <span className="text-text-muted">{t("common.pageOf", { page, total: totalPages })}</span>
              <Button variant="secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                {t("common.next")}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <TransactionFormModal open={modalOpen} onClose={() => setModalOpen(false)} transaction={editingTransaction} />
    </div>
  );
}
