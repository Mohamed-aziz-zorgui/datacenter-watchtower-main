import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Video, VideoOff, ExternalLink, Trash2, Pencil } from "lucide-react";
import { useState } from "react";

interface CameraCardProps {
  id: string;
  name: string;
  location: string;
  isOnline: boolean;
  streamUrl: string;
  zone: string;
  onDelete: (cameraId: string) => void;
  onToggleOnline: (cameraId: string, newOnline: boolean) => void;
  onEdit: (cameraId: string) => void;
}

export const CameraCard = ({
  id,
  name,
  isOnline,
  streamUrl,
  zone,
  onDelete,
  onToggleOnline,
  onEdit,
}: Omit<CameraCardProps, "location">) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleCameraClick = () => {
    if (!isOnline) return;
    window.open(streamUrl, "_blank");
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(id);
  };

  const handleOnlineToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleOnline(id, !isOnline);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(id);
  };

  return (
    <Card
      className={`relative p-4 bg-gradient-card border-border hover:border-primary/50 transition-all duration-300 ${
        isOnline ? "cursor-pointer" : "cursor-not-allowed"
      } group shadow-card-shadow hover:shadow-glow`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCameraClick}
    >
      {/* Status indicator, online toggle, and delete button */}
      <div className="absolute top-2 right-2 flex items-center gap-2">
        <div
          className={`w-3 h-3 rounded-full ${
            isOnline
              ? "bg-camera-active animate-pulse-glow"
              : "bg-camera-inactive"
          }`}
        />
        <button
          className={`px-2 py-1 rounded text-xs font-medium z-10 ${
            isOnline ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800"
          }`}
          onClick={handleOnlineToggle}
        >
          {isOnline ? "Online" : "Offline"}
        </button>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-secondary/30 z-10"
          onClick={handleEdit}
        >
          <Pencil className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-destructive/10 hover:text-destructive z-10"
          onClick={handleDelete}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>

      {/* Camera icon and info */}
      <div className="flex flex-col items-center space-y-3 mb-8">
        <div
          className={`mt-3 p-3 rounded-lg transition-all duration-300 ${
            isOnline
              ? "bg-camera-active/20 text-camera-active"
              : "bg-camera-inactive/20 text-camera-inactive"
          }`}
        >
          {isOnline ? (
            <Video className="h-8 w-8" />
          ) : (
            <VideoOff className="h-8 w-8" />
          )}
        </div>

        <div className="text-center space-y-1">
          <h3 className="font-semibold text-foreground">{name}</h3>
        </div>
      </div>

      {/* Zone label (not editable) */}
      <div className="absolute bottom-2 left-2 flex items-center gap-2">
        <Badge variant="outline" className="text-xs bg-secondary/50">
          {zone}
        </Badge>
      </div>

      {/* Hover effect - external link icon */}
      {isHovered && isOnline && (
        <div className="absolute top-2 left-2 opacity-80">
          <ExternalLink className="h-4 w-4 text-primary" />
        </div>
      )}

      {/* Scan line effect for active cameras */}
      {isOnline && (
        <div className="absolute inset-0 overflow-hidden rounded-lg">
          <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent animate-scan" />
        </div>
      )}
    </Card>
  );
};
