import React, { useState, useEffect } from 'react';
import {
  MdAdd,
  MdCompareArrows,
  MdSearch,
  MdHelpOutline,
  MdQuestionAnswer,
  MdGroup,
  MdSubject,
  MdStorage,
  MdVisibility,
  MdVisibilityOff,
} from 'react-icons/md';
import { useDispatch, useSelector } from 'react-redux';
import { setUserInfo, setCurrentView } from './store.js';

import AddView from './AddView.jsx';
import Compare from './Compare.jsx';
import Search from './Search.jsx';
import Ask from './Ask.jsx';
import Questions from './Questions.jsx';
import Friends from './Friends.jsx';
import Data from './Data.jsx';
import Logs from './Logs.jsx';

import { BACKEND_URL } from './config.js';
import { clearAuthToken, setAuthToken } from './backend.js';

function clearLegacyCredentialCookies() {
  document.cookie = 'email=; Max-Age=0; path=/';
  document.cookie = 'password=; Max-Age=0; path=/';
}

export default function LoginForm({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [showSignup, setShowSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [serverVersion, setServerVersion] = useState('');
  const userInfo = useSelector((state) => state.user.userInfo);
  const currentView = useSelector((state) => state.user.currentView);
  const dispatch = useDispatch();

  useEffect(() => {
    // Remove credentials saved by earlier versions. Never read them back into the form.
    clearLegacyCredentialCookies();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    dispatch(setUserInfo(null));
    try {
      const response = await fetch(`${BACKEND_URL}/user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        throw new Error('login failed');
      }
      const data = await response.json();
      if (!data.jwtToken) {
        throw new Error('missing authentication token');
      }
      setAuthToken(data.jwtToken);
      dispatch(setUserInfo(data.user));
      clearLegacyCredentialCookies();
      if (onLogin) {
        onLogin(data.user);
      }
    } catch (err) {
      setMessage('Login failed. You can create an account.');
      setShowSignup(true);
    }
  }

  async function handleCreateAccount() {
    setMessage('');
    try {
      const nickname = email.split('@')[0] || 'User';
      const params = new URLSearchParams({ email, password, nickname });
      const response = await fetch(`${BACKEND_URL}/user`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params,
      });
      if (!response.ok) {
        throw new Error('signup failed');
      }
      setMessage('Account created. Please log in.');
      setShowSignup(false);
    } catch (err) {
      setMessage('Signup error');
    }
  }

  function handleLogout() {
    clearLegacyCredentialCookies();
    clearAuthToken();
    setEmail('');
    setPassword('');
    dispatch(setUserInfo(null));
    dispatch(setCurrentView(null));
  }

  useEffect(() => {
    async function fetchVersion() {
      try {
        const resp = await fetch(`${BACKEND_URL}/version`);
        if (resp.ok) {
          const ver = await resp.text();
          setServerVersion(ver);
        }
      } catch {
        // ignore errors
      }
    }
    if (userInfo) {
      fetchVersion();
    }
  }, [userInfo]);

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      {!userInfo && (
        <>
          <h1>Login</h1>
          <label>
            Email
            <input
              data-testid="email-input"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <span className="password-container">
              <input
                data-testid="password-input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <MdVisibilityOff /> : <MdVisibility />}
              </button>
            </span>
          </label>
          <button type="submit">Login</button>
          {message && !userInfo && <p>{message}</p>}
          {showSignup && !userInfo && (
            <button type="button" onClick={handleCreateAccount}>
              Create account
            </button>
          )}
        </>
      )}
      {userInfo && (
        <div>
          {currentView === null && (
            <>
              <h1>Welcome</h1>
              {serverVersion && (
                <p className="server-version">
                  Server version: {serverVersion}
                </p>
              )}
              <p data-testid="user-nickname">{userInfo.nickname}</p>
              <h2>User Info</h2>
              <ul>
                <li>Nickname: {userInfo.nickname}</li>
                <li>Email: {userInfo.email}</li>
                <li>ID: {userInfo.id}</li>
              </ul>
              <div>
                <button onClick={() => dispatch(setCurrentView('add'))}>
                  <MdAdd /> Add
                </button>
              </div>
              <div>
                <button onClick={() => dispatch(setCurrentView('compare'))}>
                  <MdCompareArrows /> Compare
                </button>
              </div>
              <div>
                <button onClick={() => dispatch(setCurrentView('search'))}>
                  <MdSearch /> Search
                </button>
              </div>
              <div>
                <button onClick={() => dispatch(setCurrentView('ask'))}>
                  <MdHelpOutline /> Ask
                </button>
              </div>
              <div>
                <button onClick={() => dispatch(setCurrentView('questions'))}>
                  <MdQuestionAnswer /> Questions
                </button>
              </div>
              <div>
                <button onClick={() => dispatch(setCurrentView('friends'))}>
                  <MdGroup /> Friends
                </button>
              </div>
              <div>
                <button onClick={() => dispatch(setCurrentView('data'))}>
                  <MdStorage /> Data
                </button>
              </div>
              <div>
                <button onClick={() => dispatch(setCurrentView('logs'))}>
                  <MdSubject /> Logs
                </button>
              </div>
              <footer className="view-footer">
                <button
                  type="button"
                  className="back-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </footer>
            </>
          )}
          {currentView === 'add' && (
            <AddView onBack={() => dispatch(setCurrentView(null))} />
          )}
          {currentView === 'compare' && (
            <Compare onBack={() => dispatch(setCurrentView(null))} />
          )}
          {currentView === 'search' && (
            <Search onBack={() => dispatch(setCurrentView(null))} />
          )}
          {currentView === 'ask' && (
            <Ask onBack={() => dispatch(setCurrentView(null))} />
          )}
          {currentView === 'questions' && (
            <Questions onBack={() => dispatch(setCurrentView(null))} />
          )}
          {currentView === 'friends' && (
            <Friends onBack={() => dispatch(setCurrentView(null))} />
          )}
          {currentView === 'data' && (
            <Data onBack={() => dispatch(setCurrentView(null))} />
          )}
          {currentView === 'logs' && (
            <Logs onBack={() => dispatch(setCurrentView(null))} />
          )}
        </div>
      )}
    </form>
  );
}
