import { useState, useEffect } from 'react';
import { Shield, UserPlus, Trash2, Crown, Lock, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { userService, User } from '@/services/user.service';

export default function AdminPage() {
  const { isSuperAdmin, user } = useAuth();
  const navigate = useNavigate();
  const [admins, setAdmins] = useState<User[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isSuperAdmin) {
      loadAdmins();
    }
  }, [isSuperAdmin]);

  const loadAdmins = async () => {
    try {
      const data = await userService.getAll();
      setAdmins(data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load admins');
    } finally {
      setIsLoading(false);
    }
  };

  // Redirect if not super admin
  if (!isSuperAdmin) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="stat-card text-center py-12">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Access Denied</h2>
          <p className="text-muted-foreground mb-6">Only super administrators can access this page.</p>
          <button 
            onClick={() => navigate('/')} 
            className="h-10 px-6 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const addAdmin = async () => {
    if (!email || !email.includes('@')) { toast.error('Enter a valid email'); return; }
    if (!password || password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    
    try {
      await userService.create({ username: email, password, role: 'admin' });
      setEmail('');
      setPassword('');
      setShowPassword(false);
      await loadAdmins();
      toast.success('Admin added successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add admin');
    }
  };

  const removeAdmin = async (id: string) => {
    try {
      await userService.delete(id);
      await loadAdmins();
      toast.success('Admin removed');
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove admin');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="stat-card text-center py-12">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="page-header">Admin Management</h1>
        <p className="page-subheader">Manage system administrators</p>
      </div>

      {/* Add Admin */}
      <div className="stat-card">
        <div className="flex items-center gap-2 mb-4">
          <UserPlus className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Add New Admin</h3>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-muted-foreground mb-1.5">Email Address</label>
            <input
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="admin@example.com"
              className="w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"} 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                placeholder="Minimum 6 characters"
                className="w-full h-10 pl-9 pr-10 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                onKeyDown={e => e.key === 'Enter' && addAdmin()}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button 
            onClick={addAdmin} 
            className="flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity w-full justify-center"
          >
            <UserPlus className="w-4 h-4" /> Add Administrator
          </button>
        </div>
      </div>

      {/* Admin List */}
      <div className="stat-card">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Administrators ({admins.length})</h3>
        </div>
        <div className="space-y-2">
          {admins.map(a => (
            <div key={a._id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-semibold">
                  {a.username[0].toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{a.username}</p>
                    {a.role === 'super_admin' && <Crown className="w-3.5 h-3.5 text-warning" />}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {a.role === 'super_admin' ? 'Super Admin' : 'Admin'} · 
                    Added {new Date(a.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {a.role !== 'super_admin' && (
                <button onClick={() => removeAdmin(a._id)} className="w-8 h-8 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors flex items-center justify-center">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
