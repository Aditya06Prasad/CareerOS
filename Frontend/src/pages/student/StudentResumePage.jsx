import { useEffect, useRef, useState } from 'react';
import { Download, Eye, FileText, RefreshCw, Sparkles, Trash2, UploadCloud } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { useToast } from '../../hooks/useToast';
import { studentService } from '../../services/studentService';
import { formatDateShort } from '../../utils/formatters';

export function StudentResumePage() {
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [resume, setResume] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    let active = true;
    studentService
      .getResume()
      .then((data) => {
        if (active) setResume(data?.id ? data : null);
      })
      .catch((err) => {
        if (active) showToast({ title: 'Error loading resume', message: err.message, type: 'error' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      showToast({ title: 'Invalid file type', message: 'Please upload a PDF (.pdf) file.', type: 'error' });
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast({ title: 'File too large', message: 'Resume size must be 5 MB or less.', type: 'error' });
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const saved = await studentService.uploadResume(file);
      setResume(saved);
      showToast({
        title: resume ? 'Resume replaced' : 'Resume uploaded',
        message: `${saved.fileName} saved and linked to your profile.`,
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Upload failed', message: err.message, type: 'error' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handlePreviewOrDownload = async (download = false) => {
    try {
      const blob = await studentService.downloadResumeBlob();
      const url = URL.createObjectURL(blob);
      if (download) {
        const a = document.createElement('a');
        a.href = url;
        a.download = resume?.fileName || 'resume.pdf';
        a.click();
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err) {
      showToast({ title: 'Unable to open PDF', message: err.message, type: 'error' });
    }
  };

  const handleDelete = async () => {
    try {
      await studentService.deleteResume();
      setResume(null);
      showToast({ title: 'Resume removed', message: 'Your resume has been deleted.', type: 'info' });
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, type: 'error' });
    }
  };

  if (loading) {
    return <LoadingState rows={4} label="Loading resume details..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resume Management"
        description="Upload your resume in PDF format (max 5 MB) for recruiter review and future AI resume analysis."
        badge={
          <Badge variant={resume ? 'success' : 'warning'}>
            {resume ? 'PDF Ready' : 'Not Uploaded'}
          </Badge>
        }
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleFileSelected}
        className="hidden"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-6 lg:col-span-2 space-y-5">
          {resume ? (
            <div className="p-5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#111827] break-all">
                    {resume.fileName}
                  </h2>
                  <p className="text-xs text-[#64748B] mt-1">
                    Size: {(resume.fileSize / 1024).toFixed(1)} KB • Uploaded:{' '}
                    {formatDateShort(resume.updatedAt || resume.uploadedAt)}
                  </p>
                  <div className="mt-2">
                    <Badge variant="blue">Format: PDF</Badge>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => handlePreviewOrDownload(false)}>
                  <Eye className="w-4 h-4" />
                  View PDF
                </Button>
                <Button variant="secondary" size="sm" onClick={() => handlePreviewOrDownload(true)}>
                  <Download className="w-4 h-4" />
                  Download
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  <RefreshCw className="w-4 h-4" />
                  {uploading ? 'Uploading...' : 'Replace'}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmDeleteOpen(true)}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-[#CBD5E1] rounded-2xl p-10 text-center bg-[#F8FAFC]">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto mb-3">
                <UploadCloud className="w-6 h-6" />
              </div>
              <h2 className="text-base font-semibold text-[#111827]">Upload your PDF Resume</h2>
              <p className="text-xs text-[#64748B] mt-1 max-w-md mx-auto">
                Only valid PDF documents up to 5 MB are accepted. Recruiters can inspect your uploaded resume when you apply for jobs.
              </p>
              <div className="mt-5">
                <Button
                  variant="primary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  <UploadCloud className="w-4 h-4" />
                  {uploading ? 'Uploading PDF...' : 'Select PDF File'}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* AI/ML Resume Analysis Integration Card */}
        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111827] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#7C3AED]" />
              AI Resume Analysis
            </h2>
            <Badge variant="purple">Integration Ready</Badge>
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed">
            This panel is reserved for the AI/ML teammate&apos;s resume parsing and ATS scoring service. No synthetic scores are generated prior to API integration.
          </p>
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Integration Status</span>
              <span className="font-semibold text-[#111827]">
                {resume?.aiAnalysisStatus || 'NOT_CONNECTED'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Backend Endpoint</span>
              <span className="font-mono text-[11px] text-[#2563EB]">/api/student/resume</span>
            </div>
            <p className="text-[#64748B] pt-1 border-t border-[#E2E8F0]">
              {resume?.aiIntegrationNote ||
                'Upload a PDF resume to enable AI-powered parsing and ATS readiness insights.'}
            </p>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Resume"
        message="Are you sure you want to remove your uploaded PDF resume? Your profile completion score will update accordingly."
        confirmLabel="Delete Resume"
        variant="danger"
      />
    </div>
  );
}
