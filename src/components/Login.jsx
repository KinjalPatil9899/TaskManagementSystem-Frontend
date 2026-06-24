import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) throw new Error("Invalid credentials");

      const data = await res.json();
      console.log("data-=-=-=-=--", data)
      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      navigate("/"); // redirect to main app
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container py-4 login-page">
      <h2 className="text-center mb-4">Login</h2>
      <div className="login-card">

        <h2>Welcome Back</h2>

        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit} className="w-50 mx-auto">
          <div className="mb-3">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="btn btn-primary w-100">Login</button>
        </form>
      </div>
      <p className="text-center mt-3">
        Don't have an account? <a href="/register">Register</a>
      </p>
    </div>
  );
}
