import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { ToastContainer, toast } from "react-toastify";
import { ClipLoader } from "react-spinners";
import { useNavigate, Link } from "react-router-dom";

const override = {
  display: "block",
  margin: "0 auto",
  borderColor: "red",
};

const GetSetUserData = () => {
  const navigate = useNavigate();

  let [loading, setLoading] = useState(false);
  let color = useState("#ffffff");

  useEffect(() => {
    fetchWhoAmI();
  }, []);

  const fetchWhoAmI = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get("users/identify_yourself/");
      let user = response.data[0];
      console.log(user);
      sessionStorage.setItem("user_id",JSON.stringify(user.id));
      sessionStorage.setItem(
        "userName",
        JSON.stringify(user.first_name + " " + user.last_name)
      ); // user name stores response.data containg the user object in session storage
      sessionStorage.setItem("userRole", JSON.stringify(user.user_type)); // user role stores response.data containg the user object in session storage
      sessionStorage.setItem("isUserAuthenticated", true)
    } catch (err) {
      console.error("Failed to fetch user identity:", err);
      toast.error("Failed to fetch user info.");
    }
    setLoading(false);
    navigate("/");
  };

  return (
    <div>
      <ToastContainer />
      <ClipLoader
        color={color}
        loading={loading}
        cssOverride={override}
        size={150}
        speedMultiplier={1}
        aria-label="Loading Spinner"
        data-testid="loader"
      />
    </div>
  );
};

export default GetSetUserData;
