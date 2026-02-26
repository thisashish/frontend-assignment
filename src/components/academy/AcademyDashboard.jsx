import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FiUpload, FiFile, FiTrash2, FiEdit, FiDownload } from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const AcademyDashboard = () => {
  const [pdfs, setPdfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    fetchPDFs();
  }, []);

  const fetchPDFs = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/academy/my-pdfs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPdfs(response.data);
    } catch (error) {
      toast.error('Error fetching PDFs');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this PDF?')) {
      return;
    }

    try {
      await axios.delete(`${process.env.REACT_APP_API_URL}/academy/pdf/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('PDF deleted successfully');
      fetchPDFs();
    } catch (error) {
      toast.error('Error deleting PDF');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">My Uploaded PDFs</h1>
        <Link
          to="/academy/upload"
          className="btn-primary flex items-center space-x-2"
        >
          <FiUpload />
          <span>Upload New PDF</span>
        </Link>
      </div>

      {pdfs.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <FiFile className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No PDFs</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by uploading your first PDF.
          </p>
          <div className="mt-6">
            <Link
              to="/academy/upload"
              className="btn-primary inline-flex items-center"
            >
              <FiUpload className="mr-2" />
              Upload PDF
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {pdfs.map((pdf) => (
              <li key={pdf._id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <FiFile className="h-8 w-8 text-blue-500 mr-4" />
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{pdf.title}</h3>
                      <div className="mt-1 text-sm text-gray-500 space-x-4">
                        <span>Subject: {pdf.subject}</span>
                        <span>Class: {pdf.className}</span>
                        <span>School: {pdf.schoolName}</span>
                        <span>Downloads: {pdf.downloadCount}</span>
                      </div>
                      <p className="mt-1 text-xs text-gray-400">
                        Uploaded on {format(new Date(pdf.createdAt), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleDelete(pdf._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AcademyDashboard;