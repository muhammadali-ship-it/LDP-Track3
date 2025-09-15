import ShipmentDashboard from "@/components/ShipmentDashboard";
import { Container as ContainerIcon } from "lucide-react";

export default function ContainerTracking() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-[#0f1318] to-gray-900">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg">
              <ContainerIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Container Tracking</h1>
              <p className="text-sm text-gray-400">Live shipment monitoring</p>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <ShipmentDashboard />
      </div>
    </div>
  );
}