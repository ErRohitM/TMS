import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { ToastContainer, toast } from "react-toastify";

const ReviewAllTimeSheets = () => {
  const navigate = useNavigate();
  const [timesheetData, setTimesheetData] = useState([]);

  useEffect(() => {
    fetchUserProductivity();
  }, []);

  const fetchUserProductivity = async () => {
    try {
      const response = await axiosInstance.get("auth/task_manager/review_monitor_timesheets/");
      const user_data = response.data; 
      setTimesheetData(user_data);     // Save data to state
    } catch (err) {
      console.error("Failed to fetch user identity:", err);
      toast.error("Failed to fetch user info.");
    }
  };

  return (
      <div className="p-6 bg-gray-100 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Manager Review Monitor Timesheets</h2>
        <button
          onClick={() => navigate('/task-creation')} 
            className="inline-block px-6 py-2 border-2 border-white rounded-full hover:bg-green-400 hover:text-black transition"
        >
          Add Task
        </button>
      </div>
      <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th>Assigned To</th>
            <th>Estimated Hours</th>
            <th>Productive Worked Hours</th>
          </tr>
        </thead>
        <tbody>
          {timesheetData.length > 0 ? (
            timesheetData.map((item, index) => (
              <tr key={index}>
                <td>{item.assigned_to_user_name || 'N/A'}</td>
                <td>{item.estimated_hours}</td>
                <td>{item.productive_worked_hours !== null ? item.productive_worked_hours : 'N/A'}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" style={{ textAlign: 'center' }}>No data available</td>
            </tr>
          )}
        </tbody>
      </table>

      <ToastContainer />
    </div>
  );
};

export default ReviewAllTimeSheets;
