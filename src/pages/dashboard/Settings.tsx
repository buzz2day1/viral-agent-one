import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Key, CreditCard, Shield, Bell, Settings as SettingsIcon, Upload, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  updateUserProfile,
  getUserProfile,
  updateAPIKey,
  getUserAPIKeys,
  updateNotificationPreference,
  getUserNotifications,
  uploadAvatar,
  type ProfileUpdateData,
  type APIKeyUpdateData,
  type NotificationUpdateData
} from '@/lib/settings';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    bio: ''
  });
  const [apiKeys, setApiKeys] = useState<Array<{
    provider: string;
    is_active: boolean;
    status: 'configured' | 'system_default' | 'not_set';
    last_used: string | null;
    usage_count: number;
    created_at: string | null;
    updated_at: string | null;
  }>>([]);
  const [notifications, setNotifications] = useState<Array<{
    type: string;
    email: boolean;
    push: boolean;
  }>>([]);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Load initial data
  useEffect(() => {
    if (activeTab === 'profile') loadProfileData();
    if (activeTab === 'api-keys') loadAPIKeys();
    if (activeTab === 'notifications') loadNotifications();
  }, [activeTab]);

  const loadProfileData = async () => {
    try {
      const data = await getUserProfile();
      const [firstName, ...lastNameParts] = (data.full_name || '').split(' ');
      setProfileData({
        firstName: firstName || '',
        lastName: lastNameParts.join(' ') || '',
        email: data.email || '',
        bio: '' // Bio not implemented in schema yet
      });
    } catch (error) {
      toast.error('Failed to load profile data');
    }
  };

  const loadAPIKeys = async () => {
    try {
      const data = await getUserAPIKeys();
      setApiKeys(data);
    } catch (error) {
      toast.error('Failed to load API keys');
    }
  };

  const loadNotifications = async () => {
    try {
      const data = await getUserNotifications();
      setNotifications(data);
    } catch (error) {
      toast.error('Failed to load notifications');
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      await updateUserProfile(profileData);
      toast.success('Profile updated successfully!');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update profile';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAPIKey = async (provider: string, apiKey: string) => {
    setLoading(true);
    try {
      await updateAPIKey({
        provider: provider as 'openai' | 'elevenlabs' | 'pexels' | 'ayrshare',
        apiKey
      });
      toast.success(`${provider} API key updated!`);
      await loadAPIKeys(); // Refresh data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : `Failed to update ${provider} API key`;
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleNotification = async (type: string, email: boolean, push: boolean) => {
    try {
      await updateNotificationPreference({ type, email, push });
      toast.success(`${type} notifications updated!`);
      await loadNotifications(); // Refresh data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update notifications';
      toast.error(errorMessage);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      await uploadAvatar(file);
      toast.success('Avatar uploaded successfully!');
      await loadProfileData(); // Refresh profile data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload avatar';
      toast.error(errorMessage);
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center gap-3">
        <SettingsIcon size={32} className="text-primary" />
        <div>
          <h1 className="font-syne font-bold text-3xl text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage your account preferences and configurations</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User size={16} />
            Profile
          </TabsTrigger>
          <TabsTrigger value="api-keys" className="flex items-center gap-2">
            <Key size={16} />
            API Keys
          </TabsTrigger>
          <TabsTrigger value="billing" className="flex items-center gap-2">
            <CreditCard size={16} />
            Billing
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield size={16} />
            Security
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell size={16} />
            Notifications
          </TabsTrigger>
        </TabsList>

        {/* Profile Settings */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal information and profile details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    placeholder="Enter your first name"
                    value={profileData.firstName}
                    onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    placeholder="Enter your last name"
                    value={profileData.lastName}
                    onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                  disabled // Email changes might need verification
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Input
                  id="bio"
                  placeholder="Tell us about yourself"
                  value={profileData.bio}
                  onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                />
              </div>

              <Button onClick={handleSaveProfile} className="btn-neon">
                Save Profile
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Keys Settings */}
        <TabsContent value="api-keys" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>API Keys Management</CardTitle>
              <CardDescription>Configure your API keys for enhanced AI capabilities</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* OpenAI */}
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <span className="text-blue-500 font-bold">O</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">OpenAI API Key</h3>
                    <p className="text-sm text-muted-foreground">For GPT models and content generation</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">Configured</Badge>
                  <Button variant="outline" size="sm">Update</Button>
                </div>
              </div>

              {/* ElevenLabs */}
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <span className="text-purple-500 font-bold">E</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">ElevenLabs API Key</h3>
                    <p className="text-sm text-muted-foreground">For AI voice generation</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline">Not Set</Badge>
                  <Button variant="outline" size="sm">Configure</Button>
                </div>
              </div>

              {/* Pexels */}
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <span className="text-green-500 font-bold">P</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">Pexels API Key</h3>
                    <p className="text-sm text-muted-foreground">For stock video and image assets</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">System Default</Badge>
                  <Button variant="outline" size="sm">Override</Button>
                </div>
              </div>

              {/* Ayrshare */}
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                    <span className="text-orange-500 font-bold">A</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">Ayrshare API Key</h3>
                    <p className="text-sm text-muted-foreground">For social media automation</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">Configured</Badge>
                  <Button variant="outline" size="sm">Update</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing Settings */}
        <TabsContent value="billing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Subscription & Billing</CardTitle>
              <CardDescription>Manage your subscription and payment methods</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg">
                <div>
                  <h3 className="font-semibold">Current Plan</h3>
                  <p className="text-sm text-muted-foreground">Unlimited Plan - $67/month</p>
                </div>
                <Badge className="bg-primary">Active</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold">1,247</div>
                    <p className="text-sm text-muted-foreground">Credits Remaining</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold">$89.24</div>
                    <p className="text-sm text-muted-foreground">This Month's Usage</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold">12</div>
                    <p className="text-sm text-muted-foreground">Days Until Renewal</p>
                  </CardContent>
                </Card>
              </div>

              <div className="flex gap-4">
                <Button variant="outline">View Billing History</Button>
                <Button variant="outline">Update Payment Method</Button>
                <Button className="btn-neon">Upgrade Plan</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Manage your account security and privacy</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Change Password</h3>
                    <p className="text-sm text-muted-foreground">Update your account password</p>
                  </div>
                  <Button variant="outline">Change Password</Button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Two-Factor Authentication</h3>
                    <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">Disabled</Badge>
                    <Button variant="outline" size="sm">Enable</Button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Login Sessions</h3>
                    <p className="text-sm text-muted-foreground">Manage active sessions</p>
                  </div>
                  <Button variant="outline">View Sessions</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose what notifications you want to receive</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Content Generation Alerts</h3>
                    <p className="text-sm text-muted-foreground">Get notified when AI content is ready</p>
                  </div>
                  <Switch defaultChecked onCheckedChange={(checked) => handleToggleNotification('content_generation', checked, false)} />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Lead Discovery Notifications</h3>
                    <p className="text-sm text-muted-foreground">Alerts for new leads found</p>
                  </div>
                  <Switch defaultChecked onCheckedChange={(checked) => handleToggleNotification('lead_discovery', checked, false)} />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Weekly Performance Reports</h3>
                    <p className="text-sm text-muted-foreground">Weekly summary of your marketing performance</p>
                  </div>
                  <Switch onCheckedChange={(checked) => handleToggleNotification('performance_reports', checked, false)} />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">System Maintenance Alerts</h3>
                    <p className="text-sm text-muted-foreground">Important system updates and maintenance</p>
                  </div>
                  <Switch defaultChecked onCheckedChange={(checked) => handleToggleNotification('system_maintenance', checked, false)} />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Marketing Tips & Updates</h3>
                    <p className="text-sm text-muted-foreground">Helpful tips and platform updates</p>
                  </div>
                  <Switch onCheckedChange={(checked) => handleToggleNotification('marketing_tips', checked, false)} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
