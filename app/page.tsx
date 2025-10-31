'use client'

import { useState, useEffect } from 'react'

interface Student {
  id: number
  name: string
  rollNumber: string
  email: string
}

interface AttendanceRecord {
  studentId: number
  date: string
  status: 'present' | 'absent' | 'late'
}

export default function Home() {
  const [students, setStudents] = useState<Student[]>([
    { id: 1, name: 'John Doe', rollNumber: 'ST001', email: 'john@example.com' },
    { id: 2, name: 'Jane Smith', rollNumber: 'ST002', email: 'jane@example.com' },
    { id: 3, name: 'Mike Johnson', rollNumber: 'ST003', email: 'mike@example.com' },
    { id: 4, name: 'Sarah Williams', rollNumber: 'ST004', email: 'sarah@example.com' },
    { id: 5, name: 'David Brown', rollNumber: 'ST005', email: 'david@example.com' },
  ])

  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [currentDate, setCurrentDate] = useState<string>('')
  const [showAddStudent, setShowAddStudent] = useState(false)
  const [newStudent, setNewStudent] = useState({ name: '', rollNumber: '', email: '' })
  const [activeTab, setActiveTab] = useState<'mark' | 'view' | 'add'>('mark')

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    setCurrentDate(today)

    const savedAttendance = localStorage.getItem('attendance')
    if (savedAttendance) {
      setAttendance(JSON.parse(savedAttendance))
    }

    const savedStudents = localStorage.getItem('students')
    if (savedStudents) {
      setStudents(JSON.parse(savedStudents))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('attendance', JSON.stringify(attendance))
  }, [attendance])

  useEffect(() => {
    localStorage.setItem('students', JSON.stringify(students))
  }, [students])

  const markAttendance = (studentId: number, status: 'present' | 'absent' | 'late') => {
    const existingIndex = attendance.findIndex(
      record => record.studentId === studentId && record.date === currentDate
    )

    if (existingIndex >= 0) {
      const newAttendance = [...attendance]
      newAttendance[existingIndex].status = status
      setAttendance(newAttendance)
    } else {
      setAttendance([...attendance, { studentId, date: currentDate, status }])
    }
  }

  const getAttendanceStatus = (studentId: number, date: string) => {
    const record = attendance.find(
      r => r.studentId === studentId && r.date === date
    )
    return record?.status
  }

  const addStudent = () => {
    if (newStudent.name && newStudent.rollNumber && newStudent.email) {
      const newId = Math.max(...students.map(s => s.id), 0) + 1
      setStudents([...students, { id: newId, ...newStudent }])
      setNewStudent({ name: '', rollNumber: '', email: '' })
      setShowAddStudent(false)
    }
  }

  const getAttendanceStats = (studentId: number) => {
    const records = attendance.filter(r => r.studentId === studentId)
    const present = records.filter(r => r.status === 'present').length
    const absent = records.filter(r => r.status === 'absent').length
    const late = records.filter(r => r.status === 'late').length
    const total = records.length
    const percentage = total > 0 ? ((present + late * 0.5) / total * 100).toFixed(1) : '0'

    return { present, absent, late, total, percentage }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <h1 className="text-4xl font-bold text-center mb-2 text-indigo-700">
            Student Attendance System
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Track and manage student attendance efficiently
          </p>

          <div className="flex border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveTab('mark')}
              className={`px-6 py-3 font-semibold ${
                activeTab === 'mark'
                  ? 'border-b-2 border-indigo-500 text-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Mark Attendance
            </button>
            <button
              onClick={() => setActiveTab('view')}
              className={`px-6 py-3 font-semibold ${
                activeTab === 'view'
                  ? 'border-b-2 border-indigo-500 text-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              View Records
            </button>
            <button
              onClick={() => setActiveTab('add')}
              className={`px-6 py-3 font-semibold ${
                activeTab === 'add'
                  ? 'border-b-2 border-indigo-500 text-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Add Student
            </button>
          </div>

          {activeTab === 'mark' && (
            <div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Date
                </label>
                <input
                  type="date"
                  value={currentDate}
                  onChange={(e) => setCurrentDate(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-indigo-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Roll No
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {students.map((student) => {
                      const status = getAttendanceStatus(student.id, currentDate)
                      return (
                        <tr key={student.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {student.rollNumber}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {student.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {student.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => markAttendance(student.id, 'present')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                  status === 'present'
                                    ? 'bg-green-500 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-green-100'
                                }`}
                              >
                                Present
                              </button>
                              <button
                                onClick={() => markAttendance(student.id, 'absent')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                  status === 'absent'
                                    ? 'bg-red-500 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-red-100'
                                }`}
                              >
                                Absent
                              </button>
                              <button
                                onClick={() => markAttendance(student.id, 'late')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                  status === 'late'
                                    ? 'bg-yellow-500 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-yellow-100'
                                }`}
                              >
                                Late
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'view' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-800">Attendance Statistics</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-indigo-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Roll No
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Present
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Absent
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Late
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Total Days
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Percentage
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {students.map((student) => {
                      const stats = getAttendanceStats(student.id)
                      return (
                        <tr key={student.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {student.rollNumber}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {student.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-semibold">
                            {stats.present}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-semibold">
                            {stats.absent}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-600 font-semibold">
                            {stats.late}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {stats.total}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                parseFloat(stats.percentage) >= 75
                                  ? 'bg-green-100 text-green-800'
                                  : parseFloat(stats.percentage) >= 50
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {stats.percentage}%
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'add' && (
            <div className="max-w-md mx-auto">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">Add New Student</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Student Name
                  </label>
                  <input
                    type="text"
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter student name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    value={newStudent.rollNumber}
                    onChange={(e) => setNewStudent({ ...newStudent, rollNumber: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter roll number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={newStudent.email}
                    onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter email address"
                  />
                </div>
                <button
                  onClick={addStudent}
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors font-semibold"
                >
                  Add Student
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
