import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { emailsAPI, searchAPI } from '@/lib/api';

interface Email {
  uid: number;
  accountId: string;
  accountName: string;
  subject: string;
  from: { name: string; address: string };
  date: string;
  category?: string;
  confidence?: number;
  isRead: boolean;
  folder?: string;
}

interface SearchResult {
  emails: Email[];
  total: number;
}

export function EmailList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedFolder, setSelectedFolder] = useState(searchParams.get('folder') || '');
  const [selectedAccount, setSelectedAccount] = useState(searchParams.get('account') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  
  // Pagination
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const limit = 20;
  const totalPages = Math.ceil(total / limit);

  useEffect(() => {
    fetchEmails();
  }, [page, selectedFolder, selectedAccount, selectedCategory]);

  const fetchEmails = async () => {
    try {
      setLoading(true);

      let result: SearchResult;

      // Build query based on filters
      if (selectedCategory) {
        const response = await emailsAPI.getByCategory(selectedCategory, limit);
        result = { emails: response.data.emails || [], total: response.data.total || 0 };
      } else if (selectedFolder) {
        const response = await emailsAPI.getByFolder(selectedFolder, limit);
        result = { emails: response.data.emails || [], total: response.data.total || 0 };
      } else if (selectedAccount) {
        const response = await emailsAPI.getByAccount(selectedAccount, limit);
        result = { emails: response.data.emails || [], total: response.data.total || 0 };
      } else {
        const response = await emailsAPI.getRecent(limit);
        result = { emails: response.data.emails || [], total: response.data.total || 0 };
      }

      setEmails(result.emails);
      setTotal(result.total);
    } catch (error) {
      console.error('Error fetching emails:', error);
      setEmails([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchEmails();
      return;
    }

    try {
      setLoading(true);
      
      // Use Elasticsearch for search
      const response = await searchAPI.search({
        query: searchQuery,
        folder: selectedFolder || undefined,
        accountId: selectedAccount || undefined,
        category: selectedCategory || undefined,
        limit,
        offset: (page - 1) * limit,
      });

      setEmails(response.data.hits || []);
      setTotal(response.data.total || 0);

      // Update URL params
      const params = new URLSearchParams();
      params.set('q', searchQuery);
      if (selectedFolder) params.set('folder', selectedFolder);
      if (selectedAccount) params.set('account', selectedAccount);
      if (selectedCategory) params.set('category', selectedCategory);
      params.set('page', String(page));
      setSearchParams(params);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedFolder('');
    setSelectedAccount('');
    setSelectedCategory('');
    setPage(1);
    setSearchParams({});
    fetchEmails();
  };

  const getCategoryColor = (category?: string) => {
    if (!category) return 'secondary';
    switch (category.toLowerCase()) {
      case 'interested':
        return 'default';
      case 'meeting booked':
        return 'default';
      case 'spam':
        return 'destructive';
      case 'not interested':
        return 'outline';
      case 'out of office':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-3">
          Email Management
        </h1>
        <p className="text-lg text-gray-400">
          Search, filter, and manage your emails with AI-powered classification
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 mb-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-2">
            <Filter className="h-6 w-6 text-blue-400" />
            Search & Filters
          </h2>
          <p className="text-sm text-gray-400">
            Filter emails by folder, account, or category. Powered by Elasticsearch.
          </p>
        </div>
        <div>
          <div className="grid gap-4">
            {/* Search Bar */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search emails... (powered by Elasticsearch)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500 h-11"
                />
              </div>
              <Button onClick={handleSearch} className="bg-blue-600 hover:bg-blue-700">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>

            {/* Filter Dropdowns */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="text-sm font-medium mb-2 block text-gray-300">Folder</label>
                <Select value={selectedFolder} onChange={(e) => setSelectedFolder(e.target.value)}>
                  <option value="">All Folders</option>
                  <option value="INBOX">INBOX</option>
                  <option value="Sent">Sent</option>
                  <option value="Drafts">Drafts</option>
                  <option value="Spam">Spam</option>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block text-gray-300">Account</label>
                <Select
                  value={selectedAccount}
                  onChange={(e) => setSelectedAccount(e.target.value)}
                >
                  <option value="">All Accounts</option>
                  <option value="account1">Account 1</option>
                  <option value="account2">Account 2</option>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block text-gray-300">Category</label>
                <Select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="">All Categories</option>
                  <option value="Interested">Interested</option>
                  <option value="Meeting Booked">Meeting Booked</option>
                  <option value="Not Interested">Not Interested</option>
                  <option value="Spam">Spam</option>
                  <option value="Out of Office">Out of Office</option>
                </Select>
              </div>
            </div>

            {/* Clear Filters */}
            {(searchQuery || selectedFolder || selectedAccount || selectedCategory) && (
              <Button variant="outline" onClick={handleClearFilters} size="sm" className="border-pink-500/30 bg-pink-500/5 hover:bg-pink-500/10">
                Clear Filters
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Email List */}
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {total > 0 ? `${total} Email${total !== 1 ? 's' : ''}` : 'No Emails'}
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              {loading ? 'Loading...' : `Page ${page} of ${totalPages || 1}`}
            </p>
          </div>
          <Button onClick={fetchEmails} variant="outline" size="sm" disabled={loading} className="border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10">
            Refresh
          </Button>
        </div>
        <div>
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-purple-500 border-r-transparent"></div>
              <p className="mt-4 text-gray-400">Loading emails...</p>
            </div>
          ) : emails.length === 0 ? (
            <div className="text-center py-20">
              <div className="mx-auto w-20 h-20 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-6">
                <Mail className="h-10 w-10 text-purple-400" />
              </div>
              <p className="text-xl font-bold text-white mb-2">No emails found</p>
              <p className="text-sm text-gray-400">
                {searchQuery
                  ? 'Try adjusting your search or filters'
                  : 'Configure your email accounts in the backend to get started'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {emails.map((email) => (
                <div
                  key={`${email.accountId}-${email.uid}`}
                  onClick={() => navigate(`/email/${email.accountId}/${email.uid}`)}
                  className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all cursor-pointer p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className={`font-medium text-white leading-tight ${!email.isRead ? 'font-bold' : ''}`}>
                          {email.subject || '(No Subject)'}
                        </p>
                        {!email.isRead && (
                          <Badge className="text-xs bg-blue-500/20 text-blue-300 border-blue-500/30">
                            New
                          </Badge>
                        )}
                        {email.category && (
                          <Badge variant={getCategoryColor(email.category)} className="text-xs">
                            {email.category}
                            {email.confidence && ` ${Math.round(email.confidence * 100)}%`}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 truncate">
                        From: {email.from?.name || email.from?.address}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>{new Date(email.date).toLocaleString()}</span>
                        {email.accountName && <span>• {email.accountName}</span>}
                        {email.folder && <span>• {email.folder}</span>}
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="shrink-0 group-hover:bg-white/10">
                      View →
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-6 border-t">
              <p className="text-sm text-muted-foreground">
                Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || loading}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = i + 1;
                    return (
                      <Button
                        key={pageNum}
                        variant={page === pageNum ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setPage(pageNum)}
                        disabled={loading}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                  {totalPages > 5 && <span className="px-2">...</span>}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages || loading}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

