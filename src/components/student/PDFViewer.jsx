import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FiArrowLeft, FiDownload, FiAlertCircle, FiMaximize, FiMinimize } from 'react-icons/fi';
import toast from 'react-hot-toast';

const PDFViewer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  
  const [pdf, setPdf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [iframeError, setIframeError] = useState(false);

  useEffect(() => {
    fetchPDFDetails();
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [id]);

  const fetchPDFDetails = async () => {
    try {
      // First get PDF metadata
      const metaResponse = await axios.get(
        `${process.env.REACT_APP_API_URL}/student/pdf/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setPdf(metaResponse.data);
      
      // Then fetch the actual PDF file
      await fetchPDFFile();
      
    } catch (error) {
      console.error('Error fetching PDF details:', error);
      setError('Failed to load PDF details');
      toast.error('Error fetching PDF details');
      setLoading(false);
    }
  };

  const fetchPDFFile = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/student/view/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob',
          timeout: 30000
        }
      );
      
      // Create blob URL from the PDF data
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
      
    } catch (error) {
      console.error('Error fetching PDF file:', error);
      setError('Failed to load PDF file. The file might be corrupted.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/student/view/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', pdf?.fileName || 'document.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Download started');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Error downloading PDF');
    }
  };

  const toggleFullscreen = () => {
    const iframe = document.getElementById('pdf-iframe');
    if (!fullscreen) {
      if (iframe.requestFullscreen) {
        iframe.requestFullscreen();
      }
      setFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setFullscreen(false);
    }
  };

  const handleIframeError = () => {
    setIframeError(true);
    setError('Failed to display PDF in browser. Please download the file.');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !pdf) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow">
        <FiAlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h2 className="mt-4 text-xl font-bold text-gray-900">Error Loading PDF</h2>
        <p className="mt-2 text-gray-600">{error || 'PDF not found'}</p>
        <div className="mt-6 space-x-4">
          <button
            onClick={() => navigate('/student/dashboard')}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Go Back
          </button>
          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Download PDF
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-lg shadow flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/student/dashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Go back"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{pdf.title}</h1>
            <p className="text-sm text-gray-500">
              {pdf.subject} • {pdf.className} • {pdf.schoolName}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={toggleFullscreen}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {fullscreen ? <FiMinimize className="h-5 w-5" /> : <FiMaximize className="h-5 w-5" />}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FiDownload />
            <span>Download</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow" style={{ height: 'calc(100vh - 250px)' }}>
        {pdfUrl && !iframeError ? (
          <iframe
            id="pdf-iframe"
            src={pdfUrl}
            title={pdf.title}
            width="100%"
            height="100%"
            style={{ border: 'none' }}
            onError={handleIframeError}
          />
        ) : (
          <div className="flex flex-col justify-center items-center h-full">
            <FiAlertCircle className="h-12 w-12 text-yellow-500 mb-4" />
            <p className="text-gray-600 mb-4">PDF viewer unavailable</p>
            <button
              onClick={handleDownload}
              className="btn-primary"
            >
              Download PDF to View
            </button>
          </div>
        )}
      </div>

      {pdf && (
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-gray-700 mb-2">PDF Information</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Subject:</span>
              <span className="ml-2 text-gray-900">{pdf.subject}</span>
            </div>
            <div>
              <span className="text-gray-500">Class:</span>
              <span className="ml-2 text-gray-900">{pdf.className}</span>
            </div>
            <div>
              <span className="text-gray-500">School:</span>
              <span className="ml-2 text-gray-900">{pdf.schoolName}</span>
            </div>
            <div>
              <span className="text-gray-500">Uploaded by:</span>
              <span className="ml-2 text-gray-900">{pdf.uploadedBy?.name}</span>
            </div>
            <div>
              <span className="text-gray-500">Downloads:</span>
              <span className="ml-2 text-gray-900">{pdf.downloadCount}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PDFViewer;