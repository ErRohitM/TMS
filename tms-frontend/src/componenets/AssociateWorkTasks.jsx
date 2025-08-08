import { useRef } from "react";
import { useState, useEffect } from "react";
import axiosInstance from "../api/axiosInstance";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { DateRangePicker } from "react-date-range";

const AssociateWorkTasks = () => {
  const navigate = useNavigate();
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [filterType, setFilterType] = useState("daily");
  const [isDateFilterAdded, setISDateFilterAdded] = useState(false);
  const [dateFilter, setDateFilter] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const datePickerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        showDatePicker &&
        datePickerRef.current &&
        !datePickerRef.current.contains(event.target)
      ) {
        setShowDatePicker(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDatePicker]);

  const handleChange = (event) => {
    setFilterType(event.target.value);
  };

  const [selectionRange, setSelectionRange] = useState({
    startDate: new Date(),
    endDate: new Date(),
    key: "selection",
  });

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleSelect = (ranges) => {
    setISDateFilterAdded(true);
    setSelectionRange(ranges.selection);
    setDateFilter(
      `${formatDate(ranges.selection.startDate)},${formatDate(
        ranges.selection.endDate
      )}`
    );
  };

  useEffect(() => {
    fetchUserAssignedTasks();
  }, [filterType, dateFilter]);

  const fetchUserAssignedTasks = async () => {
    try {
      const user_id_from_sessions = sessionStorage.getItem("user_id");

      let url = `auth/task_manager/assigned_tasks/?user_id=${user_id_from_sessions}&periodic_lookup=${filterType}`;

      if (isDateFilterAdded) {
        url += `&date_ranges=${dateFilter}`;
      }

      const response = await axiosInstance.get(url);

      const user_data = response.data; // Assuming response.data is an array
      setAssignedTasks(user_data); // Save data to state
    } catch (err) {
      console.error("Failed to fetch user identity:", err);
      toast.error("Failed to fetch user info.");
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h3 className="text-4xl font-bold mb-6">Your Tasks</h3>
      <div className="flex justify-between items-center gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div>
            <label htmlFor="filter" className="block text-gray-700 mb-1">
              Choose a filter:
            </label>
            <select
              id="filter"
              value={filterType}
              onChange={handleChange}
              className="block w-full md:w-auto px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowDatePicker(!showDatePicker)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Select Date Range
            </button>

            {showDatePicker && (
              <div
                ref={datePickerRef}
                className="mt-4 p-4 bg-white shadow-lg rounded-md border border-gray-300 absolute z-10"
                style={{ minWidth: "300px" }}
              >
                <button
                  onClick={() => setShowDatePicker(false)}
                  className="absolute top-2 right-2 text-gray-500 hover:text-red-500 font-bold text-lg"
                  aria-label="Close date picker"
                >
                  ×
                </button>

                {/* Date Picker */}
                <DateRangePicker
                  ranges={[selectionRange]}
                  onChange={handleSelect}
                />
              </div>
            )}
          </div>
        </div>

        <div>
          <button
            onClick={() => navigate("/create-timesheet")}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition duration-300"
          >
            TimeSheet
          </button>
        </div>
      </div>

      <table
        border="1"
        cellPadding="10"
        style={{ borderCollapse: "collapse", width: "100%" }}
      >
        <thead>
          <tr>
            <th>Title</th>
            <th>Desp</th>
            <th>Task Date</th>
            <th>Estimated Completion Hours</th>
          </tr>
        </thead>
        <tbody>
          {assignedTasks.length > 0 ? (
            assignedTasks.map((item, index) => (
              <tr key={index}>
                <td>{item.title || "N/A"}</td>
                <td>{item.description}</td>
                <td>{item.task_date}</td>
                <td>{item.estimated_hours}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" style={{ textAlign: "center" }}>
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <ToastContainer />
    </div>
  );
};

export default AssociateWorkTasks;
