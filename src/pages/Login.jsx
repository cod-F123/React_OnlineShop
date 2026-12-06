import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import api from "../service/api";
import useAlert from "../hooks/AlertHook";
import useAuth from "../hooks/AuthHook";
import LoginAuthCard from "../components/auth/LoginAuthCard";

const OTP_LENGTH = 6;

function persianError(message) {
  const error = new Error(message);
  error.userMessage = message;
  return error;
}

function isExpiredCode(error) {
  const details = error?.response?.data?.details;
  const firstDetail = Array.isArray(details) ? details[0] : details;
  return String(firstDetail ?? "").toLowerCase().includes("expired");
}

function Login() {
  const { setMessage, setTypeAlert } = useAlert();
  const { setUser, setIsAuthenticated } = useAuth();
  const navigate = useNavigate();

  const completeLogin = async (tokens, { email = "", phone = "" }) => {
    localStorage.setItem("accessToken", tokens.access);
    localStorage.setItem("refreshToken", tokens.refresh);

    try {
      const { data: profile } = await api.get("/accounts/api/v1/user/");
      const user = {
        phone: profile.phone ?? phone,
        full_name: profile.full_name,
        id: profile.id,
        email: profile.email ?? email,
      };
      localStorage.setItem("user", JSON.stringify(user));
      setUser(user);
      setIsAuthenticated(true);
    } catch {
      throw persianError("ورود انجام شد اما دریافت اطلاعات حساب ناموفق بود. دوباره وارد شوید.");
    }

    setTypeAlert("success");
    setMessage("با موفقیت وارد شدید");
  };

  const handleSendEmailOTP = async (email) => {
    try {
      await api.post("/accounts/api/v1/send-verify-code-email/", { email : email });
      setTypeAlert("success");
      setMessage("کد تایید به ایمیل شما ارسال شد");
    } catch {
      throw persianError("ارسال کد به ایمیل با خطا مواجه شد. دقایقی دیگر دوباره تلاش کنید.");
    }
  };

  const handleSendPhoneOTP = async (phone) => {
    try {
      await api.post("/accounts/api/v1/send-verify-code/", { phone });
      setTypeAlert("success");
      setMessage("کد تایید به شماره شما ارسال شد");
    } catch {
      throw persianError("ارسال کد با خطا مواجه شد. دقایقی دیگر دوباره تلاش کنید.");
    }
  };

  const handleVerifyEmailOTP = async ({ email, code }) => {
    let data;

    try {
      ({ data } = await api.post("/accounts/api/v1/login-otp-email/", {
        otp_code: code,
        email : email,
      }));
    } catch (error) {
      throw persianError(
        isExpiredCode(error)
          ? "کد ارسال شده منقضی شده است. کد جدید دریافت کنید."
          : "کد وارد شده نادرست است."
      );
    }

    await completeLogin(data, { email });
  };

  const handleVerifyPhoneOTP = async ({ phone, code }) => {
    let data;

    try {
      ({ data } = await api.post("/accounts/api/v1/login-otp/", { phone, otp_code: code }));
    } catch (error) {
      throw persianError(
        isExpiredCode(error)
          ? "کد ارسال شده منقضی شده است. کد جدید دریافت کنید."
          : "کد وارد شده نادرست است."
      );
    }

    await completeLogin(data, { phone });
  };

  return (
    <>
      <Helmet>
        <title>ورود به حساب | پرایم شاپ</title>
        <meta
          name="description"
          content="با ایمیل یا شماره موبایل خود وارد حساب کاربری پرایم شاپ شوید و سفارش‌ها، آدرس‌ها و اطلاعات حساب خود را مدیریت کنید."
        />
      </Helmet>

      <LoginAuthCard
        otpLength={OTP_LENGTH}
        onSendEmailOTP={handleSendEmailOTP}
        onVerifyEmailOTP={handleVerifyEmailOTP}
        onSendPhoneOTP={handleSendPhoneOTP}
        onVerifyPhoneOTP={handleVerifyPhoneOTP}
        onSuccess={() => navigate("/shop", { replace: true })}
      />
    </>
  );
}

export default Login;
