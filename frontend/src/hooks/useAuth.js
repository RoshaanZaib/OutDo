import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentUser, selectIsAuthenticated, logout, setCredentials } from '../features/authSlice.js';

export function useAuth() {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const handleLogout = () => {
    dispatch(logout());
  };

  const handleLoginSuccess = (user, token) => {
    dispatch(setCredentials({ user, token }));
  };

  return {
    user,
    isAuthenticated,
    logout: handleLogout,
    setCredentials: handleLoginSuccess,
  };
}
