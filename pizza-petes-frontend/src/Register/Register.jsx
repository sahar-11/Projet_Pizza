import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { saveUser, hasPendingOrder } from "../Auth";
import { registerUser } from "../api";
import "./Register.css";

const initialForm = {
  lastName: "",
  firstName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

function validate(form) {
  const errors = {};

  if (!form.lastName.trim()) errors.lastName = "Le nom est obligatoire.";
  if (!form.firstName.trim()) errors.firstName = "Le prénom est obligatoire.";

  if (!form.email.trim()) {
    errors.email = "L'email est obligatoire.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = "Format d'email invalide.";
  }

  if (!form.phone.trim()) {
    errors.phone = "Le téléphone est obligatoire.";
  } else if (!/^\d{8}$/.test(form.phone.replace(/\s/g, ""))) {
    errors.phone = "Le numéro doit contenir 8 chiffres.";
  }

  if (!form.password) {
    errors.password = "Le mot de passe est obligatoire.";
  } else if (form.password.length < 8) {
    errors.password = "Au moins 8 caractères.";
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = "Veuillez confirmer le mot de passe.";
  } else if (form.password !== form.confirmPassword) {
    errors.confirmPassword = "Les mots de passe ne correspondent pas.";
  }

  return errors;
}

export default function Register() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setServerError("");

    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    // Le compte est créé dans la base de données, puis connecté tout de suite
    setLoading(true);
    try {
      const user = await registerUser({
        lastName: form.lastName.trim(),
        firstName: form.firstName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      saveUser({ id: user.id, firstName: user.prenom, lastName: user.nom, email: user.email });
      navigate(hasPendingOrder() ? "/confirmation" : "/");
    } catch (err) {
      if (err.status === 400) setServerError("Informations invalides. Vérifiez le formulaire.");
      else if (err.status === 409 || err.status === 500) setServerError("Création impossible : cet email est peut-être déjà utilisé.");
      else setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, type = "text", placeholder = "") => (
    <div className="form-group">
      <label htmlFor={name}>{label} *</label>
      <input
        id={name}
        name={name}
        type={type}
        value={form[name]}
        onChange={handleChange}
        placeholder={placeholder}
        className={errors[name] ? "input-error" : ""}
      />
      {errors[name] && <span className="error-text">{errors[name]}</span>}
    </div>
  );

  return (
    <div className="register-page">
      <form className="register-card" onSubmit={handleSubmit} noValidate>
        <h1>Pizza Pete's</h1>
        <h2>Créer un compte</h2>

        {success && <div className="alert alert-success">{success}</div>}
        {serverError && <div className="alert alert-error">{serverError}</div>}

        <div className="form-row">
          {field("lastName", "Nom", "text", "Chouikh")}
          {field("firstName", "Prénom", "text", "Sahar")}
        </div>

        {field("email", "Email", "email", "exemple@email.com")}
        {field("phone", "Téléphone", "tel", "12345678")}
        {field("password", "Mot de passe", "password", "8 caractères minimum")}
        {field("confirmPassword", "Confirmation du mot de passe", "password")}

        <button type="submit" className="btn-submit" disabled={loading}>
          {loading ? "Création..." : "S'inscrire"}
        </button>

        <p className="switch-link">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </form>
    </div>
  );
}