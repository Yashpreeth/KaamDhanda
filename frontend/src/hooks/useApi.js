import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@chakra-ui/react';
import { notificationsAPI, authAPI } from '../services/api';

export const useAsync = (asyncFunction, immediate = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...params) => {
    try {
      setLoading(true);
      setError(null);
      const response = await asyncFunction(...params);
      setData(response);
      return response;
    } catch (error) {
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [asyncFunction]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { data, loading, error, execute };
};

export const usePagination = (fetchFunction, initialParams = {}) => {
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetch = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const response = await fetchFunction({ ...initialParams, ...params, page });
      setItems(response.data.items);
      setTotalPages(response.data.pagination.totalPages);
      return response;
    } catch (error) {
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchFunction, page, initialParams]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const nextPage = () => setPage(p => Math.min(p + 1, totalPages));
  const prevPage = () => setPage(p => Math.max(p - 1, 1));
  const goToPage = (pageNum) => setPage(pageNum);

  return {
    items,
    loading,
    error,
    page,
    totalPages,
    nextPage,
    prevPage,
    goToPage,
    refresh: fetch
  };
};

export const useApiMutation = (mutationFunction, options = {}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();

  const execute = async (...params) => {
    try {
      setLoading(true);
      setError(null);
      const response = await mutationFunction(...params);
      
      if (options.onSuccess) {
        options.onSuccess(response);
      }
      
      if (options.successMessage) {
        toast({
          title: options.successMessage,
          status: 'success',
          duration: 3000,
          isClosable: true
        });
      }
      
      return response;
    } catch (error) {
      setError(error);
      
      if (options.onError) {
        options.onError(error);
      }
      
      toast({
        title: options.errorMessage || error.message || 'An error occurred',
        status: 'error',
        duration: 3000,
        isClosable: true
      });
      
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return { execute, loading, error };
};

export const useInfiniteScroll = (fetchFunction, initialParams = {}) => {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    try {
      setLoading(true);
      const response = await fetchFunction({ ...initialParams, page });
      const newItems = response.data.items;
      
      setItems(prev => [...prev, ...newItems]);
      setHasMore(page < response.data.pagination.totalPages);
      setPage(p => p + 1);
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  }, [fetchFunction, page, loading, hasMore, initialParams]);

  const refresh = async () => {
    setItems([]);
    setPage(1);
    setHasMore(true);
    await loadMore();
  };

  return {
    items,
    loading,
    error,
    hasMore,
    loadMore,
    refresh
  };
};

export const useNotifications = () => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await notificationsAPI.getUnreadCount();
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const response = await notificationsAPI.getAll();
      setNotifications(response.data.items);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const markAsRead = useCallback(async (notificationId) => {
    try {
      await notificationsAPI.markAsRead(notificationId);
      setUnreadCount(prev => Math.max(prev - 1, 0));
      fetchNotifications();
    } catch (error) {
      toast({
        title: 'Error marking notification as read',
        status: 'error',
        duration: 3000,
        isClosable: true
      });
    }
  }, [toast, fetchNotifications]);

  const markAllAsRead = useCallback(async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setUnreadCount(0);
      fetchNotifications();
    } catch (error) {
      toast({
        title: 'Error marking all notifications as read',
        status: 'error',
        duration: 3000,
        isClosable: true
      });
    }
  }, [toast, fetchNotifications]);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  return {
    unreadCount,
    notifications,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead
  };
};

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      return response;
    } catch (error) {
      setError(error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      const response = await authAPI.getProfile();
      setUser(response.data);
    } catch (error) {
      setError(error);
      logout();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (localStorage.getItem('token')) {
      checkAuth();
    } else {
      setLoading(false);
    }
  }, [checkAuth]);

  return {
    user,
    loading,
    error,
    login,
    logout,
    checkAuth
  };
};