import * as React from "react";
import { useState, useEffect } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";

import { useNavigate } from "react-router-dom";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DateTimeRangePicker } from "@mui/x-date-pickers-pro/DateTimeRangePicker";
import axiosInstance from "../api/axiosInstance";
import { ToastContainer, toast } from "react-toastify";

export default function TimesheetForm() {
    const navigate = useNavigate();
  const [task, setTask] = useState("");
  const [taskList, setTaskList] = useState([]);
  const [value, setValue] = useState([new Date(), new Date()]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [timeSheets, setTimeSheets] = useState([]);
  const [postLoad, setPostLoad] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);


  useEffect(() => {
    fetchUserAssignedTasks();
    fetchUserTimeSheets();
    setPostLoad(false);
  }, [postLoad]);

  useEffect(() => {
    fetchUserTimeSheets();
  }, []);

  const fetchUserTimeSheets = async () => {
    try {
      const user_id_from_sessions = sessionStorage.getItem("user_id");
      const response = await axiosInstance.get(
        `auth/task_manager/get_create_associate_timesheet/?user_id=${user_id_from_sessions}`
      );

      const user_data = response.data;
      setTimeSheets(user_data);
    } catch (err) {
      console.error("Failed to fetch user identity:", err);
      toast.error("Failed to fetch user info.");
    }
  };

  const fetchUserAssignedTasks = async () => {
    try {
      const user_id_from_sessions = sessionStorage.getItem("user_id");

      let url = `auth/task_manager/assigned_tasks/?user_id=${user_id_from_sessions}&periodic_lookup=${"daily"}`;

      const response = await axiosInstance.get(url);

      const user_data = response.data; // Assuming response.data is an array
      setTaskList(user_data); // Save data to state
    } catch (err) {
      console.error("Failed to fetch user identity:", err);
      toast.error("Failed to fetch user info.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (!value[0] || !value[1]) {
      setError("Please select start and end date/time");
      setLoading(false);
      return;
    }

    const payload = {
      task,
      start_time: value[0].toISOString(),
      end_time: value[1].toISOString(),
    };

    try {
      await axiosInstance.post(
        "auth/task_manager/get_create_associate_timesheet/",
        payload
      );

      setSuccess(true);
      toast.success("Timesheet created successfully!");
      setTask("");
      setValue([new Date(), new Date()]);
      setPostLoad(true);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
   <LocalizationProvider dateAdapter={AdapterDateFns}>
    <div className="relative mb-4">
        <h3 className="text-4xl font-bold mb-6">Your Time Sheets</h3>
        <div className="flex justify-start rounded-full mb-4">
        <button
            onClick={() => navigate("/work-task")}
            className="text-gray-500 hover:text-red-500 font-bold text-lg"
            aria-label="Back"
        >
            Back
        </button>
        </div>

        {/* Table */}
        <table
        border="1"
        cellPadding="10"
        style={{ borderCollapse: "collapse", width: "100%" }}
        >
        <thead>
            <tr>
            <th>Task To</th>
            <th>Start Hours</th>
            <th>End Hours</th>
            <th>Created At</th>
            </tr>
        </thead>
        <tbody>
            {timeSheets.length > 0 ? (
            timeSheets.map((item, index) => (
                <tr key={index}>
                <td>{item.task || "N/A"}</td>
                <td>{item.start_time}</td>
                <td>{item.end_time}</td>
                <td>{item.created_at}</td>
                </tr>
            ))
            ) : (
            <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>
                No data available
                </td>
            </tr>
            )}
        </tbody>
        </table>
    </div>

    {/* Form */}
    <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
        maxWidth: 400,
        margin: "auto",
        marginTop: 10,
        display: "flex",
        flexDirection: "column",
        gap: 4,
        border: "1px solid",
        borderColor: "grey.700",
        padding: 3,
        borderRadius: 2,
        }}
    >
              <h3 className="text-4xl font-bold mb-6">Create TimeSheet</h3>
        {/* Task select */}
        <select
        name="assign_to"
        value={task}
        onChange={(e) => setTask(e.target.value)}
        required
        className="block w-full text-xxl md:w-auto px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
        >
        <option value="">-- Select Task --</option>
        {taskList.map((member) => (
            <option key={member.id} value={member.id}>
            {member.title}
            </option>
        ))}
        </select>

        {/* DateTime Picker */}
        <DateTimeRangePicker
        startText="Start Date & Time"
        endText="End Date & Time"
        value={value}
        onChange={(newValue) => setValue(newValue)}
        renderInput={(startProps, endProps) => (
            <>
            <TextField {...startProps} fullWidth />
            <Box sx={{ mx: 2 }}>to</Box>
            <TextField {...endProps} fullWidth />
            </>
        )}
        disabled={loading}
        />

        {/* Submit Button */}
        <Button type="submit" variant="contained" disabled={loading}>
        {loading ? "Saving..." : "Create"}
        </Button>

        {/* Toast and Error */}
        <ToastContainer />
        {error && <Box sx={{ color: "error.main" }}>{error}</Box>}
    </Box>
    </LocalizationProvider>

  );
}
