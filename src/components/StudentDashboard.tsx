/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Student } from '../types';
import { 
  ArrowLeft, 
  Download, 
  User, 
  BookOpen, 
  Percent, 
  Calendar,
  Award,
  AlertCircle,
  TrendingUp,
  ChevronRight,
  Sparkles,
  Printer
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ReferenceLine 
} from 'recharts';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface StudentDashboardProps {
  student: Student;
  onBack: () => void;
}

export default function StudentDashboard({ student, onBack }: StudentDashboardProps) {
  const [selectedSemester, setSelectedSemester] = useState<number>(1);
  const [isExporting, setIsExporting] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const activeSemesterData = student.semesters.find(s => s.semester === selectedSemester) || student.semesters[0];

  // Prepare trend data for Recharts
  const trendData = student.semesters.map(s => ({
    name: `Sem ${s.semester}`,
    GPA: s.gpa,
    Attendance: s.attendance
  }));

  // Prepare subject mark breakdown data for the selected semester
  const subjectMarksData = activeSemesterData.subjects.map(subj => ({
    name: subj.subject.length > 20 ? subj.subject.substring(0, 18) + '...' : subj.subject,
    Marks: subj.marks
  }));

  // Prepare attendance data across semesters
  const attendanceData = student.semesters.map(s => ({
    name: `Sem ${s.semester}`,
    Attendance: s.attendance
  }));

  // Handle high quality PDF export
  const exportPDF = async () => {
    if (!dashboardRef.current) return;
    setIsExporting(true);
    
    try {
      // Small timeout to let any active state transitions complete
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const element = dashboardRef.current;
      const canvas = await html2canvas(element, {
        scale: 2, // Retinal resolution
        useCORS: true,
        logging: false,
        backgroundColor: '#FFFFFF', // Clean white paper background
        windowWidth: 1200 // Consistent layout rendering width for PDF
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // Calculate scaled image size fitting cleanly into page width
      const imgWidth = pdfWidth - 20; // 10mm margin on each side
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 10; // Margin top
      
      pdf.setFontSize(9);
      pdf.setTextColor(115, 115, 115);
      
      // Multi-page handling if dashboard is particularly long
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight - 20;
      
      while (heightLeft > 0) {
        position = heightLeft - imgHeight + 10; // offset
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight - 20;
      }
      
      pdf.save(`EduTrack_${student.registrationNumber}_Report.pdf`);
    } catch (err) {
      console.error('PDF generation error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-6 pb-20">
      
      {/* Top action bar (Uncaptured in PDF) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 select-none bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-all rounded-lg hover:bg-white"
          id="btn-back-home"
        >
          <ArrowLeft size={16} />
          Back to Search Directory
        </button>
        
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={exportPDF}
            disabled={isExporting}
            className={`flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg shadow-sm transition-all text-white w-full sm:w-auto ${
              isExporting 
                ? 'bg-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow shadow-indigo-100'
            }`}
            id="btn-download-pdf"
          >
            {isExporting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Generating PDF...
              </>
            ) : (
              <>
                <Download size={16} />
                Download PDF Report
              </>
            )}
          </button>
        </div>
      </div>

      {/* Captured Report Area */}
      <div 
        ref={dashboardRef} 
        className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm transition-all"
        id="student-dashboard-content"
      >
        
        {/* Report Header Design */}
        <div className="border-b border-dashed border-slate-200 pb-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-start gap-4">
            <div className="bg-indigo-50 text-indigo-600 p-3.5 rounded-2xl border border-indigo-100 flex-shrink-0">
              <User size={32} strokeWidth={1.8} />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-950 tracking-tight" id="student-fullname">
                  {student.name}
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                  Active Student
                </span>
              </div>
              <div className="flex items-center gap-3 mt-1.5 text-sm text-slate-500">
                <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-bold">
                  {student.registrationNumber}
                </span>
                <span className="text-slate-300">•</span>
                <span>Batch of 2022</span>
                <span className="text-slate-300">•</span>
                <span>B.Tech Computer Science</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex gap-4">
            <div className="bg-indigo-950 text-white rounded-2xl p-4 min-w-[130px] border border-indigo-900 shadow-sm relative overflow-hidden">
              <div className="absolute right-[-10px] bottom-[-10px] text-indigo-800 opacity-20">
                <TrendingUp size={80} />
              </div>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-indigo-300 mb-0.5">Overall CGPA</p>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold tracking-tight" id="student-cgpa-value">
                  {student.cgpa.toFixed(2)}
                </span>
                <span className="text-[11px] text-indigo-300">/ 10</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 min-w-[130px]">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-0.5">Semesters</p>
              <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                4 / 4
              </span>
              <p className="text-[10px] text-slate-500 mt-0.5">Completed</p>
            </div>
          </div>
        </div>

        {/* Dashboard Dynamic Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT SECTION (Charts): 8 Columns on Large Screens */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            
            {/* GPA/CGPA Semester Trend (Line Chart) */}
            <div className="border border-slate-200 rounded-2xl p-5 bg-white shadow-sm flex flex-col h-[340px]">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-1.5">
                    <TrendingUp size={16} className="text-indigo-600" />
                    Semester-Wise GPA Academic Progression
                  </h3>
                  <p className="text-xs text-slate-400">Real-time semester index timeline</p>
                </div>
                <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full">
                  Average GPA: {student.cgpa.toFixed(2)}
                </span>
              </div>
              
              <div className="flex-1 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={trendData}
                    margin={{ top: 10, right: 30, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 10]} stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ background: '#0F172A', borderRadius: '12px', border: 'none', color: '#FFF' }}
                      itemStyle={{ color: '#818CF8' }}
                    />
                    <Legend verticalAlign="top" height={36} iconType="circle" />
                    <Line 
                      type="monotone" 
                      dataKey="GPA" 
                      stroke="#4F46E5" 
                      strokeWidth={3} 
                      activeDot={{ r: 8 }} 
                      name="Semester GPA" 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Subject-Wise Marks Breakdown (Bar Chart Interactive) */}
            <div className="border border-slate-200 rounded-2xl p-5 bg-white shadow-sm flex flex-col min-h-[380px]">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-1.5">
                    <BookOpen size={16} className="text-indigo-600" />
                    Subject-Wise Internal & External Marks
                  </h3>
                  <p className="text-xs text-slate-400">Marks scored out of maximum 100 points</p>
                </div>

                {/* Semester Selector Tabs */}
                <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl self-stretch sm:self-auto overflow-x-auto select-none">
                  {[1, 2, 3, 4].map(sem => (
                    <button
                      key={sem}
                      onClick={() => setSelectedSemester(sem)}
                      className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                        selectedSemester === sem
                          ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/50'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Sem {sem}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chart Content */}
              <div className="flex-1 w-full text-xs min-h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={subjectMarksData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                    barSize={40}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ background: '#0F172A', borderRadius: '12px', border: 'none', color: '#FFF' }}
                    />
                    <Bar 
                      dataKey="Marks" 
                      fill="#6366F1" 
                      radius={[6, 6, 0, 0]}
                      name="Marks Scored"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Subject detail list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                {activeSemesterData.subjects.map((subj, sIdx) => {
                  const isPoor = subj.marks < 50;
                  const isExceptional = subj.marks >= 90;
                  return (
                    <div 
                      key={sIdx} 
                      className={`flex justify-between items-center p-2.5 rounded-xl border text-xs ${
                        isPoor 
                          ? 'bg-rose-50 border-rose-100' 
                          : isExceptional 
                            ? 'bg-emerald-50 border-emerald-100' 
                            : 'bg-slate-50 border-slate-100'
                      }`}
                    >
                      <span className="font-semibold text-slate-700 truncate max-w-[190px]">{subj.subject}</span>
                      <div className="flex items-center gap-2">
                        <span className={`font-mono font-bold ${isPoor ? 'text-rose-600' : isExceptional ? 'text-emerald-700' : 'text-slate-900'}`}>
                          {subj.marks} / 100
                        </span>
                        <span className={`inline-block px-1.5 py-0.5 rounded font-mono text-[9px] font-bold ${
                          subj.marks >= 90 ? 'bg-emerald-100 text-emerald-800' :
                          subj.marks >= 75 ? 'bg-blue-100 text-blue-800' :
                          subj.marks >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {subj.marks >= 90 ? 'S' :
                           subj.marks >= 80 ? 'A' :
                           subj.marks >= 70 ? 'B' :
                           subj.marks >= 60 ? 'C' :
                           subj.marks >= 50 ? 'D' : 'E *'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* RIGHT SECTION (Stats & History): 4 Columns on Large Screens */}
          <div className="lg:col-span-4 flex flex-col gap-8">
            
            {/* Attendance Chart per Semester */}
            <div className="border border-slate-200 rounded-2xl p-5 bg-white shadow-sm flex flex-col h-[280px]">
              <div>
                <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-1.5">
                  <Percent size={16} className="text-indigo-600" />
                  Semester Attendance Index
                </h3>
                <p className="text-xs text-slate-400">Strict minimum 75% registration threshold</p>
              </div>

              <div className="flex-1 w-full text-xs mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={attendanceData}
                    margin={{ top: 10, right: 5, left: -25, bottom: 5 }}
                    barSize={24}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <Tooltip 
                      formatter={(val: number) => [`${val}%`, 'Attendance']}
                      contentStyle={{ background: '#0F172A', borderRadius: '12px', border: 'none', color: '#FFF' }}
                    />
                    <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="4 4" strokeWidth={1.5} label={{ value: '75%', position: 'insideTopLeft', fill: '#ef4444', fontSize: 10, fontWeight: 'bold' }} />
                    <Bar 
                      dataKey="Attendance" 
                      fill="#10B981" 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pass/Fail Status and GPA per Semester Table */}
            <div className="border border-slate-200 rounded-2xl p-5 bg-white shadow-sm flex-1">
              <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-1.5 mb-3">
                <Award size={16} className="text-indigo-600" />
                Performance Consolidated Table
              </h3>
              
              <div className="overflow-hidden border border-slate-100 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase font-semibold text-[9px] tracking-wider">
                      <th className="py-2.5 px-3">Sem</th>
                      <th className="py-2.5 px-3 text-right">GPA</th>
                      <th className="py-2.5 px-3 text-right">Attnd.</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {student.semesters.map((s) => (
                      <tr 
                        key={s.semester} 
                        className={`hover:bg-slate-50/50 cursor-pointer transition-colors ${
                          selectedSemester === s.semester ? 'bg-indigo-50/30' : ''
                        }`}
                        onClick={() => setSelectedSemester(s.semester)}
                      >
                        <td className="py-2.5 px-3 font-semibold text-slate-700 flex items-center gap-1">
                          Sem {s.semester}
                          {selectedSemester === s.semester && <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse"></span>}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-slate-800 font-mono">
                          {s.gpa.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-600">
                          {s.attendance}%
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            s.status === 'Pass' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Selected Semester Remarks Card */}
              <div className="mt-5 border border-amber-200/60 bg-amber-50/30 rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-amber-800 text-xs font-bold mb-2 uppercase tracking-wide">
                  <AlertCircle size={14} className="text-amber-600" />
                  Sem {selectedSemester} Mentorship Faculty Remarks
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic bg-white border border-slate-100 p-2.5 rounded-lg">
                  "{activeSemesterData.remarks}"
                </p>
              </div>

              <div className="mt-5 border border-slate-100 p-3 rounded-xl bg-slate-50 text-[10px] text-slate-500 space-y-1.5">
                <p className="font-bold text-slate-600 mb-1">Academic Rules Guide:</p>
                <p>• Mandatory 75% attendance compliance mandatory across all lab exams.</p>
                <p>• Failing a single subject mark (&lt;50) flags the whole semester as FAIL status.</p>
                <p>• CGPA is calculated as plain arithmetic average of active semester GPAs.</p>
              </div>

            </div>

          </div>

        </div>

        {/* Footer print watermark */}
        <div className="mt-12 pt-4 border-t border-dashed border-slate-200 flex justify-between items-center text-[10px] text-slate-400 font-mono select-none">
          <span>EduTrack Official Academic Ledger Report</span>
          <span>Security Token: ETRACK-{student.registrationNumber}-SECURE</span>
          <span>Generated On: {new Date().toLocaleDateString()}</span>
        </div>

      </div>

    </div>
  );
}
