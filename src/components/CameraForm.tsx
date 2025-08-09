import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";

type Camera = {
  id: string;
  name: string;
  zone: string;
  isOnline: boolean;
  streamUrl: string;
};

const zones = ["Zone A", "Zone B", "Zone C"];

interface CameraFormProps {
  onAddCamera: (camera: Omit<Camera, "id">) => void;
  onUpdateCamera?: (
    cameraId: string,
    updates: Partial<Omit<Camera, "id">>
  ) => void;
  editingCamera?: Camera | null;
  zones: string[];
  zoneLabels?: Record<string, string>;
}

const CameraForm: React.FC<CameraFormProps> = ({
  onAddCamera,
  onUpdateCamera,
  editingCamera,
  zones,
  zoneLabels,
}) => {
  const [form, setForm] = useState({
    name: editingCamera?.name ?? "",
    zone: editingCamera?.zone ?? "",
    streamUrl: editingCamera?.streamUrl ?? "",
    isOnline: editingCamera?.isOnline ?? true,
  });

  useEffect(() => {
    setForm({
      name: editingCamera?.name ?? "",
      zone: editingCamera?.zone ?? "",
      streamUrl: editingCamera?.streamUrl ?? "",
      isOnline: editingCamera?.isOnline ?? true,
    });
  }, [editingCamera]);

  const handleSubmit = () => {
    if (!form.name || !form.zone || !form.streamUrl) return;

    if (editingCamera && onUpdateCamera) {
      onUpdateCamera(editingCamera.id, {
        name: form.name,
        zone: form.zone,
        streamUrl: form.streamUrl,
        isOnline: form.isOnline,
      });
    } else {
      const newCamera: Omit<Camera, "id"> = {
        name: form.name,
        zone: form.zone,
        isOnline: form.isOnline,
        streamUrl: form.streamUrl,
      };
      onAddCamera(newCamera);
    }

    setForm({
      name: "",
      zone: "",
      streamUrl: "",
      isOnline: true,
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* === FORMULAIRE === */}
      <div className="p-4 border rounded-xl space-y-4 w-full max-w-xl bg-background text-foreground shadow-sm">
        <h2 className="text-xl font-semibold">
          {editingCamera ? "Modifier la caméra" : "Add new camera"}
        </h2>

        <div className="space-y-2">
          <Label htmlFor="name">Nom</Label>
          <Input
            id="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="ex: Main Entrance"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="streamUrl">Camera stream URL</Label>
          <Input
            id="streamUrl"
            value={form.streamUrl}
            onChange={(e) => setForm({ ...form, streamUrl: e.target.value })}
            placeholder="https://..."
          />
        </div>

        {/* ACCORDÉON - ZONE */}
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="zone">
            <AccordionTrigger>
              Zone :
              {form.zone
                ? ` ${zoneLabels?.[form.zone] ?? form.zone}`
                : " Select a zone"}
            </AccordionTrigger>
            <AccordionContent>
              {zones.map((z) => (
                <div
                  key={z}
                  onClick={() => setForm({ ...form, zone: z })}
                  className="px-4 py-2 hover:bg-muted cursor-pointer rounded"
                >
                  {zoneLabels?.[z] ?? z}
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* TOGGLE ONLINE */}
        <div className="flex items-center justify-between">
          <Label htmlFor="isOnline">Active Camera</Label>
          <Switch
            id="isOnline"
            checked={form.isOnline}
            onCheckedChange={(checked) =>
              setForm({ ...form, isOnline: checked })
            }
          />
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!form.name || !form.zone || !form.streamUrl}
        >
          {editingCamera ? "Save" : "Add camera"}
        </Button>
      </div>
    </div>
  );
};

export default CameraForm;
