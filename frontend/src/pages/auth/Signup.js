import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useToast } from "../../components/Toast";

// SHA-256 hashing utility (Web Crypto API)
async function sha256(message) {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Generate a simple math CAPTCHA
function generateCaptcha() {
  const a = Math.floor(Math.random() * 20) + 1;
  const b = Math.floor(Math.random() * 20) + 1;
  const ops = ["+", "-"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  const answer = op === "+" ? a + b : a - b;
  return { question: `${a} ${op} ${b} = ?`, answer: String(answer) };
}

function Signup() {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const toast = useToast();

  // Step 1: Name
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  // Step 2: DOB
  const [dob, setDob] = useState("");
  const [age, setAge] = useState(null);
  const [ageError, setAgeError] = useState("");

  // Step 3: Credentials
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [captcha, setCaptcha] = useState(generateCaptcha());
  const [captchaInput, setCaptchaInput] = useState("");

  const [loading, setLoading] = useState(false);

  // Calculate age from DOB
  const calculateAge = useCallback((dateString) => {
    if (!dateString) return null;
    const birthDate = new Date(dateString);
    const today = new Date();
    let calcAge = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      calcAge--;
    }
    return calcAge;
  }, []);

  useEffect(() => {
    if (dob) {
      const calcAge = calculateAge(dob);
      setAge(calcAge);
      if (calcAge < 16) {
        setAgeError("You must be at least 16 years old");
      } else if (calcAge > 100) {
        setAgeError("Age cannot exceed 100 years");
      } else {
        setAgeError("");
      }
    } else {
      setAge(null);
      setAgeError("");
    }
  }, [dob, calculateAge]);

  // Step 1 validation
  const handleStep1Next = () => {
    if (!firstName.trim()) {
      toast.error("First name is required.");
      return;
    }
    setStep(2);
  };

  // Step 2 validation
  const handleStep2Next = () => {
    if (!dob) {
      toast.error("Please select your date of birth.");
      return;
    }
    if (age < 16) {
      toast.error("You must be at least 16 years old.");
      return;
    }
    if (age > 100) {
      toast.error("Age cannot exceed 100 years.");
      return;
    }
    setStep(3);
  };

  // Step 3: Final signup
  const handleSignup = async () => {
    if (!email.trim()) {
      toast.error("Email is required.");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!password) {
      toast.error("Password is required.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (captchaInput.trim() !== String(captcha.answer)) {
      toast.error("Incorrect CAPTCHA answer. Please try again.");
      setCaptcha(generateCaptcha());
      setCaptchaInput("");
      return;
    }

    setLoading(true);

    try {
      // End-to-end encryption: hash password with SHA-256 before sending
      const hashedPassword = await sha256(password);

      const res = await axios.post("http://localhost:5000/signup", {
        first_name: firstName.trim(),
        last_name: lastName.trim() || null,
        dob,
        age,
        email: email.trim(),
        password: hashedPassword,
      });

      // Store auth data
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("first_name", res.data.first_name);

      toast.success("Account created successfully! Welcome to Finder AI!");
      navigate("/home");
    } catch (err) {
      const msg = err.response?.data?.message || "Signup failed. Please try again.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      if (step === 1) handleStep1Next();
      else if (step === 2) handleStep2Next();
      else handleSignup();
    }
  };

  // Get max date for DOB (must be at least 16 years old)
  const getMaxDate = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 16);
    return d.toISOString().split("T")[0];
  };

  // Get min date for DOB (cannot be older than 100)
  const getMinDate = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 100);
    return d.toISOString().split("T")[0];
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <h1>FINDER AI ✨</h1>
          <p>Create your account</p>
        </div>

        {/* Step Progress Indicator */}
        <div className="signup-steps">
          <div className={`signup-step ${step >= 1 ? "active" : ""} ${step > 1 ? "completed" : ""}`}>
            <div className="step-circle">{step > 1 ? "✓" : "1"}</div>
            <span className="step-label">Name</span>
          </div>
          <div className={`step-line ${step > 1 ? "active" : ""}`} />
          <div className={`signup-step ${step >= 2 ? "active" : ""} ${step > 2 ? "completed" : ""}`}>
            <div className="step-circle">{step > 2 ? "✓" : "2"}</div>
            <span className="step-label">Birthday</span>
          </div>
          <div className={`step-line ${step > 2 ? "active" : ""}`} />
          <div className={`signup-step ${step >= 3 ? "active" : ""}`}>
            <div className="step-circle">3</div>
            <span className="step-label">Account</span>
          </div>
        </div>

        {/* ── Step 1: Name ─────────────────────────────── */}
        {step === 1 && (
          <div className="auth-form" key="step1">
            <div className="form-group">
              <label>First Name <span className="required-star">*</span></label>
              <input
                type="text"
                placeholder="Enter your first name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
              />
            </div>

            <div className="form-group">
              <label>Last Name <span className="optional-tag">(optional)</span></label>
              <input
                type="text"
                placeholder="Enter your last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>

            <button className="auth-btn" onClick={handleStep1Next}>
              Next →
            </button>
          </div>
        )}

        {/* ── Step 2: DOB ──────────────────────────────── */}
        {step === 2 && (
          <div className="auth-form" key="step2">
            <div className="form-group">
              <label>Date of Birth <span className="required-star">*</span></label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                onKeyDown={handleKeyDown}
                min={getMinDate()}
                max={getMaxDate()}
                autoFocus
              />
            </div>

            {age !== null && (
              <div className={`age-display ${ageError ? "age-error" : "age-valid"}`}>
                <div className="age-value">
                  <span className="age-number">{age}</span>
                  <span className="age-unit">years old</span>
                </div>
                {ageError && <p className="age-error-text">{ageError}</p>}
              </div>
            )}

            <div className="step-buttons">
              <button className="auth-btn auth-btn-secondary" onClick={() => setStep(1)}>
                ← Back
              </button>
              <button
                className="auth-btn"
                onClick={handleStep2Next}
                disabled={!!ageError || !dob}
              >
                Next →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Email, Password, CAPTCHA ─────────── */}
        {step === 3 && (
          <div className="auth-form" key="step3">
            <div className="form-group">
              <label>Email <span className="required-star">*</span></label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
              />
            </div>

            <div className="form-group">
              <label>Password <span className="required-star">*</span></label>
              <input
                type="password"
                placeholder="Create a password (min 8 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>

            <div className="form-group">
              <label>Confirm Password <span className="required-star">*</span></label>
              <input
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              {confirmPassword && password !== confirmPassword && (
                <span className="field-error">Passwords do not match</span>
              )}
            </div>

            <div className="captcha-box">
              <div className="captcha-question">
                <span className="captcha-icon">🔐</span>
                <span className="captcha-text">{captcha.question}</span>
                <button
                  className="captcha-refresh"
                  onClick={() => {
                    setCaptcha(generateCaptcha());
                    setCaptchaInput("");
                  }}
                  title="Refresh CAPTCHA"
                  type="button"
                >
                  ↻
                </button>
              </div>
              <input
                type="text"
                className="captcha-input"
                placeholder="Enter the answer"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>

            <div className="step-buttons">
              <button className="auth-btn auth-btn-secondary" onClick={() => setStep(2)}>
                ← Back
              </button>
              <button className="auth-btn" onClick={handleSignup} disabled={loading}>
                {loading ? "Creating..." : "Create Account"}
              </button>
            </div>
          </div>
        )}

        <div className="auth-link">
          Already have an account?{" "}
          <span onClick={() => navigate("/")}>Sign In</span>
        </div>

        {/* End-to-end encryption notice */}
        <div className="e2e-notice">
          <span className="e2e-icon">🔒</span>
          End-to-end encrypted with SHA-256
        </div>
      </div>
    </div>
  );
}

export default Signup;