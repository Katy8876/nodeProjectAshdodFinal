import React, { useState, useEffect } from 'react';
import '../styles/registercomp.css';

import { RegisterComp } from './RegisterComp';
import { RoomComp } from './RoomComp';
export const LoginComp = ({ onBackToRegister }) => {
    const [showRegister, setShowRegister] = useState(false);   //מעבר בין רגיסטר ללוגין  -toggle
    const [showRoomComp, setShowRoomComp] = useState(false);   // הצגת קומפוננטת החדרים לאחר התחברות מוצלחת 
    const [userData, setUserData] = useState(null);            //

    // בדיקה אם יש נתוני משתמש שמורים בעת טעינת הקומפוננטה -  sessionStorage
    useEffect(() => {
        const savedUserData = sessionStorage.getItem('userData');
        if (savedUserData) {
            try { 
                const parsedData = JSON.parse(savedUserData);  // ניתוח מחרוזת JSON לאובייקט
                setUserData(parsedData);
                setShowRoomComp(true);
            } catch (error) {
                console.error('Error parsing saved user data:', error);
                sessionStorage.removeItem('userData');
            }
        }
    }, []);

    const [formData, setFormData] = useState({
        username: '',
        password: '',
    });                 // טופס נתוני התחברות

    const [errors, setErrors] = useState({});            // שגיאות אימות טופס
    const [isLoading, setIsLoading] = useState(false);   //
    const [showPassword, setShowPassword] = useState(true);  // הצגת/הסתרת סיסמה

    const handleChange = (e) => {
        const { name, value } = e.target;    // Destructure name and value from the event target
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

        setErrors(newErrors);  // Update error state
        return Object.keys(newErrors).length === 0; // Return true if no errors
    }; // End of validateForm

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        setIsLoading(true);

        try {           //  ACCESS API  לצורך התחברות
                const response = await fetch('http://localhost:4000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(formData)
            });

            const data = await response.json();
            if (data.success) {
                alert('✨ Welcome! Login successful!');
                const newUserData = { username: formData.username, token: data.token };
                 setUserData(newUserData);                 // Update my local state with user data
                                                           // Save to sessionStorage for per-tab sessions (each tab can have different user)
                sessionStorage.setItem('userData', JSON.stringify(newUserData));    // שמירה ללוקל סטורג'
                setShowRoomComp(true);          // עדכון משתנה מצב מקומי 
            } else {
                alert('loginComp-99 ' + (data.message || 'Login failed. Please try again.'));
            }
        } catch (error) {
            console.error('Registration error:', error);  // Log the error for debugging
            alert(' An error occurred. Please try again later.');
        } finally { // Always executed // whether try succeeds or catch is triggered
            setIsLoading(false);
        }
    };  // End of handleSubmit

    
    if (showRegister) {
        return <RegisterComp onBackToRegister={() => setShowRegister(false)} />;
    }

    if (showRoomComp && userData) {
        return <RoomComp func1={setUserData} userData={userData} />;
    }

    return (
        <div className="disney-register-container">
            <div className="register-card">
                <div className="register-header">
                    <div className="magic-wand"></div>
                    <h1 className="disney-title">Login Our Chat App</h1>
                    <p className="disney-subtitle">online chat platform</p>
                </div>

                <form onSubmit={handleSubmit} className="register-form">
 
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
                                            <label className="disney-label">
                        <span className="label-icon"></span>
                            Password
                        </label>
                        <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className={'disney-input ' + (errors.password ? 'error' : '')}
                                placeholder="Create a secure password"
                            />
                    </div>

                    <div className="form-group">
                        <div className="password-wrapper">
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
                    <button
                        type="submit"
                        className="disney-button"
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <React.Fragment> {/* Using React.Fragment to wrap multiple elements */}
                                <span className="spinner"></span>
                                Creating Magic...
                            </React.Fragment>
                        ) : (
                            <React.Fragment>
                                <span className="button-icon"></span>
                               LOGIN NOW !!!
                            </React.Fragment>
                        )}
                    </button>

                    <div className="back-to-login">
                        <p>you dont have an account yet  ?</p>
                        <button
                            type="button"
                            onClick={() => setShowRegister(true)}
                            className="back-button"
                        >
                            ⬅️ Back to Register
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
           