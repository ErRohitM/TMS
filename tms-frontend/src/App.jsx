import './App.css'
import { Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Login from './componenets/login'
import Dashboard from './componenets/Dashboard'
import GetSetUserData from './componenets/GetSetUserData';
import ReviewAllTimeSheets from './componenets/ReviewAllTimeSheets';
import TaskCreationForm from './componenets/TaskCreationForm';
import AssociateWorkTasks from './componenets/AssociateWorkTasks';
import CreateTimeSheet from './componenets/CreateTimeSheet';
import { useNavigate } from "react-router-dom";
import axiosInstance from './api/axiosInstance';

// import { useRecoilValue } from 'recoil';
// import { isAuthenticatedState } from '../state';

function App() {
  const navigate = useNavigate();
  const [isUserAuthenticated, setIsUserAuthenticated] = useState(false);
  const user_name = sessionStorage.getItem("userName");
  const user_role = sessionStorage.getItem("userRole");

  useEffect(() => {
      userAccessibility();
    }, []);

  const userAccessibility = () => {
    const is_user_authenticated_in_session = sessionStorage.getItem("isUserAuthenticated");
    setIsUserAuthenticated(is_user_authenticated_in_session);
  }

  const handleLogout = async () => {
    try {
      await axiosInstance.post("logout/"); 
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      sessionStorage.clear();
      navigate("/login");     
    }
  };

  return (
    <>
    <div>
      {/* Header */}
      <header className="bg-black text-white py-4">
        <h1 className="text-4xl font-bold mb-6">TimeSheet Management</h1>

        <div className="container mx-auto px-4 flex justify-between items-center">
        <p className="text-sm">User: {user_name}</p>
        <p className="text-xs">Role: {user_role}</p>

          {isUserAuthenticated ? 
          
          <button 
            className="inline-block px-6 py-2 border-2 border-white rounded-full hover:bg-green-400 hover:text-black transition"
            onClick={() => handleLogout()}
          >
            Logout
          </button> :
          <button 
            className="inline-block px-6 py-2 border-2 border-white rounded-full hover:bg-green-400 hover:text-black transition"
            onClick={() => navigate("/login")}
          >
            LogIn
          </button>
        

        }
        </div>
      </header>
     <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/set-user-data" element={<GetSetUserData />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="/monitor-review-timesheets" element={<ReviewAllTimeSheets />} />
        <Route path="/task-creation" element={<TaskCreationForm />} />
        <Route path="/work-task" element={<AssociateWorkTasks />} />
        <Route path="/create-timesheet" element={<CreateTimeSheet />} />
      </Routes>

    </div>
    </>
  )
}

export default App
