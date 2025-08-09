import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CameraCard } from "./CameraCard";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import CameraForm from "./CameraForm";
import { Shield, Server, Activity } from "lucide-react";
import { useState, useEffect } from "react";

type Camera = {
  id: string;
  name: string;
  isOnline: boolean;
  streamUrl: string;
  zone: string;
};

// Default camera data
const defaultCameras: Camera[] = [
  {
    id: "cam-001",
    name: "Main Entrance",
    isOnline: true,
    streamUrl: "https://example.com/stream/cam-001",
    zone: "Zone A",
  },
  {
    id: "cam-002",
    name: "Server Rack 1",
    isOnline: true,
    streamUrl: "https://example.com/stream/cam-002",
    zone: "Zone A",
  },
  {
    id: "cam-003",
    name: "Server Rack 2",
    isOnline: false,
    streamUrl: "https://example.com/stream/cam-003",
    zone: "Zone A",
  },
  {
    id: "cam-0010",
    name: "Server Rack 2",
    isOnline: false,
    streamUrl: "https://example.com/stream/cam-0010",
    zone: "Zone A",
  },
  {
    id: "cam-004",
    name: "Emergency Exit",
    isOnline: true,
    streamUrl: "https://example.com/stream/cam-004",
    zone: "Zone B",
  },
  {
    id: "cam-005",
    name: "Server Rack 3",
    isOnline: true,
    streamUrl: "https://example.com/stream/cam-005",
    zone: "Zone B",
  },
  {
    id: "cam-006",
    name: "Cooling System",
    isOnline: true,
    streamUrl: "https://example.com/stream/cam-006",
    zone: "Zone B",
  },
  {
    id: "cam-007",
    name: "Power Distribution",
    isOnline: false,
    streamUrl: "https://example.com/stream/cam-007",
    zone: "Zone C",
  },
  {
    id: "cam-008",
    name: "Data Center Floor",
    isOnline: true,
    streamUrl: "https://example.com/stream/cam-008",
    zone: "Zone C",
  },
  {
    id: "cam-009",
    name: "Security Desk",
    isOnline: true,
    streamUrl: "https://example.com/stream/cam-009",
    zone: "Zone C",
  },
];

export const Dashboard = () => {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCamera, setEditingCamera] = useState<Camera | null>(null);
  const [zoneNames, setZoneNames] = useState({
    "Zone A": "Zone A - Main Infrastructure",
    "Zone B": "Zone B - Support Systems",
    "Zone C": "Zone C - Security & Control",
  });
  const [editingZone, setEditingZone] = useState<string | null>(null);
  const [zoneEditValue, setZoneEditValue] = useState("");

  // Load cameras from localStorage on component mount
  useEffect(() => {
    const stored = localStorage.getItem("dashboard-cameras");
    if (stored) {
      const parsed: Camera[] = JSON.parse(stored);
      const labelToKeyMap: Record<string, string> = {
        "Zone A - Main Infrastructure": "Zone A",
        "Zone B - Support Systems": "Zone B",
        "Zone C - Security & Control": "Zone C",
      };
      const normalized = parsed.map((cam) => {
        const mappedFromExact = labelToKeyMap[cam.zone];
        if (mappedFromExact) return { ...cam, zone: mappedFromExact };

        const zoneKeyCandidates = ["Zone A", "Zone B", "Zone C"] as const;
        const mappedFromPrefix = zoneKeyCandidates.find((k) =>
          cam.zone?.startsWith(k)
        );
        return mappedFromPrefix ? { ...cam, zone: mappedFromPrefix } : cam;
      });
      setCameras(normalized);
    } else {
      setCameras(defaultCameras);
    }
  }, []);

  // Load zone names from localStorage on component mount
  useEffect(() => {
    const storedZoneNames = localStorage.getItem("dashboard-zone-names");
    if (storedZoneNames) {
      try {
        const parsed = JSON.parse(storedZoneNames);
        // Only assign for known keys to avoid unexpected entries
        setZoneNames((prev) => ({
          ...prev,
          ...["Zone A", "Zone B", "Zone C"].reduce(
            (acc, key) => ({ ...acc, [key]: parsed[key] ?? prev[key] }),
            {}
          ),
        }));
      } catch {
        // ignore invalid JSON
      }
    }
  }, []);

  // Persist zone names whenever they change
  useEffect(() => {
    localStorage.setItem("dashboard-zone-names", JSON.stringify(zoneNames));
  }, [zoneNames]);

  // Save cameras to localStorage whenever cameras change
  useEffect(() => {
    localStorage.setItem("dashboard-cameras", JSON.stringify(cameras));
  }, [cameras]);

  const addCamera = (newCamera: Omit<Camera, "id">) => {
    const getNextCameraId = () => {
      const ids = cameras
        .map((cam) => parseInt(cam.id.replace("cam-", "")))
        .filter((n) => !isNaN(n));
      const max = ids.length > 0 ? Math.max(...ids) : 0;
      return `cam-${String(max + 1).padStart(3, "0")}`;
    };

    const cameraWithId: Camera = {
      ...newCamera,
      id: getNextCameraId(),
    };

    setCameras((prev) => [...prev, cameraWithId]);
    setIsModalOpen(false);
  };

  const deleteCamera = (cameraId: string) => {
    setCameras((prev) => prev.filter((cam) => cam.id !== cameraId));
  };

  const updateCamera = (
    cameraId: string,
    updates: Partial<Omit<Camera, "id">>
  ) => {
    setCameras((prev) =>
      prev.map((cam) => (cam.id === cameraId ? { ...cam, ...updates } : cam))
    );
  };

  const handleToggleOnline = (cameraId: string, newOnline: boolean) => {
    updateCamera(cameraId, { isOnline: newOnline });
  };

  const startEditCamera = (cameraId: string) => {
    const target = cameras.find((c) => c.id === cameraId) || null;
    setEditingCamera(target);
    setIsModalOpen(true);
  };

  const onlineCameras = cameras.filter((cam) => cam.isOnline).length;
  const totalCameras = cameras.length;

  // Handler to start editing a zone name
  const handleZoneHeaderClick = (zoneKey: string) => {
    setEditingZone(zoneKey);
    setZoneEditValue(zoneNames[zoneKey]);
  };

  // Handler to save zone name change
  const handleZoneNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setZoneEditValue(e.target.value);
  };

  const handleZoneNameBlur = (zoneKey: string) => {
    // Update zone name mapping
    setZoneNames((prev) => ({ ...prev, [zoneKey]: zoneEditValue }));
    setEditingZone(null);
  };

  // Handler to update all cameras' zone if the zone key itself is renamed (not just the label)
  // (Not needed unless you want to support renaming the key, not just the label)

  return (
    <div className="min-h-screen bg-background p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <Shield className="h-8 w-8 text-primary" />
              DataCenter Security Hub
            </h1>
            <p className="text-muted-foreground mt-2">
              Monitor all security cameras across the facility
            </p>
          </div>

          {/* Status overview */}
          <div className="flex gap-4">
            <Card className="p-4 bg-gradient-card border-border">
              <div className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-camera-active" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    Active Cameras
                  </p>
                  <p className="text-lg font-semibold text-foreground">
                    {onlineCameras}/{totalCameras}
                  </p>
                </div>
              </div>
            </Card>
            {/* Popup to add new camera */}
            <Dialog
              open={isModalOpen}
              onOpenChange={(open) => {
                setIsModalOpen(open);
                if (!open) setEditingCamera(null);
              }}
            >
              <DialogTrigger asChild>
                <Card className="p-4 bg-gradient-card border-border flex items-center cursor-pointer hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Add Camera
                      </p>
                      <button className="mt-1 px-3 py-1 bg-primary text-white rounded hover:bg-primary/90 text-sm font-medium">
                        + Add
                      </button>
                    </div>
                  </div>
                </Card>
              </DialogTrigger>

              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>
                    {editingCamera ? "Edit Camera" : "Add a New Camera"}
                  </DialogTitle>
                </DialogHeader>

                <CameraForm
                  onAddCamera={addCamera}
                  onUpdateCamera={updateCamera}
                  editingCamera={editingCamera}
                  zones={["Zone A", "Zone B", "Zone C"]}
                  zoneLabels={zoneNames}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Camera Grid */}
      <div className="space-y-6">
        {/* Zone A */}
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <div className="w-3 h-3 bg-primary rounded-full" />
            {editingZone === "Zone A" ? (
              <input
                type="text"
                value={zoneEditValue}
                onChange={handleZoneNameChange}
                onBlur={() => handleZoneNameBlur("Zone A")}
                autoFocus
                className="bg-transparent border-b border-primary outline-none text-xl px-1"
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span onClick={() => handleZoneHeaderClick("Zone A")}>
                {zoneNames["Zone A"]}
              </span>
            )}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {cameras
              .filter((cam) => cam.zone === "Zone A")
              .map((camera) => (
                <CameraCard
                  key={camera.id}
                  {...camera}
                  zone={zoneNames["Zone A"]}
                  onDelete={deleteCamera}
                  onToggleOnline={handleToggleOnline}
                  onEdit={startEditCamera}
                />
              ))}
          </div>
        </div>

        {/* Zone B */}
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <div className="w-3 h-3 bg-accent rounded-full" />
            {editingZone === "Zone B" ? (
              <input
                type="text"
                value={zoneEditValue}
                onChange={handleZoneNameChange}
                onBlur={() => handleZoneNameBlur("Zone B")}
                autoFocus
                className="bg-transparent border-b border-primary outline-none text-xl px-1"
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span onClick={() => handleZoneHeaderClick("Zone B")}>
                {zoneNames["Zone B"]}
              </span>
            )}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {cameras
              .filter((cam) => cam.zone === "Zone B")
              .map((camera) => (
                <CameraCard
                  key={camera.id}
                  {...camera}
                  zone={zoneNames["Zone B"]}
                  onDelete={deleteCamera}
                  onToggleOnline={handleToggleOnline}
                  onEdit={startEditCamera}
                />
              ))}
          </div>
        </div>

        {/* Zone C */}
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <div className="w-3 h-3 bg-warning rounded-full" />
            {editingZone === "Zone C" ? (
              <input
                type="text"
                value={zoneEditValue}
                onChange={handleZoneNameChange}
                onBlur={() => handleZoneNameBlur("Zone C")}
                autoFocus
                className="bg-transparent border-b border-primary outline-none text-xl px-1"
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span onClick={() => handleZoneHeaderClick("Zone C")}>
                {zoneNames["Zone C"]}
              </span>
            )}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {cameras
              .filter((cam) => cam.zone === "Zone C")
              .map((camera) => (
                <CameraCard
                  key={camera.id}
                  {...camera}
                  zone={zoneNames["Zone C"]}
                  onDelete={deleteCamera}
                  onToggleOnline={handleToggleOnline}
                  onEdit={startEditCamera}
                />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
