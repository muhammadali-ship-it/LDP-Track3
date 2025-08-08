import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/navbar";
import AddPortalModal from "@/components/modals/add-portal-modal";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { PortalWithUsers } from "@shared/schema";

export default function PortalManagement() {
  const [, setLocation] = useLocation();
  const [showAddModal, setShowAddModal] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: portals = [], isLoading } = useQuery<PortalWithUsers[]>({
    queryKey: ['/api/admin/portals'],
  });

  const deletePortalMutation = useMutation({
    mutationFn: async (portalId: string) => {
      await apiRequest('DELETE', `/api/admin/portals/${portalId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/portals'] });
      toast({
        title: "Success",
        description: "Portal deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete portal",
        variant: "destructive",
      });
    },
  });

  const handleDeletePortal = (portalId: string) => {
    if (window.confirm('Are you sure you want to delete this portal?')) {
      deletePortalMutation.mutate(portalId);
    }
  };

  const handleTestPortal = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="relative z-10">
      <Navbar
        title="Portal Management"
        showBackButton
        onBackClick={() => setLocation('/admin')}
        actions={
          <Button
            className="neon-border rounded-lg px-4 py-2 font-medium bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 hover:from-neon-cyan/30 hover:to-neon-purple/30 transition-all"
            onClick={() => setShowAddModal(true)}
            data-testid="button-add-portal"
          >
            <i className="fas fa-plus mr-2"></i>
            Add Portal
          </Button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Portal Grid */}
        {isLoading ? (
          <div className="text-center py-8">
            <i className="fas fa-spinner animate-spin text-neon-cyan text-2xl"></i>
          </div>
        ) : portals.length === 0 ? (
          <div className="neumorphic rounded-xl p-12 text-center">
            <i className="fas fa-th-large text-4xl text-slate-500 mb-4"></i>
            <h3 className="text-xl font-semibold mb-2 text-slate-400">No Portals Available</h3>
            <p className="text-slate-500 mb-4">Get started by adding your first portal.</p>
            <Button
              className="neon-border rounded-lg px-4 py-2 font-medium bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 hover:from-neon-cyan/30 hover:to-neon-purple/30 transition-all"
              onClick={() => setShowAddModal(true)}
              data-testid="button-add-first-portal"
            >
              <i className="fas fa-plus mr-2"></i>
              Add Portal
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portals.map((portal) => (
              <div key={portal.id} className="neumorphic rounded-xl p-6" data-testid={`card-portal-${portal.id}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="neumorphic-inset rounded-lg p-3">
                    <i className={`${portal.icon} text-neon-cyan text-xl`}></i>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="neumorphic-inset rounded p-2 hover-glow text-xs"
                      disabled
                      data-testid={`button-edit-portal-${portal.id}`}
                    >
                      <i className="fas fa-edit text-neon-cyan"></i>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="neumorphic-inset rounded p-2 hover-glow text-xs"
                      onClick={() => handleDeletePortal(portal.id)}
                      disabled={deletePortalMutation.isPending}
                      data-testid={`button-delete-portal-${portal.id}`}
                    >
                      <i className="fas fa-trash text-neon-coral"></i>
                    </Button>
                  </div>
                </div>
                
                <h3 className="text-lg font-semibold mb-2" data-testid={`text-portal-name-${portal.id}`}>{portal.name}</h3>
                <p className="text-slate-400 text-sm mb-4" data-testid={`text-portal-description-${portal.id}`}>{portal.description}</p>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">URL:</span>
                    <span className="text-neon-cyan font-mono text-xs truncate ml-2" data-testid={`text-portal-url-${portal.id}`} title={portal.url}>
                      {portal.url.replace(/^https?:\/\//, '')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Users:</span>
                    <span data-testid={`text-portal-users-${portal.id}`}>{portal.userCount || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status:</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      portal.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`} data-testid={`text-portal-status-${portal.id}`}>
                      {portal.status}
                    </span>
                  </div>
                </div>
                
                <Button
                  className="neon-border rounded-lg px-4 py-2 text-sm font-medium bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 hover:from-neon-cyan/30 hover:to-neon-purple/30 transition-all w-full mt-4"
                  onClick={() => handleTestPortal(portal.url)}
                  data-testid={`button-test-portal-${portal.id}`}
                >
                  <i className="fas fa-external-link-alt mr-2"></i>
                  Test Portal
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <AddPortalModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
      />
    </div>
  );
}
