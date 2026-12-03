import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import {
  FileText,
  Save,
  Printer,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  ExternalLink,
  Code,
  GraduationCap,
  Briefcase,
  User,
  Layers,
  ChevronRight,
  Upload,
  X,
  CloudUpload,
  FileCheck2,
  TrendingUp,
  Award
} from 'lucide-react';

const CERTIFICATION_CATEGORIES = [
  'Technical / Cloud',
  'Course Completion',
  'Professional License',
  'Hackathon / Workshop',
  'Other'
];

const createEmptyCertification = () => ({
  title: '',
  name: '',
  issuer: '',
  category: '',
  startDate: '',
  endDate: '',
  doesNotExpire: false,
  credentialId: '',
  credentialUrl: '',
  certificateFile: {
    fileName: '',
    fileType: '',
    fileData: ''
  }
});

const normalizeCertifications = (certs) => {
  if (!Array.isArray(certs)) return [];
  return certs.map(cert => ({
    title: cert.title || cert.name || '',
    name: cert.name || cert.title || '',
    issuer: cert.issuer || '',
    category: cert.category || '',
    startDate: cert.startDate || '',
    endDate: cert.endDate || cert.issueDate || '',
    doesNotExpire: Boolean(cert.doesNotExpire),
    credentialId: cert.credentialId || '',
    credentialUrl: cert.credentialUrl || '',
    certificateFile: {
      fileName: cert.certificateFile?.fileName || '',
      fileType: cert.certificateFile?.fileType || '',
      fileData: cert.certificateFile?.fileData || ''
    }
  }));
};

const ResumeBuilder = () => {
  const [activeTab, setActiveTab] = useState('personal');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const [resumeData, setResumeData] = useState({
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
      summary: '',
      profilePicture: ''
    },
    education: [],
    experience: [],
    projects: [],
    skills: {
      technical: [],
      frameworks: [],
      tools: [],
      softSkills: []
    },
    certifications: [],
    template: 'modern',
    atsScore: 0,
    atsFeedback: []
  });

  // String helpers for skills editing
  const [techSkillsStr, setTechSkillsStr] = useState('');
  const [frameworksStr, setFrameworksStr] = useState('');
  const [toolsStr, setToolsStr] = useState('');
  const [softSkillsStr, setSoftSkillsStr] = useState('');

  // ── Upload Resume & ATS Scoring ──
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadDragging, setUploadDragging] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null); // { atsScore, atsFeedback, fileName, uploadedAt }
  const [uploadError, setUploadError] = useState('');
  const [certUploadErrors, setCertUploadErrors] = useState({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const res = await api.get('/resume/my-resume');
        const data = res.data.resume;
        setResumeData({
          ...data,
          personalInfo: {
            fullName: '',
            email: '',
            phone: '',
            location: '',
            website: '',
            linkedin: '',
            github: '',
            summary: '',
            profilePicture: '',
            ...(data.personalInfo || {})
          },
          certifications: normalizeCertifications(data.certifications)
        });
        setTechSkillsStr((data.skills?.technical || []).join(', '));
        setFrameworksStr((data.skills?.frameworks || []).join(', '));
        setToolsStr((data.skills?.tools || []).join(', '));
        setSoftSkillsStr((data.skills?.softSkills || []).join(', '));
      } catch (err) {
        console.error('Failed to load resume:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResume();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage('');
    try {
      const payload = {
        ...resumeData,
        certifications: (resumeData.certifications || []).map(cert => ({
          ...cert,
          name: cert.title || cert.name || '',
          issueDate: cert.endDate || cert.issueDate || ''
        })),
        skills: {
          technical: techSkillsStr.split(',').map(s => s.trim()).filter(Boolean),
          frameworks: frameworksStr.split(',').map(s => s.trim()).filter(Boolean),
          tools: toolsStr.split(',').map(s => s.trim()).filter(Boolean),
          softSkills: softSkillsStr.split(',').map(s => s.trim()).filter(Boolean)
        }
      };

      const res = await api.put('/resume', payload);
      setResumeData({
        ...res.data.resume,
        certifications: normalizeCertifications(res.data.resume?.certifications)
      });
      setSaveMessage('Resume and ATS Score updated successfully!');
      setTimeout(() => setSaveMessage(''), 4000);
    } catch (err) {
      console.error('Save failed:', err);
      setSaveMessage('Failed to save resume changes.');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Profile Picture Helpers
  const handleProfilePicUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit. Please choose a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setResumeData(prev => ({
          ...prev,
          personalInfo: {
            ...prev.personalInfo,
            profilePicture: reader.result
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveProfilePic = () => {
    setResumeData(prev => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        profilePicture: ''
      }
    }));
  };

  // Education Helpers
  const addEducation = () => {
    setResumeData({
      ...resumeData,
      education: [
        ...resumeData.education,
        { institution: '', degree: '', fieldOfStudy: '', startYear: '', endYear: '', grade: '' }
      ]
    });
  };

  const removeEducation = (index) => {
    setResumeData({
      ...resumeData,
      education: resumeData.education.filter((_, i) => i !== index)
    });
  };

  // Experience Helpers
  const addExperience = () => {
    setResumeData({
      ...resumeData,
      experience: [
        ...resumeData.experience,
        { company: '', role: '', location: '', startDate: '', endDate: '', current: false, description: '' }
      ]
    });
  };

  const removeExperience = (index) => {
    setResumeData({
      ...resumeData,
      experience: resumeData.experience.filter((_, i) => i !== index)
    });
  };

  // Project Helpers
  const addProject = () => {
    setResumeData({
      ...resumeData,
      projects: [
        ...resumeData.projects,
        { title: '', techStack: [], description: '', liveLink: '', githubLink: '' }
      ]
    });
  };

  const removeProject = (index) => {
    setResumeData({
      ...resumeData,
      projects: resumeData.projects.filter((_, i) => i !== index)
    });
  };

  // Certification Helpers
  const addCertification = () => {
    setResumeData(prev => ({
      ...prev,
      certifications: [...(prev.certifications || []), createEmptyCertification()]
    }));
  };

  const removeCertification = (index) => {
    setResumeData(prev => ({
      ...prev,
      certifications: (prev.certifications || []).filter((_, i) => i !== index)
    }));
    setCertUploadErrors(prev => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
  };

  const updateCertification = (index, patch) => {
    setResumeData(prev => {
      const updated = [...(prev.certifications || [])];
      updated[index] = { ...updated[index], ...patch };
      return { ...prev, certifications: updated };
    });
  };

  const handleCertificateFileUpload = (index, file) => {
    if (!file) return;
    const allowedTypes = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp'
    ];
    const hasValidExt = /\.(pdf|png|jpg|jpeg|webp)$/i.test(file.name || '');
    if (!allowedTypes.includes(file.type) && !hasValidExt) {
      setCertUploadErrors(prev => ({
        ...prev,
        [index]: 'Only PDF, PNG, JPG, JPEG, or WebP files are allowed.'
      }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setCertUploadErrors(prev => ({
        ...prev,
        [index]: 'Certificate file must be under 5 MB.'
      }));
      return;
    }

    setCertUploadErrors(prev => {
      const next = { ...prev };
      delete next[index];
      return next;
    });

    const reader = new FileReader();
    reader.onloadend = () => {
      updateCertification(index, {
        certificateFile: {
          fileName: file.name,
          fileType: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/png'),
          fileData: reader.result
        }
      });
    };
    reader.readAsDataURL(file);
  };

  const removeCertificateFile = (index) => {
    updateCertification(index, {
      certificateFile: { fileName: '', fileType: '', fileData: '' }
    });
    setCertUploadErrors(prev => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
  };

  // ── Upload Resume file & get ATS score ──
  const handleFileSelect = (file) => {
    if (!file) return;
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'];
    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|doc|docx|txt)$/i)) {
      setUploadError('Only PDF, DOC, DOCX, or TXT files are supported.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be under 5 MB.');
      return;
    }
    setUploadedFile(file);
    setUploadError('');
    setUploadResult(null);
  };

  const handleUploadSubmit = async () => {
    if (!uploadedFile) return;
    setUploadLoading(true);
    setUploadError('');
    try {
      const formData = new FormData();
      formData.append('resume', uploadedFile);
      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadResult({
        atsScore: res.data.atsScore,
        atsFeedback: res.data.atsFeedback,
        fileName: res.data.fileName,
        uploadedAt: res.data.uploadedAt
      });
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setUploadDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const scoreColor = (s) =>
    s >= 85 ? 'text-emerald-400' : s >= 65 ? 'text-brand-400' : 'text-amber-400';
  const barColor = (s) =>
    s >= 85 ? 'bg-emerald-500' : s >= 65 ? 'bg-brand-500' : 'bg-amber-500';
  const scoreLabel = (s) =>
    s >= 85 ? 'Excellent' : s >= 65 ? 'Good' : 'Needs Improvement';

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Action Bar */}
      <div className="no-print flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Live ATS Optimization
          </div>
          <h1 className="text-2xl font-bold text-white">Smart Resume Builder</h1>
          <p className="text-xs text-slate-400">
            Build ATS-compliant resumes with real-time keyword scoring and professional formatting.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {saveMessage && (
            <span className="text-xs text-emerald-400 font-medium animate-pulse">{saveMessage}</span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-lg shadow-brand-600/30 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Scoring ATS...' : 'Save & Calculate ATS'}
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all"
          >
            <Printer className="w-4 h-4 text-slate-400" />
            Print / Export PDF
          </button>
        </div>
      </div>

      {/* Main Grid: Left Editor & Right ATS Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Editor Form (7 Cols) */}
        <div className="no-print lg:col-span-7 space-y-6">
          
          {/* Section Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800">
            {[
              { id: 'personal', label: 'Contact', icon: User },
              { id: 'education', label: 'Education', icon: GraduationCap },
              { id: 'experience', label: 'Experience', icon: Briefcase },
              { id: 'projects', label: 'Projects', icon: Code },
              { id: 'skills', label: 'Skills', icon: Layers },
              { id: 'certifications', label: 'Certifications', icon: Award }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Form Tab 1: Personal & Contact */}
          {activeTab === 'personal' && (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                Personal Contact & Professional Summary
              </h3>

              {/* Profile Picture Option */}
              <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="relative flex-shrink-0">
                  {resumeData.personalInfo.profilePicture ? (
                    <img
                      src={resumeData.personalInfo.profilePicture}
                      alt="Student Profile"
                      className="w-16 h-16 rounded-full object-cover border-2 border-brand-500 shadow-md"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-dashed border-slate-600 flex flex-col items-center justify-center text-slate-400">
                      <User className="w-6 h-6 text-slate-400" />
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-2 w-full">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-300">
                      Profile Picture (Top-Right on Resume)
                    </label>
                    <span className="text-[11px] text-slate-500">Max 5MB (JPG, PNG, WebP)</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium transition-all shadow-sm">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleProfilePicUpload}
                      />
                    </label>

                    {resumeData.personalInfo.profilePicture && (
                      <button
                        type="button"
                        onClick={handleRemoveProfilePic}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-medium transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Photo</span>
                      </button>
                    )}
                  </div>
                  <div>
                    <input
                      type="text"
                      autoComplete="off"
                      placeholder="Paste external image URL"
                      value={resumeData.personalInfo.profilePicture || ''}
                      onChange={(e) => setResumeData({
                        ...resumeData,
                        personalInfo: { ...resumeData.personalInfo, profilePicture: e.target.value }
                      })}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    autoComplete="off"
                    placeholder="Enter your full name"
                    value={resumeData.personalInfo.fullName}
                    onChange={(e) => setResumeData({
                      ...resumeData,
                      personalInfo: { ...resumeData.personalInfo, fullName: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Email Address</label>
                  <input
                    type="email"
                    autoComplete="off"
                    placeholder="Enter your email address"
                    value={resumeData.personalInfo.email}
                    onChange={(e) => setResumeData({
                      ...resumeData,
                      personalInfo: { ...resumeData.personalInfo, email: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Phone Number</label>
                  <input
                    type="text"
                    autoComplete="off"
                    placeholder="Enter your phone number"
                    value={resumeData.personalInfo.phone}
                    onChange={(e) => setResumeData({
                      ...resumeData,
                      personalInfo: { ...resumeData.personalInfo, phone: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Location (City, Country)</label>
                  <input
                    type="text"
                    autoComplete="off"
                    placeholder="Enter your location"
                    value={resumeData.personalInfo.location}
                    onChange={(e) => setResumeData({
                      ...resumeData,
                      personalInfo: { ...resumeData.personalInfo, location: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">LinkedIn URL</label>
                  <input
                    type="text"
                    autoComplete="off"
                    placeholder="Enter your LinkedIn URL"
                    value={resumeData.personalInfo.linkedin}
                    onChange={(e) => setResumeData({
                      ...resumeData,
                      personalInfo: { ...resumeData.personalInfo, linkedin: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">GitHub / Portfolio URL</label>
                  <input
                    type="text"
                    autoComplete="off"
                    placeholder="Enter your GitHub or portfolio URL"
                    value={resumeData.personalInfo.github}
                    onChange={(e) => setResumeData({
                      ...resumeData,
                      personalInfo: { ...resumeData.personalInfo, github: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Executive Summary (2-3 Impactful Sentences)</label>
                <textarea
                  rows={3}
                  value={resumeData.personalInfo.summary}
                  onChange={(e) => setResumeData({
                    ...resumeData,
                    personalInfo: { ...resumeData.personalInfo, summary: e.target.value }
                  })}
                  placeholder="Write a brief professional summary"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                />
              </div>
            </div>
          )}

          {/* Form Tab 2: Education */}
          {activeTab === 'education' && (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-sm font-bold text-white">Education Details</h3>
                <button
                  onClick={addEducation}
                  className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Degree
                </button>
              </div>

              {resumeData.education.map((edu, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-3 relative">
                  <button
                    onClick={() => removeEducation(idx)}
                    className="absolute top-3 right-3 text-slate-500 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Institution / University</label>
                      <input
                        type="text"
                        autoComplete="off"
                        placeholder="Enter institution or university"
                        value={edu.institution}
                        onChange={(e) => {
                          const updated = [...resumeData.education];
                          updated[idx].institution = e.target.value;
                          setResumeData({ ...resumeData, education: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Degree & Major</label>
                      <input
                        type="text"
                        autoComplete="off"
                        value={edu.degree}
                        onChange={(e) => {
                          const updated = [...resumeData.education];
                          updated[idx].degree = e.target.value;
                          setResumeData({ ...resumeData, education: updated });
                        }}
                        placeholder="Enter degree and major"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Timeline</label>
                      <input
                        type="text"
                        autoComplete="off"
                        placeholder="Enter timeline (start - end)"
                        value={(edu.startYear || edu.endYear) ? `${edu.startYear} - ${edu.endYear}` : ''}
                        onChange={(e) => {
                          const parts = e.target.value.split('-');
                          const updated = [...resumeData.education];
                          updated[idx].startYear = parts[0]?.trim() || '';
                          updated[idx].endYear = parts[1]?.trim() || '';
                          setResumeData({ ...resumeData, education: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">CGPA / Honors</label>
                      <input
                        type="text"
                        autoComplete="off"
                        value={edu.grade}
                        onChange={(e) => {
                          const updated = [...resumeData.education];
                          updated[idx].grade = e.target.value;
                          setResumeData({ ...resumeData, education: updated });
                        }}
                        placeholder="Enter CGPA or honors"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Form Tab 3: Experience */}
          {activeTab === 'experience' && (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-sm font-bold text-white">Experience & Internships</h3>
                <button
                  onClick={addExperience}
                  className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Experience
                </button>
              </div>

              {resumeData.experience.map((exp, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-3 relative">
                  <button
                    onClick={() => removeExperience(idx)}
                    className="absolute top-3 right-3 text-slate-500 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Company</label>
                      <input
                        type="text"
                        autoComplete="off"
                        placeholder="Enter company name"
                        value={exp.company}
                        onChange={(e) => {
                          const updated = [...resumeData.experience];
                          updated[idx].company = e.target.value;
                          setResumeData({ ...resumeData, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Role Title</label>
                      <input
                        type="text"
                        autoComplete="off"
                        placeholder="Enter role title"
                        value={exp.role}
                        onChange={(e) => {
                          const updated = [...resumeData.experience];
                          updated[idx].role = e.target.value;
                          setResumeData({ ...resumeData, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Duration</label>
                      <input
                        type="text"
                        autoComplete="off"
                        placeholder="Enter duration (start - end)"
                        value={(exp.startDate || exp.endDate) ? `${exp.startDate} - ${exp.endDate}` : ''}
                        onChange={(e) => {
                          const parts = e.target.value.split('-');
                          const updated = [...resumeData.experience];
                          updated[idx].startDate = parts[0]?.trim() || '';
                          updated[idx].endDate = parts[1]?.trim() || '';
                          setResumeData({ ...resumeData, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Location</label>
                      <input
                        type="text"
                        autoComplete="off"
                        value={exp.location}
                        onChange={(e) => {
                          const updated = [...resumeData.experience];
                          updated[idx].location = e.target.value;
                          setResumeData({ ...resumeData, experience: updated });
                        }}
                        placeholder="Enter location"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Bullet Point Description (Include Quantifiable Metrics!)</label>
                    <textarea
                      rows={2}
                      value={exp.description}
                      onChange={(e) => {
                        const updated = [...resumeData.experience];
                        updated[idx].description = e.target.value;
                        setResumeData({ ...resumeData, experience: updated });
                      }}
                      placeholder="Describe your responsibilities and measurable impact"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Form Tab 4: Projects */}
          {activeTab === 'projects' && (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-sm font-bold text-white">Technical Projects</h3>
                <button
                  onClick={addProject}
                  className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Project
                </button>
              </div>

              {resumeData.projects.map((proj, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-3 relative">
                  <button
                    onClick={() => removeProject(idx)}
                    className="absolute top-3 right-3 text-slate-500 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Project Title</label>
                      <input
                        type="text"
                        autoComplete="off"
                        placeholder="Enter project title"
                        value={proj.title}
                        onChange={(e) => {
                          const updated = [...resumeData.projects];
                          updated[idx].title = e.target.value;
                          setResumeData({ ...resumeData, projects: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Tech Stack (comma-separated)</label>
                      <input
                        type="text"
                        autoComplete="off"
                        value={Array.isArray(proj.techStack) ? proj.techStack.join(', ') : proj.techStack}
                        onChange={(e) => {
                          const updated = [...resumeData.projects];
                          updated[idx].techStack = e.target.value.split(',').map(s => s.trim());
                          setResumeData({ ...resumeData, projects: updated });
                        }}
                        placeholder="Enter technologies used (comma separated)"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Live URL</label>
                      <input
                        type="text"
                        autoComplete="off"
                        placeholder="Enter live project URL"
                        value={proj.liveLink}
                        onChange={(e) => {
                          const updated = [...resumeData.projects];
                          updated[idx].liveLink = e.target.value;
                          setResumeData({ ...resumeData, projects: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">GitHub Repo URL</label>
                      <input
                        type="text"
                        autoComplete="off"
                        placeholder="Enter GitHub repository URL"
                        value={proj.githubLink}
                        onChange={(e) => {
                          const updated = [...resumeData.projects];
                          updated[idx].githubLink = e.target.value;
                          setResumeData({ ...resumeData, projects: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Key Description & Architectural Impact</label>
                    <textarea
                      rows={2}
                      placeholder="Describe the project and your key contributions"
                      value={proj.description}
                      onChange={(e) => {
                        const updated = [...resumeData.projects];
                        updated[idx].description = e.target.value;
                        setResumeData({ ...resumeData, projects: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Form Tab 5: Skills */}
          {activeTab === 'skills' && (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Skills Classification</h3>
              
              <div>
                <label className="block text-xs text-slate-400 mb-1">Languages & Core Technical (comma separated)</label>
                <input
                  type="text"
                  autoComplete="off"
                  value={techSkillsStr}
                  onChange={(e) => setTechSkillsStr(e.target.value)}
                  placeholder="Enter programming languages and core skills"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Frameworks & Libraries</label>
                <input
                  type="text"
                  autoComplete="off"
                  value={frameworksStr}
                  onChange={(e) => setFrameworksStr(e.target.value)}
                  placeholder="Enter frameworks and libraries"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Developer Tools & Infrastructure</label>
                <input
                  type="text"
                  autoComplete="off"
                  value={toolsStr}
                  onChange={(e) => setToolsStr(e.target.value)}
                  placeholder="Enter developer tools and platforms"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Soft & Collaborative Skills</label>
                <input
                  type="text"
                  autoComplete="off"
                  value={softSkillsStr}
                  onChange={(e) => setSoftSkillsStr(e.target.value)}
                  placeholder="Enter soft and collaborative skills"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                />
              </div>
            </div>
          )}

          {/* Form Tab 6: Certifications */}
          {activeTab === 'certifications' && (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-sm font-bold text-white">Certifications & Licenses</h3>
                <button
                  type="button"
                  onClick={addCertification}
                  className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Certification
                </button>
              </div>

              {(resumeData.certifications || []).length === 0 ? (
                <div className="p-6 rounded-xl bg-slate-800/40 border border-dashed border-slate-700 text-center space-y-2">
                  <Award className="w-7 h-7 text-slate-500 mx-auto" />
                  <p className="text-xs text-slate-400">
                    No certifications added yet. Click <strong className="text-slate-200">+ Add Certification</strong> to include verified courses, cloud credentials, or licenses.
                  </p>
                </div>
              ) : (
                (resumeData.certifications || []).map((cert, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-3 relative">
                    <button
                      type="button"
                      onClick={() => removeCertification(idx)}
                      aria-label="Remove certification"
                      className="absolute top-3 right-3 text-slate-500 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-6">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Certification Title / Name</label>
                        <input
                          type="text"
                          autoComplete="off"
                          placeholder="Enter certification title or name"
                          value={cert.title || ''}
                          onChange={(e) => updateCertification(idx, { title: e.target.value, name: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Issuing Organization</label>
                        <input
                          type="text"
                          autoComplete="off"
                          placeholder="Enter issuing organization"
                          value={cert.issuer || ''}
                          onChange={(e) => updateCertification(idx, { issuer: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Certification Type / Category</label>
                        <select
                          value={cert.category || ''}
                          onChange={(e) => updateCertification(idx, { category: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-brand-500"
                        >
                          <option value="">Select category</option>
                          {CERTIFICATION_CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Credential ID (Optional)</label>
                        <input
                          type="text"
                          autoComplete="off"
                          placeholder="Enter credential ID"
                          value={cert.credentialId || ''}
                          onChange={(e) => updateCertification(idx, { credentialId: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Start Date</label>
                        <input
                          type="date"
                          value={cert.startDate || ''}
                          onChange={(e) => updateCertification(idx, { startDate: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-brand-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">End / Completion Date</label>
                        <input
                          type="date"
                          value={cert.endDate || ''}
                          onChange={(e) => updateCertification(idx, { endDate: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-brand-500"
                        />
                      </div>

                      <div className="sm:col-span-2 flex items-center gap-2 pt-0.5">
                        <input
                          id={`cert-no-expire-${idx}`}
                          type="checkbox"
                          checked={Boolean(cert.doesNotExpire)}
                          onChange={(e) => updateCertification(idx, { doesNotExpire: e.target.checked })}
                          className="w-3.5 h-3.5 rounded bg-slate-900 border-slate-700 text-brand-500 focus:ring-brand-500"
                        />
                        <label htmlFor={`cert-no-expire-${idx}`} className="text-[11px] text-slate-300 cursor-pointer">
                          No Expiration / Does not expire
                        </label>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-400 mb-1">Credential URL (Optional)</label>
                        <input
                          type="url"
                          autoComplete="off"
                          placeholder="Enter credential verification URL"
                          value={cert.credentialUrl || ''}
                          onChange={(e) => updateCertification(idx, { credentialUrl: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-brand-500 placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    {/* Certificate File Upload (Image or PDF) */}
                    <div className="space-y-1.5 pt-1">
                      <label className="block text-[11px] text-slate-400">
                        Certificate Upload (Image or PDF · Max 5 MB)
                      </label>

                      {cert.certificateFile?.fileData ? (
                        <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            {cert.certificateFile.fileType?.startsWith('image/') ? (
                              <img
                                src={cert.certificateFile.fileData}
                                alt={cert.certificateFile.fileName || 'Certificate'}
                                className="w-11 h-11 rounded-lg object-cover border border-slate-700 flex-shrink-0"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 flex-shrink-0">
                                <FileText className="w-5 h-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-emerald-300 truncate">
                                {cert.certificateFile.fileName || 'Uploaded Certificate'}
                              </p>
                              <p className="text-[10px] text-slate-500">Attached to certification record</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            <label className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 transition-colors">
                              Replace
                              <input
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg,.webp"
                                className="hidden"
                                onChange={(e) => handleCertificateFileUpload(idx, e.target.files?.[0])}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => removeCertificateFile(idx)}
                              className="px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-[11px] font-semibold transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            handleCertificateFileUpload(idx, e.dataTransfer.files?.[0]);
                          }}
                          className="cursor-pointer flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border-2 border-dashed border-slate-700 hover:border-brand-500/60 bg-slate-900/60 transition-all text-center"
                        >
                          <Upload className="w-5 h-5 text-slate-400" />
                          <span className="text-xs font-medium text-slate-300">
                            Click or drop certificate file here
                          </span>
                          <span className="text-[10px] text-slate-500">
                            Supports PDF, PNG, JPG, JPEG, WebP (Max 5 MB)
                          </span>
                          <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.webp"
                            className="hidden"
                            onChange={(e) => handleCertificateFileUpload(idx, e.target.files?.[0])}
                          />
                        </label>
                      )}

                      {certUploadErrors[idx] && (
                        <div className="flex items-center gap-1.5 text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-2.5 py-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>{certUploadErrors[idx]}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

        </div>

        {/* Right Side: ATS Score Meter & Real-Time Resume Preview (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* ATS Score Card */}
          <div className="no-print p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                ATS Compatibility Index
              </span>
              <span className="text-2xl font-extrabold text-white">
                {resumeData.atsScore}<span className="text-sm text-slate-500 font-normal">/100</span>
              </span>
            </div>

            {/* Score Bar */}
            <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  resumeData.atsScore >= 85
                    ? 'bg-emerald-500'
                    : resumeData.atsScore >= 70
                    ? 'bg-brand-500'
                    : 'bg-amber-500'
                }`}
                style={{ width: `${resumeData.atsScore}%` }}
              />
            </div>

            {/* Recommendations */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                ATS Feedback & Checklist:
              </span>
              {(resumeData.atsFeedback || []).map((tip, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ══ Upload Resume for ATS Score ══ */}
          <div className="no-print p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            {/* Header */}
            <div className="flex items-center gap-2">
              <CloudUpload className="w-5 h-5 text-brand-400" />
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Upload Resume for ATS Score
              </span>
            </div>
            <p className="text-[11px] text-slate-400 -mt-2">
              Upload your existing PDF, DOCX, or TXT resume to instantly get an ATS compatibility score and improvement tips.
            </p>

            {/* Drag & Drop Zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setUploadDragging(true); }}
              onDragLeave={() => setUploadDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative flex flex-col items-center justify-center gap-2 p-6 rounded-xl border-2 border-dashed cursor-pointer transition-all
                ${uploadDragging
                  ? 'border-brand-400 bg-brand-500/10'
                  : uploadedFile
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : 'border-slate-700 hover:border-slate-500 bg-slate-800/40'}`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files[0])}
              />

              {uploadedFile ? (
                <>
                  <FileCheck2 className="w-8 h-8 text-emerald-400" />
                  <div className="text-center">
                    <p className="text-xs font-semibold text-emerald-300">{uploadedFile.name}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {(uploadedFile.size / 1024).toFixed(1)} KB · Click to change file
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <Upload className="w-7 h-7 text-slate-400" />
                  <div className="text-center">
                    <p className="text-xs font-semibold text-slate-300">Drop your resume here</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">PDF, DOCX, DOC, TXT · Max 5 MB</p>
                  </div>
                </>
              )}
            </div>

            {/* Error Message */}
            {uploadError && (
              <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                {uploadError}
              </div>
            )}

            {/* Analyze Button */}
            <button
              onClick={handleUploadSubmit}
              disabled={!uploadedFile || uploadLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-lg shadow-brand-600/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {uploadLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Analyzing Resume...
                </>
              ) : (
                <>
                  <TrendingUp className="w-4 h-4" />
                  Analyze ATS Score
                </>
              )}
            </button>

            {/* ATS Result Card */}
            {uploadResult && (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                {/* Score Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-400" />
                    <span className="text-[11px] text-slate-400 font-medium truncate max-w-[140px]">
                      {uploadResult.fileName}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-2xl font-black ${scoreColor(uploadResult.atsScore)}`}>
                      {uploadResult.atsScore}
                    </span>
                    <span className="text-slate-500 text-xs">/100</span>
                  </div>
                </div>

                {/* Score Bar */}
                <div>
                  <div className="flex justify-between text-[10px] mb-1">
                    <span className="text-slate-500">ATS Compatibility</span>
                    <span className={`font-bold ${scoreColor(uploadResult.atsScore)}`}>
                      {scoreLabel(uploadResult.atsScore)}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${barColor(uploadResult.atsScore)}`}
                      style={{ width: `${uploadResult.atsScore}%` }}
                    />
                  </div>
                </div>

                {/* Score Bands Legend */}
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  {[
                    { label: '0–64', level: 'Needs Work', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
                    { label: '65–84', level: 'Good', color: 'text-brand-400 bg-brand-500/10 border-brand-500/20' },
                    { label: '85–100', level: 'Excellent', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' }
                  ].map(band => (
                    <div key={band.level} className={`text-[9px] font-semibold rounded-lg px-1 py-1.5 border ${band.color}`}>
                      <div>{band.label}</div>
                      <div className="opacity-70">{band.level}</div>
                    </div>
                  ))}
                </div>

                {/* Feedback List */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                    ATS Feedback & Suggestions:
                  </span>
                  {uploadResult.atsFeedback.map((tip, i) => (
                    <div key={i} className="flex items-start gap-2 text-[11px] text-slate-300 bg-slate-800/60 rounded-lg px-3 py-2">
                      {uploadResult.atsScore >= 85
                        ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                        : <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                      }
                      {tip}
                    </div>
                  ))}
                </div>

                {/* Re-upload CTA */}
                <button
                  onClick={() => { setUploadedFile(null); setUploadResult(null); setUploadError(''); }}
                  className="w-full flex items-center justify-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 py-1.5 transition-all"
                >
                  <X className="w-3.5 h-3.5" /> Clear & Upload Different Resume
                </button>
              </div>
            )}
          </div>

          {/* Live Document Preview Container */}
          <div className="print-area bg-white text-slate-900 rounded-2xl shadow-2xl p-6 sm:p-8 font-serif leading-relaxed border border-slate-200">
            
            {/* Resume Header */}
            <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between gap-4">
              <div className="text-left flex-1 min-w-0">
                <h1 className="text-2xl font-black tracking-tight text-slate-950 font-sans uppercase">
                  {resumeData.personalInfo?.fullName || 'Your Full Name'}
                </h1>
                <div className="flex flex-wrap items-center justify-start gap-x-2 gap-y-1 text-xs text-slate-600 font-sans mt-1">
                  {resumeData.personalInfo?.email && <span>{resumeData.personalInfo.email}</span>}
                  {resumeData.personalInfo?.phone && <span>• {resumeData.personalInfo.phone}</span>}
                  {resumeData.personalInfo?.location && <span>• {resumeData.personalInfo.location}</span>}
                  {resumeData.personalInfo?.linkedin && <span>• LinkedIn</span>}
                  {resumeData.personalInfo?.github && <span>• GitHub</span>}
                </div>
              </div>

              {/* Profile Pic at Top Right */}
              {resumeData.personalInfo?.profilePicture ? (
                <div className="flex-shrink-0">
                  <img
                    src={resumeData.personalInfo.profilePicture}
                    alt={resumeData.personalInfo.fullName || 'Profile'}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-slate-300 shadow-sm"
                  />
                </div>
              ) : (
                <div className="flex-shrink-0 no-print">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400">
                    <User className="w-7 h-7 text-slate-400" />
                    <span className="text-[9px] font-sans mt-0.5 text-slate-400 font-medium">Photo</span>
                  </div>
                </div>
              )}
            </div>

            {/* Summary */}
            {resumeData.personalInfo?.summary && (
              <div className="mt-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-sans border-b border-slate-300 pb-0.5 mb-1.5">
                  Professional Summary
                </h2>
                <p className="text-[11px] text-slate-700 leading-relaxed font-sans">
                  {resumeData.personalInfo.summary}
                </p>
              </div>
            )}

            {/* Experience */}
            {resumeData.experience?.length > 0 && (
              <div className="mt-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-sans border-b border-slate-300 pb-0.5 mb-2">
                  Experience
                </h2>
                <div className="space-y-2.5 font-sans">
                  {resumeData.experience.map((exp, idx) => (
                    <div key={idx}>
                      <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                        <span>{exp.role} – {exp.company}</span>
                        <span className="text-[10px] text-slate-500 font-normal">{exp.startDate} - {exp.endDate}</span>
                      </div>
                      <p className="text-[10.5px] text-slate-600 leading-relaxed mt-0.5">
                        {exp.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {resumeData.education?.length > 0 && (
              <div className="mt-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-sans border-b border-slate-300 pb-0.5 mb-2">
                  Education
                </h2>
                <div className="space-y-1.5 font-sans">
                  {resumeData.education.map((edu, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-900">{edu.institution}</span>
                        <span className="text-slate-600"> – {edu.degree} ({edu.grade})</span>
                      </div>
                      <span className="text-[10px] text-slate-500">{edu.startYear} - {edu.endYear}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {resumeData.projects?.length > 0 && (
              <div className="mt-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-sans border-b border-slate-300 pb-0.5 mb-2">
                  Technical Projects
                </h2>
                <div className="space-y-2 font-sans">
                  {resumeData.projects.map((proj, idx) => (
                    <div key={idx}>
                      <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                        <span>{proj.title}</span>
                        <span className="text-[10px] text-slate-500 font-normal">
                          {Array.isArray(proj.techStack) ? proj.techStack.join(', ') : proj.techStack}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-600 leading-relaxed mt-0.5">
                        {proj.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            <div className="mt-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-sans border-b border-slate-300 pb-0.5 mb-1.5">
                Technical Skills
              </h2>
              <div className="text-[10.5px] text-slate-700 font-sans space-y-0.5">
                {techSkillsStr && <div><strong className="text-slate-900">Languages:</strong> {techSkillsStr}</div>}
                {frameworksStr && <div><strong className="text-slate-900">Frameworks:</strong> {frameworksStr}</div>}
                {toolsStr && <div><strong className="text-slate-900">Tools & DB:</strong> {toolsStr}</div>}
              </div>
            </div>

            {/* Certifications */}
            {(resumeData.certifications || []).some(c => c.title || c.name || c.issuer) && (
              <div className="mt-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-sans border-b border-slate-300 pb-0.5 mb-2">
                  Certifications
                </h2>
                <div className="space-y-1.5 font-sans">
                  {(resumeData.certifications || [])
                    .filter(c => c.title || c.name || c.issuer)
                    .map((cert, idx) => {
                      const certTitle = cert.title || cert.name || 'Certification';
                      const completionDate = cert.endDate || cert.issueDate || '';
                      const dateParts = [
                        cert.startDate && completionDate
                          ? `${cert.startDate} - ${completionDate}`
                          : completionDate || cert.startDate,
                        cert.doesNotExpire ? 'No Expiration' : ''
                      ].filter(Boolean);

                      return (
                        <div key={idx} className="flex items-start justify-between gap-3 text-xs">
                          <div className="min-w-0">
                            <div>
                              <span className="font-bold text-slate-900">{certTitle}</span>
                              {cert.issuer && <span className="text-slate-700"> – {cert.issuer}</span>}
                              {cert.category && (
                                <span className="text-[10px] text-slate-500"> ({cert.category})</span>
                              )}
                            </div>
                            {(cert.credentialId || cert.credentialUrl) && (
                              <div className="text-[10px] text-slate-600 flex flex-wrap items-center gap-x-2">
                                {cert.credentialId && <span>Credential ID: {cert.credentialId}</span>}
                                {cert.credentialUrl && (
                                  <a
                                    href={cert.credentialUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-brand-700 hover:underline inline-flex items-center gap-0.5"
                                  >
                                    Verify Credential <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                          {dateParts.length > 0 && (
                            <span className="text-[10px] text-slate-500 whitespace-nowrap flex-shrink-0">
                              {dateParts.join(' • ')}
                            </span>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

export default ResumeBuilder;
