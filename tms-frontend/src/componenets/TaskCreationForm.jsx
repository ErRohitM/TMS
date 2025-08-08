import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DateTimeRangePicker } from "@mui/x-date-pickers-pro/DateTimeRangePicker";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";

import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import { toast, ToastContainer } from 'react-toastify';

const TaskCreationForm = () => {
    const [teamMembersList, setTeamMembersList] = useState([]);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        task_date: "",
        estimated_hours: "",
        assign_to: ""
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        getTeamMembers();
    }, []);

    const getTeamMembers = async () => {
        try {
            const user_id = sessionStorage.getItem("user_id");
            if (!user_id) {
                console.warn("No user_id found in sessionStorage");
                return;
            }

            const response = await axiosInstance.get(
                `auth/task_manager/get_all_my_associates/?user_id=${user_id}`
            );

            if (Array.isArray(response.data)) {
                setTeamMembersList(response.data);
            } else {
                console.warn("Unexpected response structure:", response.data);
            }
        } catch (err) {
            console.error("Failed to fetch team members:", err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage(null);

        try {
            const user_id = sessionStorage.getItem("user_id");
            if (!user_id) {
                setMessage({ type: 'error', text: "User ID not found in session." });
                return;
            }

            const payload = {
                ...formData,
                created_by: user_id
            };

            await axiosInstance.post("auth/task_manager/create_assign_task/", payload);

            toast.success("Task created successfully!");
            setFormData({
                title: "",
                description: "",
                task_date: "",
                estimated_hours: "",
                assign_to: ""
            });
        } catch (error) {
            console.error("Task creation failed:", error);
            setMessage({ type: 'error', text: "Failed to create task." });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <LocalizationProvider>
            
        <div className="max-w-xl w-full mx-auto mt-10 p-6 bg-white shadow-md rounded-md border-2 border-white">
            <a
            href="/"
            className="inline-block px-6 py-2 border-2 border-white rounded-full hover:bg-green-400 hover:text-black transition"
          >
            Back
          </a> 
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">Create New Task</h2>
            {message && (
                <div
                    className={`mb-4 text-sm px-4 py-2 rounded ${
                        message.type === 'error'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-green-100 text-green-700'
                    }`}
                >
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200">
                    <label className="block text-gray-700 mb-1">Title</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                    />
                </div>

                <div className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200">
                    <label className="block text-gray-700 mb-1">Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                        rows={3}
                    />
                </div>

                <div className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200">
                    <label className="block text-gray-700 mb-1">Task Date</label>
                    <input
                        type="date"
                        name="task_date"
                        value={formData.task_date}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                    />
                </div>

                <div className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200">
                    <label className="block text-gray-700 mb-1">Estimated Hours</label>
                    <input
                        type="number"
                        name="estimated_hours"
                        value={formData.estimated_hours}
                        onChange={handleChange}
                        min="0"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                    />
                </div>

                <div className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200">
                    <label className="block text-gray-700 mb-1">Assign To</label>
                    <select
                        name="assign_to"
                        value={formData.assign_to}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring focus:ring-blue-200"
                    >
                        <option value="">-- Select Team Member --</option>
                        {teamMembersList.map((member) => (
                            <option key={member.member_id} value={member.member_id}>
                                {member.member_name}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-block px-6 py-2 border-2 border-white rounded-full hover:bg-green-400 hover:text-black transition"
                >
                    {isSubmitting ? "Creating..." : "Create Task"}
                </button>
            </form>
            <ToastContainer />
        </div>
        </LocalizationProvider>
    );
};

export default TaskCreationForm;
