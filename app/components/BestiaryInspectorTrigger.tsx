"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Box } from "lucide-react";
import type { BestiaryCreatureId } from "./BestiaryInspectorModal";

const BestiaryInspectorModal = dynamic(() => import("./BestiaryInspectorModal"), {
  ssr: false,
});

const QUICK_CREATURES: { id: BestiaryCreatureId; label: string }[] = [
  { id: "vulpes", label: "Vulpes" },
  { id: "ciervo", label: "Ciervo" },
  { id: "buho", label: "Buho" },
  { id: "corcel", label: "Corcel" },
  { id: "phoenix", label: "Phoenix" },
];

export default function BestiaryInspectorTrigger() {
  const [openCreature, setOpenCreature] = useState<BestiaryCreatureId | null>(null);

  return (
    <>
      <div className="c-bestiary-3d" aria-label="Inspeccion 3D de criaturas del Bestiario">
        <button
          type="button"
          className="c-btn c-btn--ember"
          onClick={() => setOpenCreature("vulpes")}
        >
          <Box size={14} />
          <span>Inspeccionar Bestiario en 360</span>
        </button>
        <div className="c-bestiary-3d__pills">
          {QUICK_CREATURES.map((c) => (
            <button
              key={c.id}
              type="button"
              className="c-bestiary-3d__pill"
              onClick={() => setOpenCreature(c.id)}
            >
              {c.label} 3D
            </button>
          ))}
        </div>
      </div>

      {openCreature ? (
        <BestiaryInspectorModal
          initialCreature={openCreature}
          onClose={() => setOpenCreature(null)}
        />
      ) : null}
    </>
  );
}
