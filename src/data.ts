/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, SemesterData, SubjectMarks } from './types';

// Deterministic LCG pseudo-random number generator for reproducibility based on seed
function createRandom(seed: number) {
  let currentSeed = seed;
  return function() {
    currentSeed = (currentSeed * 9301 + 49297) % 233280;
    return currentSeed / 233280;
  };
}

const FIRST_NAMES = [
  'Aarav', 'Kabir', 'Diya', 'Rohan', 'Isha', 'Tanya', 'Vikram', 'Arjun', 'Sneha', 'Rahul',
  'Meera', 'Priya', 'Ananya', 'Dev', 'Aditya', 'Vihaan', 'Krishna', 'Sai', 'Ram', 'Siddharth',
  'Shreya', 'Neha', 'Riya', 'Aryan', 'Tanvi', 'Avani', 'Kiara', 'Yash', 'Parth', 'Sameer',
  'Aanya', 'Ishaan', 'Karan', 'Nikita', 'Abhishek', 'Riddhima', 'Reyansh', 'Sanya', 'Gaurav', 'Yuvraj'
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Gupta', 'Patel', 'Rao', 'Joshi', 'Mehta', 'Nair', 'Reddy', 'Kumar',
  'Sen', 'Das', 'Mishra', 'Bhat', 'Patil', 'Deshmukh', 'Kapoor', 'Malhotra', 'Singh', 'Choudhury',
  'Dubey', 'Banerjee', 'Iyer', 'Menon', 'Pillai', 'Gokhale', 'Shetty', 'Pande', 'Bose', 'Kohli'
];

const SUBJECTS_BY_SEMESTER: Record<number, string[]> = {
  1: ['Mathematics I', 'Engineering Physics', 'Computer Programming', 'Professional English'],
  2: ['Mathematics II', 'Chemistry', 'Data Structures & Algorithms', 'Digital Logic Design'],
  3: ['Discrete Mathematics', 'Database Management Systems', 'Object Oriented Programming', 'Computer Networks'],
  4: ['Operating Systems', 'Software Engineering', 'Design & Analysis of Algorithms', 'Theory of Computation']
};

export function generateStudent(id: number): Student {
  const seed = id * 1051;
  const rand = createRandom(seed);
  
  const regNo = `22MID${String(id).padStart(4, '0')}`;
  
  const firstName = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
  const lastName = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
  const name = `${firstName} ${lastName}`;
  
  const semesters: SemesterData[] = [];
  
  // Custom case to have some failing/borderline students to make telemetry look rich
  const isStruggling = id % 11 === 0;
  const isExceptional = id % 15 === 0 && !isStruggling;
  
  let gpaSum = 0;
  
  for (let sem = 1; sem <= 4; sem++) {
    const subjects: SubjectMarks[] = [];
    const courseNames = SUBJECTS_BY_SEMESTER[sem];
    
    let totalGradePoints = 0;
    let failedASubject = false;
    
    // Attendance
    let attendance = Math.floor(78 + rand() * 22); // 78 - 100
    if (isStruggling) {
      attendance = Math.floor(65 + rand() * 15); // 65 - 80 (potential attendance issues)
    } else if (isExceptional) {
      attendance = Math.floor(95 + rand() * 5); // 95 - 100
    }
    
    for (let sIdx = 0; sIdx < courseNames.length; sIdx++) {
      let marks = Math.floor(60 + rand() * 38); // 60 - 98
      if (isStruggling) {
        marks = Math.floor(40 + rand() * 32); // 40 - 72 (staggered failure risk)
      } else if (isExceptional) {
        marks = Math.floor(88 + rand() * 12); // 88 - 100
      }
      
      subjects.push({
        subject: courseNames[sIdx],
        marks
      });
      
      // Calculate grade points (10-point scale)
      let gp = 0;
      if (marks >= 90) gp = 10;
      else if (marks >= 80) gp = 9;
      else if (marks >= 70) gp = 8;
      else if (marks >= 60) gp = 7;
      else if (marks >= 50) gp = 6;
      else if (marks >= 40) gp = 5;
      else gp = 0;
      
      if (marks < 50) {
        failedASubject = true;
      }
      
      totalGradePoints += gp;
    }
    
    const calculatedGpa = totalGradePoints / courseNames.length;
    const isGpaLow = calculatedGpa < 5.0;
    const isAttendanceLow = attendance < 75;
    
    const status = (failedASubject || isGpaLow || isAttendanceLow) ? 'Fail' : 'Pass';
    
    let remarks = '';
    if (status === 'Fail') {
      if (isAttendanceLow && failedASubject) {
        remarks = 'Shortage of attendance and failed to secure minimum marks in core subjects. Remanded.';
      } else if (isAttendanceLow) {
        remarks = 'Attendance below mandatory 75%. Not permitted for practical lab exams.';
      } else {
        remarks = 'Academically weak in core subjects. Mandated to attend special makeup classes.';
      }
    } else {
      if (calculatedGpa >= 9.0) {
        remarks = 'Outstanding academic performance. Demonstrates critical thinking and concept mastery.';
      } else if (calculatedGpa >= 8.0) {
        remarks = 'Very good progress. High aptitude observed in logical programming and design subjects.';
      } else if (calculatedGpa >= 7.0) {
        remarks = 'Consistent and reliable performer. Meets all standards well. Active class participant.';
      } else {
        remarks = 'Satisfactory performance. Advised to spend more time practicing algorithms and data structures.';
      }
    }
    
    semesters.push({
      semester: sem,
      gpa: parseFloat(calculatedGpa.toFixed(2)),
      attendance,
      subjects,
      status,
      remarks
    });
    
    gpaSum += calculatedGpa;
  }
  
  const cgpa = parseFloat((gpaSum / 4).toFixed(2));
  
  return {
    registrationNumber: regNo,
    name,
    cgpa,
    semesters
  };
}

// 1000-student dataset cache to prevent re-generating too frequently
let cachedStudents: Record<string, Student> = {};

export function getStudentByRegNo(regNo: string): Student | null {
  const norm = regNo.toUpperCase().trim();
  if (!norm.startsWith('22MID')) return null;
  
  const idStr = norm.substring(5);
  const id = parseInt(idStr, 10);
  
  if (isNaN(id) || id < 1 || id > 1000) {
    return null;
  }
  
  if (!cachedStudents[norm]) {
    cachedStudents[norm] = generateStudent(id);
  }
  
  return cachedStudents[norm];
}

// Helper to get a few sample students for demonstration UI search recommendations
export function getSampleStudents(limit = 6): { registrationNumber: string; name: string; cgpa: number }[] {
  const list = [];
  const sampleIndices = [1, 23, 42, 110, 500, 777, 999]; // Selected diverse indices
  for (const idx of sampleIndices) {
    const s = getStudentByRegNo(`22MID${String(idx).padStart(4, '0')}`);
    if (s) {
      list.push({
        registrationNumber: s.registrationNumber,
        name: s.name,
        cgpa: s.cgpa
      });
    }
  }
  return list.slice(0, limit);
}
