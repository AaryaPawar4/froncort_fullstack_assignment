import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { Button, Badge } from '@shared-ui';
import { prsApi } from '../../api/prsApi';
import { sessionApi } from '../../api/sessionApi';

export const PRDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pr, setPr] = useState(null);
  const [versions, setVersions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [members, setMembers] = useState([]);
  const [selectedReviewerId, setSelectedReviewerId] = useState('');

  useEffect(() => {
    load();
    sessionApi.getOrgMembers().then(setMembers).catch(() => setMembers([]));
  }, [id]);

  const load = async () => {
    try {
      setIsLoading(true);
      const [prData, versionData] = await Promise.all([prsApi.getPR(id), prsApi.getVersions(id)]);
      setPr(prData);
      setVersions(Array.isArray(versionData) ? versionData : []);
    } catch {
      setPr(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async () => {
    setActionLoading(true);
    try {
      const updated = await prsApi.approvePR(id);
      setPr(updated);
    } catch (err) {
      alert(err.response?.data?.error || 'Could not approve — you may not be assigned as a reviewer.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestChanges = async () => {
    setActionLoading(true);
    try {
      const updated = await prsApi.requestChanges(id);
      setPr(updated);
    } catch (err) {
      alert(err.response?.data?.error || 'Could not request changes.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddReviewer = async () => {
    if (!selectedReviewerId) return;
    setActionLoading(true);
    try {
      const updated = await prsApi.addReviewer(id, selectedReviewerId);
      setPr(updated);
      setSelectedReviewerId('');
    } catch (err) {
      alert(err.response?.data?.error || 'Could not add reviewer.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitForReview = async () => {
    setActionLoading(true);
    try {
      const updated = await prsApi.updatePR(id, { status: 'in-review' });
      setPr(updated);
      const versionData = await prsApi.getVersions(id);
      setVersions(Array.isArray(versionData) ? versionData : []);
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading) return <div className="text-center py-12 text-slate-500">Loading...</div>;
  if (!pr) return <div className="text-center py-12 text-red-600">Pull request not found</div>;

  const approvedCount = pr.reviewers?.filter((r) => r.decision === 'approved').length || 0;

  return (
    <div className="max-w-4xl space-y-6">
      <button onClick={() => navigate('/review/prs')} className="flex items-center text-sm text-slate-500 hover:text-blue-700">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back
      </button>

      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-800">{pr.title}</h1>
            <p className="text-sm text-slate-500 mt-1">
              By {pr.authorId?.displayName || 'Unknown'} · {new Date(pr.createdAt).toLocaleString()}
            </p>
          </div>
          <Badge variant={pr.status}>{pr.status}</Badge>
        </div>

        <p className="text-slate-600 mb-6 whitespace-pre-wrap">{pr.description || 'No description.'}</p>

        <div className="border border-slate-100 rounded-md p-4 mb-6 bg-slate-50">
          <h3 className="text-sm font-semibold text-slate-700 mb-2">Approval progress</h3>
          <p className="text-sm text-slate-600 mb-3">
            {approvedCount} of {pr.requiredApprovals} required approval{pr.requiredApprovals > 1 ? 's' : ''}
          </p>
          <div className="space-y-2">
            {(pr.reviewers || []).map((r, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <CheckCircle className={`h-4 w-4 ${r.decision === 'approved' ? 'text-green-600' : 'text-slate-300'}`} />
                <span className="text-slate-600">Reviewer {i + 1}</span>
                <Badge variant={r.decision}>{r.decision}</Badge>
              </div>
            ))}
            {(!pr.reviewers || pr.reviewers.length === 0) && (
              <p className="text-sm text-slate-500">No reviewers assigned yet.</p>
            )}
            
            {pr.status !== 'merged' && pr.status !== 'approved' && (
              <div className="flex gap-2 mt-4 pt-4 border-t border-slate-200">
                <select
                  className="border border-slate-300 rounded-md px-3 py-1.5 text-sm flex-1"
                  value={selectedReviewerId}
                  onChange={(e) => setSelectedReviewerId(e.target.value)}
                >
                  <option value="">Select a user...</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.displayName} ({m.email})</option>
                  ))}
                </select>
                <Button onClick={handleAddReviewer} disabled={!selectedReviewerId || actionLoading}>
                  Add Reviewer
                </Button>
              </div>
            )}
          </div>
        </div>

        {versions.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Versions</h3>
            <div className="space-y-2">
              {versions.map((v) => (
                <div key={v._id} className="border border-slate-100 rounded-md p-3 text-sm bg-slate-50">
                  <span className="font-medium">v{v.versionNum}</span>
                  <span className="text-slate-500 ml-2">{v.title}</span>
                  {v.diff?.summary && <p className="text-slate-500 mt-1">{v.diff.summary}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-4 border-t border-slate-100">
          {pr.status === 'draft' && (
            <Button onClick={handleSubmitForReview} disabled={actionLoading}>Submit for review</Button>
          )}
          {pr.status === 'in-review' && (
            <>
              <Button onClick={handleApprove} disabled={actionLoading} className="bg-emerald-600 hover:bg-emerald-700">
                {actionLoading ? 'Approving...' : 'Approve'}
              </Button>
              <Button onClick={handleRequestChanges} variant="danger" disabled={actionLoading}>
                {actionLoading ? 'Requesting...' : 'Request Changes'}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
