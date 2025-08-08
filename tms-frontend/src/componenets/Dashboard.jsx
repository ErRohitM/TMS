import { ToastContainer, toast } from 'react-toastify';
import { useEffect, useState } from 'react';
import ReviewAllTimeSheets from './ReviewAllTimeSheets';
import { useNavigate } from "react-router-dom";
import axiosInstance from '../api/axiosInstance';
import AssociateWorkTasks from './AssociateWorkTasks';

const Dashboard = () => {
  const navigate = useNavigate();
  const [isManager, setIsManager] = useState(false);
  const [isUserAuthenticated, setIsUserAuthenticated] = useState(false);

  useEffect(() => {
    classifyUser();
  }, []);


  const classifyUser = () => {
    const rawRole = sessionStorage.getItem("userRole");
    const userRole = rawRole?.replace(/^"|"$/g, '').trim(); // Removes wrapping quotes
    setIsManager(userRole === "Manager");
  };

  return (
    <div className="min-h-screen bg-body text-white font-body flex flex-col">
      <ToastContainer />

      

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-12">
        {isManager ? (
          <ReviewAllTimeSheets />
        ) : <AssociateWorkTasks />}
      </main>

      {/* Footer */}
      <footer className="bg-black text-gray-400 text-sm py-6">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
          <p>© 2025 TimeSheet App</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition">Terms of Use</a>
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
