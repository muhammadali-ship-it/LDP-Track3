import { useState } from 'react';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AddPortalModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AddPortalModal({ open, onClose }: AddPortalModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    description: '',
    icon: 'fas fa-globe'
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createPortalMutation = useMutation({
    mutationFn: async (portalData: any) => {
      const response = await apiRequest('POST', '/api/admin/portals', portalData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/portals'] });
      toast({
        title: "Success",
        description: "Portal created successfully",
      });
      handleClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create portal",
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setFormData({
      name: '',
      url: '',
      description: '',
      icon: 'fas fa-globe'
    });
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.url) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // Ensure URL has protocol
    let url = formData.url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    createPortalMutation.mutate({
      name: formData.name,
      url: url,
      description: formData.description || '',
      icon: formData.icon,
      status: 'active'
    });
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="neumorphic rounded-xl max-w-md bg-space-navy border-glass-border" data-testid="modal-add-portal">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Add New Portal</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">
              Portal Name
            </Label>
            <Input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="neumorphic-inset rounded-lg bg-transparent text-slate-100 placeholder-slate-400"
              placeholder="My Application"
              required
              data-testid="input-name"
            />
          </div>
          
          <div>
            <Label htmlFor="url" className="block text-sm font-medium text-slate-300 mb-2">
              Portal URL
            </Label>
            <Input
              id="url"
              type="url"
              value={formData.url}
              onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
              className="neumorphic-inset rounded-lg bg-transparent text-slate-100 placeholder-slate-400"
              placeholder="https://myapp.replit.com"
              required
              data-testid="input-url"
            />
          </div>
          
          <div>
            <Label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-2">
              Description
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="neumorphic-inset rounded-lg bg-transparent text-slate-100 placeholder-slate-400 resize-none"
              rows={3}
              placeholder="Brief description of the portal..."
              data-testid="textarea-description"
            />
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-slate-300 mb-2">Icon</Label>
            <Select value={formData.icon} onValueChange={(value) => setFormData(prev => ({ ...prev, icon: value }))}>
              <SelectTrigger className="neumorphic-inset rounded-lg bg-transparent text-slate-100" data-testid="select-icon">
                <SelectValue placeholder="Select an icon" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fas fa-chart-line">📊 Analytics</SelectItem>
                <SelectItem value="fas fa-tasks">📋 Tasks</SelectItem>
                <SelectItem value="fas fa-database">🗄️ Database</SelectItem>
                <SelectItem value="fas fa-cog">⚙️ Settings</SelectItem>
                <SelectItem value="fas fa-users">👥 Users</SelectItem>
                <SelectItem value="fas fa-globe">🌐 Web</SelectItem>
                <SelectItem value="fas fa-code">💻 Development</SelectItem>
                <SelectItem value="fas fa-cloud">☁️ Cloud</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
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
              disabled={createPortalMutation.isPending}
              data-testid="button-submit"
            >
              {createPortalMutation.isPending ? (
                <i className="fas fa-spinner animate-spin mr-2"></i>
              ) : null}
              Add Portal
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
