import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Mail, Sparkles, LayoutDashboard, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dashboard } from '@/pages/Dashboard';
import { EmailList } from '@/pages/EmailList';
import { EmailDetail } from '@/pages/EmailDetail';

function Navigation() {
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <nav className="flex items-center gap-1">
      <Button 
        variant={isActive('/') ? 'default' : 'ghost'} 
        size="sm" 
        asChild
        className="transition-all"
      >
        <Link to="/">
          <LayoutDashboard className="mr-2 h-4 w-4" />
          Dashboard
        </Link>
      </Button>
      <Button 
        variant={isActive('/emails') ? 'default' : 'ghost'} 
        size="sm" 
        asChild
        className="transition-all"
      >
        <Link to="/emails">
          <Inbox className="mr-2 h-4 w-4" />
          Emails
        </Link>
      </Button>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900">
        {/* Animated Background */}
        <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDMpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-40"></div>
        
        {/* Header/Navigation */}
        <header className="border-b border-white/10 bg-black/20 backdrop-blur-xl sticky top-0 z-50 shadow-lg shadow-purple-500/5">
          <div className="container mx-auto px-4 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-all group">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg blur-lg opacity-75 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-lg">
                    <Mail className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                    Email Intelligence
                  </h1>
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    AI-Powered Management
                  </p>
                </div>
              </Link>
              <Navigation />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="relative">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/emails" element={<EmailList />} />
            <Route path="/email/:accountId/:uid" element={<EmailDetail />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/10 bg-black/20 backdrop-blur-xl mt-20">
          <div className="container mx-auto px-4 py-8">
            <div className="text-center space-y-2">
              <p className="text-sm text-gray-400">
                ⚡ Built with TypeScript, React, Vite, Tailwind CSS & shadcn/ui
              </p>
              <p className="text-xs text-gray-500">
                Powered by Express, Node.js, Elasticsearch, OpenAI & ChromaDB
              </p>
            </div>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;

