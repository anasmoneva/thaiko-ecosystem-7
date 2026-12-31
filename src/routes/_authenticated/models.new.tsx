import { createFileRoute, redirect } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState } from "react";

import { ModelWizard } from "@/components/garments/model-wizard";
import {
  blankModel,
  canApproveGarmentModels,
  canManageGarmentModels,
  canPublishGarmentModels,
} from "@/lib/garment-models";
import { useGarmentModelsState } from "@/lib/garment-store";
import { pageMeta } from "@/lib/head";
import { canManageStitching } from "@/lib/roles";

export const Route = createFileRoute("/_authenticated/models/new")({
  beforeLoad: ({ context }) => {
    if (!canManageGarmentModels(context.me.roles)) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: pageMeta(
      "പുതിയ മോഡൽ (New Garment Model) – THAIKO",
      "Create a garment model with its design, measurement template and stitching instructions.",
    ),
  }),
  component: NewModelPage,
});

function NewModelPage() {
  const { me } = Route.useRouteContext();
  const { models, loaded } = useGarmentModelsState();

  if (!loaded) {
    return (
      <div className="flex min-h-48 items-center justify-center rounded-2xl border bg-card p-6">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <NewModelForm
      existingCodes={models.map((model) => model.code)}
      publisher={me.fullName || me.email}
      canPublish={canPublishGarmentModels(me.roles)}
      canApprove={canApproveGarmentModels(me.roles)}
      canEditPrice={canManageStitching(me.roles)}
    />
  );
}

function NewModelForm({
  existingCodes,
  publisher,
  canPublish,
  canApprove,
  canEditPrice,
}: {
  existingCodes: string[];
  publisher: string;
  canPublish: boolean;
  canApprove: boolean;
  canEditPrice: boolean;
}) {
  const [initial] = useState(() =>
    blankModel(existingCodes, new Date().toISOString(), () => crypto.randomUUID()),
  );
  return (
    <ModelWizard
      initial={initial}
      isNew
      publisher={publisher}
      canPublish={canPublish}
      canApprove={canApprove}
      canEditPrice={canEditPrice}
    />
  );
}
