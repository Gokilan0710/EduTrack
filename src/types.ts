/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type FacultyGrade = 'Junior' | 'Senior' | 'Professional';

export interface Faculty {
  fullName: string;
  registrationNumber: string;
  facultyGrade: FacultyGrade;
  username: string;
  isActive: boolean;
}

export interface FacultyRegistrationRequest extends Faculty {
  id: string;
  passwordHash: string; // Stored in local state for simulation
  status: 'pending' | 'approved' | 'rejected';
  requestDate: string;
}

export interface SubjectMarks {
  subject: string;
  marks: number;
}

export interface SemesterData {
  semester: number;
  gpa: number;
  attendance: number;
  subjects: SubjectMarks[];
  status: 'Pass' | 'Fail';
  remarks: string;
}

export interface Student {
  registrationNumber: string;
  name: string;
  cgpa: number;
  semesters: SemesterData[];
}
