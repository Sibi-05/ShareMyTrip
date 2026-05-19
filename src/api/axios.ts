import axios from "axios";

const API = axios.create({
  baseURL: "https://sharemytrip-backend.onrender.com/api",
});

export default API;