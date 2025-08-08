import { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Portal } from "@shared/schema";

interface AddUserModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AddUserModal({ open, onClose }: AddUserModalProps) {
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    role: 'user' as 'user' | 'admin',
    selectedPortals: [] as string[]
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: portals = [] } = useQuery<Portal[]>({
    queryKey: ['/api/admin/portals'],
    enabled: open,
  });

  const createUserMutation = useMutation({
    mutationFn: async (userData: any) => {
      const response = await apiRequest('POST', '/api/admin/users', userData);
      return response.json();
    },
    onSuccess: async (newUser) => {
      // Grant portal access for selected portals
      for (const portalId of formData.selectedPortals) {
        try {
          await apiRequest('POST', '/api/admin/user-access', {
            userId: newUser.id,
            portalId: portalId
          });
        } catch (error) {
          console.error('Failed to grant portal access:', error);
        }
      }

      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: "Success",
        description: "User created successfully",
      });
      handleClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create user",
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setFormData({
      email: '',
      name: '',
      role: 'user',
      selectedPortals: []
    });
    onClose();
  };

  const handlePortalToggle = (portalId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      selectedPortals: checked 
        ? [...prev.selectedPortals, portalId]
        : prev.selectedPortals.filter(id => id !== portalId)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.name) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    createUserMutation.mutate({
      email: formData.email,
      name: formData.name,
      role: formData.role,
      status: 'active',
      googleId: null,
      avatar: null
    });
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="neumorphic rounded-xl max-w-md bg-space-navy border-glass-border" data-testid="modal-add-user">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Add New User</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="neumorphic-inset rounded-lg bg-transparent text-slate-100 placeholder-slate-400"
              placeholder="user@company.com"
              required
              data-testid="input-email"
            />
          </div>
          
          <div>
            <Label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">
              Full Name
            </Label>
            <Input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="neumorphic-inset rounded-lg bg-transparent text-slate-100 placeholder-slate-400"
              placeholder="John Doe"
              required
              data-testid="input-name"
            />
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-slate-300 mb-2">Role</Label>
            <Select value={formData.role} onValueChange={(value: 'user' | 'admin') => setFormData(prev => ({ ...prev, role: value }))}>
              <SelectTrigger className="neumorphic-inset rounded-lg bg-transparent text-slate-100" data-testid="select-role">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">Regular User</SelectItem>
                <SelectItem value="admin">Administrator</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {portals.length > 0 && (
            <div>
              <Label className="block text-sm font-medium text-slate-300 mb-2">Portal Access</Label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {portals.map((portal) => (
                  <div key={portal.id} className="flex items-center space-x-2" data-testid={`portal-checkbox-${portal.id}`}>
                    <Checkbox
                      id={`portal-${portal.id}`}
                      checked={formData.selectedPortals.includes(portal.id)}
                      onCheckedChange={(checked) => handlePortalToggle(portal.id, !!checked)}
                    />
                    <Label htmlFor={`portal-${portal.id}`} className="text-sm">
                      {portal.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              className="flex-1 neumorphic-inset rounded-lg text-slate-400 hover:text-slate-300"
              onClick={handleClose}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 neon-border rounded-lg font-medium bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 hover:from-neon-cyan/30 hover:to-neon-purple/30 transition-all"
              disabled={createUserMutation.isPending}
              data-testid="button-submit"
            >
              {createUserMutation.isPending ? (
                <i className="fas fa-spinner animate-spin mr-2"></i>
              ) : null}
              Add User
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
