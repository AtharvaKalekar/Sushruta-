import { useState, useEffect } from 'react';
import { Users, Bed, Clock, TrendingUp, AlertCircle, Loader2 } from 'lucide-react';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { aiService } from '../services/aiService';
import { patientService } from '../services/patientService';
import Toast from '../components/Toast';
import Badge from '../components/Badge';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [kpiData, setKpiData] = useState({
    totalPatients: 0,
    availableBeds: { current: 0, total: 200 },
    avgRecoveryTime: 5,
    predictedSurge: 0,
  });
  const [surgeData, setSurgeData] = useState([]);
  const [diseaseData, setDiseaseData] = useState([]);
  const [sentinelAlerts, setSentinelAlerts] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch patients for total count and disease distribution
        const patients = await patientService.getAllPatients();
        const totalPatients = patients.length || 0;

        // Calculate disease distribution
        const diseaseCounts = {};
        patients.forEach(patient => {
          if (patient.medical_condition) {
            const conditions = patient.medical_condition.split(',').map(c => c.trim());
            conditions.forEach(condition => {
              diseaseCounts[condition] = (diseaseCounts[condition] || 0) + 1;
            });
          }
        });

        const diseaseColors = {
          'Hypertension': '#0d9488',
          'Diabetes': '#10b981',
          'Coronary Artery Disease': '#ef4444',
          'Kidney Disease': '#f59e0b',
          'Anemia': '#6366f1',
        };

        const diseaseChartData = Object.entries(diseaseCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([name, value]) => ({
            name,
            value: Math.round((value / totalPatients) * 100),
            color: diseaseColors[name] || '#94a3b8',
          }));

        // Calculate bed availability (assume 200 total beds, beds occupied when patient not discharged)
        const TOTAL_BEDS = 200;
        const occupiedBeds = patients.filter(patient => !patient.discharge_date).length;
        const availableBeds = Math.max(TOTAL_BEDS - occupiedBeds, 0);

        // Calculate average recovery time (only include discharged patients)
        const dischargedPatients = patients.filter(patient => patient.admission_date && patient.discharge_date);
        let avgRecoveryTime = 5;
        if (dischargedPatients.length > 0) {
          const totalRecoveryDays = dischargedPatients.reduce((sum, patient) => {
            const admission = new Date(patient.admission_date);
            const discharge = new Date(patient.discharge_date);
            const diffDays = Math.max(0, (discharge - admission) / (1000 * 60 * 60 * 24));
            return sum + diffDays;
          }, 0);
          avgRecoveryTime = Math.max(1, Math.round(totalRecoveryDays / dischargedPatients.length));
        } else {
          avgRecoveryTime = 5; // fallback if no discharge data yet
        }

        setDiseaseData(diseaseChartData);
        setKpiData(prev => ({
          ...prev,
          totalPatients,
          availableBeds: {
            current: availableBeds,
            total: TOTAL_BEDS,
          },
          avgRecoveryTime,
        }));

        // Fetch Sentinel alerts
        try {
          const alertsResponse = await aiService.getSentinelAlerts();
          if (alertsResponse.success && alertsResponse.alerts) {
            setSentinelAlerts(alertsResponse.alerts);
          }
        } catch (alertError) {
          console.warn('Failed to fetch Sentinel alerts:', alertError);
        }

        // Fetch surge prediction
        try {
          const surgeResponse = await aiService.getSurgePrediction();
          if (surgeResponse.success) {
            // Format historical data
            const historical = surgeResponse.historical_data?.map(item => {
              try {
                const date = item._id ? new Date(item._id) : new Date();
                return {
                  date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                  actual: item.total || 0,
                  predicted: null,
                };
              } catch (e) {
                return {
                  date: item._id || 'Unknown',
                  actual: item.total || 0,
                  predicted: null,
                };
              }
            }) || [];

            // Format prediction data
            const predictions = surgeResponse.prediction?.forecast?.map(item => {
              try {
                const date = item.date ? new Date(item.date) : new Date();
                return {
                  date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                  actual: null,
                  predicted: item.predicted_total || 0,
                };
              } catch (e) {
                return {
                  date: item.date || 'Unknown',
                  actual: null,
                  predicted: item.predicted_total || 0,
                };
              }
            }) || [];

            setSurgeData([...historical, ...predictions]);

            // Calculate predicted surge percentage
            if (historical.length > 0 && predictions.length > 0) {
              const lastActual = historical[historical.length - 1]?.actual || 0;
              const firstPredicted = predictions[0]?.predicted || 0;
              const surgePercent = lastActual > 0
                ? Math.round(((firstPredicted - lastActual) / lastActual) * 100)
                : 0;
              setKpiData(prev => ({ ...prev, predictedSurge: surgePercent }));
            }
          }
        } catch (surgeError) {
          console.warn('Failed to fetch surge prediction:', surgeError);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setToast({ message: error.message || 'Failed to load dashboard data', type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Calculate bed availability percentage
  const bedAvailabilityPercent = (kpiData.availableBeds.current / kpiData.availableBeds.total) * 100;
  const isLowBeds = bedAvailabilityPercent < 30;

  // Custom tooltip for line chart
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass p-4 rounded-xl border border-white/10 shadow-xl backdrop-blur-md">
          <p className="text-sm font-medium text-slate-200 mb-2">
            {payload[0].payload.date}
          </p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm font-medium" style={{ color: entry.color }}>
              {`${entry.name}: ${entry.value || 'N/A'}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Custom label for pie chart
  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="text-xs font-medium"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-emerald-500/30 border-b-emerald-500 rounded-full animate-spin-reverse"></div>
          </div>
          <p className="text-slate-400 mt-4 animate-pulse">Initializing Sushruta AI...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Hospital Command Center
          </h1>
          <p className="text-slate-400 mt-2">Real-time AI monitoring and predictive analytics</p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 rounded-full glass flex items-center gap-2 text-emerald-400 border border-emerald-500/20">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-sm font-medium">Live Updates</span>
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Patients */}
        <div className="glass-card p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Users size={100} className="text-blue-500" />
          </div>
          <div className="relative z-10">
            <p className="text-sm text-slate-400 mb-1 font-medium uppercase tracking-wider">Total Patients</p>
            <p className="text-4xl font-bold text-white mt-2">{kpiData.totalPatients.toLocaleString()}</p>
            <div className="mt-4 flex items-center gap-2 text-emerald-400 text-sm">
              <TrendingUp size={16} />
              <span>+12% from last week</span>
            </div>
          </div>
        </div>

        {/* Available Beds */}
        <div className={`glass-card p-6 relative overflow-hidden group ${isLowBeds ? 'border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : ''}`}>
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Bed size={100} className={isLowBeds ? 'text-red-500' : 'text-emerald-500'} />
          </div>
          <div className="relative z-10">
            <p className="text-sm text-slate-400 mb-1 font-medium uppercase tracking-wider">Available Beds</p>
            <div className="flex items-end gap-2 mt-2">
              <p className={`text-4xl font-bold ${isLowBeds ? 'text-red-400' : 'text-white'}`}>
                {kpiData.availableBeds.current}
              </p>
              <p className="text-slate-500 mb-1 text-lg">/ {kpiData.availableBeds.total}</p>
            </div>

            <div className="w-full bg-slate-700/50 h-2 rounded-full mt-4 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${isLowBeds ? 'bg-red-500' : 'bg-emerald-500'}`}
                style={{ width: `${(kpiData.availableBeds.current / kpiData.availableBeds.total) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Avg Recovery Time */}
        <div className="glass-card p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Clock size={100} className="text-purple-500" />
          </div>
          <div className="relative z-10">
            <p className="text-sm text-slate-400 mb-1 font-medium uppercase tracking-wider">Avg Recovery</p>
            <p className="text-4xl font-bold text-white mt-2">{kpiData.avgRecoveryTime} <span className="text-xl text-slate-500 font-normal">Days</span></p>
            <div className="mt-4 flex items-center gap-2 text-emerald-400 text-sm">
              <div className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                -0.5 days
              </div>
              <span className="text-slate-400">vs last month</span>
            </div>
          </div>
        </div>

        {/* Predicted Surge */}
        <div className="glass-card p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingUp size={100} className="text-orange-500" />
          </div>
          <div className="relative z-10">
            <p className="text-sm text-slate-400 mb-1 font-medium uppercase tracking-wider">AI Surge Prediction</p>
            <p className="text-4xl font-bold text-white mt-2">+{kpiData.predictedSurge}%</p>
            <p className="text-sm text-orange-400 mt-4 flex items-center gap-2">
              <AlertCircle size={16} />
              Expected next week
            </p>
          </div>
        </div>
      </div>

      {/* Sentinel Alerts Section */}
      {sentinelAlerts.length > 0 && (
        <div className="glass-card border-red-500/30 bg-red-500/5 p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-red-500/20 text-red-400 animate-pulse">
              <AlertCircle size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Sentinel Alerts</h3>
              <p className="text-red-300/80 text-sm">AI detected critical anomalies requiring immediate attention</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sentinelAlerts.slice(0, 6).map((alert, index) => (
              <div key={index} className="bg-slate-900/60 rounded-xl p-4 border border-red-500/20 hover:border-red-500/50 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-white text-lg">{alert.name || `Patient ${index + 1}`}</p>
                    <p className="text-sm text-slate-400">{alert.age}yo • {alert.gender}</p>
                  </div>
                  <span className="px-2 py-1 rounded text-xs font-bold bg-red-500 text-white animate-pulse">
                    CRITICAL
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="text-sm">
                    <span className="text-slate-500">Condition:</span>
                    <p className="text-slate-300">{alert.medical_condition || 'N/A'}</p>
                  </div>
                  {alert.alert_reason && (
                    <div className="text-sm p-2 rounded bg-red-500/10 border border-red-500/20 text-red-300 mt-2">
                      {alert.alert_reason}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Patient Surge Prediction Line Chart */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">Patient Flow Forecast</h3>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-slate-400">Actual</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span className="text-slate-400">AI Predicted</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={surgeData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                dy={10}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                dx={-10}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }} />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ fill: '#1e293b', stroke: '#3b82f6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#3b82f6' }}
              />
              <Line
                type="monotone"
                dataKey="predicted"
                stroke="#f97316"
                strokeWidth={3}
                strokeDasharray="4 4"
                dot={{ fill: '#1e293b', stroke: '#f97316', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#f97316' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Disease Distribution Pie Chart */}
        <div className="glass-card p-6">
          <h3 className="text-xl font-bold text-white mb-6">Pathology Distribution</h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={diseaseData}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {diseaseData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="glass p-3 rounded-lg border border-white/10">
                        <p className="text-white font-bold">{payload[0].name}</p>
                        <p className="text-slate-300">{payload[0].value}% of patients</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                formatter={(value, entry) => (
                  <span className="text-slate-300 ml-2">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
