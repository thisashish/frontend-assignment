import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FiSearch, FiFile, FiDownload, FiFilter } from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const [pdfs, setPdfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    subject: '',
    className: '',
    schoolName: '',
    query: ''
  });
  const [filterOptions, setFilterOptions] = useState({
    subjects: [],
    classes: [],
    schools: []
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  const [showFilters, setShowFilters] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    fetchFilterOptions();
  }, []);

  useEffect(() => {
    searchPDFs();
  }, [filters, pagination.page]);

  const fetchFilterOptions = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/student/filters`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFilterOptions(response.data);
    } catch (error) {
      toast.error('Error fetching filters');
    }
  };

  const searchPDFs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      });

      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/student/search?${params}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setPdfs(response.data.pdfs);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Error searching PDFs');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
    setPagination({ ...pagination, page: 1 });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchPDFs();
  };

  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage });
  };

  const clearFilters = () => {
    setFilters({
      subject: '',
      className: '',
      schoolName: '',
      query: ''
    });
    setPagination({ ...pagination, page: 1 });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Search PDFs</h1>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center space-x-2"
          >
            <FiFilter />
            <span>Filters</span>
          </button>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                name="query"
                value={filters.query}
                onChange={handleFilterChange}
                className="input-field pl-10"
                placeholder="Search by title, subject, or school..."
              />
            </div>
            <button type="submit" className="btn-primary">
              Search
            </button>
            {(filters.query || filters.subject || filters.className || filters.schoolName) && (
              <button
                type="button"
                onClick={clearFilters}
                className="btn-secondary"
              >
                Clear
              </button>
            )}
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject
                </label>
                <select
                  name="subject"
                  value={filters.subject}
                  onChange={handleFilterChange}
                  className="input-field"
                >
                  <option value="">All Subjects</option>
                  {filterOptions.subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class
                </label>
                <select
                  name="className"
                  value={filters.className}
                  onChange={handleFilterChange}
                  className="input-field"
                >
                  <option value="">All Classes</option>
                  {filterOptions.classes.map((className) => (
                    <option key={className} value={className}>
                      {className}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  School
                </label>
                <select
                  name="schoolName"
                  value={filters.schoolName}
                  onChange={handleFilterChange}
                  className="input-field"
                >
                  <option value="">All Schools</option>
                  {filterOptions.schools.map((school) => (
                    <option key={school} value={school}>
                      {school}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            {pdfs.length === 0 ? (
              <div className="text-center py-12">
                <FiFile className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No PDFs found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Try adjusting your search or filters.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {pdfs.map((pdf) => (
                  <li key={pdf._id} className="px-6 py-4 hover:bg-gray-50">
                    <Link to={`/student/view/${pdf._id}`} className="block">
                      <div className="flex items-center">
                        <FiFile className="h-8 w-8 text-blue-500 mr-4" />
                        <div className="flex-1">
                          <h3 className="text-lg font-medium text-gray-900">{pdf.title}</h3>
                          <div className="mt-1 text-sm text-gray-500 space-x-4">
                            <span>Subject: {pdf.subject}</span>
                            <span>Class: {pdf.className}</span>
                            <span>School: {pdf.schoolName}</span>
                          </div>
                          <div className="mt-1 text-xs text-gray-400">
                            Uploaded by {pdf.uploadedBy?.name} on{' '}
                            {format(new Date(pdf.createdAt), 'MMM dd, yyyy')} •{' '}
                            {pdf.downloadCount} downloads
                          </div>
                        </div>
                        <FiDownload className="h-5 w-5 text-gray-400" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {pagination.pages > 1 && (
            <div className="flex justify-center space-x-2 mt-4">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="px-4 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="px-4 py-2">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="px-4 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StudentDashboard;