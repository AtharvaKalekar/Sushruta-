import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { patientService } from '../services/patientService';
import Badge from '../components/Badge';
import AIConsultSidebar from '../components/AIConsultSidebar';
import { Heart, Activity, Thermometer, Loader2 } from 'lucide-react';
import Toast from '../components/Toast';

const PatientDetail = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await patientService.getPatientById(id);
        setPatient(data);
      } catch (err) {
        setError(err.message);
        setToast({ message: err.message, type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPatient();
    }
  }, [id]);

  if (loading) {
    return (
      <div>
        <Link
          to="/patients"
          className="text-primary hover:text-primary-700 mb-4 inline-block"
        >
          ← Back to Patients
        </Link>
        <div className="bg-white rounded-lg shadow-sm p-12">
          <div className="flex flex-col items-center justify-center">
            <Loader2 className="animate-spin text-primary mb-4" size={32} />
            <p className="text-slate-600">Loading patient details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div>
        <Link
          to="/patients"
          className="text-primary hover:text-primary-700 mb-4 inline-block"
        >
          ← Back to Patients
        </Link>
        <div className="bg-white rounded-lg shadow-sm p-6 border-2 border-red-200">
          <p className="text-red-600">Error: {error || 'Patient not found.'}</p>
        </div>
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <Link
          to="/patients"
          className="text-primary hover:text-primary-700 mb-4 inline-block"
        >
          ← Back to Patients
        </Link>
        <h1 className="text-3xl font-bold text-secondary">Patient Details</h1>
      </div>

      {/* Split Screen Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Medical Record (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Patient Demographics Header Card */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-secondary mb-2">{patient.name}</h2>
                <Badge status={patient.status} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200">
              <div>
                <p className="text-sm text-slate-600 mb-1">Age</p>
                <p className="text-lg font-semibold text-secondary">{patient.age} years</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 mb-1">Gender</p>
                <p className="text-lg font-semibold text-secondary">{patient.gender}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 mb-1">Medical Condition</p>
                <p className="text-lg font-semibold text-secondary">{patient.medical_condition || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Medical Information Grid */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-secondary mb-4">Medical Information</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="border border-slate-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="text-blue-500" size={20} />
                  <span className="text-sm text-slate-600">Status</span>
                </div>
                <p className="text-2xl font-bold text-secondary">{patient.status || 'N/A'}</p>
              </div>
              <div className="border border-slate-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Heart className="text-red-500" size={20} />
                  <span className="text-sm text-slate-600">Medication</span>
                </div>
                <p className="text-sm font-bold text-secondary">{patient.medication || 'N/A'}</p>
              </div>
              <div className="border border-slate-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Thermometer className="text-orange-500" size={20} />
                  <span className="text-sm text-slate-600">Test Results</span>
                </div>
                <p className="text-sm font-bold text-secondary">{patient.test_results ? 'Available' : 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Medical History */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-secondary mb-4">Medical History</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">Medical Summary</p>
                <p className="text-sm text-slate-600 leading-relaxed">{patient.medical_summary || patient.medical_condition || 'No summary available'}</p>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <p className="text-sm font-medium text-slate-700 mb-2">Current Medication</p>
                <div className="flex flex-wrap gap-2">
                  {patient.medication ? (
                    <span className="inline-flex items-center px-3 py-1 rounded-md text-sm bg-slate-100 text-slate-700">
                      {patient.medication}
                    </span>
                  ) : (
                    <span className="text-sm text-slate-500">No medications recorded</span>
                  )}
                </div>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <p className="text-sm font-medium text-slate-700 mb-2">Test Results</p>
                <p className="text-sm text-slate-600">{patient.test_results || 'No test results available'}</p>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <p className="text-sm font-medium text-slate-700 mb-2">Admission Date</p>
                <p className="text-sm text-slate-600">
                  {patient.admission_date
                    ? new Date(patient.admission_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : 'N/A'}
                </p>
              </div>
              {patient.discharge_date && (
                <div className="pt-4 border-t border-slate-200">
                  <p className="text-sm font-medium text-slate-700 mb-2">Discharge Date</p>
                  <p className="text-sm text-slate-600">
                    {new Date(patient.discharge_date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - AI Consult Sidebar (1/3 width) */}
        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <div className="h-[600px]">
              <AIConsultSidebar patient={patient} />
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default PatientDetail;

