import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  conversations: [],
  currentConversation: null,
  messages: [],
  loading: false,
  error: null,
  unreadCount: 0
};

export const fetchConversations = createAsyncThunk(
  'chat/fetchConversations',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/chat/conversations');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch conversations');
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async (conversationId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/chat/conversations/${conversationId}/messages`);
      return {
        conversationId,
        messages: response.data
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch messages');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ conversationId, content, attachments }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('content', content);
      if (attachments) {
        attachments.forEach(file => formData.append('attachments', file));
      }

      const response = await axios.post(`/api/chat/conversations/${conversationId}/messages`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send message');
    }
  }
);

export const createConversation = createAsyncThunk(
  'chat/createConversation',
  async ({ recipientId, initialMessage }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/chat/conversations', {
        recipientId,
        message: initialMessage
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create conversation');
    }
  }
);

export const markConversationRead = createAsyncThunk(
  'chat/markRead',
  async (conversationId, { rejectWithValue }) => {
    try {
      await axios.put(`/api/chat/conversations/${conversationId}/read`);
      return conversationId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark conversation as read');
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setCurrentConversation: (state, action) => {
      state.currentConversation = action.payload;
    },
    addMessage: (state, action) => {
      const { conversationId, message } = action.payload;
      if (state.currentConversation?.id === conversationId) {
        state.messages.push(message);
      }
      
      const conversation = state.conversations.find(c => c.id === conversationId);
      if (conversation) {
        conversation.lastMessage = message;
        if (!message.isFromCurrentUser && state.currentConversation?.id !== conversationId) {
          conversation.unreadCount = (conversation.unreadCount || 0) + 1;
          state.unreadCount += 1;
        }
      }
    },
    clearCurrentConversation: (state) => {
      state.currentConversation = null;
      state.messages = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch conversations
      .addCase(fetchConversations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.loading = false;
        state.conversations = action.payload.conversations;
        state.unreadCount = action.payload.unreadCount;
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch messages
      .addCase(fetchMessages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload.messages;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Send message
      .addCase(sendMessage.fulfilled, (state, action) => {
        const message = action.payload;
        state.messages.push(message);
        const conversation = state.conversations.find(c => c.id === message.conversationId);
        if (conversation) {
          conversation.lastMessage = message;
        }
      })

      // Create conversation
      .addCase(createConversation.fulfilled, (state, action) => {
        state.conversations.unshift(action.payload);
        state.currentConversation = action.payload;
      })

      // Mark conversation as read
      .addCase(markConversationRead.fulfilled, (state, action) => {
        const conversation = state.conversations.find(c => c.id === action.payload);
        if (conversation) {
          const prevUnreadCount = conversation.unreadCount || 0;
          conversation.unreadCount = 0;
          state.unreadCount = Math.max(0, state.unreadCount - prevUnreadCount);
        }
      });
  }
});

export const { setCurrentConversation, addMessage, clearCurrentConversation } = chatSlice.actions;

// Selectors
export const selectConversations = state => state.chat.conversations;
export const selectCurrentConversation = state => state.chat.currentConversation;
export const selectMessages = state => state.chat.messages;
export const selectChatLoading = state => state.chat.loading;
export const selectChatError = state => state.chat.error;
export const selectUnreadCount = state => state.chat.unreadCount;

export default chatSlice.reducer;