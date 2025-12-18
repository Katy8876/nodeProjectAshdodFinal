import React, { useState, useEffect } from 'react';
import '../styles/registercomp.css';
import { LoginComp } from './LoginComp';
import { RoomComp } from './RoomComp';
export const RegisterComp = ({  }) => {
    const [showLogin, setShowLogin] = useState(false);        //מעבר בין רגיסטר ללוגין  -toggle
    const [showRoomComp, setShowRoomComp] = useState(false);  // הצגת קומפוננטת החדרים לאחר רישום מוצלחת
    const [userData, setUserData] = useState(null);           // נתוני משתמש לאחר רישום והתחברות מוצלחת
    const [formData, setFormData] = useState({                 // טופס נתוני רישום
        username: '',
        password: '',
        firstname: '',
        lastname: '',
        age: '',
        email: ''
    });

    // Check for saved user session on component mount (using sessionStorage for per-tab sessions)
    useEffect(() => {
        // בדיקה אם יש נתוני משתמש שמורים בעת טעינת הקומפוננטה -  sessionStorage
        const savedUserData = sessionStorage.getItem('userData');
        if (savedUserData) {
            try {
                const parsedData = JSON.parse(savedUserData);
                setUserData(parsedData);             // עדכון משתנה מצב מקומי עם נתוני המשתמש
                setShowRoomComp(true);               // הצגת קומפוננטת החדרים
            } catch (error) {
                console.error('Error parsing saved user data:', error);
                sessionStorage.removeItem('userData');
            }
        }
    }, []);

    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);    // משתנה מצב לטעינה
    const [showPassword, setShowPassword] = useState(true);  // הצגת/הסתרת סיסמה

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.username.trim()) {
            newErrors.username = 'Username is required';
        } else if (formData.username.length < 3) {
            newErrors.username = 'Username must be at least 3 characters';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        if (!formData.firstname.trim()) {
            newErrors.firstname = 'First name is required';
        }

        if (!formData.lastname.trim()) {
            newErrors.lastname = 'Last name is required';
        }

        if (!formData.age) {
            newErrors.age = 'Age is required';
        } else if (formData.age < 1 || formData.age > 120) {
            newErrors.age = 'Please enter a valid age';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }
        setIsLoading(true);

        try {
                //  לצורך רישום משתמש חדש API פניה ל-  
                const response = await fetch('http://localhost:4000/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (data.success) {
                setShowLogin(true);
                //onRegisterSuccess();
            } else {
                alert('xxx ' + (data.message || 'Registration failed. Please try again.'));
            }
        } catch (error) {
            console.error('Registration error:', error);
        } finally {
            setIsLoading(false);
        }
    };  // End of handleSubmit

    if (showRoomComp && userData) {
        return <RoomComp func1={setUserData} userData={userData} />;
    }

    if (showLogin) {
         return <LoginComp onBackToLogin={() => setShowLogin(false)} />;
    }

    return (
        <div className="disney-register-container">
            <div className="stars-container">
                <div className="star"></div>
                <div className="star"></div>
                <div className="star"></div>
                <div className="star"></div>
                <div className="star"></div>
            </div>

            <div className="castle-silhouette"></div>

            <div className="register-card">
                <div className="register-header">
                    <div className="magic-wand"></div>
                    <h1 className="disney-title">Join Our Chat App</h1>
                    <p className="disney-subtitle">online chat platform</p>
                </div>

                <form onSubmit={handleSubmit} className="register-form">
                    <div className="form-row">
                        <div className="form-group">
                            <label className="disney-label">
                                <span className="label-icon"></span>
                                First Name
                            </label>
                            <input
                                type="text"
                                name="firstname"
                                value={formData.firstname}
                                onChange={handleChange}
                                className={'disney-input ' + (errors.firstname ? 'error' : '')}
                                placeholder="Enter your first name"
                            />
                            {errors.firstname && <span className="error-message">{errors.firstname}</span>}
                        </div>

                        <div className="form-group">
                            <label className="disney-label">
                                <span className="label-icon"></span>
                                Last Name
                            </label>
                            <input
                                type="text"
                                name="lastname"
                                value={formData.lastname}
                                onChange={handleChange}
                                className={'disney-input ' + (errors.lastname ? 'error' : '')}
                                placeholder="Enter your last name"
                            />
                            {errors.lastname && <span className="error-message">{errors.lastname}</span>}
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="disney-label">
                            <span className="label-icon"></span>
                            Username
                        </label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className={'disney-input ' + (errors.username ? 'error' : '')}
                            placeholder="Choose a magical username"
                        />
                        {errors.username && <span className="error-message">{errors.username}</span>}
                    </div>

                    <div className="form-group">
                        <label className="disney-label">
                            <span className="label-icon"></span>
                            Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className={'disney-input ' + (errors.email ? 'error' : '')}
                            placeholder="your.email@example.com"
                        />
                        {errors.email && <span className="error-message">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label className="disney-label">
                            <span className="label-icon"></span>
                            Password
                        </label>
                        <div className="password-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className={'disney-input ' + (errors.password ? 'error' : '')}
                                placeholder="Create a secure password"
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? '' : ''}
                            </button>
                        </div>
                        {errors.password && <span className="error-message">{errors.password}</span>}
                    </div>

                    <div className="form-group">
                        <label className="disney-label">
                            <span className="label-icon"></span>
                            Age
                        </label>
                        <input
                            type="number"
                            name="age"
                            value={formData.age}
                            onChange={handleChange}
                            className={'disney-input ' + (errors.age ? 'error' : '')}
                            placeholder="How old are you?"
                            min="1"
                            max="120"
                        />
                        {errors.age && <span className="error-message">{errors.age}</span>}
                    </div>

                    <button
                        type="submit"
                        className="disney-button"
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <React.Fragment>
                                <span className="spinner"></span>
                                Creating Magic...
                            </React.Fragment>
                        ) : (
                            <React.Fragment>
                                <span className="button-icon"></span>
                               Register Now !!!
                            </React.Fragment>
                        )}
                    </button>

                    <div className="back-to-login">
                        <p>Already have an account?</p>
                        <button
                            type="button"
                            onClick={() => setShowLogin(true)}
                            className="back-button"
                        >
                            ⬅️ Back to Login
                        </button>
                    </div>
                </form>

                <div className="floating-elements">
                    <span className="float-element"></span>
                    <span className="float-element"></span>
                    <span className="float-element"></span>
                    <span className="float-element"></span>
                </div>
            </div>


        </div>
    );
}
           