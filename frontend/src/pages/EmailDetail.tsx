import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Calendar, User, Tag, Brain, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { emailsAPI } from '@/lib/api';

interface Email {
  uid: number;
  accountId: string;
  accountName: string;
  subject: string;
  from: { name: string; address: string };
  to?: Array<{ name: string; address: string }>;
  cc?: Array<{ name: string; address: string }>;
  date: string;
  body?: string;
  category?: string;
  confidence?: number;
  reasoning?: string;
  isRead: boolean;
  isFlagged: boolean;
  folder: string;
  flags: string[];
}

export function EmailDetail() {
  const { accountId, uid } = useParams<{ accountId: string; uid: string }>();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState<Email | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEmailDetail();
  }, [accountId, uid]);

  const fetchEmailDetail = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch email detail - you may need to create a specific endpoint for this
      // For now, we'll fetch from the account and filter
      const response = await emailsAPI.getByAccount(accountId!, 1000);
      const foundEmail = response.data.emails?.find((e: Email) => e.uid === Number(uid));

      if (foundEmail) {
        setEmail(foundEmail);
      } else {
        setError('Email not found');
      }
    } catch (err) {
      console.error('Error fetching email:', err);
      setError('Failed to load email');
    } finally {
      setLoading(false);
    }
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

  const getCategoryIcon = (category?: string) => {
    if (!category) return null;
    switch (category.toLowerCase()) {
      case 'interested':
        return '🎯';
      case 'meeting booked':
        return '📅';
      case 'spam':
        return '🗑️';
      case 'not interested':
        return '❌';
      case 'out of office':
        return '🏖️';
      default:
        return '📧';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading email...</p>
        </div>
      </div>
    );
  }

  if (error || !email) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate('/emails')} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Emails
        </Button>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Mail className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium mb-2">{error || 'Email not found'}</p>
              <Button onClick={() => navigate('/emails')}>Go to Email List</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={() => navigate('/emails')} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Emails
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Email Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Email Header */}
          <Card>
            <CardHeader>
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <CardTitle className="text-2xl">{email.subject || '(No Subject)'}</CardTitle>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {!email.isRead && (
                        <Badge variant="default">New</Badge>
                      )}
                      {email.isFlagged && (
                        <Badge variant="destructive">Flagged</Badge>
                      )}
                      {email.category && (
                        <Badge variant={getCategoryColor(email.category)}>
                          {getCategoryIcon(email.category)} {email.category}
                          {email.confidence && ` (${Math.round(email.confidence * 100)}%)`}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* From/To Info */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">From:</span>
                    <span>{email.from.name || email.from.address}</span>
                    <span className="text-muted-foreground">&lt;{email.from.address}&gt;</span>
                  </div>
                  
                  {email.to && email.to.length > 0 && (
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">To:</span>
                      <span>
                        {email.to.map((t) => t.address).join(', ')}
                      </span>
                    </div>
                  )}

                  {email.cc && email.cc.length > 0 && (
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">CC:</span>
                      <span>
                        {email.cc.map((c) => c.address).join(', ')}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Date:</span>
                    <span>{new Date(email.date).toLocaleString()}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Folder:</span>
                    <span>{email.folder}</span>
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Email Body */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Message
              </CardTitle>
            </CardHeader>
            <CardContent>
              {email.body ? (
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-sm">{email.body}</pre>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No email body available</p>
                  <p className="text-xs mt-2">Body content may not have been fetched</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* AI Classification */}
          {email.category && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Classification
                </CardTitle>
                <CardDescription>Powered by {email.confidence && email.confidence > 0.5 ? 'OpenAI' : 'Gemini'}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Category</p>
                  <Badge variant={getCategoryColor(email.category)} className="text-sm">
                    {getCategoryIcon(email.category)} {email.category}
                  </Badge>
                </div>

                {email.confidence && (
                  <div>
                    <p className="text-sm font-medium mb-2">Confidence</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-secondary rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${email.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">
                        {Math.round(email.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                )}

                {email.reasoning && (
                  <div>
                    <p className="text-sm font-medium mb-2">AI Reasoning</p>
                    <p className="text-sm text-muted-foreground italic">
                      "{email.reasoning}"
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Email Metadata */}
          <Card>
            <CardHeader>
              <CardTitle>Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="font-medium mb-1">Account</p>
                <p className="text-muted-foreground">{email.accountName}</p>
              </div>

              <div>
                <p className="font-medium mb-1">Email UID</p>
                <p className="text-muted-foreground">{email.uid}</p>
              </div>

              <div>
                <p className="font-medium mb-1">Account ID</p>
                <p className="text-muted-foreground">{email.accountId}</p>
              </div>

              {email.flags && email.flags.length > 0 && (
                <div>
                  <p className="font-medium mb-2">Flags</p>
                  <div className="flex flex-wrap gap-1">
                    {email.flags.map((flag) => (
                      <Badge key={flag} variant="outline" className="text-xs">
                        {flag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-xs text-muted-foreground">
                  Email loaded successfully
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full" disabled>
                Reply
              </Button>
              <Button variant="outline" className="w-full" disabled>
                Forward
              </Button>
              <Button variant="outline" className="w-full" disabled>
                Mark as {email.isRead ? 'Unread' : 'Read'}
              </Button>
              <Button variant="outline" className="w-full" disabled>
                {email.isFlagged ? 'Unflag' : 'Flag'}
              </Button>
              <Button variant="destructive" className="w-full" disabled>
                Delete
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

