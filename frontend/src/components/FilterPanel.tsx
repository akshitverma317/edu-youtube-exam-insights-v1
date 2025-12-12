import React from 'react';

interface FilterPanelProps {
  region: string;
  subject: string;
  category: string;
  dateRange: { start: string; end: string };
  onFilterChange: (region: string, subject: string, category: string, dateRange: { start: string; end: string }) => void;
}

export default function FilterPanel({ region, subject, category, dateRange, onFilterChange }: FilterPanelProps) {
  const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange(e.target.value, subject, category, dateRange);
  };

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange(region, e.target.value, category, dateRange);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange(region, subject, e.target.value, dateRange);
  };

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange(region, subject, category, { ...dateRange, start: e.target.value });
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange(region, subject, category, { ...dateRange, end: e.target.value });
  };

  return (
    <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-6">
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
        Filters
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label htmlFor="region" className="block text-sm font-medium text-gray-300 mb-2">
            Region
          </label>
          <select
            id="region"
            value={region}
            onChange={handleRegionChange}
            className="w-full px-3 py-2 bg-gray-900 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            aria-label="Select region"
          >
            <option value="India">India</option>
            <option value="US">United States</option>
          </select>
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-300 mb-2">
            Student Category
          </label>
          <select
            id="category"
            value={category}
            onChange={handleCategoryChange}
            className="w-full px-3 py-2 bg-gray-900 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            aria-label="Select student category"
          >
            <option value="High School">High School (9-12)</option>
            <option value="Undergraduate">Undergraduate</option>
            <option value="Graduate">Graduate/Postgraduate</option>
            <option value="Competitive Exam">Competitive Exam Aspirants</option>
            <option value="Professional">Professional Certification</option>
          </select>
        </div>

        <div>
          <label htmlFor="subject" className="block text-sm font-medium text-gray-300 mb-2">
            Subject/Exam Type
          </label>
          <select
            id="subject"
            value={subject}
            onChange={handleSubjectChange}
            className="w-full px-3 py-2 bg-gray-900 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            aria-label="Select subject"
          >
            <optgroup label="Core Subjects">
              <option value="Mathematics">Mathematics</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Biology">Biology</option>
              <option value="English">English</option>
              <option value="History">History</option>
              <option value="Geography">Geography</option>
              <option value="Economics">Economics</option>
            </optgroup>
            <optgroup label="Board Exams">
              <option value="CBSE Board">CBSE Board Exam</option>
              <option value="ICSE Board">ICSE Board Exam</option>
              <option value="State Board">State Board Exam</option>
            </optgroup>
            <optgroup label="Competitive Exams (India)">
              <option value="JEE">JEE (Engineering)</option>
              <option value="NEET">NEET (Medical)</option>
              <option value="UPSC">UPSC Civil Services</option>
              <option value="SSC">SSC (Staff Selection)</option>
              <option value="Banking">Banking Exams (IBPS/SBI)</option>
              <option value="Railway">Railway Exams</option>
              <option value="NDA">NDA (Defence)</option>
              <option value="GATE">GATE (Engineering)</option>
              <option value="CAT">CAT (MBA)</option>
            </optgroup>
            <optgroup label="Competitive Exams (US)">
              <option value="SAT">SAT</option>
              <option value="ACT">ACT</option>
              <option value="GRE">GRE</option>
              <option value="GMAT">GMAT</option>
              <option value="MCAT">MCAT</option>
              <option value="LSAT">LSAT</option>
            </optgroup>
            <optgroup label="Professional Certifications">
              <option value="Programming">Programming/Coding</option>
              <option value="Data Science">Data Science</option>
              <option value="Cloud Computing">Cloud Computing (AWS/Azure)</option>
              <option value="Digital Marketing">Digital Marketing</option>
            </optgroup>
          </select>
        </div>

        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-300 mb-2">
            Start Date
          </label>
          <input
            type="date"
            id="startDate"
            value={dateRange.start}
            onChange={handleStartDateChange}
            className="w-full px-3 py-2 bg-gray-900 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            aria-label="Select start date"
          />
        </div>

        <div>
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-300 mb-2">
            End Date
          </label>
          <input
            type="date"
            id="endDate"
            value={dateRange.end}
            onChange={handleEndDateChange}
            className="w-full px-3 py-2 bg-gray-900 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            aria-label="Select end date"
          />
        </div>
      </div>
    </div>
  );
}
