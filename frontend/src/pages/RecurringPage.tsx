import { useState } from "react";
import { Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { RecurringList } from "@/components/recurring/RecurringList";
import { RecurringFormModal } from "@/components/recurring/RecurringFormModal";
import { useDeleteRecurring, usePostRecurring, useRecurring } from "@/hooks/useRecurring";
import { QueryStateNotice } from "@/components/ui/QueryStateNotice";
import { useTranslation } from "@/lib/i18n";
import { queryDisplayState } from "@/lib/queryDisplayState";
import type { RecurringTransaction } from "@/types";
import { confirmAction } from "@/lib/confirm";
import { PageHeader } from "@/components/ui/Page";

export function RecurringPage() {
  const { t } = useTranslation();
  const { data: items, isLoading, isError } = useRecurring();
  const displayState = queryDisplayState(items !== undefined, isLoading, isError);
  const deleteRecurring = useDeleteRecurring();
  const postRecurring = usePostRecurring();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RecurringTransaction | null>(null);

  function openCreateModal() {
    setEditingItem(null);
    setModalOpen(true);
  }

  function openEditModal(item: RecurringTransaction) {
    setEditingItem(item);
    setModalOpen(true);
  }

  async function handleDelete(item: RecurringTransaction) {
    if (await confirmAction({ message: t("recurring.confirmDelete", { name: item.description }), tone: "danger" })) {
      deleteRecurring.mutate(item.id);
    }
  }

  function handlePost(item: RecurringTransaction) {
    postRecurring.mutate(item.id);
  }

  return (
    <div className="space-y-5">
      <PageHeader title={t("nav.recurring")} />
      <Card>
        <CardHeader>
          <CardTitle>{t("nav.recurring")}</CardTitle>
          <Button onClick={openCreateModal}>
            <Plus size={16} />
            {t("common.add")}
          </Button>
        </CardHeader>
        <CardContent>
          <QueryStateNotice
            state={displayState}
            unavailableText={t("recurring.unavailable")}
            staleText={t("recurring.stale")}
            className="mb-3"
          />
          {displayState === "loading" ? (
            <p className="py-10 text-center text-sm text-text-muted">{t("common.loading")}</p>
          ) : displayState === "unavailable" ? null : (
            <RecurringList onAdd={openCreateModal}
              items={items ?? []}
              onPost={handlePost}
              onEdit={openEditModal}
              onDelete={handleDelete}
              isPosting={postRecurring.isPending}
            />
          )}
        </CardContent>
      </Card>

      <RecurringFormModal open={modalOpen} onClose={() => setModalOpen(false)} recurring={editingItem} />
    </div>
  );
}
