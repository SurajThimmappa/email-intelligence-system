import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Brain, Bell, Search, Activity, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { emailsAPI, classificationAPI, notificationsAPI, healthAPI } from '@/lib/api';

interface ServiceStatus {
  health: boolean;
  ai: boolean;
  notifications: boolean;
}

interface Stats {
  totalEmails: number;
  unreadEmails: number;
  categories: Record<string, number>;
}

export function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<ServiceStatus>({
    health: false,
    ai: false,
    notifications: false,
  });
  const [stats, setStats] = useState<Stats>({
    totalEmails: 0,
    unreadEmails: 0,
    categories: {},
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch service statuses
      const [healthRes, aiRes, notifRes, statsRes] = await Promise.all([
        healthAPI.check().catch(() => ({ data: { status: 'error' } })),
        classificationAPI.getStatus().catch(() => ({ data: { isInitialized: false } })),
        notificationsAPI.getStatus().catch(() => ({ data: { isInitialized: false } })),
        emailsAPI.getStats().catch(() => ({ data: {} })),
      ]);

      setStatus({
        health: healthRes.data.status === 'ok',
        ai: aiRes.data.isInitialized || false,
        notifications: notifRes.data.isInitialized || false,
      });

      setStats({
        totalEmails: statsRes.data.total || 0,
        unreadEmails: statsRes.data.unread || 0,
        categories: statsRes.data.categories || {},
      });
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12">
      {/* Hero Header */}
      <div className="mb-12 text-center space-y-4">
        <div className="inline-block">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-2xl opacity-30 animate-pulse"></div>
            <h1 className="relative text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent py-2">
              Email Intelligence Hub
            </h1>
          </div>
        </div>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          AI-Powered Email Classification, Real-time Monitoring & Smart Notifications
        </p>
      </div>

      {/* Service Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        <div className={`relative overflow-hidden rounded-xl border ${status.health ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'} backdrop-blur-xl p-6 transition-all hover:scale-105`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${status.health ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                <Activity className={`h-6 w-6 ${status.health ? 'text-green-400' : 'text-red-400'}`} />
              </div>
              <div>
                <p className="text-sm text-gray-400">Backend Server</p>
                <p className={`text-lg font-bold ${status.health ? 'text-green-400' : 'text-red-400'}`}>
                  {status.health ? 'Online' : 'Offline'}
                </p>
              </div>
            </div>
            <div className={`h-3 w-3 rounded-full ${status.health ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
          </div>
        </div>

        <div className={`relative overflow-hidden rounded-xl border ${status.ai ? 'border-purple-500/30 bg-purple-500/5' : 'border-gray-500/30 bg-gray-500/5'} backdrop-blur-xl p-6 transition-all hover:scale-105`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${status.ai ? 'bg-purple-500/20' : 'bg-gray-500/20'}`}>
                <Brain className={`h-6 w-6 ${status.ai ? 'text-purple-400' : 'text-gray-400'}`} />
              </div>
              <div>
                <p className="text-sm text-gray-400">AI Engine</p>
                <p className={`text-lg font-bold ${status.ai ? 'text-purple-400' : 'text-gray-400'}`}>
                  {status.ai ? 'Active' : 'Inactive'}
                </p>
              </div>
            </div>
            {status.ai && <div className="h-3 w-3 rounded-full bg-purple-500 animate-pulse"></div>}
          </div>
        </div>

        <div className={`relative overflow-hidden rounded-xl border ${status.notifications ? 'border-blue-500/30 bg-blue-500/5' : 'border-gray-500/30 bg-gray-500/5'} backdrop-blur-xl p-6 transition-all hover:scale-105`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${status.notifications ? 'bg-blue-500/20' : 'bg-gray-500/20'}`}>
                <Bell className={`h-6 w-6 ${status.notifications ? 'text-blue-400' : 'text-gray-400'}`} />
              </div>
              <div>
                <p className="text-sm text-gray-400">Notifications</p>
                <p className={`text-lg font-bold ${status.notifications ? 'text-blue-400' : 'text-gray-400'}`}>
                  {status.notifications ? 'Enabled' : 'Disabled'}
                </p>
              </div>
            </div>
            {status.notifications && <div className="h-3 w-3 rounded-full bg-blue-500 animate-pulse"></div>}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-12">
        <div className="group relative overflow-hidden rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-500/10 to-transparent backdrop-blur-xl p-6 hover:scale-105 transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-500/20 rounded-xl">
                <Mail className="h-6 w-6 text-blue-400" />
              </div>
              <div className="text-4xl font-bold text-blue-400">{stats.totalEmails}</div>
            </div>
            <p className="text-sm text-gray-400">Total Emails</p>
            <p className="text-xs text-gray-500 mt-1">Across all accounts</p>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/10 to-transparent backdrop-blur-xl p-6 hover:scale-105 transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-500/20 rounded-xl">
                <Mail className="h-6 w-6 text-orange-400" />
              </div>
              <div className="text-4xl font-bold text-orange-400">{stats.unreadEmails}</div>
            </div>
            <p className="text-sm text-gray-400">Unread Emails</p>
            <p className="text-xs text-gray-500 mt-1">Requires attention</p>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-green-500/20 bg-gradient-to-br from-green-500/10 to-transparent backdrop-blur-xl p-6 hover:scale-105 transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-xl">
                <TrendingUp className="h-6 w-6 text-green-400" />
              </div>
              <div className="text-4xl font-bold text-green-400">{stats.categories.Interested || 0}</div>
            </div>
            <p className="text-sm text-gray-400">Interested Leads</p>
            <p className="text-xs text-gray-500 mt-1">🔥 Hot prospects</p>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-transparent backdrop-blur-xl p-6 hover:scale-105 transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-500/20 rounded-xl">
                <Brain className="h-6 w-6 text-purple-400" />
              </div>
              <div className="text-4xl font-bold text-purple-400">{stats.categories['Meeting Booked'] || 0}</div>
            </div>
            <p className="text-sm text-gray-400">Meetings Booked</p>
            <p className="text-xs text-gray-500 mt-1">📅 Scheduled</p>
          </div>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-12">
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 hover:bg-white/10 transition-all cursor-pointer" onClick={() => navigate('/emails')}>
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-blue-500/20 rounded-xl group-hover:scale-110 transition-transform">
                <Mail className="h-6 w-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-white">Email Management</h3>
            </div>
            <p className="text-gray-400 text-sm mb-4">
              Multi-account IMAP with real-time monitoring. Connect Gmail, Outlook, and more.
            </p>
            <Button variant="outline" size="sm" className="w-full group-hover:bg-blue-500/20 group-hover:border-blue-500/50 transition-all">
              View All Emails →
            </Button>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 hover:bg-white/10 transition-all">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-purple-500/20 rounded-xl group-hover:scale-110 transition-transform">
                <Brain className="h-6 w-6 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white">AI Classification</h3>
            </div>
            <p className="text-gray-400 text-sm mb-4">
              Smart email categorization powered by OpenAI & Gemini
            </p>
            <div className="space-y-2">
              {Object.entries(stats.categories).length > 0 ? (
                Object.entries(stats.categories).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between text-sm p-2 rounded-lg bg-white/5">
                    <span className="text-gray-300">{category}</span>
                    <Badge variant="secondary" className="bg-purple-500/20 text-purple-300 border-purple-500/30">{count}</Badge>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500">No classifications yet</p>
              )}
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 hover:bg-white/10 transition-all">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-pink-500/20 rounded-xl group-hover:scale-110 transition-transform">
                <Bell className="h-6 w-6 text-pink-400" />
              </div>
              <h3 className="text-xl font-bold text-white">Smart Notifications</h3>
            </div>
            <p className="text-gray-400 text-sm mb-4">
              Get instant alerts via Slack & webhooks when interested leads arrive.
            </p>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full group-hover:bg-pink-500/20 group-hover:border-pink-500/50 transition-all" 
              disabled={!status.notifications}
            >
              {status.notifications ? 'View Settings' : 'Configure Notifications'}
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">Quick Actions</h2>
          <p className="text-gray-400 text-sm">Jump to common tasks and searches</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Button 
            variant="outline" 
            className="h-auto py-4 border-green-500/30 bg-green-500/5 hover:bg-green-500/10 hover:border-green-500/50 transition-all"
            onClick={() => navigate('/emails?category=Interested')}
          >
            <div className="flex flex-col items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-400" />
              <span className="text-sm font-medium text-white">Interested Leads</span>
            </div>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 border-purple-500/30 bg-purple-500/5 hover:bg-purple-500/10 hover:border-purple-500/50 transition-all"
            onClick={() => navigate('/emails?category=Meeting%20Booked')}
          >
            <div className="flex flex-col items-center gap-2">
              <Brain className="h-5 w-5 text-purple-400" />
              <span className="text-sm font-medium text-white">View Meetings</span>
            </div>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10 hover:border-blue-500/50 transition-all"
            onClick={() => navigate('/emails?folder=INBOX')}
          >
            <div className="flex flex-col items-center gap-2">
              <Mail className="h-5 w-5 text-blue-400" />
              <span className="text-sm font-medium text-white">View Inbox</span>
            </div>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 border-pink-500/30 bg-pink-500/5 hover:bg-pink-500/10 hover:border-pink-500/50 transition-all"
            onClick={() => navigate('/emails')}
          >
            <div className="flex flex-col items-center gap-2">
              <Search className="h-5 w-5 text-pink-400" />
              <span className="text-sm font-medium text-white">Search All</span>
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
}

